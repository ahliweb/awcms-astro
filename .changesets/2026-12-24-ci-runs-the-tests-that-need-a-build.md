---
bump: patch
tipe: perbaikan
dampak: internal
---

# CI menjalankan tes yang membaca hasil build

Sembilan belas tes memeriksa hasil build: servernya, CSP halamannya, dan panel preferensi baca. Di CI repo template mereka selalu melewati diri, karena saat itu belum ada build. Cacat seperti HSTS yang hilang dari artefak pada 14 Agustus 2026 karena itu tidak akan terlihat di CI.

- CI sekarang menjalankannya sesudah uji peramban, di atas situs tiruan yang baru dibangunnya.
- Di sana, tes yang tidak menemukan hasil build gagal, bukan melewati diri.
- Halaman dan host situs sungguhan tetap hanya diuji di CI dan build image situs itu.
