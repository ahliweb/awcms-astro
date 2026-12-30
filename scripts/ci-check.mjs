/**
 * The commands of CI's `Check` job, on this machine (issue #236).
 *
 *   bun run ci:check                      every check of the job, browser included
 *   bun run ci:check --without-browser    the light ones only
 *   bun run ci:check --report <file>      also write the evidence as JSON
 *
 * The list of commands is READ from `.github/workflows/ci.yml`, not repeated
 * here, so a step added to CI runs here on the same commit. Like CI, it stops at
 * the first failure.
 *
 * Exit code: 0 PASS, 1 FAIL, 2 PARTIAL. PARTIAL means that no check failed, but
 * one did not run or this folder differs from a clean checkout. It is not a pass.
 * This run never replaces the required checks on the pull request: it cannot
 * cover the `Build` job (a real content source) or the security job (scanners
 * installed and verified there).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { availableParallelism, totalmem } from "node:os";
import { parseArgs } from "node:util";

import {
  EXIT_CODE,
  KIND,
  VERDICT,
  bunOnPath,
  bunVersionOf,
  planFromWorkflow,
  runStep,
  verdictOf
} from "./lib/ci-steps.mjs";
import { gitRunOrThrow } from "./lib/git.mjs";

const WORKFLOW = ".github/workflows/ci.yml";

/** Read twice, before and after: a change during the run makes the evidence false. */
function currentState() {
  const git = (...args) => gitRunOrThrow(process.cwd(), ...args).trim();
  return {
    commit: git("rev-parse", "HEAD"),
    uncommittedChanges: git("status", "--porcelain") !== "",
    workflowSha256: createHash("sha256").update(readFileSync(WORKFLOW)).digest("hex")
  };
}

/** What this folder has and a clean checkout on a hosted runner does not. */
function differencesFromCi() {
  const found = [];
  if (existsSync("dist")) found.push("dist/ holds an earlier build, and some checks read it");
  const envFiles = readdirSync(".").filter((name) => /^\.env/.test(name) && name !== ".env.example");
  if (envFiles.length > 0) found.push(`${envFiles.join(", ")} is loaded into every command`);
  const variables = Object.keys(process.env).filter((name) => /^(AWCMS|SITE|PUBLIC)_/.test(name));
  if (variables.length > 0) found.push(`${variables.join(", ")} is set in your shell`);
  return found;
}

function runPlan(steps, withoutBrowser) {
  const results = [];
  for (const { name, run, env, kind } of steps) {
    const failed = results.some((result) => result.status === "failed");
    if (kind === KIND.SETUP) {
      results.push({ name, status: "setup" });
    } else if (failed || (kind === KIND.BROWSER && withoutBrowser)) {
      results.push({ name, status: "not run" });
    } else {
      console.log(`\n▶ ${name}`);
      const start = performance.now();
      const exitCode = runStep(run, env);
      results.push({
        name,
        status: exitCode === 0 ? "passed" : "failed",
        exitCode,
        seconds: Math.round((performance.now() - start) / 100) / 10
      });
    }
  }
  return results;
}

let reportFile;
const evidence = { verdict: VERDICT.FAIL, startedAt: new Date().toISOString() };

try {
  const { values: options } = parseArgs({
    options: {
      "without-browser": { type: "boolean", default: false },
      report: { type: "string" }
    }
  });
  reportFile = options.report;

  const workflow = Bun.YAML.parse(readFileSync(WORKFLOW, "utf8"));
  const steps = planFromWorkflow(workflow);
  const before = currentState();

  const bun = bunOnPath();
  Object.assign(evidence, before, {
    bun,
    machine: {
      platform: `${process.platform}-${process.arch}`,
      cpus: availableParallelism(),
      memoryGiB: Math.round(totalmem() / 2 ** 30)
    }
  });
  const wanted = bunVersionOf(workflow);
  if (bun !== wanted) throw new Error(`CI uses Bun ${wanted}, this machine has Bun ${bun}`);

  const differences = differencesFromCi();
  evidence.steps = runPlan(steps, options["without-browser"]);
  if (JSON.stringify(before) !== JSON.stringify(currentState())) {
    differences.push("the commit or the files changed during the run");
  }
  evidence.differencesFromCi = differences;
  evidence.verdict = verdictOf(evidence.steps, differences);

  console.log("\n── ci:check ──");
  for (const { name, status, seconds } of evidence.steps) {
    console.log(`  ${status.padEnd(8)} ${name}${seconds === undefined ? "" : ` (${seconds} s)`}`);
  }
  for (const difference of differences) console.log(`  differs from CI: ${difference}`);
  const tree = before.uncommittedChanges ? " with uncommitted changes" : "";
  console.log(`\n${evidence.verdict} at ${before.commit}${tree}`);
  console.log("Not covered here: the Build job and the security job. The pull request runs both.");
} catch (error) {
  evidence.error = error.message;
  console.error(`\nFAIL: ${error.message}`);
}

// Written after a refusal too, so an older PASS in this file never outlives it.
if (reportFile) writeFileSync(reportFile, `${JSON.stringify(evidence, null, 2)}\n`);
process.exit(EXIT_CODE[evidence.verdict]);
