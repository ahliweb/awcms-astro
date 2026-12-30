---
bump: patch
tipe: struktur
dampak: internal
---

# Job `Check` bisa dijalankan di mesin sendiri dengan satu perintah

`bun run ci:check` membaca perintahnya langsung dari `.github/workflows/ci.yml`, jadi langkah yang ditambahkan ke CI ikut berjalan di sini tanpa daftar kedua.

- `--without-browser` melewati bagian yang berat dan berakhir PARTIAL, bukan lulus.
- `--report <berkas>` mencatat commit, hash workflow, versi Bun, dan hasil tiap langkah.
- Check wajib di pull request tetap yang menentukan. Tidak ada workflow yang berubah.
