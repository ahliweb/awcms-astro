---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Riset egress BFF bersama dan kontrak klien 429

Catatan riset isu #214: spesifikasi dan rencana uji untuk kelak, bila situs menyatakan permukaan terautentikasi, agar BFF dengan egress bersama tidak membuat pengguna saling terkena pembatasan laju di hulu. Berstatus usulan. Dokumen EN dengan cermin Indonesia (ADR-0039); rujukan primer diperiksa dengan membuka halamannya dan yang tidak terbaca ditandai belum terverifikasi saat pengambilalihan.

- Dokumen baru `docs/research/bff-shared-egress-rate-limit-429-2026-11-29.md` dan cermin `.id.md`: identitas layanan dan sesi yang diverifikasi hulu tanpa meneruskan header klien, kontrak 429 dengan `Retry-After`, jitter dan retry terbatas, idempotensi, beda 429 dan 503, `no-store`, UX penolakan aksesibel, rencana uji sintetis, dan status per butir.
- Tidak ada perubahan kode runtime, rute, dependensi, CI, atau basis data; profil statis tidak berubah dan tidak ada folder backend atau SSR baru. Tidak ada uji yang dijalankan atau diklaim, dan tidak ada keputusan gerbang. Isu #214 ditutup saat merge atas keputusan pemilik 2026-11-29 (riset diterima sebagai usulan; implementasi lewat isu baru setelah Gate 9).
