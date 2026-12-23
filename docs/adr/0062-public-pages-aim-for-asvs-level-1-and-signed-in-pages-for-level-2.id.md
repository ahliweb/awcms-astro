🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.md)

<!-- i18n-source-hash: sha256:1111866402b2b2a657622011fe7a59eccc93445edeca7f2b3e42ddd00e4c585c -->

# ADR-0062 — Halaman publik menargetkan ASVS level 1, dan halaman yang meminta orang masuk menargetkan level 2

- **Status:** Diterima
- **Tanggal:** 23 Desember 2026 (diusulkan dan diterima)
- **Pengambil keputusan:** pemilik, yang memilih levelnya pada 23 Desember 2026 lewat dialog pilihan baku; dicatat di pull request yang menerapkannya
- **Melengkapi:** baris pertama tabel di [ADR-0061](0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.id.md) §1, yang mencatat dua celah: level ASVS belum dipilih, dan diagram alur data belum ada
- **Terkait:** [ADR-0014](0014-rendering-campuran-dan-bff-portal.id.md) dan [ADR-0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.id.md) (dua jenis halaman yang akan meminta orang masuk), [ADR-0028](0028-jangkar-standar-performa-dan-keamanan.id.md) (standar yang dipakai repo ini untuk mengukur dirinya), [ADR-0029](0029-hsts-digerbangi-produksi-tanpa-includesubdomains.id.md) (HSTS tanpa subdomain)

**Hanya dokumen.** Tidak ada kode, rute, dependensi, uji, atau gerbang yang berubah.

## Konteks

OWASP ASVS adalah daftar persyaratan keamanan dalam tiga level. Dokumen standar di sini menyebut edisi 4.0.3 dengan "L1/L2", dan itu tidak menjawab level mana yang harus dicapai sebuah situs. Langkah 1 alur pengembangan meminta satu target, serta diagram alur data beserta batas kepercayaannya.

ASVS 4.0.3 menyebut level 1 sebagai batas paling rendah yang patut dikejar semua aplikasi, dan juga cocok untuk aplikasi yang tidak menyimpan atau mengolah data sensitif. Level 2 ditujukan untuk aplikasi yang memuat data sensitif, yang perlu dilindungi.

Situs dari template ini tidak punya akun, sesi, atau basis data. Itu berubah pada hari ia menyatakan sebuah halaman yang meminta orang masuk.

## Keputusan

### 1. Targetnya

| Bagian situs | Target | Sudah ada hari ini |
| --- | --- | --- |
| Halaman publik, build, dan server | Level 1 | Ya |
| Halaman yang meminta orang masuk, dan BFF di belakangnya (ADR-0014, ADR-0034) | Level 2 | Belum |

Level melekat pada bagiannya, bukan pada seluruh situs: situs yang menambah halaman seperti itu tetap memakai level 1 untuk halaman publiknya. `awcms` [ADR-0045](https://github.com/ahliweb/awcms/blob/main/docs/adr/0045-jualanku-porting-awcms-system-of-record-astro-bff.id.md) sudah meminta level 2 untuk layar portal dan adminnya.

### 2. Edisinya tetap 4.0.3

`awcms` [ADR-0068](https://github.com/ahliweb/awcms/blob/main/docs/adr/0068-family-standards-posture-editions-and-recorded-divergences.id.md) mengunci edisi untuk kedua repo sampai tinjauan 4 Februari 2027. `awcms` ADR-0045 lebih tua dan menyebut edisi 5.0; yang berlaku adalah kunci yang lebih baru. Sebuah persyaratan dikutip beserta edisinya, misalnya `v4.0.3-14.5.1`.

[`input-validation-and-sanitization.id.md`](../awcms-astro/input-validation-and-sanitization.id.md) mengutip edisi 5.0 karena ia salinan standar lintas-portofolio internal. Nomor-nomornya bukan bagian dari target ini.

### 3. Target bukan hasil

Belum ada yang memeriksa setiap persyaratan level 1. Dua di antaranya diketahui belum terpenuhi sebagaimana tertulis:

- `v4.0.3-14.4.5` meminta HSTS di setiap subdomain. Sebuah template tidak tahu subdomain lain apa saja yang memakai domain tempatnya nanti berjalan, jadi subdomain tidak diikutkan (ADR-0029).
- `v4.0.3-14.5.1` meminta server hanya menerima metode HTTP yang dipakai, dan mencatat sisanya. Server di sini menjawab POST, PUT, PATCH, DELETE, dan OPTIONS dengan halaman yang diminta, sama seperti GET. Ia tidak menyimpan log permintaan, karena log itu akan menyimpan alamat IP pembaca.

Keduanya ada di celah 12 pada [dokumen standar](../awcms-astro/standar-performa-dan-keamanan.id.md). Sampai pemeriksaan lengkapnya selesai, kalimat yang benar adalah "level 1 adalah targetnya", bukan "memenuhi level 1".

### 4. Diagramnya ada di dokumen standar

Letaknya di [§Alur data dan batas kepercayaan](../awcms-astro/standar-performa-dan-keamanan.id.md#alur-data-dan-batas-kepercayaan), karena diagram harus mengikuti kode, sedangkan ADR mencatat satu hari. Pull request yang menambah, menghapus, atau memindahkan alur antara dua pihak ikut mengubah diagram dan tabelnya. Tidak ada gerbang yang memeriksanya.

## Konsekuensi

- Pertanyaan "level ASVS yang mana?" punya satu jawaban untuk setiap bagian situs.
- Tabel celah kembali punya baris yang terbuka. Baris itu ditutup setelah level 1 diperiksa per persyaratan, dan setiap yang belum terpenuhi diperbaiki atau diterima secara tertulis.
- Halaman yang meminta orang masuk harus membuktikan lebih banyak sebelum tayang. Dokumen tentang halaman seperti itu kini menyebutkannya.

## Alternatif yang dipertimbangkan

- **Level 2 untuk semuanya.** Tidak dipilih: halaman publik tidak menyimpan data yang hendak dilindungi level 2.
- **Dibiarkan belum diputuskan.** Tidak dipilih: halaman pertama yang meminta orang masuk akan dibangun tanpa target.
- **Pindah ke edisi 5.0 sekarang.** Tidak diputuskan di sini: menaikkan edisi adalah keputusan untuk kedua repo (`awcms` ADR-0068).
- **Menggambar diagramnya di ADR ini.** Ditolak, dengan alasan di §4.

## Amandemen (2026-12-24: metode yang tidak dipakai ditolak)

Server sekarang menjawab 405 untuk setiap metode selain GET dan HEAD, jadi separuh persyaratan kedua di §3 terpenuhi. Log yang juga dimintanya tetap belum ada, dengan alasan yang disebut di sana, dan celah 12 tetap terbuka.
