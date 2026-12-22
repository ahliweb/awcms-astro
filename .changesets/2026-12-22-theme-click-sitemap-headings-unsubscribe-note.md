---
bump: patch
tipe: perbaikan
dampak: publik
---

# Tombol tema menjawab klik sejak awal, judul peta situs berurutan, dan catatan berhenti berlangganan

Tiga cacat kecil yang ditemukan saat meninjau v0.7.4, masing-masing dengan ujinya di gerbang peramban.

- **Tombol tema** terlihat sejak paint pertama, tetapi baru menjawab klik setelah semua skrip modul halaman selesai dimuat. Pada koneksi lambat itu berarti tombol yang tampak dan diam. Kliknya kini ditangani satu listener di `document` yang dipasang di `<head>`.
- **Peta situs** menulis judul seksinya sebagai `h3` tepat di bawah `h1`, sehingga pembaca layar mendengar satu tingkat yang hilang. Judul itu kini `h2` dengan ukuran yang sama seperti sebelumnya.
- **Halaman berhenti berlangganan** menulis "Berlangganan membutuhkan JavaScript" saat JavaScript mati. Kalimatnya kini menyebut berhenti berlangganan; halaman konfirmasi tidak berubah.
