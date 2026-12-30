/**
 * The parts of `scripts/ci-check.mjs`: turn the `check` job of
 * `.github/workflows/ci.yml` into an ordered plan of commands, run one of them,
 * and turn the outcomes into one verdict.
 *
 * The plan refuses what it does not know. A key or an action it skipped in
 * silence could be the one that made a step a check.
 */

/** What a step is, on a developer's machine. */
export const KIND = {
  /** A command that proves something. */
  CHECK: "check",
  /** Prepares a hosted runner, or keeps its output. Proves nothing. */
  SETUP: "setup",
  /** Reads the browser build, or makes it. Left out by `--without-browser`. */
  BROWSER: "browser"
};

export const VERDICT = { PASS: "PASS", FAIL: "FAIL", PARTIAL: "PARTIAL" };

/** PARTIAL is not success: a check that did not run is not verified. */
export const EXIT_CODE = { PASS: 0, FAIL: 1, PARTIAL: 2 };

const SETUP_ACTIONS = [
  "actions/checkout",
  "oven-sh/setup-bun",
  "actions/cache",
  "actions/upload-artifact"
];

/** Needs root, so the reader installs the browser once. The whole command, not a part of it. */
const SETUP_COMMANDS = ["bunx --bun playwright install --with-deps chromium"];

const WORKFLOW_KEYS = ["name", "on", "concurrency", "permissions", "env", "jobs"];
const JOB_KEYS = ["name", "runs-on", "timeout-minutes", "permissions", "env", "steps"];
const COMMAND_KEYS = ["name", "id", "run", "env"];

function refuseUnknown(object, known, where) {
  const unknown = Object.keys(object).filter((key) => !known.includes(key));
  if (unknown.length > 0) {
    throw new Error(`${where} uses ${unknown.join(", ")}, which cannot be reproduced here`);
  }
}

function kindOf(step, name) {
  if (step.uses) {
    if (SETUP_ACTIONS.includes(step.uses.split("@")[0])) return KIND.SETUP;
    throw new Error(`"${name}" uses an action that cannot be reproduced here`);
  }
  const command = String(step.run).trim();
  if (SETUP_COMMANDS.includes(command)) return KIND.SETUP;

  refuseUnknown(step, COMMAND_KEYS, `"${name}"`);
  if (/\$\{\{/.test(command + JSON.stringify(step.env ?? {}))) {
    throw new Error(`"${name}" uses an expression, which cannot be reproduced here`);
  }
  return command.includes("test:a11y") || step.env?.REQUIRE_BUILD ? KIND.BROWSER : KIND.CHECK;
}

/** The steps of the `check` job, in order. Throws on anything it cannot reproduce. */
export function planFromWorkflow(workflow) {
  const job = workflow?.jobs?.check;
  if (!job?.steps?.length) throw new Error("the workflow has no `check` job with steps");
  refuseUnknown(workflow, WORKFLOW_KEYS, "the workflow");
  refuseUnknown(job, JOB_KEYS, "the `check` job");

  const steps = job.steps.map((step) => {
    const name = step.name ?? step.uses ?? step.run;
    return {
      name,
      run: step.run ?? null,
      env: { ...workflow.env, ...job.env, ...step.env },
      kind: kindOf(step, name)
    };
  });
  if (!steps.some((step) => step.kind === KIND.CHECK)) {
    throw new Error("the `check` job runs no command");
  }

  return steps;
}

/** The Bun version the workflow installs, or null. */
export function bunVersionOf(workflow) {
  const step = workflow.jobs.check.steps.find((item) => item.uses?.startsWith("oven-sh/setup-bun@"));
  return step?.with?.["bun-version"] ?? null;
}

/**
 * One verdict from the step results (`passed`, `failed`, `not run`, `setup`) and
 * the ways this machine differed from a clean checkout on a hosted runner.
 */
export function verdictOf(results, differences) {
  if (results.some((result) => result.status === "failed")) return VERDICT.FAIL;
  if (differences.length > 0) return VERDICT.PARTIAL;
  if (results.some((result) => result.status === "not run")) return VERDICT.PARTIAL;
  return VERDICT.PASS;
}

/**
 * Runs one workflow command the way a hosted runner runs `run:`: bash, stopping
 * at the first failing line, with its output shown as it comes.
 *
 * `command` must come from a file of this repo. It is a shell command line, so
 * nothing from outside (a branch name, an argument, a response) may be put in it.
 *
 * @returns {number} the exit code
 */
export function runStep(command, env) {
  return Bun.spawnSync(["bash", "-e", "-c", command], {
    // Some tools are stricter with it, and a hosted runner always sets it.
    env: { ...process.env, CI: "true", ...env },
    stdio: ["ignore", "inherit", "inherit"]
  }).exitCode;
}

/** The version of the `bun` the steps will call, which need not be the one running now. */
export function bunOnPath() {
  return Bun.spawnSync(["bun", "--version"]).stdout.toString().trim();
}
