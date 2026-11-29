---
bump: patch
tipe: dependency
dampak: internal
---

# Dependensi dinaikkan: @astrojs/node, @playwright/test dan @types/bun

`@astrojs/node` ke ^11.1.14, `@playwright/test` ke 1.65.1 (persis) dan `@types/bun` ke ^1.4.5, bersama lockfile-nya. Ini menggantikan pull request otomatis #217, yang gagal di Check karena tabel selisih versi di standar teknis tertinggal dari `package.json`; tabel itu (EN dan ID) kini diperbarui bersama. `@axe-core/playwright` sengaja tetap di 4.14.0: 4.14.1 terbit 24 November 2026, dan ADR-0056 §8 hanya menerima rilis yang sudah berumur dua minggu, jadi ia baru boleh diambil mulai 8 Desember 2026. `@playwright/test` 1.65.1 terbit 13 November dan sudah memenuhi aturan itu.

- Semua kenaikan di dalam rentang yang sama, tanpa major; tidak ada perubahan kode.
