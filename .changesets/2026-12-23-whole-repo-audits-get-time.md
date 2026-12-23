---
bump: patch
tipe: perbaikan
dampak: internal
---

# `bun test` tidak lagi gagal palsu di mesin yang penuh

Lima uji menjalankan sebuah audit atas seluruh repo, dan memakai batas bawaan Bun, 5 detik. Di mesin yang longgar satu audit selesai jauh di bawah satu detik. Di mesin yang penuh satu di antaranya dihentikan di detik kelima, dan `bun test` merah tanpa ada yang salah.

- Kelima uji itu sekarang punya batas 60 detik. Uji lain tetap memakai batas bawaan.
