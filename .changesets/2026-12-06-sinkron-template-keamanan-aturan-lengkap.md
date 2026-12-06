---
bump: patch
tipe: perbaikan
dampak: internal
---

# Sinkron template leg keamanan: aturan upstream lengkap dan gagal tertutup

Pemindai SAST (`tools/ci/sast/opengrep-scan.ts`) disinkronkan ke versi terbaru standar lintas-portofolio internal. Aturan upstream wajib lengkap dan diverifikasi terhadap manifest SHA256 (`tools/ci/sast/rules.manifest.json`, 212 berkas aturan ditambah LICENSE; hash dihitung setelah CRLF dinormalkan), galat pemuatan aturan menggagalkan leg, dan berkas dipilih lewat `git ls-files -z`.

- `.gitattributes` menandai `tools/ci/sast/rules/**` sebagai `-text` agar checkout tidak mengubah akhir baris aturan.
- Pengambilan basis data OSV di `keamanan.yml` memakai path NUL-terminated.
- `baseline.json` dan `tools/ci/l1/` tidak diubah; nama check wajib dan ruleset tidak berubah.
- Tidak ada perubahan keluaran situs, dependensi runtime, atau pin Bun.
