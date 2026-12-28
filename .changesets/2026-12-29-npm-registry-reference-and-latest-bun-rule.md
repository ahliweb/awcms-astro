---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Aturan registry npm dan rilis Bun terbaru

ADR-0063 dan `AGENTS.md` menyatakan bahwa registry npm hanya rujukan dan sumber berkas paket, Node.js dan npm tidak dipasang atau dijalankan, dan pin Bun mengikuti rilis stabil terbaru dalam major yang sama, lewat satu pull request. ADR-0015 dan ADR-0050 belum menyebut keduanya. `engines.bun` `>=1.4.0` tetap.
