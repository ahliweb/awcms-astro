---
bump: patch
tipe: perbaikan
dampak: internal
---

# Gerbang graf tidak lagi menghitung aturan pemindai salinan pihak ketiga

`audit:graf` membatasi 40 berkas yang berubah sejak graf dibangun, dan `main` hampir menyentuhnya. Delapan di antaranya aturan pemindai keamanan salinan pihak ketiga beserta catatan asalnya, yang tidak pernah masuk graf. Kedelapannya kini di luar hitungan, dan batas 40 tidak berubah.

- Aturan yang ditulis repo ini sendiri di `tools/ci/sast/rules/lokal/` tetap dihitung.
