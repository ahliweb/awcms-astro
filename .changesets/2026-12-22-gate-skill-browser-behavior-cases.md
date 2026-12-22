---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Skill gerbang menyebut kasus perilaku di gerbang peramban

Skill `awcms-astro-gerbang` masih menggambarkan `bun run test:a11y` sebagai pemeriksaan axe saja. Sejak v0.7.4 berkas yang sama juga menguji perilaku yang tidak bisa dinyatakan axe, jadi run merah di gerbang itu tidak selalu berarti temuan aksesibilitas. Skill kini menyebut jenis kasusnya dan menyuruh membaca nama kasus yang gagal lebih dulu.

- Jenis yang disebut: tampilan saat JavaScript mati, seksi tanpa artikel, keadaan selagi skrip modul masih dimuat, dan urutan judul di peta situs.
