---
bump: patch
tipe: perbaikan
dampak: publik
---

# Ujung daftar berpaginasi terbaca, dan axe membaca semua jenis halaman

Di halaman pertama dan terakhir sebuah daftar, "← Sebelumnya" atau "Berikutnya →" yang tidak berlaku tampil pudar sampai sulit dibaca, di tema terang dan gelap.

- Teks itu sekarang memakai warna teks redup situs dan tanpa garis tepi, jadi terbaca dan tidak menyerupai tombol. Letaknya tidak berubah.
- `bun run test:a11y` sekarang juga membuka halaman 404, dua halaman tautan buletin beserta setiap jawabannya, halaman kedua sebuah daftar, dan pencarian bahasa Inggris. Cacat di atas ditemukan oleh tambahan ini.
