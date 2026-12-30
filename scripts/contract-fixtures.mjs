/**
 * The pinned `awcms` contract fixtures this site is tested against (issue #194,
 * `awcms` ADR-0167).
 *
 *   bun run contract:check          the committed copy is what `awcms` published
 *   bun run contract:pin <sha>      move the pin to another `awcms` commit
 *
 * `awcms` publishes a fixture pack and its OpenAPI document at every commit. The
 * two files together are about 4 MB and describe more than 800 operations; this
 * site calls 13. So the repo keeps the pin and the part it uses, and this script
 * is the only thing that writes that part. Do not edit it by hand.
 *
 * `contract:check` downloads both files at the pinned commit, verifies their
 * hashes, cuts the same part again and compares it byte for byte. Without a
 * network it says that it did not run, for the reason given in
 * `scripts/audit-serapan.mjs`. A wrong hash, a missing commit or a hand edit is
 * always a failure.
 *
 * It never follows a branch: a pin is a commit, moved by a reviewed change.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { extractConsumed, serialize, sha256, verifyPack } from "./lib/contract-fixtures.mjs";
import { createReporter } from "./lib/reporter.mjs";

const REPO = "ahliweb/awcms";
const FOLDER = "tests/fixtures/awcms-contract";
const PIN_FILE = `${FOLDER}/pin.json`;
const CONSUMED_FILE = `${FOLDER}/consumed.json`;
const TIMEOUT_MS = 30_000;

class Unreachable extends Error {}

async function download(sha, path) {
  const url = `https://raw.githubusercontent.com/${REPO}/${sha}/${path}`;
  let response;
  let text;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    text = await response.text();
  } catch (error) {
    throw new Unreachable(error.message);
  }
  if (response.status === 429 || response.status >= 500) {
    throw new Unreachable(`HTTP ${response.status}`);
  }
  if (!response.ok) throw new Error(`${path} at ${sha}: HTTP ${response.status}`);
  return text;
}

async function build(sha, pin) {
  const [packText, contractText] = await Promise.all([
    download(sha, "fixtures/api-contract/contract-fixtures.json"),
    download(sha, "openapi/awcms-public-api.openapi.yaml")
  ]);
  const pack = verifyPack(packText, contractText, pin);
  return { pack, text: serialize(extractConsumed(pack, Bun.YAML.parse(contractText))) };
}

const [command, sha] = process.argv.slice(2);

if (command === "--pin") {
  if (!/^[0-9a-f]{40}$/.test(sha ?? "")) {
    console.error("Give the full 40-character commit SHA, not a branch or a tag.");
    process.exit(1);
  }
  const { pack, text } = await build(sha);
  mkdirSync(FOLDER, { recursive: true });
  writeFileSync(CONSUMED_FILE, text);
  writeFileSync(
    PIN_FILE,
    serialize({
      repo: REPO,
      sha,
      contentSha256: pack.contentSha256,
      contractSha256: pack.contractSha256,
      consumedSha256: sha256(text)
    })
  );
  console.log(`Pinned ${REPO}@${sha}. Run \`bun test\` before committing.`);
} else {
  const reporter = createReporter("contract:check");
  const pin = JSON.parse(readFileSync(PIN_FILE, "utf8"));

  try {
    const { text } = await build(pin.sha, pin);
    if (text === readFileSync(CONSUMED_FILE, "utf8")) {
      reporter.note(`matches ${REPO}@${pin.sha}`);
    } else {
      reporter.violation(
        "fixtures",
        CONSUMED_FILE,
        `differs from what ${REPO}@${pin.sha} publishes. Run \`bun run contract:pin ${pin.sha}\`.`
      );
    }
  } catch (error) {
    if (error instanceof Unreachable) {
      reporter.note(`NOT RUN: the pinned files could not be downloaded (${error.message}).`);
    } else {
      reporter.violation("fixtures", PIN_FILE, error.message);
    }
  }
  reporter.finish();
}
