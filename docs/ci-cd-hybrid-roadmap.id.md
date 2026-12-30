🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](ci-cd-hybrid-roadmap.md)

<!-- i18n-source-hash: sha256:7d4bb6da543cad8d1f84931cffa9b16c85d9f8e9f20a270f7923585f37ad8406 -->

# Portable CI/CD Astro dan validasi frontend

## Metadata

- Version: `v1.2.0`
- Last updated: `2026-12-31`
- Changeset: `Entrypoint lokal tersedia; runbook, dan dasar tiap butir acceptance.`
- Tipe: `referensi`

Status: entrypoint lokal sudah diimplementasikan, sisanya sesuai tabel di bawah. Pelacak: https://github.com/ahliweb/awcms-astro/issues/236.

[English](ci-cd-hybrid-roadmap.md).

## Runbook: job `Check` di mesin Anda

```bash
bun install --frozen-lockfile
bunx --bun playwright install chromium   # sekali saja, untuk gerbang peramban
bun run ci:check
```

`bun run ci:check` membaca perintahnya dari job `check` di `.github/workflows/ci.yml` dan menjalankannya dengan urutan itu, jadi tidak ada daftar kedua yang harus dijaga. Ia berhenti pada kegagalan pertama. Setelah diperbaiki, jalankan lagi.

Run penuh meninggalkan build tiruan di `dist/`, sedangkan runner GitHub mulai tanpanya. Pindahkan folder itu sebelum run penuh berikutnya, atau hasilnya PARTIAL.

| Berakhir | Kode keluar | Artinya |
| --- | --- | --- |
| PASS | 0 | semua pemeriksaan job itu berjalan dan lulus, di folder yang sama dengan checkout bersih |
| FAIL | 1 | ada pemeriksaan yang gagal, versi Bun Anda berbeda dari CI, atau job itu memuat sesuatu yang tidak bisa ditiru skrip ini |
| PARTIAL | 2 | tidak ada yang gagal, tetapi ada pemeriksaan yang tidak berjalan, atau foldernya berbeda dari checkout bersih: `dist/` lama, berkas env, setelan situs di shell Anda, atau perubahan selama run. Ini bukan lulus |

- `--without-browser` melewati gerbang peramban dan uji atas hasil build-nya. Pakai di mesin yang tidak boleh menjalankan pekerjaan berat. Hasilnya PARTIAL.
- `--report <berkas>` menulis commit, ada tidaknya perubahan yang belum di-commit, SHA-256 berkas workflow, versi Bun, jumlah CPU dan memori, serta hasil dan waktu tiap langkah.
- Action, kunci, atau ekspresi yang tidak dikenal skrip menghentikan run dengan menyebut namanya. Empat action penyiapan dan pemasangan peramban dikenal, dan ditampilkan sebagai `setup`.
- `audit:serapan` dan `audit:rilis` butuh jaringan. Tanpa jaringan keduanya melewati bagian itu, mengatakannya di keluarannya, dan tetap lulus, di sini maupun di CI. Baca keluarannya bila Anda bekerja luring.
- Jalankan hanya pada kode yang Anda percaya: ia mengeksekusi isi workflow yang sedang di-checkout.

Check wajib di pull request tetap yang menentukan. Run ini tidak mencakup job `Build`, yang butuh sumber konten nyata, dan tidak mencakup job keamanan, yang pemindainya dipasang dan diverifikasi di workflow-nya sendiri.

## Keadaan butir acceptance (2026-12-31)

| Butir | Keadaan |
| --- | --- |
| Pemeriksaan yang sama, lokal dan hosted | Selesai untuk `Check`: satu daftar perintah, di `ci.yml`. Job hosted menjalankannya langkah demi langkah, `scripts/ci-check.mjs` menjalankannya secara lokal, dibuktikan `tests/ci-check.test.mjs` |
| SHA persis, digest pipeline, exit status, profil sumber daya | Selesai untuk run lokal, di berkas laporan. Run hosted membawa SHA-nya di GitHub |
| Gagal dan ulang | Selesai, di `tests/ci-check.test.mjs` |
| Pin dependency dan toolchain | Sudah ada: `bun.lock` dengan `--frozen-lockfile`, `tests/versi-toolchain.test.mjs`, action dipin ke commit |
| Pemindaian rahasia, SAST, dan dependency | Sudah ada: `.github/workflows/keamanan.yml` ([ADR-0060](adr/0060-the-security-leg-gains-the-l1-per-ecosystem-layer-and-a-betterleaks-pilot.id.md)). Tidak ada pemindai baru |
| Tidak ada rahasia di berkas yang diterbitkan | Selesai untuk token build: `tests/keluaran-csp.test.mjs`, atas build tiruan di `Check` |
| Threat model dan klasifikasi data | Ada sebagian: diagram aliran data di [`standar-performa-dan-keamanan.md`](awcms-astro/standar-performa-dan-keamanan.id.md) ([ADR-0062](adr/0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.id.md)). Threat model tersendiri belum ditulis |
| Laporan uji | Hasil tiap langkah di berkas laporan. Tidak ada berkas laporan per uji, lokal maupun hosted |
| Kerentanan baru, drift | Dependabot, `bun audit`, dan OSV di CI. Pemantauan, insiden, dan rollback milik situs yang berjalan, bukan template ini |
| CSP, header, caching, aksesibilitas, smoke test | Sudah ada: `tests/penyaji.test.mjs`, `tests/keluaran-csp.test.mjs`, `bun run test:a11y` |
| Check wajib dan persetujuan | Ruleset `main` mewajibkan tiga check dan pull request. Jumlah persetujuan yang diwajibkan nol; mengubahnya adalah keputusan pemilik |
| Digest artefak, provenance, promosi, rollback | Tidak berlaku di sini: template ini tidak menerbitkan artefak dan tidak punya lingkungan deploy. Situs turunan yang memutuskannya |
| Ansible | Tidak dipakai, dan tidak dibutuhkan repo ini |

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

### 2026-12-31 - v1.2.0

- Menambah entrypoint lokal `bun run ci:check`, runbook-nya, dan keadaan tiap butir acceptance. Tidak ada workflow, host, kredensial, atau deployment yang berubah.

### 2026-12-12 - v1.1.2

- Koreksi klaim SSR/SSG: build adalah `output: "static"` yang disajikan adapter Node standalone.

### 2026-12-12 - v1.1.1

- Lengkapi pasangan bahasa sesuai ADR-0039.

### 2026-12-12 - v1.1.0

- Rencana DevSecOps/Ansible dan acceptance criteria.

### 2026-12-12 - v1.0.0

- Baseline roadmap; belum ada perubahan runtime.
