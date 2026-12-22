---
bump: patch
tipe: perbaikan
dampak: publik
---

# Tombol yang tidak berfungsi disembunyikan, dan seksi kosong memberi tahu pembaca

Tanpa JavaScript, tombol ganti tema dan tombol salin tautan tetap tampil padahal tidak berbuat apa-apa. Seksi yang belum punya artikel menampilkan halaman kosong tanpa penjelasan, dan di peta situs tampil sebagai judul dengan daftar kosong.

- Kedua tombol kini hanya tampil bila JavaScript jalan. Dengan JavaScript tidak ada yang berubah: keduanya ada sejak halaman pertama terlukis, jadi tidak ada yang bergeser.
- Seksi tanpa artikel menampilkan "Belum ada artikel di bagian ini." (Inggris: "There are no articles in this section yet.") di halaman seksinya dan di peta situs, dari kunci katalog baru `tab.empty`. Situs yang menambah locale sendiri perlu menerjemahkannya.
- `bun run test:a11y` kini membuka halaman seksi kosong, membuka empat halaman dengan JavaScript mati, dan memeriksa bahwa kotak bagikan tidak bertambah tinggi saat skripnya datang terlambat.
