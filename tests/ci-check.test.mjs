/**
 * The local run of the `Check` job (issue #236): it takes its commands from the
 * workflow, stops at a failure, and never calls an incomplete run a pass.
 */
import { afterEach, describe, test } from "bun:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { KIND, bunVersionOf, planFromWorkflow } from "../scripts/lib/ci-steps.mjs";

const SCRIPT = resolve("scripts/ci-check.mjs");
const SETUP_BUN = `      - uses: oven-sh/setup-bun@0
        with: { bun-version: "${Bun.version}" }
`;

const folders = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** A repository whose `check` job has these steps. */
function repository(steps, setup = SETUP_BUN) {
  const folder = mkdtempSync(join(tmpdir(), "ci-check-"));
  folders.push(folder);
  mkdirSync(join(folder, ".github/workflows"), { recursive: true });
  writeFileSync(
    join(folder, ".github/workflows/ci.yml"),
    `jobs:\n  check:\n    steps:\n${setup}${steps}`
  );
  const git = (...args) => execFileSync("git", ["-C", folder, ...args], { stdio: "pipe" });
  git("init", "-q");
  git("add", "-A");
  git(
    ...["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false"],
    ...["commit", "-qm", "first"]
  );
  return folder;
}

function run(folder, ...args) {
  const report = `${folder}.json`; // Beside the repository, so it does not change it.
  folders.push(report);
  // Site settings of the machine that runs this test are a difference of their own.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !/^(AWCMS|SITE|PUBLIC)_/.test(name))
  );
  const { exitCode, stdout, stderr } = Bun.spawnSync(
    [process.execPath, SCRIPT, "--report", report, ...args],
    { cwd: folder, env }
  );
  return {
    exitCode,
    output: `${stdout}${stderr}`,
    evidence: JSON.parse(readFileSync(report, "utf8"))
  };
}

const statuses = (evidence) =>
  Object.fromEntries(evidence.steps.map(({ name, status }) => [name, status]));

describe("the plan comes from this repo's own workflow", () => {
  const workflow = Bun.YAML.parse(readFileSync(".github/workflows/ci.yml", "utf8"));
  const steps = planFromWorkflow(workflow);

  test("every command of the job is in it, in order", () => {
    assert.deepEqual(
      steps.map((step) => step.run).filter(Boolean),
      workflow.jobs.check.steps.map((step) => step.run).filter(Boolean)
    );
  });

  test("only the system package install is left to the reader", () => {
    const leftOut = steps.filter((step) => step.run && step.kind === KIND.SETUP);
    assert.deepEqual(
      leftOut.map((step) => step.run),
      ["bunx --bun playwright install --with-deps chromium"]
    );
  });

  test("the light run leaves out the browser gate and the tests over its build", () => {
    assert.deepEqual(
      steps.filter((step) => step.kind === KIND.BROWSER).map((step) => step.run),
      ["bun run test:a11y", "bun test"]
    );
  });

  test("the Bun version is read from the job", () => {
    assert.match(bunVersionOf(workflow), /^\d+\.\d+\.\d+$/);
  });
});

describe("a run", () => {
  test("passes with evidence of what it ran on", () => {
    const folder = repository(`      - name: one
        run: test "$WORD" = yes
        env: { WORD: "yes" }
`);
    const { exitCode, evidence } = run(folder);

    assert.equal(exitCode, 0);
    assert.equal(evidence.verdict, "PASS");
    assert.match(evidence.commit, /^[0-9a-f]{40}$/);
    assert.match(evidence.workflowSha256, /^[0-9a-f]{64}$/);
    assert.equal(evidence.uncommittedChanges, false);
    assert.equal(statuses(evidence).one, "passed");
  });

  test("stops at a failure, and passes when run again after the fix", () => {
    const folder = repository(`      - name: needs a file
        run: test -f fixed
      - name: after
        run: "true"
`);
    const first = run(folder);
    assert.equal(first.exitCode, 1);
    assert.deepEqual(
      [statuses(first.evidence)["needs a file"], statuses(first.evidence).after],
      ["failed", "not run"]
    );

    writeFileSync(join(folder, "fixed"), "");
    const second = run(folder);
    assert.equal(second.exitCode, 0);
    assert.equal(second.evidence.uncommittedChanges, true);
  });

  test("a failure in the middle of a multi-line command is a failure", () => {
    const { exitCode } = run(repository("      - run: |\n          false\n          true\n"));
    assert.equal(exitCode, 1);
  });

  test("without the browser it is PARTIAL, never a pass", () => {
    const { exitCode, evidence } = run(
      repository(`      - name: light
        run: "true"
      - name: browser
        run: echo test:a11y && false
`),
      "--without-browser"
    );
    assert.equal(exitCode, 2);
    assert.equal(evidence.verdict, "PARTIAL");
    assert.equal(statuses(evidence).browser, "not run");
  });

  test("a folder that differs from a clean checkout is PARTIAL, with the reason", () => {
    const damage = {
      "dist/": (folder) => mkdirSync(join(folder, "dist")),
      ".env.local": (folder) => writeFileSync(join(folder, ".env.local"), "A=1")
    };
    for (const [name, change] of Object.entries(damage)) {
      const folder = repository('      - run: "true"\n');
      change(folder);
      const { exitCode, output } = run(folder);
      assert.equal(exitCode, 2, name);
      assert.ok(output.includes(`differs from CI: ${name}`), name);
    }
  });

  test("a file changed during the run is PARTIAL", () => {
    const { exitCode, evidence } = run(repository("      - run: touch new\n"));
    assert.equal(exitCode, 2);
    assert.match(evidence.differencesFromCi.join(), /changed during the run/);
  });

  test("commands see CI=true, as on a hosted runner", () => {
    assert.equal(run(repository('      - run: test "$CI" = true\n')).exitCode, 0);
  });

  test("another Bun version is refused, and replaces an older PASS in the report", () => {
    const folder = repository("      - run: echo it-ran\n");
    assert.equal(run(folder).evidence.verdict, "PASS");
    const file = join(folder, ".github/workflows/ci.yml");
    writeFileSync(file, readFileSync(file, "utf8").replace(Bun.version, "0.0.1"));
    const { exitCode, output, evidence } = run(folder);
    assert.equal(exitCode, 1);
    assert.match(output, /CI uses Bun 0\.0\.1/);
    assert.doesNotMatch(output, /it-ran/);
    assert.equal(evidence.verdict, "FAIL");
  });

  test("what cannot be reproduced is refused, not left out", () => {
    for (const step of [
      "      - run: echo ${{ github.sha }}\n",
      '      - if: github.event_name == \'push\'\n        run: "true"\n',
      '      - if: false\n        run: "true"\n',
      '      - continue-on-error: true\n        run: "false"\n',
      '      - shell: python\n        run: "true"\n',
      '      - working-directory: elsewhere\n        run: "true"\n',
      '      - uses: acme/scan@v1\n      - run: "true"\n',
      '      - run: "true"\n    container: alpine\n',
      '      - run: "true"\ndefaults: { run: { shell: sh } }\n'
    ]) {
      const { exitCode, output } = run(repository(step));
      assert.equal(exitCode, 1, step);
      assert.match(output, /cannot be reproduced here/, step);
    }
  });

  test("an install joined to a check does not hide the check", () => {
    const { evidence } = run(
      repository('      - name: both\n        run: "true # playwright install"\n')
    );
    assert.equal(statuses(evidence).both, "passed");
  });
});
