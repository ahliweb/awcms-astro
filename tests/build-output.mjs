import { existsSync } from "node:fs";

/**
 * Whether the tests that read `path` from a build can run.
 *
 * Without a build they skip themselves, and this says so. CI runs them once
 * more after the browser gate has built the site, with REQUIRE_BUILD set: a
 * path that is missing there is a failure, because a skipped test is green too.
 */
export function hasBuild(path, env = process.env) {
  if (existsSync(path)) return true;
  if (env.REQUIRE_BUILD) throw new Error(`REQUIRE_BUILD is set, but ${path} does not exist.`);

  console.log(
    `[build] SKIPPED: the tests that read ${path}, because it does not exist.\n` +
      "        `bun run test:a11y` builds the site with a stand-in awcms, `bun run build` with a real one."
  );
  return false;
}
