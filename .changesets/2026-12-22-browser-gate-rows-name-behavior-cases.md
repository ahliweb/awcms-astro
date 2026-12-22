---
bump: patch
tipe: dokumentasi
dampak: internal
---

# README dan skill tinjauan kualitas menyebut kasus perilaku di gerbang peramban

Berkas spesifikasi `bun run test:a11y` memuat kasus perilaku di samping axe, tetapi README dan tabel di skill `aw-ai-quality-review` masih menulis gerbang itu sebagai pemeriksaan axe saja.

- Baris `bun run test:a11y` di README menyebut kasus perilaku itu, dan bahwa run merah tidak selalu berarti temuan axe.
- Tabel "What the gates prove" di skill `aw-ai-quality-review` menyebut kasus perilaku yang ikut dibuktikan dan apa yang tetap tidak dicakup: axe tidak membaca halaman 404 dan halaman token buletin, dan `awcms` tiruan tidak bisa menyajikan keadaan token diterima, tidak valid, dan terlalu banyak percobaan.
- Skill gerbang menulis urutan judul "di setiap jenis halaman", tidak lagi "di peta situs".
