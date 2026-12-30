/**
 * The parts of `scripts/ci-check.mjs`: turn the `check` job of
 * `.github/workflows/ci.yml` into an ordered plan of commands, run one of them,
 * and turn the outcomes into one verdict.
 */

/** What a step is, on a developer's machine. */
export const KIND = {
  /** A command that proves something. */
  CHECK: "check",
  /** Prepares a hosted runner: an action, or a system package install that needs root. */
  SETUP: "setup",
  /** Reads the browser build, or makes it. Left out by `--without-browser`. */
  BROWSER: "browser"
};

export const VERDICT = { PASS: "PASS", FAIL: "FAIL", PARTIAL: "PARTIAL" };

/** PARTIAL is not success: a check that did not run is not verified. */
export const EXIT_CODE = { PASS: 0, FAIL: 1, PARTIAL: 2 };

function kindOf(step) {
  if (!step.run || step.run.includes("playwright install")) return KIND.SETUP;
  if (step.run.includes("test:a11y") || step.env?.REQUIRE_BUILD) return KIND.BROWSER;
  return KIND.CHECK;
}

/**
 * The steps of the `check` job, in order.
 *
 * Throws on a command that only a hosted runner can evaluate. Leaving it out
 * would make the local run pass for something it never did.
 */
export function planFromWorkflow(workflow) {
  const job = workflow?.jobs?.check;
  if (!job?.steps?.length) throw new Error("the workflow has no `check` job with steps");

  const steps = job.steps.map((step) => ({
    name: step.name ?? step.uses ?? step.run,
    run: step.run ?? null,
    env: { ...workflow.env, ...job.env, ...step.env },
    kind: kindOf(step),
    conditional: Boolean(step.if) || Boolean(step["continue-on-error"])
  }));

  for (const step of steps) {
    if (step.kind === KIND.SETUP) continue;
    if (step.conditional || /\$\{\{/.test(step.run + JSON.stringify(step.env))) {
      throw new Error(`"${step.name}" depends on the hosted runner and cannot run here`);
    }
  }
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

/** One verdict from the step results (`passed`, `failed`, `not run`, `setup`). */
export function verdictOf(results) {
  if (results.some((result) => result.status === "failed")) return VERDICT.FAIL;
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
    env: { ...process.env, ...env },
    stdio: ["ignore", "inherit", "inherit"]
  }).exitCode;
}
