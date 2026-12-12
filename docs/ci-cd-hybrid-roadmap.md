🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](ci-cd-hybrid-roadmap.id.md)

# Portable Astro CI/CD and frontend validation

## Metadata

- Version: `v1.1.2`
- Last updated: `2026-12-12`
- Changeset: `Correct the build-mode claim to static output served by the Node adapter; DevSecOps and scoped Ansible integration; bilingual.`
- Type: `reference`

Status: proposed implementation. Tracker: https://github.com/ahliweb/awcms-astro/issues/236. [Bahasa Indonesia](ci-cd-hybrid-roadmap.id.md).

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

### 2026-12-12 - v1.1.2

- Correct the SSR/SSG claim: the build is `output: "static"` served by the Node standalone adapter.

### 2026-12-12 - v1.1.1

- Add bilingual documentation in accordance with ADR-0039.

### 2026-12-12 - v1.1.0

- Add DevSecOps/Ansible plan and acceptance criteria.

### 2026-12-12 - v1.0.0

- Baseline roadmap; no runtime change.
