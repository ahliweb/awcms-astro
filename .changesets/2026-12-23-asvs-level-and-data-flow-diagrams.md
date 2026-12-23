---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Target level ASVS dan diagram alur data

Pemilik memilih targetnya (ADR-0062): halaman publik menargetkan OWASP ASVS 4.0.3 level 1, dan halaman yang meminta orang masuk menargetkan level 2.

- `standar-performa-dan-keamanan.md` kini menggambar alur datanya: apa yang lewat dari satu pihak ke pihak lain, dan siapa yang memeriksanya.
- Celah 12 dibuka di dokumen yang sama. Belum ada yang memeriksa level 1 per persyaratan, dan dua persyaratan diketahui belum terpenuhi: HSTS tidak mencakup subdomain, dan server menjawab setiap metode HTTP dengan halamannya.
- Ringkasan di dokumen lain tidak lagi menyebut jumlah celah, karena angka itu sudah pernah basi.
