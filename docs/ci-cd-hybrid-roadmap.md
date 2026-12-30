🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](ci-cd-hybrid-roadmap.id.md)

# Portable Astro CI/CD and frontend validation

## Metadata

- Version: `v1.2.0`
- Last updated: `2026-12-31`
- Changeset: `The local entrypoint exists; runbook, and what each acceptance item stands on.`
- Type: `reference`

Status: the local entrypoint is implemented, the rest stands as listed in the table below. Tracker: https://github.com/ahliweb/awcms-astro/issues/236. [Bahasa Indonesia](ci-cd-hybrid-roadmap.id.md).

## Runbook: the `Check` job on your machine

```bash
bun install --frozen-lockfile
bunx --bun playwright install chromium   # once, for the browser gate
bun run ci:check
```

`bun run ci:check` reads its commands from the `check` job in `.github/workflows/ci.yml` and runs them in that order, so there is no second list to keep up to date. It stops at the first failure. After the fix, run it again.

A full run leaves a stand-in build in `dist/`, and a hosted runner starts without one. Move that folder away before the next full run, or it ends as PARTIAL.

| Ends as | Exit code | Means |
| --- | --- | --- |
| PASS | 0 | every check of the job ran and passed, on a folder like a clean checkout |
| FAIL | 1 | a check failed, your Bun is not the version CI uses, or the job holds something this script cannot reproduce |
| PARTIAL | 2 | nothing failed, but a check did not run, or the folder differs from a clean checkout: an earlier `dist/`, an env file, site settings in your shell, or a change during the run. This is not a pass |

- `--without-browser` leaves out the browser gate and the tests over its build. Use it on a machine that must not run heavy work. It ends as PARTIAL.
- `--report <file>` writes the commit, whether the tree had uncommitted changes, the SHA-256 of the workflow file, the Bun version, CPU count and memory, and the result and time of each step.
- An action, a key or an expression the script does not know stops the run with its name. Four setup actions and the browser install are known, and are listed as `setup`.
- `audit:serapan` and `audit:rilis` need the network. Without it they skip that part, say so in their output, and still pass, here and in CI. Read their output when you work offline.
- Run it only on code you trust: it executes what the checked-out workflow says.

The required checks on the pull request still decide. This run covers neither the `Build` job, which needs a real content source, nor the security job, whose scanners are installed and verified in its own workflow.

## State of the acceptance items (2026-12-31)

| Item | State |
| --- | --- |
| The same checks locally and hosted | Done for `Check`: one command list, in `ci.yml`. The hosted job runs it step by step, `scripts/ci-check.mjs` runs it locally, proven by `tests/ci-check.test.mjs` |
| Exact SHA, pipeline digest, exit status, resource profile | Done for local runs, in the report file. Hosted runs carry the SHA in GitHub |
| Failure and retry | Done, in `tests/ci-check.test.mjs` |
| Dependency and toolchain pins | Already in place: `bun.lock` with `--frozen-lockfile`, `tests/versi-toolchain.test.mjs`, actions pinned to a commit |
| Secret, SAST and dependency scans | Already in place: `.github/workflows/keamanan.yml` ([ADR-0060](adr/0060-the-security-leg-gains-the-l1-per-ecosystem-layer-and-a-betterleaks-pilot.md)). No scanner added |
| No secret in the published files | Done for the build token: `tests/keluaran-csp.test.mjs`, over the stand-in build in `Check` |
| Threat model and data classification | Partly in place: the data-flow diagrams in [`standar-performa-dan-keamanan.md`](awcms-astro/standar-performa-dan-keamanan.md) ([ADR-0062](adr/0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.md)). A separate threat model is not written |
| Test report | The step results in the report file. No per-test report file is kept, locally or hosted |
| New vulnerabilities, drift | Dependabot, `bun audit` and OSV in CI. Monitoring, incidents and rollback belong to a site that runs, not to this template |
| CSP, headers, caching, accessibility, smoke test | Already in place: `tests/penyaji.test.mjs`, `tests/keluaran-csp.test.mjs`, `bun run test:a11y` |
| Required checks and approval | The ruleset on `main` requires three checks and a pull request. The number of required approvals is zero; changing that is the owner's decision |
| Artifact digest, provenance, promotion, rollback | Not applicable here: this template publishes no artifact and has no environment to deploy to. A derived site decides it |
| Ansible | Not used, and not needed by this repo |

## P1 scope

Reconcile existing Astro/Bun scripts, lint/typecheck, unit tests, static build (`output: "static"`; the Node standalone adapter only serves it), React islands, accessibility, smoke/E2E and security scanning. Retain public hosted runners; use a portable local entrypoint for trusted development. Validate static/SSR outputs, environment contract and caching, reproducible dependency pins, artifact digest and downstream compatibility. Deploy only when applicable under the ADR; do not invent staging or UAT.

## Contract and acceptance

Review AGENTS/ADR, existing issues and pipeline. Use the same canonical entrypoint locally and on hosted CI. Record dependency pins, exit status, resource profile, exact SHA, pipeline digest, test report and artifact digest when applicable. NOT_RUN is not verified. Test failure/retry; required checks must succeed, with applicable human approval, release lock and rollback. This docs PR changes no workflow, host or secret. Update indexes and changelog during implementation.

## Ansible and DevSecOps (2026-12-12 validation)

Ansible is optional for hosting operators, not an Astro runtime dependency. Validate the static build and its served output, CSP/security headers, XSS, dependencies, absence of embedded secrets in bundles, caching of sensitive routes, accessibility and smoke tests. Promote immutable artifacts when applicable; perform operator health checks and rollback.

End-to-end DevSecOps: threat model and data classification, review, secret/SAST/SCA and IaC lint as applicable, pinned dependencies/toolchain, SBOM/provenance/signing according to artifact applicability, negative/integration/security tests, release gate and least-privilege deployment, monitoring/drift/CVE/incident/rollback. Reuse canonical pipelines and existing controls, without redundant scanners. If Ansible is used, the operator uses reviewed roles/inventory and a pinned isolated execution environment. Check mode is not a sandbox; preview credentials are read-only, approval binds plan/target/digest, and PRs cannot supply free-form shell/extra-vars or secrets. Test syntax/lint, second-run idempotence and postconditions. Record exact SHA/toolchain/policy/artifact digest. NOT_RUN is not verified. No runtime change or deployment is made by this document.

## References

- [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [Ansible check mode](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html)
- [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final)
- [SLSA](https://slsa.dev/)

## Changelog

### 2026-12-31 - v1.2.0

- Add the local entrypoint `bun run ci:check`, its runbook, and the state of each acceptance item. No workflow, host, credential or deployment changed.

### 2026-12-12 - v1.1.2

- Correct the SSR/SSG claim: the build is `output: "static"` served by the Node standalone adapter.

### 2026-12-12 - v1.1.1

- Add bilingual documentation in accordance with ADR-0039.

### 2026-12-12 - v1.1.0

- Add DevSecOps/Ansible plan and acceptance criteria.

### 2026-12-12 - v1.0.0

- Baseline roadmap; no runtime change.
