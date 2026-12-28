🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](0063-the-npm-registry-is-only-a-reference-and-bun-pins-follow-the-latest-stable-release.id.md)

# ADR-0063 — The npm registry is only a reference, and Bun pins follow the latest stable release

- **Status:** Accepted
- **Date:** 29 December 2026 (proposed and accepted)
- **Decider:** the owner, on 29 December 2026; recorded in the pull request that applies it
- **Extends:** [ADR-0015](0015-runtime-bun-menutup-divergence-keluarga.md) and [ADR-0050](0050-bun-is-this-repos-only-runtime-and-a-gate-finally-says-so.md)

**Documents only.** No code, route, dependency, test or gate changes. The pins are raised in a separate pull request.

## Context

ADR-0015 and ADR-0050 make Bun the only runtime and package manager. Neither says what the npm registry is for, although every install downloads from it. Neither says when a Bun pin should move.

## Decision

1. The npm registry (registry.npmjs.org) is only a reference for package versions and requirements and the source of package files. Node.js and npm are not installed or run; every install and execution uses Bun.
2. Use the latest stable Bun release within the same major; a release that fails the gates is held with a recorded reason, and a major bump is its own decision (internal cross-portfolio standard, DL-042). Version pins move together in one pull request.
3. A minimum-supported floor (`engines.bun`, `>=1.4.0`) is not a pin. It moves only when this repo needs something the older release lacks.

## Consequences

- A new Bun release makes the pins stale until a pull request moves them.
- `tests/versi-toolchain.test.mjs` still checks that the pins agree with each other. **No gate compares them with the latest release**, so point 2 is checked by hand.
- The two-week waiting period of [ADR-0056](0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.md) §8 is written for the accessibility test packages and does not apply to the Bun pins.
