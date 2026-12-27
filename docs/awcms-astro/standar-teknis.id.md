🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](standar-teknis.md)

<!-- i18n-source-hash: sha256:d6db7876e6c945c5a8e9718c85ddbc7429f20eca2d215dfb41f44b26ee05efab -->

# awcms-astro — Standar Teknis

Aturan teknis yang mengikat setiap repo `awcms-astro`. Ditulis agar bisa dipakai repo lain tanpa membawa isi domain repo rujukan.

Kata **wajib** di dokumen ini berarti pelanggarannya menggagalkan gerbang mutu, bukan sekadar tidak dianjurkan.

## Stack

| Aspek | Keputusan | Alasan |
| --- | --- | --- |
| Framework | Astro 7, `output: 'static'` | Nol JavaScript pengiriman default; halaman tetap terbaca penuh tanpa JS |
| Runtime | Bun `>=1.4.0`, ditegakkan `engines.bun` + `packageManager` | Satu runtime untuk seluruh keluarga AWCMS (ADR-0015); `bun.lock` satu-satunya lockfile. Batas bawahnya naik dari `>=1.3.0` pada 5 September 2026: Bun 1.4 menulis `bun.lock` sebagai `lockfileVersion: 2`, yang tidak bisa diurai sama sekali oleh Bun yang hanya memenuhi `>=1.3.0` — jadi batas lama menerima versi yang justru tidak bisa menginstal repo ini |
| Framework UI | **Tidak ada** | Interaktivitas ditulis DOM vanilla. Tidak ada React/Vue/Svelte |
| Styling | Satu berkas CSS global + design token | Tanpa framework CSS; token di `:root`, tema gelap lewat `data-theme` |
| Konten | **Ditarik dari `awcms` saat build** (ADR-0018); standar keluarga menyebut markdown per koleksi per locale | Kontraknya `LocalizedArticle` di `src/lib/content.ts`, bukan frontmatter |
| i18n | Katalog PO + `t(locale, key)` | Bisa disunting penutur asli tanpa risiko merusak sintaks |
| Sitemap | `@astrojs/sitemap` dengan `serialize` | `lastmod` dari tanggal konten, bukan waktu build |
| Gambar | `<img>` di atas URL hasil `import.meta.glob` (ADR-0024); standar keluarga menyebut `astro:assets` | Satu bentuk untuk SVG maupun raster; pemotongan dijaga bingkai CSS + gerbang rasio |

**Dilarang:** framework UI, framework CSS, library animasi, SDK/widget/piksel pihak ketiga, dan analytics yang melacak individu.

**Selisih versi dengan `awcms`, dinyatakan supaya tidak ditemukan ulang sebagai temuan.** Manifest kompatibilitas keluarga `awcms` mencatat versi yang dipakai **repo itu sendiri**; nilainya bukan kewajiban bagi repo ini, tetapi selisihnya tetap layak diketahui sebelum seseorang menyamakannya "karena rapi":

**Kolom `repo ini` dibaca `tests/versi-toolchain.test.mjs` dan dibandingkan dengan `package.json`.** Kolom `awcms` tidak, dan memang tidak bisa: ia menyebut repo lain, dan gerbang yang butuh jaringan adalah gerbang yang gagal karena sebabnya sendiri. Kolom itu catatan yang ditulis tangan, dan ia bisa basi — yang di sebelahnya tidak bisa.

| Nilai | `awcms` | repo ini | Keadaannya |
| --- | --- | --- | --- |
| Bun | `1.3.14` | `1.5.0` | Repo ini menaikkan pin-nya pada 5 September 2026 (ke `1.4.2`), 24 Oktober 2026 (ke `1.4.4`), 2 Desember 2026 (ke `1.4.5`), dan 28 Desember 2026 (ke `1.5.0`); kolom `awcms` tidak berubah dan kini tertinggal — dijaga `tests/versi-toolchain.test.mjs` atas lima nilai di sini |
| `astro` | `^7.2.4` | `^7.4.12` | **Repo ini DI DEPAN sejak 2 September 2026** — lima patch waktu itu, dan dua minor pada bump keamanan Oktober 2026 yang menaikkannya ke `^7.4.2` — dan arahnya yang baru: sejak 23 Agustus ia cocok persis dengan `awcms`, dan yang memisahkannya adalah Dependabot yang menaikkan repo ini sendirian. Tidak ada apa pun di sini yang bergantung pada keduanya sepakat — rentang patch `astro` tidak membawa kontrak lintas-repo — jadi selisihnya dicatat alih-alih ditutup dengan menahan patch yang bisa saja relevan bagi keamanan. `awcms` akan menutupnya lewat bump-nya sendiri. Kolom ketiga yang punya pemeriksa; **kolom ini ditulis tangan dan dibaca dari `ahliweb/awcms` pada 2 September 2026**, jadi perlakukan ia sebagai catatan yang bisa basi |
| `@astrojs/node` | `^11.1.4` | `^11.1.14` | Sama seperti di atas; dinaikkan 18 November 2026 untuk menutup GHSA-r3h5-4585-7x3w (`<=11.1.11`) dan sekali lagi pada 29 November 2026 ke `^11.1.14` |
| `typescript` | `^7.0.2` | `^6.0.3` | **Sengaja berbeda, dan mengikat.** Pin 6.x di sini adalah syarat hidupnya gerbang `astro check` — lihat [ADR-0037](../adr/0037-pin-typescript-6-adalah-syarat-hidupnya-gerbang-astro-check.md) |

### Inventaris dependensi, 24 Oktober 2026 (issue #126)

Potret yang ditulis tangan, diambil dengan `bun outdated` dan `bun audit --audit-level=low` pada Bun `1.4.5`; ia bisa basi, dan `bun.lock` adalah catatan yang hidup. **Hasil: tidak ada yang usang di dalam rentang yang dinyatakan, sehingga tidak ada dependensi yang berubah.**

| Paket | Dinyatakan | Terkunci sebelum | Terkunci sesudah | Terbaru | Tindakan |
| --- | --- | --- | --- | --- | --- |
| `astro` | `^7.4.12` | `7.4.7` | `7.4.13` | `7.4.13` | dinaikkan 23 November 2026 (dalam rentang, tanpa major) |
| `@astrojs/node` | `^11.1.14` | `11.1.13` | `11.1.14` | `11.1.14` | dinaikkan 29 November 2026 (dalam rentang, tanpa major); sebelumnya dinaikkan 18 November 2026 untuk menutup GHSA-r3h5-4585-7x3w; peer `astro ^7.2.1` terpenuhi |
| `@astrojs/sitemap` | `^3.7.5` | `3.7.4` | `3.7.6` | `3.7.6` | dinaikkan 23 November 2026 (dalam rentang, tanpa major) |
| `@astrojs/check` | `^0.9.12` | `0.9.12` | `0.9.12` | `0.9.12` | tidak ada, sudah terbaru; peer `typescript ^5 \|\| ^6` |
| `compression` | `^1.8.2` | `1.8.2` | `1.8.2` | `1.8.2` | tidak ada, sudah terbaru |
| `@types/bun` | `^1.4.5` | `1.4.4` | `1.4.5` | `1.4.5` | dinaikkan 29 November 2026 (dalam rentang, tanpa major); pin runtime Bun saat itu `1.4.4` dan tipenya satu patch di depan; runtime menyusul pada 2 Desember 2026 |
| `typescript` | `^6.0.3` | `6.0.3` | `6.0.3` | `7.0.2` | **ditahan (major)** — `@astrojs/check@0.9.12`, yang terbaru, masih menyatakan `typescript ^5 \|\| ^6`, sehingga 7.x akan mematikan gerbang `astro check` ([ADR-0037](../adr/0037-pin-typescript-6-adalah-syarat-hidupnya-gerbang-astro-check.md)); Dependabot mengabaikan `>=7` karena alasan yang sama. `6.0.3` adalah 6.x terbaru |

