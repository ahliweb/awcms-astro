---
bump: patch
tipe: perbaikan
dampak: publik
---

# Tiga setelan situs sampai ke build image Docker

`Dockerfile` tidak mendeklarasikan `SITE_NEWSLETTER`, `SITE_BEACON_TENANT_CODE`, dan `SITE_POSTS_PER_PAGE`. Dengan `docker build` biasa nilainya diabaikan tanpa membuat build gagal: formulir buletin tidak terbit, penghitung kunjungan tidak menyala, dan jumlah artikel per halaman tetap 12.

- Ketiganya sekarang sampai ke build. Situs yang tidak mengisinya tidak berubah.
- Situs yang sudah mengisinya perlu memeriksa nilainya sebelum membangun ulang, karena setelan itu bisa mulai berlaku.
- `bun test` memeriksa bahwa setiap setelan `SITE_*` di `.env.example` sampai ke build image.
- Panduan deploy mencantumkan setelan buletin dan penghitung kunjungan.
