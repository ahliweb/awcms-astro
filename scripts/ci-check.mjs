/**
 * The `Check` job of CI, on this machine (issue #236).
 *
 *   bun run ci:check                      every check of the job, browser included
 *   bun run ci:check --without-browser    the light ones only
 *   bun run ci:check --report <file>      also write the evidence as JSON
 *
 * The list of commands is READ from `.github/workflows/ci.yml`, not repeated
 * here, so a step added to CI runs here on the same commit. Like CI, it stops at
 * the first failure; run it again after the fix, nothing is remembered.
 *
 * Exit code: 0 PASS, 1 FAIL, 2 PARTIAL. PARTIAL means that no check failed and
 * at least one did not run, which is not a pass. This run never replaces the
 * required checks on the pull request: it cannot cover the `Build` job (a real
 * content source) or the security job (scanners installed and verified there).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism, totalmem } from "node:os";
import { parseArgs } from "node:util";

import {
  EXIT_CODE,
  KIND,
  bunVersionOf,
  planFromWorkflow,
  runStep,
  verdictOf
} from "./lib/ci-steps.mjs";
import { gitRunOrThrow } from "./lib/git.mjs";

const WORKFLOW = ".github/workflows/ci.yml";

const { values: options } = parseArgs({
  options: {
    "without-browser": { type: "boolean", default: false },
    report: { type: "string" }
  }
});

const root = process.cwd();
const workflowText = readFileSync(WORKFLOW, "utf8");
const workflow = Bun.YAML.parse(workflowText);
const steps = planFromWorkflow(workflow);

const wantedBun = bunVersionOf(workflow);
if (wantedBun !== Bun.version) {
  console.error(`CI uses Bun ${wantedBun}, this is Bun ${Bun.version}. Install that version first.`);
  process.exit(EXIT_CODE.FAIL);
}

const evidence = {
  commit: gitRunOrThrow(root, "rev-parse", "HEAD").trim(),
  uncommittedChanges: gitRunOrThrow(root, "status", "--porcelain").trim() !== "",
  workflowSha256: createHash("sha256").update(workflowText).digest("hex"),
  bun: Bun.version,
  machine: {
    platform: `${process.platform}-${process.arch}`,
    cpus: availableParallelism(),
    memoryGiB: Math.round(totalmem() / 2 ** 30)
  },
  // Bun loads it into every command, and CI has none.
  envFile: existsSync(".env"),
  startedAt: new Date().toISOString(),
  steps: []
};

let failed = false;
for (const { name, run, env, kind } of steps) {
  if (kind === KIND.SETUP) {
    evidence.steps.push({ name, status: "setup" });
    continue;
  }
  if (failed || (kind === KIND.BROWSER && options["without-browser"])) {
    evidence.steps.push({ name, status: "not run" });
    continue;
  }

  console.log(`\n▶ ${name}`);
  const start = performance.now();
  const exitCode = runStep(run, env);
  failed = exitCode !== 0;
  evidence.steps.push({
    name,
    status: failed ? "failed" : "passed",
    exitCode,
    seconds: Math.round((performance.now() - start) / 100) / 10
  });
}

evidence.verdict = verdictOf(evidence.steps);

console.log("\n── ci:check ──");
for (const { name, status, seconds } of evidence.steps) {
  if (status === "setup") continue;
  console.log(`  ${status.padEnd(8)} ${name}${seconds === undefined ? "" : ` (${seconds} s)`}`);
}
const tree = evidence.uncommittedChanges ? " with uncommitted changes" : "";
console.log(`\n${evidence.verdict} at ${evidence.commit}${tree}`);
if (evidence.envFile) console.log("Note: a .env file was present. CI has none, so results can differ.");
console.log("Not covered here: the Build job and the security job. The pull request runs both.");

if (options.report) writeFileSync(options.report, `${JSON.stringify(evidence, null, 2)}\n`);
process.exit(EXIT_CODE[evidence.verdict]);
