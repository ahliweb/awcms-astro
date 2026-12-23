---
bump: patch
tipe: perbaikan
dampak: publik
---

# Kotak catatan ikut gelap di perangkat gelap tanpa JavaScript

Tanpa JavaScript tidak ada tema yang dipasang, jadi perangkat pembaca yang menentukan. Di perangkat gelap seluruh halaman ikut gelap, kecuali kotak catatan dan kotak peringatan: keduanya tetap berlatar terang.

- Keduanya sekarang memakai warna tema gelap di keadaan itu. Dengan JavaScript, dan di perangkat terang, tidak ada yang berubah.
- `bun run test:a11y` membandingkan warna kedua kotak di perangkat gelap dengan warnanya di tema gelap.
