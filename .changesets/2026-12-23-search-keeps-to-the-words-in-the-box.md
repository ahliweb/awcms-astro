---
bump: patch
tipe: perbaikan
dampak: publik
---

# Pencarian hanya menampilkan jawaban atas kata di kotak

Cacat kecil di halaman pencarian yang terlihat pada koneksi lambat atau putus.

- Jawaban yang datang setelah kotak pencarian dikosongkan tidak lagi muncul di halaman.
- "Muat lebih banyak" hilang selama pencarian baru berjalan. Sebelumnya tombol itu menambahkan hasil kata baru di bawah hasil kata lama.
- Bila "Muat lebih banyak" gagal, tombolnya tetap ada. Pesannya meminta mencoba lagi, dan tombol itulah caranya.
- Kelompok filter yang tidak punya satu pun pilihan yang bisa dibaca tidak lagi tampil sebagai judul kosong.
- Layanan tiruan untuk `bun run test:a11y` sekarang menamai jenis konten dan daftar saran seperti `awcms`, jadi filter "Jenis konten" ikut diperiksa.