- **Pembaruan, 23 Desember 2026:** `css-select` dipin ke `7.0.0` lewat `overrides`. Itu membawa `domutils` `4.1.2` dan menutup enam advisory yang terbit untuknya pada 22 Desember (dua high, empat moderate; seri 3.x tidak punya perbaikan). `svgo` `4.1.0`, yang terbaru, masih meminta `css-select ^6.0.0`, jadi cabut override ini begitu ada rilis `svgo` yang meminta versi 7. Astro hanya memuat `svgo` bila sebuah situs menyalakan pengoptimal SVG-nya, dan template ini tidak menyalakannya.
- **Pembaruan, 29 November 2026:** `@astrojs/node` `11.1.13` ke `11.1.14` (terbit 18 November), `@playwright/test` `1.65.0` ke `1.65.1` (persis; terbit 13 November, berumur 16 hari sehingga memenuhi aturan dua minggu [ADR-0056](../adr/0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.md) §8) dan `@types/bun` `1.4.4` ke `1.4.5` (terbit 20 November). `@axe-core/playwright` tetap di `4.14.0`: `4.14.1` terbit 24 November dan ditahan menurut aturan ADR-0056 §8 yang sama sampai berumur dua minggu, yaitu mulai 8 Desember 2026. Ini menggantikan pull request otomatis #217 yang gagal di `Check` karena tabel ini tertinggal dari `package.json`.
- **Pembaruan, 18 November 2026:** `@astrojs/node` dinaikkan dari `11.1.11` ke `11.1.13` dalam major yang sama, menutup GHSA-r3h5-4585-7x3w (moderate, `<=11.1.11`); ikut membawa `@astrojs/internal-helpers` `0.13.2`. `picomatch` GHSA-fc5q-39xc-vjpf adalah satu-satunya advisory yang masih dikecualikan dari `bun audit`, dimitigasi tambalan lokal (lihat [`standar-performa-dan-keamanan.id.md`](standar-performa-dan-keamanan.id.md)).
- **Pembaruan, 7 November 2026:** `astro` dan `@astrojs/node` dinaikkan dalam major yang sama ke baris yang bertanda di atas (tanpa major; `typescript` tetap ditahan). Bun `1.4.4` masih yang terbaru dan digest `Dockerfile` tidak berubah.
- **Bun:** dipin `1.5.0` pada lima nilai (dinaikkan dari `1.4.5` pada 28 Desember 2026); rilis terbaru di registry npm juga `1.5.0`. Digest `Dockerfile` untuk `oven/bun:1.5.0-alpine` (`sha256:7e147893...`) dibaca dari digest indeks registry dan cocok dengan tag.
- **Audit:** `bun audit --audit-level=low` melaporkan tidak ada kerentanan pada 355 paket. `overrides` `fast-uri` dan `nanoid` dibiarkan. Sejak 7 November 2026 ada dua lagi, `@emnapi/core` dan `@emnapi/runtime` dipin ke `1.11.3`: tanpa keduanya Bun memilih `@emnapi/runtime` `2.0.0-beta.2` (rentang peer `@napi-rs/wasm-runtime` di bawah `@astrojs/check`) dan `astro check` jatuh dengan `bridge.deleteEnv is not a function`; hapus setelah rentang peer itu me-resolve ke rilis stabil.
- **Rollback:** perubahan ini tidak menggeser versi apa pun. Bila bump berikutnya bermasalah, revert commit-nya lalu jalankan `bun install --frozen-lockfile`; `bun run check:lockfile` memastikan lock kembali cocok dengan `package.json`.

## Struktur wajib

```
src/
├── assets/images/        # gambar sumber — di src/, bukan public/, agar dioptimasi
├── components/           # komponen render; views/ berisi badan halaman lintas locale
├── config/site.ts        # kontrak situs: locale, navigasi, helper URL
├── content/<koleksi>/<locale>/*.md
├── content.config.ts     # kontrak frontmatter
├── data/                 # sumber tunggal data referensi
├── layouts/              # BaseLayout (head, SEO, share) + layout konten
├── lib/                  # akses data & metadata; tidak pernah dipanggil dari markdown
├── locales/<locale>/messages.po
├── pages/                # route tipis: getStaticPaths + satu komponen view
└── styles/global.css
scripts/                  # gerbang otomatis
docs/{adr,workflows,awcms-astro}/
.changesets/
.claude/skills/
```

**Di `awcms-astro` sendiri LIMA entri di atas tidak ada, dan itu disengaja.**
Empat pertama — `content/`, `content.config.ts`, `data/`, dan `assets/images/` —
adalah bentuk konten-di-repo. Repo ini menariknya dari `awcms` saat build, jadi
kontrak frontmatter digantikan `src/lib/content.ts` (adapter API →
`LocalizedArticle`) dan data referensi tinggal di CMS. Yang kelima adalah
`docs/workflows/`: perannya dipikul `.claude/skills/`, karena prosedur yang bisa
dijalankan mengalahkan prosedur yang harus dibaca lebih dulu.

Sebagai gantinya ada dua entri yang tidak ada di daftar standar:
`server/penyaji.mjs` (penyaji produksi sejak
[ADR-0016](../adr/0016-penyajian-bun-di-belakang-traefik-tanpa-nginx.md)) dan
`tests/` (gerbang yang berjalan lewat `bun test`).

Aturan arahnya satu arah: **konten tidak tahu tentang komponen, komponen tidak mengambil datanya sendiri.**

- Komponen menerima data lewat props. Dilarang memanggil `getCollection` di dalam komponen presentasi.
- Berkas di `src/pages/` adalah pembungkus tipis. Badan halaman ditulis sekali di `src/components/views/` dan dipakai ulang seluruh locale.
- Data referensi (wilayah, kategori, unit) punya **satu sumber** di `src/data/` dan tidak pernah diketik ulang di markdown.

## Internasionalisasi

| Aturan | Wajib |
| --- | --- |
| Locale default di root (`/artikel/`); locale lain berawalan kodenya (`/en/artikel/`) | Ya |
| Locale non-default dibangun dari satu subpohon `src/pages/[lang]/`, bukan folder per bahasa | Ya |
| Kumpulan slug ditentukan locale default; slug tidak diterjemahkan | Ya |
| Konten yang belum diterjemahkan jatuh ke locale default disertai penanda yang terlihat pembaca | Ya |
| String antarmuka hanya dari katalog PO, tidak pernah literal di `.astro` | Ya |
| Key yang hilang di locale lain jatuh ke katalog default; nama key mentah tidak boleh tampil | Ya |
| `hreflang` lengkap seluruh locale + `x-default` di setiap halaman yang boleh diindeks | Ya |
| Key mati dihapus dari seluruh katalog | Ya |

Rantai fallback membuat pelanggaran "belum diterjemahkan" tidak merusak situs — dan justru karena itu, **cakupan terjemahan wajib dilaporkan gerbang audit** agar tetap terlihat.

## Konten

**Di `awcms-astro` konten tidak tinggal di repo.** Ia ditarik dari `awcms` saat build (ADR-0018), jadi kontraknya adalah `LocalizedArticle` di `src/lib/content.ts` — bukan frontmatter, dan tidak ada `content.config.ts` di sini. Yang di bawah ini adalah standar KELUARGA untuk situs yang kontennya markdown-di-repo; ia tetap ditulis karena skema itu yang harus dipenuhi sisi `awcms` agar situs seperti ini punya jaminan yang sama.

Yang wajib ada pada skema repo yang menyajikan informasi terikat aturan:

| Field | Fungsi |
| --- | --- |
| `title`, `description` (maks. 160 karakter) | Metadata halaman |
| `publishedDate`, `updatedDate`, `reviewDueDate` | Umur informasi; `reviewDueDate` yang terlewat adalah utang konten. Dua yang pertama datang dari `awcms` dan **dibaca dari satu baris yang sama** — dilipat menjadi satu nilai, `dateModified` membeku di tanggal terbit selamanya ([ADR-0033](../adr/0033-seksi-berita-urutan-dari-tanggal-dan-dua-tanggal-yang-terpisah.md)) |
| `cakupan` / level keberlakuan | Memaksa penulis memutuskan sejauh mana informasi berlaku |
| `sumber` per klaim angka | Setiap nominal terikat ke rujukan yang bisa dicek pembaca |
| `dasarHukum` | Jenis aturan, nomor, tahun, judul — lengkap |

Aturan penulisan yang mengikat:

