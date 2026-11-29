---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Riset UI event agent untuk admin USER

Melengkapi dokumen riset isu #207: kontrak event MOCK (event bertipe, snapshot dan cursor, replay dan reconnect terbatas, polling sebagai fallback, SSE hanya setelah kontrak diterima), rencana uji (tenant, Origin, reconnect, XSS, aksesibilitas), kasus UX sintetis, matriks bukti dan gap, tautan ke pekerjaan yang ada (#123, `awcms` #1168 dan #1186), serta status rujukan. Semua berstatus usulan; klaim yang belum terverifikasi ditandai.

- Dokumen `docs/openbot-hermes-reference-2026-11-25.md` dan cermin `.id.md` diperbarui ke v0.2.0; path dipertahankan karena dirujuk dari #207.
- Tidak ada perubahan runtime, rute, endpoint, dependency, CI, atau basis data; tidak ada persetujuan gerbang. Isu #207 ditutup saat merge atas keputusan pemilik 2026-11-29 (riset diterima sebagai usulan; implementasi lewat isu baru setelah Gate 9).
