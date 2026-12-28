🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](0063-the-npm-registry-is-only-a-reference-and-bun-pins-follow-the-latest-stable-release.md)

<!-- i18n-source-hash: sha256:e2601ae30291699d724d0423c3c652f61196519be104f814539550937aa1605e -->

# ADR-0063 — Registry npm hanya rujukan, dan pin Bun mengikuti rilis stabil terbaru

- **Status:** Diterima
- **Tanggal:** 29 Desember 2026 (diusulkan dan diterima)
- **Pengambil keputusan:** pemilik, pada 29 Desember 2026; dicatat di pull request yang menerapkannya
- **Melengkapi:** [ADR-0015](0015-runtime-bun-menutup-divergence-keluarga.id.md) dan [ADR-0050](0050-bun-is-this-repos-only-runtime-and-a-gate-finally-says-so.id.md)

**Hanya dokumen.** Tidak ada kode, rute, dependensi, uji, atau gerbang yang berubah. Pin dinaikkan di pull request terpisah.

## Konteks

ADR-0015 dan ADR-0050 menjadikan Bun satu-satunya runtime dan package manager. Keduanya tidak menyebut untuk apa registry npm, padahal setiap pemasangan mengunduh dari sana. Keduanya juga tidak menyebut kapan pin Bun harus berpindah.

## Keputusan

1. Registry npm (registry.npmjs.org) hanya rujukan versi dan persyaratan paket serta sumber berkas paket. Node.js dan npm tidak dipasang dan tidak dijalankan; setiap pemasangan dan eksekusi memakai Bun.
2. Pakai rilis stabil Bun terbaru dalam major yang sama; rilis yang gagal di gerbang ditahan dengan alasan yang dicatat, dan kenaikan major adalah keputusan tersendiri (standar lintas-portofolio internal, DL-042). Pin versi berpindah bersama-sama dalam satu pull request.
3. Batas bawah yang didukung (`engines.bun`, `>=1.4.0`) bukan pin. Ia berpindah hanya bila repo ini membutuhkan sesuatu yang tidak ada di rilis lama.

## Konsekuensi

- Rilis Bun baru membuat pin basi sampai sebuah pull request memindahkannya.
- `tests/versi-toolchain.test.mjs` tetap memeriksa bahwa pin saling sama. **Tidak ada gerbang yang membandingkannya dengan rilis terbaru**, jadi butir 2 diperiksa dengan tangan.
- Masa tunggu dua minggu di [ADR-0056](0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.id.md) §8 ditulis untuk paket uji aksesibilitas dan tidak berlaku untuk pin Bun.
