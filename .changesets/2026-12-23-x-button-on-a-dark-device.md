---
bump: patch
tipe: perbaikan
dampak: publik
---

# Tombol X tetap terlihat di perangkat gelap tanpa JavaScript

Di bawah penunjuk, tombol berbagi X berlatar hitam di halaman yang juga gelap bila JavaScript mati. Aturan yang membuatnya terang hanya mengikuti atribut yang dipasang skrip tema.

- Tombol itu sekarang memakai warna teks dan latar tema, jadi benar di kedua jalan menuju tema gelap. Di tema terang latarnya menjadi `--text-primary` (`#0f172a`), sebelumnya hitam penuh.
- Beberapa deklarasi CSS di kepala halaman yang selalu kalah dari aturan sesudahnya dihapus. Tampilannya tidak berubah.
