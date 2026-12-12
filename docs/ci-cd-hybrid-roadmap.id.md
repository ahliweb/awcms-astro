🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](ci-cd-hybrid-roadmap.md)

<!-- i18n-source-hash: sha256:9fda053e98470f1ff4b2ec727ad4a48f2372d9c80f0e82bca863082dd8607c63 -->

# Portable CI/CD Astro dan validasi frontend

## Metadata

- Version: `v1.1.2`
- Last updated: `2026-12-12`
- Changeset: `Klaim mode build dikoreksi: keluaran statis disajikan adapter Node; integrasi DevSecOps/Ansible terbatas; dwibahasa.`
- Tipe: `referensi`

Status: usulan implementasi. Pelacak: https://github.com/ahliweb/awcms-astro/issues/236.

[English](ci-cd-hybrid-roadmap.md).

## Lingkup P1

Rekonsiliasi script Astro/Bun, lint/typecheck, unit, build statis (`output: "static"`; adapter Node standalone hanya menyajikannya), React islands, accessibility, smoke/E2E serta security scan. Public hosted runner tetap; entrypoint portabel lokal untuk trusted development. Validasi output static/SSR, environment contract dan cache, reproducible dependency pin, artifact digest dan downstream compatibility. Deploy hanya jika berlaku ADR; tidak membuat staging/UAT fiktif.

## Kontrak dan acceptance

Review AGENTS/ADR, issue dan pipeline; gunakan entrypoint kanonik yang sama di CI lokal dan hosted. Catat dependency pin, exit status, resource profile, exact SHA, pipeline digest, test report dan artifact digest jika relevan. NOT_RUN bukan verified. Test failure/retry; check wajib SUCCESS, approval manusia sesuai kebijakan, release lock dan rollback. Tidak mengubah workflow/host/secret dalam PR docs ini. Update indeks dan changelog.

## Referensi

- [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final)
- [SLSA](https://slsa.dev/)

## Ansible dan DevSecOps (validasi 2026-12-12)

Ansible opsional pada operator hosting, bukan runtime Astro. Validasi build statis dan hasil sajinya, CSP/security headers, XSS, dependency, secret tidak tertanam di bundle, caching sensitive route, accessibility dan smoke test. Promote immutable artifact bila applicable; operator health check dan rollback.

DevSecOps end-to-end: threat model/data classification, review, secret/SAST/SCA dan IaC lint sesuai ekosistem, pin dependency/toolchain, SBOM/provenance/signing sesuai artifact, negative/integration/security test, release gate dan least privilege deployment, monitoring/drift/CVE/incident/rollback. Reuse pipeline kanonik dan kontrol existing; tidak menambah scanner redundan. Jika memakai Ansible, operator memakai reviewed role/inventory dan pinned isolated EE; check mode bukan sandbox, preview credential read-only, approval bound to plan/target/digest, no free-form shell/extra-vars, no secrets from PR. Uji syntax/lint, idempotence dua run dan postcondition. Bukti exact SHA/toolchain/policy/artifact digest, NOT_RUN bukan verified. Tidak ada runtime atau deployment lewat dokumen ini.

Referensi: [Ansible check mode](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html), [SSDF](https://csrc.nist.gov/pubs/sp/800/218/final), [SLSA](https://slsa.dev/).

## Changelog

### 2026-12-12 - v1.1.2

- Koreksi klaim SSR/SSG: build adalah `output: "static"` yang disajikan adapter Node standalone.

### 2026-12-12 - v1.1.1

- Lengkapi pasangan bahasa sesuai ADR-0039.

### 2026-12-12 - v1.1.0

- Rencana DevSecOps/Ansible dan acceptance criteria.

### 2026-12-12 - v1.0.0

- Baseline roadmap; belum ada perubahan runtime.
