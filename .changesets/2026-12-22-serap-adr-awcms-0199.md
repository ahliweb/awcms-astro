---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Serap ADR 0199 dari awcms

`awcms` menaikkan image Varnish di depannya dari 7.5 ke seri 9.1 LTS. Vonisnya `diperiksa`: aturan cache di sana tidak berubah dan tetap tidak pernah menyimpan `/api`, satu-satunya yang dibaca build ini, dan situs ini tidak disajikan lewat Varnish. Tanpa baris ini `audit:serapan` menolak setiap PR.
