---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Peta pengetahuan membaca ulang dokumen yang berubah sejak 23 November

`graphify-out/` kini memuat 16 dokumen baru, antara lain ADR-0059 sampai ADR-0061 dan standar validasi masukan, serta isi baru dari 22 dokumen yang berubah. Hitungan berkas basi di `audit:graf` turun dari 39 ke 2 (batasnya 40), jadi PR berikutnya tidak lagi tertahan olehnya. Dua yang tersisa: skill integrasi, yang berubah lagi oleh baris serapan ADR-0199 dari `awcms` setelah graf ini dibuat, dan skill `pengetahuan-ringkas`, yang belum pernah masuk indeks graf.

Dokumen baru dibaca penuh oleh model. Untuk dokumen yang berubah, node lama dipertahankan dan perubahannya diambil dari selisih teksnya.