- Yang belum terverifikasi ditulis `TBD` beserta sumber yang harus dicek. **Jangan menebak, jangan menyalin dari pihak ketiga.**
- Data terstruktur (syarat, langkah, biaya, FAQ) ditulis di frontmatter dan dirender komponen — bukan diketik ulang di badan artikel.
- Field yang wajib identik antar locale: kategori, urutan, level keberlakuan, tag, **angka** pada nominal, dan setiap tanggal yang disebut ISI artikel (tanggal berlaku sebuah aturan, tenggat, masa kedaluwarsa).
- Yang **tidak** wajib identik, dan sengaja: `publishedDate` dan `updatedDate`. Keduanya milik BARIS `awcms` masing-masing locale — terjemahan yang diterbitkan belakangan memang terbit belakangan, dan memaksanya menyalin tanggal post sumber akan menerbitkan klaim yang tidak pernah terjadi.
- Terjemahan tidak mengubah angka, nomor peraturan, tingkat kepastian kalimat, atau peringatan.

## Aset gambar

| Aturan | Wajib |
| --- | --- |
| Berkas sumber di `src/assets/`, bukan `public/` | Ya |
| Satu entitas konten = satu gambar unik, dipetakan terpusat dari slug | Ya |
| SVG wajib XML valid; `&` telanjang membuat browser diam-diam gagal merender | Ya |
| **Rasio sumber sama dengan rasio bingkainya** | Ya |
| **Format dibaca dari isi berkas, bukan ekstensinya** | Ya |
| **Teks di dalam gambar hanya label topik** — tanpa nominal, tanggal, identitas, dokumen tiruan, atau antarmuka aplikasi | Ya |
| **Tanpa lambang, logo, atau atribut instansi negara di dalam ilustrasi** | Ya |
| Teks terkecil di dalam SVG tetap terbaca pada lebar kartu tersempit | Ya |
| Sumber di-commit apa adanya, tidak dikompresi manual | Ya |
| `public/` hanya untuk berkas yang butuh URL tetap | Ya |

Empat aturan bertanda tebal lahir dari cacat nyata dan bukan kehati-hatian teoretis; rinciannya di ADR-0013 repo rujukan.

**Dua aturan keluarga yang `awcms-astro` sengaja TIDAK ikuti**, dan yang sampai 4 Agustus 2026 masih tertulis di tabel ini sebagai "wajib" sambil dibantah kodenya sendiri:

| Aturan keluarga | Yang berlaku di `awcms-astro` | Kenapa |
| --- | --- | --- |
| Render dengan `<Image>` dari `astro:assets`, tidak pernah `<img>` mentah | `<img>` di atas URL hasil `import.meta.glob` dengan `query: "?url"` | [ADR-0024](../adr/0024-seni-lokal-di-src-assets.md). `astro:assets` mengembalikan `ImageMetadata`, bukan string — ia mengubah bentuk `ArticleVisual` beserta keempat bingkainya, dan memperlakukan SVG berbeda dari raster padahal SVG justru format yang gerbang repo ini ditulis untuk membaca |
| Potongan ditetapkan lewat `width`/`height`, bukan hanya `object-fit` | Satu `--ratio-visual` untuk seluruh situs; bingkai memotong lewat `object-fit: cover` | Potongan tidak hilang karenanya — ia **dicegah**: `bun run audit:konten` menolak sumber yang bukan `--ratio-visual` sebelum ia sempat terbit |

**Biaya yang diterima, dan wajib dibaca sebelum sebuah situs mengisi `src/assets/` dengan foto:** raster tidak di-encode ulang dan **tidak ada `srcset`**, jadi ponsel 360px mengunduh berkas yang sama dengan desktop 1920px. Itu bisa diterima untuk SVG dan untuk gambar artikel yang datang dari media `awcms`; ia berhenti bisa diterima untuk foto raster besar. Anggaran di §Performa adalah tempat pertama kelebihannya terlihat.

**Rasio adalah yang paling mudah terlewat.** Bingkai memakai `object-fit: cover`, jadi sumber berasio lain tidak diperkecil — ia dipotong, diam-diam, di setiap ukuran layar. Sumber 1∶1 pada bingkai 16∶9 kehilangan 22% teratas, dan judul gambar hampir selalu ada di sana.

**Dua aturan isi menuntut mata manusia.** Pemeriksa tidak bisa membaca isi gambar. Katakan itu terus terang di dokumentasi: aturan yang tampak terjaga padahal tidak lebih berbahaya daripada aturan yang jelas-jelas manual.

## SEO dan share

Wajib di setiap halaman yang boleh diindeks:

- `<title>` unik, `meta description` ≤ 160 karakter dan tidak kosong, tepat satu `<h1>`.
- `canonical` absolut dengan trailing slash konsisten.
- `hreflang` seluruh locale + `x-default`.
- Kartu share, **bila ada**, memasang `og:image:width`, `og:image:height`, `og:image:type`, dan `og:image:alt` yang memerikan gambar **itu** — bukan gambar lain di halaman yang sama. Halaman tanpa kartu tidak memasang tag gambar sama sekali: pratinjau tanpa gambar jatuh ke kartu teks yang rapi, pratinjau dengan gambar rusak tidak jatuh ke mana pun.
- **MIME dan ukuran kartu ikut dari kartunya, bukan dari konstanta.** Konstanta 1200×630 PNG berlaku untuk **satu** hal: `SITE_SOCIAL_IMAGE`, dan hanya karena `.env.example` mengontrakkannya kepada siapa pun yang mengisinya. Kartu per artikel datang dari media `awcms` dan membawa MIME serta ukurannya sendiri — WebP 1600×900, kemungkinan besar ([ADR-0026](../adr/0026-kartu-share-per-artikel-dari-media-awcms.md)). Memakai konstanta situs untuk gambar yang tidak pernah menandatangani kontrak itu menerbitkan tiga klaim yang salah di setiap halaman artikel, dan scraper yang memercayainya akan me-letterbox kartunya atau membuangnya.
- Yang **tetap** benar dari aturan lama: hindari SVG sebagai kartu share. Pengunduh pratinjau sosial bukan browser dan dukungan SVG-nya tidak merata. Yang berubah hanya larangan menyeluruh atas WebP — ia dibantah oleh kartu yang benar-benar diunggah editor.
- `twitter:card` `summary_large_image` bila ada kartu, `summary` bila tidak.
- Satu blok JSON-LD `@graph` berisi identitas situs, ditambah skema khas halaman.
- Sitemap dengan `lastmod` dari tanggal konten, bukan waktu build.
- **Seksi berita** (`urutanSeksi: "terbaru"`) yang berisi artikel menerbitkan feed Atom di `/{tab}/feed.xml`, diumumkan halaman seksi dan halaman artikelnya lewat `<link rel="alternate" type="application/atom+xml">` ber-`title`. Seksi `"manual"` dan seksi berita yang kosong tidak menerbitkan apa pun — alasan keduanya di [ADR-0035](../adr/0035-feed-atom-per-seksi-berita-dan-gerbang-atas-xml.md) §1. Feed **keluar dari sitemap**: sitemap mendaftarkan halaman, dan gerbang sitemap melewati setiap `<loc>` `.xml` tanpa suara.
- **Setiap berkas `.xml` yang diterbitkan wajib punya gerbangnya.** Yang bukan `sitemap*.xml` diperlakukan sebagai feed Atom dan dituntut sah; yang bukan keduanya adalah pelanggaran. Ini menutup keadaan yang ADR-0033 catat: berkas `.xml` bernama lain tidak dibaca gerbang mana pun, sementara pemindai halaman hanya mengambil `**/*.html`.

Halaman 404 dan dua halaman token buletin dikecualikan: `noindex, follow`, tanpa canonical dan hreflang, tanpa tombol bagikan.

## Aksesibilitas

Target WCAG 2.2 AA. Yang mengikat:

