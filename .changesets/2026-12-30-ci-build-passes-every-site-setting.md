---
bump: patch
tipe: perbaikan
dampak: internal
---

# Job `Build` di CI menerima semua setelan situs

Job itu tidak meneruskan `SITE_POSTS_PER_PAGE`, `SITE_BEACON_TENANT_CODE`, dan `SITE_NEWSLETTER`, jadi CI memeriksa situs tanpa formulir buletin dan penghitung kunjungan, dengan 12 artikel per halaman, walaupun image yang dipasang berbeda.

- Situs yang memakai setelan itu perlu mengisinya juga di repository variables GitHub. Bila kosong, hasil CI tidak berubah.
- `bun test` memeriksa bahwa setiap setelan `SITE_*` di `.env.example` sampai ke job `Build`.
