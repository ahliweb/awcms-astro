---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Keputusan `awcms` ADR-0205 dibaca

Satu koneksi penyedia diotorisasi untuk satu tujuan, penerbitan atau percakapan, dan tujuan itu menentukan siapa yang boleh membaca tokennya. Build ini tidak memanggil route yang berubah dan tidak memegang token penyedia, jadi tidak ada kode atau konfigurasi yang berubah.

- ADR-0205 masih berstatus Proposed. Baca ulang saat diterima, atau bila admin USER di sini suatu saat menyambungkan akun.
- `audit:serapan` kini menerima `unissued:` di kepala blok untuk nomor yang dilewati `awcms` (0204).
