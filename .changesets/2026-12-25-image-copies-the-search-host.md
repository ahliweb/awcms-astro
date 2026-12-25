---
bump: patch
tipe: perbaikan
dampak: publik
---

# Pencarian berfungsi lagi di image Docker

Server membaca host `awcms` yang boleh dihubungi peramban dari `asal-pencarian.json`. `Dockerfile` tidak pernah menyalin berkas itu sejak pencarian ditambahkan di v0.3.0, jadi peramban memblokir setiap pencarian di situs yang berjalan dari image ini. Build dan server tidak melaporkan galat apa pun.

- Image sekarang membawa berkas itu. Formulir buletin dan penghitung kunjungan memakai host yang sama, jadi keduanya ikut pulih di situs yang mengaktifkannya.
- Situs perlu membangun ulang image-nya. Situs turunan dengan `Dockerfile` sendiri perlu menambahkan baris `COPY` untuk `asal-pencarian.json`.
- `bun test` memeriksa bahwa image menyalin setiap berkas yang dibaca server di sebelahnya.
- Panduan deploy menambahkan `connect-src` ke pemeriksaan sesudah deploy.
