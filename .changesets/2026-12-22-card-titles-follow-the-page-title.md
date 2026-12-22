---
bump: patch
tipe: perbaikan
dampak: publik
---

# Judul kartu mengikuti judul halaman

Judul kartu di indeks seksi, arsip kategori, arsip tag, dan halaman 404 adalah `h3` tepat di bawah `h1`, sehingga pembaca layar mendengar satu tingkat yang hilang. Judul itu kini `h2`, dengan tampilan yang sama seperti sebelumnya.

- Judul kartu di indeks seksi, arsip taksonomi, dan halaman 404 menjadi `h2`. Di beranda ia tetap `h3`, di bawah `h2` seksinya.
- `.card-title` kini mengatur jarak atasnya sendiri, jadi tampilannya tidak bergantung pada tag yang dipakai.
- Kasus urutan judul di gerbang peramban kini membuka semua jenis halaman yang didaftarnya dan halaman 404, tidak hanya peta situs.
- Halaman pencarian diukur dan tidak diubah: judul hasilnya `h3` setelah `h2` grup facet, tanpa tingkat yang terlewat.
