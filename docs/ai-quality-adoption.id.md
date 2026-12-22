🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](ai-quality-adoption.md)

<!-- i18n-source-hash: sha256:3705edb1ffb5da7d0d81005d02efe6b0986096eb6c7beea9be53c9f2a1766c0b -->

# Kualitas keluaran AI dan adopsi konsep eksternal

## Kendali dokumen

- **Version:** v0.2.0
- **Date:** 2026-12-22
- **Status:** Mengikat untuk skill `aw-ai-quality-review` ([ADR-0061](adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.id.md)). Selebihnya panduan tidak mengikat.
- **Owning issue:** [#240](https://github.com/ahliweb/awcms-astro/issues/240)

## Cakupan dan status

Cakupan: templat keluarga AWCMS untuk situs publik statis di Astro (`output: 'static'`) dengan `ahliweb/awcms` sebagai backend konten; permukaan admin USER hanya bila sebuah situs menyatakannya. Rute `prerender = false` apa pun berada di luar cakupan ini dan memerlukan ADR.

Aturan yang mengikat di repositori ini hanya berasal dari ADR dan `AGENTS.md`. Sejak [ADR-0061](adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.id.md) satu prosedur mengikat: skill [`aw-ai-quality-review`](../.claude/skills/aw-ai-quality-review/SKILL.id.md) wajib di langkah 4, 11.1, dan 12 untuk pekerjaan yang membuat atau mengubah tampilan, teks publik, atau rancangan visual. Selebihnya di sini panduan tidak mengikat: ia tidak mengubah aturan lain, tidak menambah check wajib, dan tidak mengimpor kode, dependensi, skrip, maupun perilaku runtime. Skill di `.claude/skills/` adalah prosedur, bukan pemberian izin; dokumen ini adalah profil penerapan lokal dan bukan registri skill maupun pemberian izin.

## Pemeriksaan yang berlaku

Tinjau halaman Astro statis, interaksi island, formulir, dan struktur konten; uji kondisi kosong, galat, dan memuat, penggunaan keyboard, tata letak seluler, dan aksi nyata. Untuk konten, verifikasi klaim dan pertahanan XSS rich text.

- Sebelum bekerja: identifikasi tugas, bukti, desain dan arsitektur yang ada. Untuk UI tanpa arah yang disetujui, tandai hasilnya sebagai draf; jangan memaksakan aturan visual generik atau memperkenalkan stack alternatif. Pertahankan token desain yang ada.
- Untuk UI dan teks yang berlaku: verifikasi perilaku nyata, konten yang jujur, hierarki visual yang bermakna, penggunaan keyboard dan aksesibilitas, serta tata letak responsif. Untuk komentar kode, pertahankan alasan, invarian, pemberitahuan hukum, dan batasan keselamatan; jangan mengubah kode eksekusi dalam tinjauan komentar saja.
- Untuk analisis rujukan, pakai pola abstrak dan aset orisinal; jangan meniru ekspresi yang dilindungi. Tidak ada data eksternal, komputasi berbayar, atau installer vendor yang belum disetujui.
- Ekspektasi performa dan keamanan sudah punya rumahnya: lihat [standar-performa-dan-keamanan.md](awcms-astro/standar-performa-dan-keamanan.md) dan [bukti desain dan spesifikasi berbantuan AI](research-ai-assisted-design-evidence-2026-11-28.id.md). Catatan ini tidak mengulangnya.

## Laporan bukti

Untuk pekerjaan tampilan, teks publik, dan prototipe laporannya wajib, dan bentuknya adalah Delivery record milik skill. Untuk pemeriksaan lain di sini ia tetap disarankan: laporkan PASS, FAIL, NOT RUN, atau N/A per pemeriksaan yang berlaku, beserta persyaratan, perintah atau artefak, lingkungan, tingkat keparahan, dan perbaikannya. N/A disertai alasan. Jalankan check milik repositori serta uji visual, aksesibilitas, atau keamanan yang relevan; jangan melemahkan check yang ada. Dokumen ini tidak mengubah check wajib, gerbang, maupun ADR apa pun. Perubahan docs ini belum menjalankan uji produk. Implementasi di masa depan tetap tunduk pada alur 18 langkah di `AGENTS.md` (gerbang 9 dan gerbang 15 bila berlaku) dan ruleset repositori.

## Rujukan publik dan lisensi

Adopsi hanya pada tingkat konsep: tidak ada kode, berkas skill, aturan, atau aset yang diimpor atau disalin. Skill `aw-ai-quality-review` ditulis untuk repo ini dari standar lintas-portofolio internal, dan konsepnya dibaca dari Anti-Slop pada revisi `823aa67efe89`.

- [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop): MIT, Copyright (c) 2026 Miqdad Badjuber; tujuh skill dibaca hanya untuk konsep.
- [Repositori publik](https://github.com/davidalfasunarna?tab=repositories) penulisnya ditinjau hanya sebagai konsep. `3d-engineering-video-claude-skills` berlisensi GPL-3.0 dan tidak diimpor. `azure-node-js-hands-on`, `big-data-ibm-watson`, `trail-backend`, `trail-backend-mvc`, dan `universalcoco` tidak memiliki berkas lisensi dan tidak memberi hak menyalin, sehingga tidak ada yang dipakai ulang. `social-media` (MIT) dikutip hanya sebagai rujukan konsep. `http-deep-linking` kosong.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) dan [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) bila berlaku.
- Setiap impor berikutnya memerlukan ADR dan issue tersendiri, revisi yang dipin, audit lisensi dan dependensi, pemberitahuan yang dipertahankan, dan provenance yang dicatat. Untuk skill itu, ADR-0061 memenuhi syaratnya: revisinya dipin, pemberitahuan MIT dipertahankan, dan tidak ada kode untuk diaudit.