- Skip link ke konten utama adalah elemen pertama di dalam `<body>`, teksnya dari katalog PO.
- Navigasi dapat dioperasikan penuh dengan keyboard; item aktif ditandai `aria-current`.
- Kontras cukup pada tema terang dan gelap.
- `prefers-reduced-motion: reduce` dihormati. Animasi dekoratif **dimatikan**, bukan dipercepat — aturan `*` global hanya memangkas durasi, dan animasi 0,01 md tetap berkedip. Begitu `public/aksesibilitas.js` jalan (ia memasang `data-a11y-ready` pada `<html>`), atribut `data-a11y-motion` menjadi satu-satunya sumber dan blok media query itu mengalah, sehingga pembaca bisa mematikan preferensi bawaan OS di panel.
- **Preferensi baca** ([ADR-0055](../adr/0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.id.md)): panel native satu-origin di setiap halaman — bukan overlay pihak ketiga. Preferensi disimpan di `localStorage` kunci `awcms-a11y` dan menjadi atribut `data-a11y-*` pada `<html>`; tidak ada yang dikirim ke mana pun. Fitur baru yang beranimasi, menggulir sendiri, atau memutar otomatis harus berhenti di bawah `data-a11y-motion="reduce"`. Rincian: `ui-ux-design-system.id.md` §Preferensi baca.
- Umpan balik hover juga aktif pada `:focus-visible`, sehingga pengguna keyboard tidak mendapat versi yang lebih miskin.
- Tabel data memakai `th` dengan `scope` benar dan dapat di-scroll horizontal tanpa membuat `body` ikut scroll.
- **Kontrol yang bergantung pada JavaScript disembunyikan bila API-nya tidak tersedia.** Tombol yang diam saat diklik lebih buruk daripada tombol yang tidak ada.
- Fungsi inti tetap bekerja tanpa JavaScript.

## Performa

Target **hasil**, diukur pada p75 kunjungan nyata — Core Web Vitals:

| Metrik | Ambang | Catatan |
| --- | --- | --- |
| LCP — Largest Contentful Paint | ≤ 2,5 detik | Elemen terbesarnya hampir selalu ilustrasi artikel |
| INP — Interaction to Next Paint | ≤ 200 milidetik | **Menggantikan FID sejak Maret 2024.** Dokumen yang masih menyebut FID basi, bukan sedang memakai alternatif |
| CLS — Cumulative Layout Shift | ≤ 0,1 | Bingkai memesan ruangnya lewat `aspect-ratio: var(--ratio-visual)`; tidak ada webfont yang bisa menggesernya |

**Sejak [ADR-0032](../adr/0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) LCP dan CLS diasersi LAB di CI** — pada tiap PR situs yang punya sumber konten; di repo template langkah itu tidak berjalan. Ketiga batasnya dinyatakan, bukan disembunyikan: lab mengukur halaman, bukan pembaca (p75 kunjungan nyata tetap tidak diukur — RUM ditolak); INP tidak terukur di lab dan diwakili proksinya TBT ≤ 200 ms; dan yang diaudit **sampel** hingga 10 URL kedalaman 4 — batas yang dipilih di `lighthouserc.json`, bukan bawaan lhci yang diam-diam berhenti di 5 URL terdangkal. Ambang dan batas cakupan itu terpaku ke tes lewat `tests/cwv-lab.test.mjs`.

Cara mencapainya — dan ini yang mengikat:

- Tidak ada dependency UI besar; interaktivitas memakai DOM vanilla.
- **Tidak ada webfont.** `--font-sans` adalah `system-ui`: nol permintaan font, nol FOIT/FOUT, nol kontribusi ke CLS. Ia dicatat sebagai keputusan privasi di `src/styles/global.css`; ia juga keputusan performa, dan sebuah situs yang menambahkan font wajib men-self-host-nya di `public/` alih-alih menambah origin ke jalur render kritis.
- Gambar layar pertama `loading="eager"` + `fetchpriority="high"`; sisanya `loading="lazy"`. Keduanya dibutuhkan dan tidak saling menggantikan: `eager` hanya berarti "jangan tunda", sementara prioritas bawaan sebuah `<img>` tetap **Low** sampai layout membuktikan ia di viewport. Ditegakkan `bun run audit:konten` atas keluaran, jadi `<img>` yang tidak lewat `src/components/Ilustrasi.astro` ikut tertangkap.
- **Tema dipasang berkas eksternal `public/tema.js` yang dimuat `<script src>` klasik**, bukan skrip inline, dan preferensi baca dipasang dengan cara yang sama oleh `public/aksesibilitas.js` (setelahnya, karena palet kontras tinggi bergantung pada `data-theme`). Sejak [ADR-0019](../adr/0019-csp-ketat-dikirim-penyaji.md) penyaji mengirim `script-src 'self'` tanpa `'unsafe-inline'`, jadi skrip inline bukan "kurang rapi" — ia mati di browser pembaca. Bundel Astro selalu `type="module"` dan modul selalu ditunda, jadi ia bukan pengganti untuk kasus sebelum-paint.
- Kompresi respons bukan hanya gzip: `compression` menegosiasikan **Brotli** (RFC 7932) saat browser memintanya, dan Brotli mengalahkan gzip sekitar 15–20% pada HTML. Mempertahankan `compression` di `dependencies` adalah keputusan yang disengaja, bukan runtime Node.js yang menyelinap kembali — ia berjalan sepenuhnya di atas Bun, dan [ADR-0050](../adr/0050-bun-is-this-repos-only-runtime-and-a-gate-finally-says-so.md) menggerbangi keberadaannya dari sisi mempertahankan.
- `Cache-Control` dua aturan sesuai RFC 9111: aset ber-hash `immutable` satu tahun, HTML `max-age=0, s-maxage=300, must-revalidate` — browser selalu memvalidasi ulang, CDN boleh menyimpan halaman lima menit, dan setiap deploy mem-purge CDN sehingga rebuild cepat terlihat ([ADR-0054](../adr/0054-html-gets-a-shared-cache-lifetime-and-every-deploy-purges-the-cdn.id.md)).
- Anggaran yang terbukti di repo rujukan: **beranda ≤ 250 KB gambar, halaman konten ≤ 100 KB.** Sejak 4 Agustus 2026 ia **diukur** `bun run audit:konten` atas `dist/client`, per halaman. Yang ditimbang hanya gambar yang benar-benar diterbitkan build ini — media `awcms` tidak ada di sana, jadi angka ini menjaga seni lokal dan bukan seluruh berat halaman.
- **Byte skrip dan stylesheet punya plafonnya sendiri**, diperiksa `bun run audit:aset`: 18.500 B skrip dan 53.700 B total per halaman, ditambah 8.000 B untuk satu berkas skrip terbit (dinaikkan dari 13.000 dan 40.000 pada 18 November 2026 untuk panel preferensi baca, ADR-0055). Semuanya pengukuran berikut ruang di atasnya, bukan angka bulat, dan pengukurannya dicatat di `scripts/audit-aset.mjs` di sebelah masing-masing angka. Pelanggarannya menyebut berkas mana yang membesar, dan itu seluruh alasan ia berdiri di sebelah Lighthouse alih-alih di dalamnya — skor lab tidak bisa menyebut berkas mana yang harus dilihat. **Di mana sebuah aturan TINGGAL adalah bagian dari anggaran ini**: `src/styles/global.css` dimuat setiap halaman, jadi aturan yang hanya dipakai satu komponen adalah byte yang dibayar setiap halaman lain.

## Keamanan

Pemetaan lengkap ke **OWASP Top 10 2021, OWASP ASVS 4.0.3, OWASP Secure Headers Project, ISO/IEC 27001:2022 Annex A, dan NIST SSDF SP 800-218** ada di [`standar-performa-dan-keamanan.md`](standar-performa-dan-keamanan.md) ([ADR-0028](../adr/0028-jangkar-standar-performa-dan-keamanan.md)). Edisi OWASP-nya **disamakan dengan `awcms`**; naik edisi adalah keputusan tingkat keluarga, bukan tingkat repo.

Yang mengikat di sini:

- Tidak ada secret, token, atau kredensial di repo. Kredensial build tinggal di `.env`/platform build, tidak pernah ber-prefiks `PUBLIC_`.
- Tidak ada skrip pihak ketiga, tidak ada pengumpulan data pribadi pembaca. Larangan itu **tidak punya pengecualian "tapi ini untuk keamanan"** — ia yang menolak pelaporan CSP dan RUM.
- Tidak ada jalur HTML mentah dari CMS. Blok konten disusun dari teks ter-escape dan tag tetap.
- Header respons ditentukan di **satu** berkas. Kebijakan kedua — di proxy, di `<meta http-equiv>`, di variabel env — adalah cara paling sunyi berakhir tanpa kebijakan sama sekali.
- `bun audit` wajib nol sebelum rilis.
- Tautan keluar `target="_blank"` wajib `rel="noopener noreferrer"`.

