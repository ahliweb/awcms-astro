---
bump: patch
tipe: perbaikan
dampak: publik
---

# Server menolak metode HTTP yang tidak dipakai

Sebelumnya server menjawab POST, PUT, PATCH, DELETE, dan OPTIONS dengan halaman yang diminta, sama seperti GET. Tidak ada data yang bisa diubah lewat jalan itu, tetapi OWASP ASVS 4.0.3 (14.5.1) meminta server hanya menerima metode yang dipakai.

- Setiap metode selain GET dan HEAD sekarang mendapat 405, dengan header `Allow: GET, HEAD` dan tanpa isi.
- Pembaca tidak merasakan perbedaannya: pencarian, statistik kunjungan, dan buletin mengirim ke `awcms`, bukan ke server ini.
- Situs turunan yang sudah punya rute untuk form atau API sendiri perlu membuka metodenya di `server/penyaji.mjs` sebelum mengambil versi ini.
- Celah 12 di dokumen standar tetap terbuka: yang ditolak tidak dicatat, dan level 1 belum diperiksa seluruhnya.
