---
bump: patch
tipe: perbaikan
dampak: internal
---

# Lapis L1 per ekosistem dan pilot Betterleaks di leg keamanan

Leg keamanan (`.github/workflows/keamanan.yml`) memperoleh lapis L1 dari standar lintas-portofolio internal DL-122, di dalam job wajib yang sama: OSV-Scanner offline atas `bun.lock`, zizmor dan actionlint atas workflow, hadolint atas `Dockerfile`, semuanya terpin SHA256 dan diverifikasi tanda tangan atau provenance bila rilisnya menyediakan. Gerbang hanya memblokir temuan baru; baseline hanya menyusut dan pengecualian bertanggal dibatasi 7, 30, 90 hari. OpenGrep kini diverifikasi tanda tangan cosign-nya. Alasan dan batasnya ada di ADR-0060 (Proposed).

- Job baru `keamanan / pilot-betterleaks` hanya informasional: bukan check wajib, verifikasi aktif mati, nilai rahasia disamarkan; gitleaks tetap satu-satunya gerbang rahasia.
- Nama check wajib `keamanan / sast-rahasia-dependensi` tidak berubah; ruleset tidak diubah.
- Tidak ada perubahan keluaran situs, dependensi runtime, atau pin Bun.