**Kesepuluh celah ADR-0028 kini tertutup** ([ADR-0029](../adr/0029-hsts-digerbangi-produksi-tanpa-includesubdomains.md) untuk HSTS, [ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.md) untuk pin rantai pasok, [ADR-0031](../adr/0031-sbom-cyclonedx-dari-lockfile-pada-rilis.md) untuk SBOM rilis, [ADR-0032](../adr/0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) untuk analisis statik dan Core Web Vitals lab, sisanya tanpa perubahan postur) — masing-masing bersama pemeriksanya, dan barisnya TETAP di tabel dokumen standar. Dua penutupan terakhir membawa syarat kejujuran yang tidak boleh hilang: ringkasan run CodeQL menyatakan `.astro` tidak dianalisis, dan hasil Lighthouse adalah angka LAB — bukan p75 kunjungan nyata, yang tetap tidak diukur karena RUM ditolak.

## Gerbang mutu

Gerbang standar ini, seluruhnya wajib hijau sebelum pekerjaan dinyatakan selesai:

| Gerbang | Perintah | Menangkap | Ada di `awcms-astro`? |
| --- | --- | --- | --- |
| Lockfile | `bun run check:lockfile` | Lockfile milik proyek lain, dependency yang tidak dideklarasi | Ya |
| Type check | `astro check` (di dalam `bun run build`) | Kesalahan tipe dan props | Ya |
| Katalog PO | `bun test` | Paritas katalog antar locale, `msgstr` kosong, key yang dipakai kode tetapi tidak pernah ditulis | Ya |
| Penyajian | `bun test` | Header keamanan termasuk CSP dan Permissions-Policy, aturan cache HTML vs aset, kompresi, halaman 404 | Ya |
| Keluaran CSP | `bun test` **setelah** `bun run build` | Gaya dan skrip inline di HTML, sumber lintas-origin, JS yang ikut hilang | Ya — melewati dirinya bila `dist/` belum ada; CI menjalankannya sesudah gerbang peramban, dan di sana build yang tidak ada berarti gagal ([ADR-0056](../adr/0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.id.md)) |
| Audit konten — gambar | `bun run audit:konten` | Rasio terhadap `--ratio-visual`, format dibaca dari isi berkas, XML SVG, ukuran teks terkecil di SVG | Ya |
| Audit konten — keluaran | `bun run audit:konten` **setelah** `bun run build` | Judul/deskripsi/canonical, hreflang pincang, aset yang dijanjikan metadata tetapi tidak diterbitkan, tautan mati, sitemap, nama key yang bocor ke layar | Ya — melewati dirinya bila `dist/` belum ada |
| Audit konten — feed dan setiap `.xml` | `bun run audit:konten` **setelah** `bun run build` | Setiap `.xml` di keluaran yang bukan `sitemap*.xml` wajib berupa feed Atom yang sah: kelengkapan yang Atom wajibkan, `rel="self"` yang berbunyi alamatnya sendiri, IRI absolut, tanggal RFC 3339, urutan terbaru-dulu, `<updated>` feed = entry terbaru (bukan jam build), entry yang menunjuk halaman yang benar-benar terbit, nama key yang bocor, tautan penemuan-otomatis ber-`title`, dan feed yang tidak masuk sitemap. Berkas `.xml` yang bukan feed **dilaporkan sebagai pelanggaran**, bukan dilewati | Ya — sejak [ADR-0035](../adr/0035-feed-atom-per-seksi-berita-dan-gerbang-atas-xml.md); melewati dirinya bila `dist/` belum ada |
| Gerbang atas gerbang konten | `bun test` | `scripts/audit-konten.mjs` sendiri: tiap keluarga dibuktikan MERAH-dan-HIJAU atas pohon fixture, **mutation-proven**. Ia menutup keadaan di mana keluarga keluaran — termasuk kedua gerbang performa — tidak pernah dieksekusi di repo template karena `dist/client` tidak pernah ada di sini | Ya — sejak 6 Agustus 2026 (celah 10 di [standar performa dan keamanan](standar-performa-dan-keamanan.md)) |
| Audit dokumen | `bun run audit:dokumen` | Tautan markdown ke berkas yang tidak ada (diselesaikan dari letak berkasnya, sehingga aturan tautan `.changesets/` ikut terjaga), indeks ADR yang tidak lengkap dua arah, kolom Status yang tidak setuju dengan ADR-nya, daftar permukaan kilau yang menyimpang dari `global.css`, dan kutipan `ADR-NNNN` yang tidak resolve ke berkasnya dan tidak ditandai milik repo lain | Ya |
| Audit terjemahan | `bun run audit:translation` | Cermin `.id.md` yang basi terhadap sumber Inggris yang hash-nya ia catat, cermin yatim yang sumbernya hilang, dokumen tanpa cermin yang tidak ada di buku besar yang hanya boleh menyusut, dan entri buku besar yang cerminnya kini ada | Ya — sejak [ADR-0039](../adr/0039-english-is-the-source-language.md) |
| Audit graf | `bun run audit:graf` (alias `knowledge:check`) | Artefak `graphify-out/` yang terlacak di luar keempat keluaran bersama, laporan yang tidak sepakat dengan `graph.json`, nama komunitas yang tidak dipilih (nama berkas, placeholder, kembar, atau berbeda antar-artefak), korpus yang mengabaikan `.graphifyignore`, apa pun yang terlacak di bawah `knowledge/generated/` atau jalur `.obsidian/` mana pun, dan kesegaran konten berbatas melewati `MAX_STALE_FILES = 40` | Ya — sejak 4 Agustus 2026, diperluas [24 September 2026](../adr/0051-a-knowledge-tree-points-at-the-code-and-owns-none-of-it.md); melewati dirinya bila `graphify-out/` tidak ada |
| Versi toolchain | `bun test` | Lima nilai versi Bun (`packageManager`, `engines.bun`, dua `bun-version` CI, dua tag `Dockerfile`) yang wajib sepakat, plus digest image yang menempel pada tag yang benar | Ya — sejak [ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.md) |
| SBOM | `bun test` | Generator `scripts/sbom.mjs` sinkron dengan `bun.lock` (mutation-proven), dan langkah SBOM di perilis tidak hilang diam-diam. Kesegaran `sbom.cdx.json` di pohon kerja SENGAJA tidak digerbangi — SBOM memerikan rilis, bukan pohon kerja | Ya — sejak [ADR-0031](../adr/0031-sbom-cyclonedx-dari-lockfile-pada-rilis.md) |
| Audit rilis | `bun run audit:rilis` | Empat pemeriksaan: nama changeset yang tak membawa tanggal `YYYY-MM-DD-` yang bisa dipakai; backlog menunggu di atas 12 berkas; berkas tertua yang menunggu lebih tua dari 14 hari; dan — butuh git DAN jaringan, gagal tertutup — setiap tag rilis di remote yang tak punya GitHub Release yang cocok. `scripts/rilis.mjs` mencetak perintah `gh release create` sebagai langkah berikutnya; ia tak pernah menjalankannya | Ya — sejak [ADR-0048](../adr/0048-a-release-is-cut-when-the-backlog-crosses-a-bound.md), diperluas [24 September 2026](../adr/0052-github-releases-are-part-of-this-repos-release-convention.md) |
| Analisis statik | `.github/workflows/keamanan.yml`, `tools/ci/sast/` | OpenGrep v2.1.0 (dipin SHA256) dengan salinan aturan JavaScript dan TypeScript `opengrep-rules` pada commit terpin, atas permukaan JS/TS (lib, config, scripts, server, tests) pada setiap pull request dan push ke `main`; gagal hanya pada temuan ERROR yang tidak ada di `tools/ci/sast/baseline.json`, dan baseline itu hanya menyusut. `.astro` TIDAK dianalisis dan ringkasan run menyatakannya; `tests/sast-opengrep.test.mjs` menjaga pernyataan itu (dan pin SHA) tidak dihapus | Ya — sejak [ADR-0032](../adr/0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md), mesin diganti [ADR-0059](../adr/0059-opengrep-replaces-codeql-with-copied-rules-and-a-shrink-only-baseline.md) |
| Leg keamanan, lapis L1 | `.github/workflows/keamanan.yml`, `tools/ci/l1/`, `tools/ci/secrets/` | Di job wajib yang sama: OSV-Scanner (offline, atas `bun.lock`), zizmor dan actionlint (workflow), hadolint (`Dockerfile`), semuanya dipin SHA256 dan diverifikasi tanda tangan atau provenance bila rilisnya menyediakan; memblokir hanya yang baru (temuan OSV kritis atau tinggi yang punya perbaikan, zizmor `high`, semua temuan actionlint, hadolint `error`), dengan baseline yang hanya menyusut dan pengecualian bertanggal dibatasi 7, 30, dan 90 hari. Ditambah job pilot Betterleaks informasional yang bukan check wajib. `tests/sast-opengrep.test.mjs` menjaga langkah dan bentuknya yang tidak menjadi gerbang | Ya setelah [ADR-0060](../adr/0060-the-security-leg-gains-the-l1-per-ecosystem-layer-and-a-betterleaks-pilot.md) (Proposed) diterima |
| Core Web Vitals (lab) | Job `build` CI, `treosh/lighthouse-ci-action` | LCP > 2500 ms, CLS > 0,1, TBT > 200 ms (proksi INP) atas **sampel** `dist/client` (hingga 10 URL, kedalaman 4 — dipilih di `lighthouserc.json`) — hanya berjalan bila situs punya sumber konten; ambang DAN batas cakupannya terpaku ke dokumen lewat `tests/cwv-lab.test.mjs` | Ya — sejak [ADR-0032](../adr/0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md); di template tidak berjalan |
| Permukaan `awcms` | `bun test` | Jalur `/api/v1/…` yang benar-benar dipanggil `src/`, dibandingkan dua arah dengan tabel bertanda di skill integrasi | Ya — sejak ADR-0030 |
| **Peran situs** | `bun test` | `owner` di `permukaanAdmin.peran` (apa pun kapitalisasinya), prefiks yang menelan permukaan publik (`/`, prefiks locale, atau slug tab), deklarasi separuh (rute tanpa peran, atau peran tanpa rute), dan setiap rute `prerender = false` yang prefiksnya tidak dinyatakan `permukaanAdmin` maupun BFF portal marketplace — dua pemeriksaan terpisah atas KONFIGURASI dan atas KODE, karena keduanya bisa berselisih dan yang menentukan apa yang disajikan adalah kode | Ya — sejak [ADR-0034](../adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) |
| **Kosakata `news`** | `bun test` | Tab ber-slug `news` yang dibiarkan `urutanSeksi: "manual"` — sebuah permukaan yang mengaku berita di alamatnya dan membantahnya di setiap detailnya. Gerbangnya tidak menuntut tab itu ada; `news` bukan kata yang dipesan di sini | Ya — sejak [ADR-0036](../adr/0036-news-adalah-kosakata-repo-ini-dan-sebuah-tab-yang-memikulnya.md) |
| Audit dependency | `bun audit --audit-level=low` | Kerentanan rantai build. Dijalankan CI **dan** perilis | Ya |
| CI | `.github/workflows/ci.yml` | Seluruhnya yang ada, pada setiap PR | Ya |

