---
bump: patch
tipe: perbaikan
dampak: internal
---

# Turunkan temuan non-pemblokir lapis L1

Menurunkan sebelas temuan non-pemblokir zizmor dan hadolint dari uji adopsi L1 (isu 226). Kedua `actions/checkout` di `ci.yml` memakai `persist-credentials: false` (tidak ada langkah yang memakai kredensial git). Ekspresi `vars.*` di blok `run` pada `ci.yml` dan `rebuild.yml` dipindah ke `env:`. Di `Dockerfile`, `HEALTHCHECK CMD` memakai notasi JSON (`sh -c`, perintah sama), sedangkan DL3064, DL3059, dan DL3066 diberi `hadolint ignore` beralasan tertulis karena mengubahnya berarti mengubah perilaku build atau menebak uid.

- Tidak ada perubahan keluaran situs, dependensi, atau tag image.
- Hadolint, zizmor, dan actionlint terpin dijalankan lokal: hadolint dan zizmor tanpa temuan.
