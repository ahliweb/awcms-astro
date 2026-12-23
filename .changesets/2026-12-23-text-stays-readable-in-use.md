---
bump: patch
tipe: perbaikan
dampak: publik
---

# Teks tetap terbaca saat kontrol difokus atau di bawah kursor

Teks putih di tautan lompat, ajakan artikel sorotan, dan tombol berbagi hanya mencapai 1,98 sampai 4,23∶1 saat difokus atau di bawah kursor. WCAG 2.2 AA (kriteria 1.4.3) meminta 4,5∶1. Tanggal dan nama kanal di panel "Terbaru" di beranda juga bisa turun sampai 2,88∶1. Gerbang tetap hijau: ia hanya membaca halaman yang tidak sedang dipakai, dan axe tidak bisa menilai teks di banner.

- Tautan lompat, ajakan artikel sorotan, dan tombol salin tautan memakai pasangan warna tombol preferensi baca: 5,67∶1 di tema terang dan 11,65∶1 di tema gelap.
- Tombol berbagi tetap memakai warna tiap layanan. Teksnya gelap di WhatsApp (9,00∶1) dan Telegram (6,45∶1), putih di Facebook (4,82∶1) dan X. Biru Facebook menjadi `#0866ff`, warna mereknya yang sekarang.
- Panel "Terbaru" mendapat lapisan gelap sebagai ganti lapisan terang. Teksnya paling rendah 4,79∶1, berapa pun lebar layar atau jumlah artikelnya.
- Pesan "Tautan disalin" dan kolom sumber di tabel biaya memakai `--text-secondary`.
- `bun run test:a11y` memeriksa teks setiap jenis kontrol saat difokus dan di bawah kursor, di kedua tema, dan membaca teks banner beranda dari piksel.
- Situs turunan yang menambah kanal berbagi menulis `--share-color` dan `--share-text` untuk kanal itu.
