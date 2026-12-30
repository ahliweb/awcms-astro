---
bump: patch
tipe: struktur
dampak: internal
---

# Bidang yang dibaca situs ini dibandingkan dengan kontrak `awcms`

Uji sebelumnya menjawab dengan data tulisan tangan, jadi bidang yang diganti nama di `awcms` tetap hijau di sini. Kini contoh dan skema ketiga belas operasi yang dipanggil diambil dari `awcms` pada satu commit yang dipatok, dan uji gagal dengan menyebut nama bidang yang tidak lagi ada di kontrak.

- `bun run contract:pin <sha>` memindahkan patokan, `bun run contract:check` membuktikan salinannya asli. Yang kedua belum menjadi langkah CI.
- Perubahan `awcms` sesudah commit terpatok baru terlihat saat patokannya dipindahkan.
- Situs turunan yang menambah panggilan ke `awcms` perlu menambah operasinya di `scripts/lib/contract-fixtures.mjs` lalu mematok ulang.
