---
bump: patch
tipe: dependency
dampak: internal
---

# Override `css-what` ke 8.1.0 untuk menutup tiga advisory moderate

Langkah CI `Audit dependency` (`bun audit --audit-level=low`) gagal karena `css-what@7.0.0` (rantai `astro > svgo > css-select > css-what`) rentan terhadap GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, dan GHSA-9j36-46c5-8qff (rentan di bawah 8.1.0). `svgo` terbaru (4.1.0) masih bergantung pada `css-select ^6` yang meminta `css-what ^7`, jadi tidak ada perbaikan semver-kompatibel di hulu. Keputusan pemilik 2026-12-12: pin `css-what` ke `8.1.0` lewat `overrides`, bukan pengecualian audit.

- `package.json` `overrides` memuat `"css-what": "8.1.0"`; `bun.lock` hanya berubah pada entri `css-what` dan blok overrides.
- Rilis 8.0.0 hanya membuat paket ESM-only; `css-select` 6 dan `svgo` sudah ESM dan hanya memakai `parse`, `isTraversal`, `SelectorType`, `AttributeAction`, dan tipe, yang tetap diekspor.
- Cabut override ini begitu `svgo` atau `css-select` merilis versi yang meminta `css-what ^8.1.0`.
- Tidak ada perubahan keluaran situs atau dependensi runtime aplikasi.
