---
bump: patch
tipe: perbaikan
dampak: publik
---

# Pencarian yang gagal tidak menyisakan hasil kata sebelumnya

Bila sebuah pencarian gagal, misalnya karena koneksi putus, hasil dan filter dari kata sebelumnya tetap tampil di bawah pesan galat. Itu terbaca sebagai jawaban atas kata yang baru diketik, dan setiap filter di sana mencari kata yang lama lagi.

- Hasil dan filter itu sekarang hilang begitu pencarian baru gagal. Yang tersisa kotak pencarian dan pesan galatnya.
- Bila yang gagal hanya "Muat lebih banyak", hasil di layar tetap ada, karena masih menjawab kata di kotak.
- `bun run test:a11y` memeriksa keduanya.
