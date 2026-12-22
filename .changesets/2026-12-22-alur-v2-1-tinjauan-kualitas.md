---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Tinjauan kualitas keluaran wajib untuk tampilan dan teks publik

Repo ini kini mengikuti alur pengembangan v2.1.0, sama dengan `awcms`. Pull request yang mengubah tampilan, teks publik, atau rancangan visual wajib melewati skill `aw-ai-quality-review` dan memuat Delivery record; pull request lain menulis satu baris N/A beserta alasannya ([ADR-0061](../docs/adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md)).

- Tidak ada gerbang yang memeriksanya: catatan itu dibaca manusia.
- Skill ini ikut tersalin ke setiap situs turunan.
