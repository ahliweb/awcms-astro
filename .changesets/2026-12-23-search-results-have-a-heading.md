---
bump: patch
tipe: perbaikan
dampak: publik
---

# Hasil pencarian punya judul sendiri

Pembaca layar menelusuri halaman lewat judulnya. Di halaman pencarian, hasil berada tepat di bawah judul kelompok filter terakhir, misalnya "Kanal", jadi terdengar sebagai bagian dari kelompok itu.

- Di atas hasil sekarang ada judul "Hasil" ("Results" dalam bahasa Inggris). Judul itu hanya tampil selama ada hasil.
- Situs turunan dengan bahasa lain menambah kunci `cari.results.heading` di katalog bahasanya; `bun test` menyebutnya bila terlewat.
- `bun run test:a11y` memeriksa judul mana yang berada di atas hasil pertama, dalam kedua bahasa, dan bahwa judul itu hilang saat tidak ada yang cocok.
