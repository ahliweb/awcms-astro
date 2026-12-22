---
bump: patch
tipe: perbaikan
dampak: publik
---

# Beacon kunjungan tidak lagi mengirim kueri URL

Situs yang menyatakan beacon mengirim alamat halaman lengkap ke `awcms`, termasuk kuerinya. Di `/newsletter/confirm` dan `/newsletter/unsubscribe` kueri itu berisi token sekali pakai, dan di `/cari/` berisi kata yang diketik pembaca. Halaman yang dibuka sesudahnya mengirim alamat yang sama lagi sebagai perujuk.

- Beacon kini hanya mengirim path halaman dan origin perujuk. `awcms` sudah membuang token sebelum menyimpan, jadi ini menutup pengirimannya, bukan kebocoran yang tersimpan.
- Parameter `utm_*` ikut tidak terkirim, sehingga kunjungan dari kampanye tidak lagi tercatat terpisah.
- Situs yang tidak menyatakan beacon tidak terpengaruh.
