---
bump: patch
tipe: perbaikan
dampak: publik
---

# Header tidak lagi menutup kontrol yang fokus dan judul tujuan tautan

Header menempel di semua ukuran layar, bersama baris pengumuman di bawahnya. Di ponsel keduanya memakan 28 sampai 33% layar. Pembaca yang mundur dengan Shift+Tab sering mendarat di kontrol yang tertutup seluruhnya (WCAG 2.4.11), dan tautan di dalam halaman mendarat dengan judulnya di balik header.

- Header hanya menempel mulai lebar 721px dan tinggi 481px. Di ponsel, dan di jendela yang mengecil karena zoom, ia ikut tergulir bersama halaman.
- Di tempat header menempel, peramban menyisakan ruang di bawahnya, jadi kontrol yang difokus dan judul yang dituju tidak mendarat di baliknya. Token `--masthead-clearance` mengatur ruang itu.
- Baris pengumuman (widget `header` dari `awcms`) keluar dari `<header>`, menjadi `<aside>`, dan ikut tergulir di semua ukuran.
- Situs turunan yang menata `.header-wrapper` atau `.widget-baris` dengan CSS sendiri memeriksa tampilannya sekali.
- Gerbang peramban menelusuri empat jenis halaman dengan Tab dan Shift+Tab di dua ukuran layar, dan mengikuti tautan di dalam halaman beranda.
