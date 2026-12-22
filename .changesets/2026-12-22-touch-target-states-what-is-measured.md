---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Dokumen desain menulis ukuran target sentuh yang benar-benar ada

`ui-ux-design-system.md` menulis "target sentuh minimal 44px", padahal banyak kontrol lebih kecil dari itu. Angka 44 px adalah kriteria AAA (2.5.5), sedangkan target repo ini AA (2.5.8), yaitu 24 kali 24 px atau cukup jarak di sekeliling target yang lebih kecil.

- Dokumen itu kini menulis lantai AA, tombol terkecil yang terukur (tombol tema, 37 kali 28 px), dan target terkecil dari semuanya (tautan footer setinggi 16 px, lolos lewat jarak).
- Kalimat yang menyebut 2.5.8 "terpenuhi lewat aturan 44px" kini bersandar pada pengukuran itu.
- Tidak ada tampilan yang berubah.
