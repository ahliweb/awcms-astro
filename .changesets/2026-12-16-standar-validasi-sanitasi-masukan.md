---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Standar validasi dan sanitasi masukan

Adopsi standar lintas-portofolio internal validasi dan sanitasi masukan (DL-190) sebagai salinan lokal `docs/awcms-astro/input-validation-and-sanitization.md` dengan cermin Indonesia (ADR-0039), satu butir di `AGENTS.md` (dan cermin `AGENTS.id.md`), dan entri di `README.md` dan `docs/awcms-astro/README.md`.

- Tidak ada perubahan kode runtime, rute, dependency, CI, atau basis data. Aturan `set:html` yang lebih ketat di repo ini tetap berlaku.
- Audit celah baca-saja dicatat di isu terpisah; tidak ada perbaikan kode di PR ini.