**Dua aturan gambar tetap manual, dan itu disebut terus terang.** Teks di dalam gambar hanya boleh label topik, dan tidak boleh ada lambang atau atribut instansi negara — termasuk di dalam ilustrasi. Tidak ada pemeriksa yang bisa menilai keduanya. Aturan yang tampak terjaga padahal tidak lebih berbahaya daripada aturan yang jelas-jelas manual.

**Yang masih di repo rujukan** dan belum di-port: aturan konten khas domain (tautan antar dokumen, sinkronisasi daftar skill). Sisa backlog ada di [README repo ini](../../README.md#what-does-not-exist-yet-an-explicit-backlog-not-an-oversight).

**Aturan baru wajib membawa pemeriksanya.** Aturan yang hanya tertulis di dokumentasi akan dilanggar cepat atau lambat — itu sebabnya gerbang audit ada (ADR-0008 repo rujukan).

Melonggarkan pemeriksa agar gerbang hijau adalah pelanggaran, bukan perbaikan. Bila sebuah aturan memang salah, ubah aturannya secara sadar beserta alasannya di dokumentasi.

## Versioning

`MAJOR.MINOR.PATCH`, tag git `vX.Y.Z` anotatif. Semver dirancang untuk library ber-API, jadi artinya perlu ditetapkan ulang untuk sebuah situs informasi — ADR-0009 repo rujukan melakukannya, dan [ADR-0040](../adr/0040-changeset-menyatakan-bump-semver.md) memakukan penetapan ulang itu di sini:

| Tingkat | Situsnya |
| ------- | -------- |
| `major` | sebuah URL publik, struktur konten, atau kontrak frontmatter **putus** |
| `minor` | pembaca mendapat sesuatu: artikel, tab, locale, atau fitur baru |
| `patch` | perbaikan yang tidak mengubah bentuk situs |

Setiap perubahan yang memengaruhi konten publik, struktur, dependency, atau deployment ditulis sebagai changeset **pada iterasi yang sama**, dilipat ke `CHANGELOG.md` saat rilis.

**Changeset-lah yang menyatakan tingkatnya, dan rilis menurunkan versinya dari situ.** Masing-masing membawa `bump: major | minor | patch`; versi berikutnya adalah bump terbesar di antara yang menunggu. Tingkatnya karena itu dipilih sambil perubahannya ditulis, oleh penulisnya — bukan saat rilis, dari daftar nama berkas, oleh siapa pun yang menjalankan skripnya. `bun run release` masih menerima sebuah tingkat, dan hanya boleh yang **lebih besar**; yang lebih kecil ditolak, karena itu menerbitkan sesuatu yang putus di balik nomor yang menjanjikan sebaliknya.

String versi diurai ketat: awalan `v`, prerelease atau metadata build, dan angka ber-nol-depan masing-masing ditolak dengan menyebut namanya. Aritmetika yang mendahuluinya tidak menolak apa pun dan menjawab `NaN` — cukup untuk menandai sebuah rilis `v0.2.NaN`, yang tidak terurut di mana pun dan membuat rilis *berikutnya* membaca tag yang salah sebagai yang terbaru. Pemeriksanya `tests/versi-changeset.test.mjs`.

Repo ini masih `0.x`, di mana semver sendiri tidak menjanjikan apa pun soal kompatibilitas. Bidang `bump` mencatat niat sekarang supaya catatannya sudah benar pada hari `1.0.0` membuatnya mengikat.

**Memotong sebuah rilis bukan sekadar menandainya.** `bun run release --apply --commit` melipat changeset yang menunggu ke `CHANGELOG.md`, menulis `sbom.cdx.json`, membuat commit rilis, dan membuat tag anotatif — lalu mencetak dua perintah alih-alih menjalankannya: `git push && git push origin <tag>`, dan perintah siap-pakai `gh release create <tag> --verify-tag --latest --title "<tag> — <judul>" --notes-file <jalur>` yang membaca dari catatan rilis yang sama yang baru saja dilipat ke changelog. Tak satu pun dijalankan skrip itu sendiri: ia tak pernah mendorong (sehingga `--verify-tag` akan gagal terhadap tag yang belum ada di remote), dan judul Release ditulis manusia yang menjalankan `git commit`, bukan ditebak skrip.

**GitHub Release adalah bagian dari konvensi repo ini, bukan pemanis opsional** ([ADR-0052](../adr/0052-github-releases-are-part-of-this-repos-release-convention.md)). Tujuh sudah ada dengan tangan (`v0.2.0` sampai `v0.6.0`) dan pernah hanyut tiga versi di belakang tag dengan setiap gerbang lain hijau, karena tak ada yang membaca `.changesets/`, `git ls-remote`, atau API GitHub Releases untuk urusan apa pun terkait Release. Pemeriksaan keempat `bun run audit:rilis` menutup itu: ia membandingkan setiap tag `vX.Y.Z` di remote terhadap daftar Release publik repo, dan melaporkan tag mana pun tanpa Release yang cocok, gagal tertutup (sebuah catatan, tak pernah lulus palsu) begitu git atau jaringan tak tersedia.

## Graf pengetahuan (`graphify-out/`)

Repo ini melacak indeks graf pengetahuan hasil [graphify](https://github.com/safishamsi/graphify): `graph.json` (data graf), `GRAPH_REPORT.md` (laporan), `manifest.json` (dasar `--update`), dan `cost.json`. Ia dilacak karena berguna dibaca ulang oleh orang dan agen yang baru masuk repo — bukan artefak build, melainkan peta.

**Hanya keempat berkas itu yang terlacak.** Sisanya punya alasan tertulis di `.gitignore` untuk tinggal di luar riwayat: cache spesifik mesin, berkas ber-titik yang selalu intermediate, salinan bertanggal yang menduplikasi artefak hidup di sebelahnya, dan `graph.html` yang berhenti dipancarkan di atas batas node lalu membusuk diam-diam. Ketiga aturan itu ditulis pada 3 Agustus 2026 dan hidup dua hari tanpa pemeriksa; sejak [ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.md) melarang keadaan itu, `bun run audit:graf` menegakkannya.

### Korpus: apa yang diindeks, dan apa yang sengaja tidak

`.graphifyignore` di akar repo menyempitkan korpus. Sintaksnya sintaks `.gitignore`, dibaca **setelah** `.gitignore`, dan hanya bisa mengecualikan lebih — tidak pernah mengembalikan yang sudah dibuang. Menambah baris di sana selalu aman ke satu arah.

`.changesets/` dikecualikan, dan alasannya struktural, bukan selera. Ia menyumbang **171 dari 971 node** (18% graf) dengan 139 edge yang menunjuk sesama changeset dan hanya 39 yang menyeberang: banyak node, hampir tanpa jembatan — gumpalan terpisah. Ia menaikkan jumlah komunitas dari 90 ke 101 dalam satu rebuild, menurunkan kohesinya, dan mengubur komunitas yang berarti. Ia juga **menceritakan ulang** dokumen yang dirangkumnya, sehingga isi yang sama masuk graf dua kali dengan kata berbeda — terlihat langsung sebagai konsep kunci kembar di laporan. Yang hilang karenanya: tidak ada. Rasional setiap keputusan tinggal di `docs/adr/`, dan itu tetap diindeks.

Aturan pemindai yang disalin dari pihak ketiga juga dikecualikan, bersama `tools/ci/sast/rules/SUMBER.md`, catatan asal yang ditulis skrip sinkron di sebelahnya. Isinya menjelaskan cacat di kode orang lain, sinkron menimpanya utuh, dan tidak satu pun pernah menjadi node di graf ini. Aturan yang ditulis repo ini sendiri, di `tools/ci/sast/rules/lokal/`, tetap masuk cakupan.

Satu skill juga dikecualikan: `.claude/skills/pengetahuan-ringkas/`, petunjuk membaca graf ini. Ia ada di daftar dasar yang datang bersama perkakas graf, dan isinya menjelaskan perkakas itu, bukan repo ini. Hitungan kebasian juga melewatinya: berkas yang tidak akan pernah masuk graf akan terhitung sebagai tambahan pada setiap run, dan batas 40 sebenarnya menjadi 39. Skill lain tetap masuk cakupan.

Sebuah rebuild yang dijalankan tanpa `.graphifyignore` memasukkan kembali apa yang dikecualikan. Gerbangnya menangkap itu.

### Nama komunitas wajib dipilih, bukan diwarisi

graphify menamai komunitas secara otomatis dari **node paling terhubung** di dalamnya (`label_communities_by_hub`). Penamaan itu gratis, deterministik, dan tidak pernah membaca komunitasnya — ia hanya menyalin nama berkas terbesar. Empat aturan mengikat nama yang ikut ter-commit:

1. **Bukan nama berkas.** `client.ts`, `BaseLayout.astro`, `package.json` bukan nama komunitas; itu keluaran penamaan otomatis yang tersedia gratis kapan saja.
2. **Bukan placeholder `Community N`.** Komunitas tanpa nama adalah lubang di peta.
3. **Tidak ada dua komunitas bernama sama.** Nama kembar membuat keduanya tak terbedakan oleh setiap konsumen hilir.
4. **`graph.json` dan `GRAPH_REPORT.md` menyebut nama yang sama** untuk komunitas yang sama.

Aturan ini ditulis karena pelanggarannya sudah terjadi dan tidak terlihat oleh siapa pun. Pada 4 Agustus 2026, **60 dari 101 label menempel pada komunitas yang salah** — warisan clustering lama yang tak pernah divalidasi. Komunitas 6 bernama `content-blocks.ts` sementara isinya seluruhnya dari [`standar-performa-dan-keamanan.md`](standar-performa-dan-keamanan.md); komunitas 22 bernama `Kontrak BFF /_portal-api/**` sementara pusatnya `Pedoman Perilaku`; tiga komunitas berbeda sama-sama bernama `BaseLayout.astro`.

Cacatnya tidak terlihat karena artefaknya JSON yang sah di sebelah laporan yang rapi, dan tidak satu pun gerbang lain membaca `graphify-out/`. Nama komunitas bukan hiasan: itu yang dibaca `graphify query` dan siapa pun yang memakai graf ini untuk mencari jalan. **Graf yang salah menamai dirinya sendiri lebih berbahaya daripada tidak ada graf, karena ia menjawab dengan percaya diri.**

Penyebab teknisnya sudah ditutup di hulu, di skill graphify: langkah pelabelan kini menulis `.graphify_labels.json.sig` — tanda tangan keanggotaan tiap komunitas — sehingga run berikutnya bisa tahu komunitas mana yang benar-benar berubah. Tanpa sidecar itu graphify jatuh ke membandingkan **jumlah** komunitas, dan setiap run yang mengubah jumlahnya memindahkan seluruh label ke komunitas yang berbeda.

**Dan deteksi komunitas milik repo ini sendiri persis melakukan itu, terukur bukan sekadar diduga.** Tiga kali `graphify cluster-only .` dijalankan berturut-turut atas graf yang byte-nya identik (1404 node, 2717 edge) menghasilkan 92, lalu 90, lalu 91 komunitas — jadi alur hulu "edit `.graphify_labels.json`, jalankan ulang `cluster-only` untuk menerapkannya" tidak bisa konvergen di sini: setiap run yang menerapkan sebuah nama juga mempartisi ulang graf yang menjadi dasar nama itu dipilih. `bun run knowledge:graph:label` (`scripts/knowledge-graph-label.mjs`) berdiri justru untuk memutus lingkaran itu — ia menerapkan nama dari sidecar ke partisi yang sudah ada di `graph.json`, sama sekali tidak memanggil `graphify`, sehingga menerapkan sebuah nama tidak pernah bisa menjadi tindakan yang membatalkannya sendiri. Lihat [ADR-0051](../adr/0051-a-knowledge-tree-points-at-the-code-and-owns-none-of-it.id.md) untuk penjelasan lengkap dan pemisahan yang diputuskannya.

### Kesegaran: dilaporkan, tidak memerahkan gerbang

`bun run audit:graf` mencetak selisih antara `built_at_commit` dan `HEAD`, dan tidak pernah gagal karenanya. Memerahkannya berarti setiap PR yang menyentuh berkas terindeks wajib membawa rebuild bermegabyte — gerbang semahal itu akan dilonggarkan dalam sebulan, persis yang §Gerbang mutu larang. Yang dijaga gerbang ini adalah **kebenaran internal** artefaknya; kapan ia dibangun ulang tetap keputusan sadar, dan catatannya membuat keputusan itu terlihat.

Bangun ulang dengan `/graphify .` (penuh, melabeli ulang seluruh komunitas) atau `/graphify . --update` (inkremental). `graphify cluster-only` **tidak** melabeli ulang: ia memakai kembali label tersimpan dan menamai ulang komunitas yang berubah dengan nama hub — jadi ia bisa menghijaukan kohesi sambil memerahkan gerbang label. **Melabeli tangan sebuah komunitas adalah `bun run knowledge:graph:label`, bukan menjalankan ulang `cluster-only`** — lihat di bawah.

### `knowledge/`: catatan kurasi, ekspor hasil generate, dan batas di antara keduanya ([ADR-0051](../adr/0051-a-knowledge-tree-points-at-the-code-and-owns-none-of-it.md))

Empat skrip berdiri di atas graf yang dijelaskan di atas, dan empat entri `package.json` memanggilnya: `knowledge:graph:update` (`bun scripts/knowledge-graph-update.mjs`, membungkus `graphify extract . --code-only` + `graphify cluster-only .` — pemegang PARTISI, dan berhak memindah komunitas), `knowledge:graph:label` (`bun scripts/knowledge-graph-label.mjs`, menerapkan nama kuratif di `.graphify_labels.json` ke partisi yang sudah ada di disk, sama sekali tidak memanggil `graphify` — pemegang NAMA, tidak pernah `node.community`), `knowledge:obsidian:export` (`bun scripts/knowledge-obsidian-export.mjs`), dan `knowledge:check` — sengaja berupa **alias** untuk `bun run audit:graf`, bukan gerbang kedua yang membaca artefak yang sama. `knowledge:graph:update` dan `knowledge:obsidian:export` tidak berjalan di CI atau di `bun test`: keduanya butuh biner `graphify` sungguhan, yang memang tidak ada di `PATH` CI. `knowledge:graph:label` tidak butuh `graphify`, Python, atau jaringan, tapi tetap tidak dijalankan CI — ia langkah lokal yang dipicu manusia; `bun run audit:graf` yang menilai hasilnya.

`knowledge/` terbelah dua, dan pembelahan itulah intinya:

- **`knowledge/curated/`** — tulisan tangan, terlacak, hanya berbahasa Inggris. Setiap klaim di dalamnya menaut ke bagian `AGENTS.md`, ADR, atau berkas test yang benar-benar otoritatif, bukan menuliskannya ulang — sehingga catatan yang basi merosot menjadi penunjuk yang basi, bukan fakta yang basi.
- **`knowledge/generated/`** — keluaran `knowledge:obsidian:export`, dan **diabaikan git, tidak pernah terlacak**. Satu ekspor penuh graf ini berjumlah kira-kira 1.500 berkas; repo ini sudah menolak melacak artefak dengan laju perubahan sebanding untuk alasan yang sama (`graphify-out/graph.html`, `redesign/` — lihat komentar `.gitignore` sendiri), dan vault 1.500 berkas gagal pada preseden itu lebih parah daripada keduanya. `bun run audit:graf` mendapat pemeriksa fail-closed baru: tidak ada apa pun di bawah `knowledge/generated/` yang boleh terlacak git, dan tidak ada jalur mana pun di repo yang membawa segmen `.obsidian/` (state workspace/sesi aplikasi Obsidian sendiri, bukan konten hasil generate). `knowledge/generated/` juga ditambahkan ke `.graphifyignore` sebagai awalan biasa (bukan glob — aturan 4 di atas hanya menegakkan awalan biasa) supaya ceritaan ulang graf oleh ekspor itu tidak pernah masuk kembali ke graf yang diceritakannya, dengan alasan yang sama seperti pengecualian `.changesets/`.

**Ekspor tidak pernah menulis langsung ke vault.** `graphify export obsidian` menulis dulu ke direktori staging yang diabaikan git (`graphify-out/obsidian-staging/`); `scripts/lib/obsidian-safety.mjs` lalu mengklasifikasi setiap entri (tolak symlink, tolak ekstensi tak terduga, lewati berkas housekeeping graphify sendiri, tolak jalur yang resolve ke luar staging) dan memeriksanya terhadap nama berkas `knowledge/curated/` sendiri untuk tabrakan. Satu penolakan membatalkan seluruh sinkronisasi — tidak ada yang ditulis sebagian. Hanya entri yang lolos yang disalin ke `knowledge/generated/graphify/`; `knowledge/curated/` hanya dibaca untuk pemeriksaan tabrakan, tidak pernah ditulisi.

**Kesegaran konten berbatas menangkap yang tak bisa ditangkap jarak commit.** Catatan kesegaran yang sudah ada sebelumnya (`built_at_commit` vs. `HEAD`, dijelaskan di atas) hanya menghitung commit — repo yang tidak berubah apa pun dalam 200 commit tidak basi menurut definisi mana pun yang berarti, dan catatan itu tidak bisa membedakan kedua keadaan itu. `diffManifestStaleness` (`scripts/lib/graf-staleness.mjs`) menjawab pertanyaan yang tak bisa dijawab catatan itu: ia mereproduksi `ast_hash` per-berkas milik graphify sendiri (MD5 biasa atas byte mentah) dengan `node:crypto` — tanpa perlu instalasi `graphify` — atas setiap kandidat yang saat ini terlacak git dan dalam cakupan, lalu melaporkan berkas yang berubah, ditambahkan, atau dihapus sejak `manifest.json` terakhir ditulis. Pada atau di bawah `MAX_STALE_FILES = 40` itu tetap CATATAN, dengan alasan yang sama seperti catatan jarak-commit tidak pernah memerahkan gerbang: pergeseran harian yang wajar tidak boleh memaksa PR yang tak terkait membawa rebuild bermegabyte. Melewati batas itu ia menjadi **pelanggaran** — pada ukuran itu struktur dan nama komunitas graf hampir pasti sudah bergeser dari isi pohon sekarang, dan tidak ada gerbang lain yang akan pernah menyadarinya, karena tidak satu pun membaca `graphify-out/`. Kedua pemeriksaan mengukur hal berbeda dan sengaja dijaga berdampingan: satu mengukur WAKTU sejak rebuild terakhir (stempel waktu yang tampak basi masih bisa menggambarkan pohon yang tak berubah), yang lain mengukur pergeseran KONTEN (hal yang benar-benar membuat graf salah).

`knowledge/**` tidak membawa mirror `.id.md`, menyimpang dari setiap dokumen lain di bawah `docs/**` dan setiap berkas SHOUTING di root: ia lapisan navigasi developer di atas kode, bukan dokumentasi produk atau proses, dan berada di luar cakupan gerbang terjemahan (`docs/**`, `.claude/skills/**`, `.changesets/README.md`, dan berkas SHOUTING root). Menerjemahkannya akan menciptakan ulang, pada level prosa, duplikasi persis yang sudah dikecualikan `.graphifyignore` dari graf lewat `*.id.md` untuk dihindari.

Situs turunan mewarisi seluruh perkakas ini apa adanya; catatan kurasinya adalah miliknya sendiri untuk ditulis ulang, dan `graphify-out/` yang tidak ada (sehingga `knowledge/` kosong) tetap keadaan sah — lihat [`checklist-repo-baru.md`](checklist-repo-baru.md).

## Dokumentasi

Wajib ada dan wajib sinkron dengan kode:

| Berkas | Isi | Ada di `awcms-astro`? |
| --- | --- | --- |
| `AGENTS.md` | Kontrak kerja teknis yang mengikat seluruh standar dan menunjuk dokumen rincinya | Ya |
| `README.md` | Kenapa situs ini ada, bentuknya, cara menjalankan | Ya |
| `docs/adr/` | Keputusan beserta alasannya | Ya — indeksnya digerbangi dua arah |
| `.claude/skills/` | Standar di atas, di-encode menjadi prosedur yang bisa dijalankan agen AI | Ya — daftarnya di [README](../../.claude/skills/README.id.md)-nya |
| `docs/ARCHITECTURE.md` | Anatomi setiap folder dan berkas; apa yang sudah ada vs gap | **Tidak.** Perannya dipikul §Struktur README dan docblock tiap berkas |
| `docs/PROJECT_STATE.md` | Keadaan proyek, utang yang diketahui, titik lanjut | **Tidak.** Perannya dipikul §"Yang belum ada" di README dan §Celah di dokumen standar |
| `docs/workflows/` | Cara mengerjakan tugas berulang | **Tidak.** Perannya dipikul `.claude/skills/` — prosedur yang bisa dijalankan mengalahkan prosedur yang harus dibaca dulu |

**Tiga baris terakhir sengaja berbunyi "tidak", bukan dihapus.** Sampai 4 Agustus 2026 tabel ini menuntut ketiganya "wajib ada" untuk sebuah repo `awcms-astro` sementara repo rujukan standar ini — repo ini sendiri — tidak membawa satu pun. Sebuah situs turunan yang membacanya akan membuat tiga berkas kosong untuk memuaskan daftar, dan berkas kosong yang wajib adalah cara paling cepat sebuah daftar berhenti dibaca. Yang benar bukan menghapus barisnya, melainkan mengatakan **siapa yang memikul perannya di sini**.

Yang ditambahkan sejak: [`standar-performa-dan-keamanan.md`](standar-performa-dan-keamanan.md) — peta ke standar internasional beserta daftar celahnya ([ADR-0028](../adr/0028-jangkar-standar-performa-dan-keamanan.md)).

Dokumentasi yang menyimpang dari kode lebih berbahaya daripada tidak ada dokumentasi: ia dipercaya. Karena itu **memperbarui dokumen adalah bagian dari iterasi yang sama**, bukan pekerjaan susulan.
