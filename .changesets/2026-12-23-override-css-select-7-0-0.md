---
bump: patch
tipe: dependency
dampak: internal
---

# Override `css-select` ke 7.0.0 untuk menutup enam advisory `domutils`

Dua gerbang wajib gagal di semua PR sejak enam advisory `domutils` terbit pada 22 Desember 2026: `bun audit --audit-level=low` di `Check` dan osv-scanner di gerbang L1. `domutils@3.2.2` masuk lewat rantai `astro > svgo > css-select > domutils`, dan perbaikannya hanya ada di 4.1.0. `svgo` terbaru (4.1.0) masih meminta `css-select ^6`, jadi tidak ada perbaikan semver-kompatibel di hulu. Keputusan pemilik 2026-12-23: naikkan `css-select` lewat `overrides`, bukan pengecualian audit.

- Advisory yang ditutup: GHSA-42h4-gpjh-8xhf dan GHSA-67qx-9g9r-35qr (high), GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, dan GHSA-pvqx-4ghw-x6gp (moderate).
- `css-select` 7 meminta `domutils ^4.0.2`, sehingga lockfile memasang `domutils` 4.1.2 beserta versi mayor baru `domhandler`, `dom-serializer`, `domelementtype`, `entities`, `nth-check`, dan `boolbase`. Tidak ada paket lain yang berubah.
- `svgo` hanya memakai `is`, `selectAll`, dan `selectOne` dari `css-select`, dan ketiganya tetap diekspor. Keluaran `svgo` atas 21 contoh sama persis sebelum dan sesudahnya.
- Cabut override ini begitu ada rilis `svgo` yang meminta `css-select ^7`.
- Tidak ada perubahan keluaran situs: 51 berkas hasil build sama persis dengan dan tanpa override. Astro hanya memuat `svgo` bila sebuah situs menyalakan pengoptimal SVG-nya, dan template ini tidak menyalakannya.
