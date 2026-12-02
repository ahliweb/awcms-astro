🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](experience-layer-architecture-fitness-2026-11-29.md)

<!-- i18n-source-hash: sha256:185fa87040ec223ee320c3ebf39accc7153cdee71f96ca743c392ace14773361 -->

# Kebugaran arsitektur lapisan pengalaman dan batas API

## Kendali dokumen

- **Versi:** v1.0.1
- **Terakhir diperbarui:** 2026-12-02
- **Status:** Hanya riset dan rujukan. Setiap fixture, celah, dan calon isu di bawah ini adalah **usulan**. Tidak ada kode produk, rute, dependensi, perubahan tes, keputusan Gerbang 9 atau Gerbang 15, maupun izin untuk mengimplementasikan. Dokumen ini tidak membuka isu apa pun.
- **Pelacak:** [#216](https://github.com/ahliweb/awcms-astro/issues/216) (ditutup saat dokumen ini di-merge, atas keputusan pemilik 2026-11-29: riset diterima sebagai usulan; calon isu C1–C7 baru dibuka setelah tinjauan dan Gate 9). Dibangun di atas isu kepemilikan #136 yang sudah tertutup dan inventaris [`docs/ui-contract-inventory.md`](../ui-contract-inventory.md) (isu #187); ia tidak mengulang inventaris itu, melainkan menanyakan hal yang lebih sempit tentang **batas**.
- **Snapshot bukti:** `origin/main` pada `a25a5a4558bfb16710a0ac17a9805f1bbc5c2a8d` (2026-11-28, merge #213). Setiap baris "verified" di bawah dibaca pada commit itu.
- **Asal-usul:** ditulis sesi AI pelaksana di bawah orchestrator atas instruksi pemilik, sebagai perubahan khusus dokumentasi. Bukan persetujuan merge.
- **Document Changeset:** Tautan katalog ISO/IEC 25010 dikoreksi dari 90219 (ISO/IEC/IEEE 12207:2026) ke 78176.

## Pertanyaan dan jawaban singkat

**Pertanyaan.** Apakah repo ini masih seperti yang dikatakan aturannya, yaitu lapisan pengalaman yang tidak memiliki data, logika domain, maupun otoritas, dan apakah setiap cara ia diam-diam menjadi sesuatu yang lain punya gerbang yang memerah?

**Jawaban singkat.**

- **Keadaan saat ini, terverifikasi.** 29 berkas rute di bawah `src/pages/` (26 `.astro`, 3 `.ts`), **nol** yang menyatakan `prerender = false`, `permukaanAdmin` kosong, dan kode sumber memanggil **13** operasi `awcms`: 7 saat build dengan token mesin baca-saja, 6 dari peramban pembaca tanpa kredensial. Tidak ada admin USER maupun BFF di kode.
- **Direncanakan, belum dibangun.** Permukaan admin USER (ADR-0034) dan BFF portal marketplace (ADR-0014) baru berupa dokumen.
- **Lima risiko, lima penjaga parsial.** Setiap risiko yang disebut di isu punya setidaknya satu gerbang. Semua gerbang itu memeriksa **bentuk** dengan ekspresi reguler atau daftar nama, dan masing-masing punya celah yang akan dilewati perubahan yang masuk akal. Tiga celah layak ditutup tanpa alat baru: `output: "static"` tidak ditegaskan tes mana pun; API basis data dan key-value bawaan Bun tidak terlihat oleh denylist dependensi; dan tidak ada gerbang yang memindai keluaran build untuk mencari token build.
- **Satu ketidaksesuaian yang perlu dikoreksi di tempat lain.** Brief tugas dan beberapa dokumen menyebut "tiga" permukaan `awcms`. Tes mengeraskan **tiga belas**. Ini sudah tercatat sebagai D-01 di #187 dan masih basi pada commit yang dipin (bagian 7).

## 1. Metode dan kelas bukti

Empat kelas, dengan kata yang sama seperti inventaris #187 supaya kedua laporan dapat dibaca bersama.

| Kelas | Arti di sini |
| --- | --- |
| **verified** | Dibaca pada commit yang dipin, dengan jalur berkas dan tes yang akan gagal, atau perintah yang dijalankan selama riset ini beserta hasilnya. |
| **assumed** | Dinyatakan oleh komentar, ADR, atau dokumen, atau disimpulkan dari membaca kode, dan tidak dibuktikan oleh tes atau eksekusi. |
| **planned** | Didokumentasikan sebagai pekerjaan mendatang, tanpa kode. |
| **deferred** | Ditunda oleh keputusan tercatat. |

Yang dilakukan: membaca `AGENTS.md`, ADR-0014, ADR-0034, ADR-0038, ADR-0043, ADR-0049, ADR-0050 (keputusan runtime Bun repo ini, bukan ADR `awcms` bernomor sama), ADR-0057, `docs/awcms-astro/portal-bff/`, `docs/ui-contract-inventory.md`, dan lima tes penjaga yang disebut; `grep` dan penghitungan berkas atas `src/`, `scripts/`, `server/`, `tests/`; sebuah skrip sekali pakai kecil yang memberi string contoh kepada dua ekspresi reguler pendeteksi yang disalin dari `tests/peran-situs.test.mjs` dan `tests/tanpa-backend.test.mjs`, untuk mengubah "regex ini tampaknya melewatkan X" menjadi "regex ini melewatkan X". Skrip sekali pakai itu bukan bagian repositori.

## 2. Matriks bukti: saat ini versus direncanakan

### 2.1 Rute yang ada (semuanya statis saat build)

| Keluarga | Berkas pada commit yang dipin | Rendering | Sumber data | Penjaga |
| --- | --- | --- | --- | --- |
| Beranda | `src/pages/index.astro`, `src/pages/[lang]/index.astro` (2) | statis | pembacaan `awcms` saat build | `tests/peran-situs.test.mjs` ("template ini tidak punya satu pun rute on-demand") |
| Daftar seksi, halaman, artikel, feed Atom | `[tab]/index.astro`, `[tab]/halaman/[nomor].astro`, `[tab]/[...slug].astro`, `[tab]/feed.xml.ts` dan empat yang sama di bawah `[lang]/` (8) | statis (`getStaticPaths`) | post, term, media | sama, ditambah `tests/kontrak-awcms.test.mjs` |
| Arsip kategori dan tag | `kategori/[slug]/…` dan `tag/[slug]/…`, masing-masing dengan dan tanpa `[lang]` (8) | statis | term, post | sama |
| Halaman pencarian | `cari.astro`, `[lang]/cari.astro` (2) | cangkang statis; **peramban** memanggil `awcms` | query dan suggest pencarian | `tests/kotak-cari.test.mjs`, `tests/pencarian.test.mjs` (menurut #187) |
| Privasi, peta situs, 404 | `privasi`, `sitemap`, `404`, masing-masing dengan dan tanpa `[lang]` (6) | statis | profil situs, post | sama |
| Halaman token buletin | `newsletter/confirm.astro`, `newsletter/unsubscribe.astro` (2) | statis; **peramban** mem-POST token saat diklik | konfirmasi dan berhenti langganan buletin | `tests/newsletter.test.mjs` |
| `robots.txt` | `robots.txt.ts` (1) | statis | tidak ada | `bun run audit:konten` setelah build |

Total 2 + 8 + 8 + 2 + 6 + 2 + 1 = **29** berkas. 21 memuat `getStaticPaths`; delapan sisanya adalah halaman tunggal dan endpoint `robots.txt`. **Rute yang menyatakan `prerender = false`: 0** (terverifikasi dengan `grep` atas `src/`, dan oleh pendeteksi di `tests/peran-situs.test.mjs`, yang menegaskan daftar kosong). `astro.config.mjs` menyetel `output: "static"` dan memasang `node({ mode: "standalone" })` hanya untuk **menyajikan** build (ADR-0016); ini terverifikasi dengan membaca berkasnya, tetapi lihat celah A di bagian 3.

### 2.2 Operasi `awcms` yang dipanggil kode sumber

Tabel bertanda di `.claude/skills/awcms-astro-integrasi/SKILL.md` dan `tests/kontrak-awcms.test.mjs` ("kode sumber memanggil tepat tiga belas permukaan") menetapkan himpunannya. Blok `dijanjikan` kosong.

| Siapa yang memanggil | Jumlah | Operasi | Kredensial |
| --- | --- | --- | --- |
| **Build** (proses Bun saat `astro build`, ditambah `scripts/asal-media.mjs`) | 7 | `blog/posts`, `blog/terms`, `blog/menus`, `blog/widgets`, `media/objects`, `media/public-origin`, `site-profile/composed` (semua `GET`) | `AWCMS_API_TOKEN`, kredensial mesin kelas baca; tenant diturunkan dari token (`tests/kontrak-awcms.test.mjs`, "tenant diturunkan dari token") |
| **Peramban pembaca** | 6 | `site-search/query`, `site-search/suggest` (`GET`); `analytics/collect`, `newsletter/subscribe`, `newsletter/confirm`, `newsletter/unsubscribe` (`POST`) | tidak ada: anonim, `credentials` tidak pernah disetel (ADR-0043, ADR-0044, ADR-0049) |

Ketujuh panggilan build adalah pembacaan `GET`. Dua pengecualian `POST` masing-masing satu berkas (`src/components/BeaconKunjungan.astro`, `src/lib/newsletter.ts`) dan `tests/tanpa-backend.test.mjs` menegaskan keduanya tidak membawa `credentials` maupun header otorisasi. Keberadaan tiap operasi di hulu diperiksa di #187 terhadap OpenAPI `awcms` pada SHA yang berbeda dan **tidak diverifikasi ulang di sini** (assumed, dibawa dari sana).

### 2.3 Permukaan terautentikasi

| Permukaan | Kelas | Bukti |
| --- | --- | --- |
| Admin USER lewat `permukaanAdmin` (ADR-0034) | **planned**, tanpa kode | `permukaanAdmin.prefiks` dan `.peran` kosong; `tests/peran-situs.test.mjs` ("template ini TIDAK menyatakan satu pun permukaan admin") |
| BFF portal marketplace: `/penjual/**`, `/affiliate/**`, `/_portal-api/**` (ADR-0014) | **planned**, tertahan di balik `docs/awcms-astro/portal-bff/04-kesiapan.md` | tidak ada string itu di bawah `src/` atau `server/`; `PREFIKS_ADR_0014` di `tests/peran-situs.test.mjs` hanya daftar izin prefiks |
| Admin SYSTEM (modul, peran, tenant, jejak audit) | **tidak di sini, berdasarkan keputusan** | ADR-0020, ADR-0034 bagian 3; `owner` ditolak oleh `tests/peran-situs.test.mjs` ("`owner` DITOLAK") |
| Lead publik, persetujuan, dan klien realtime | **planned** (dokumen bertanda usulan) | `docs/crm-public-ux-contract.md`, `docs/bun-realtime-client-boundary.md`; tidak diulang di sini |

`server/penyaji.mjs` adalah penyaji berkas statis dengan header (`http.createServer`, tanpa `fetch`, tanpa impor basis data, terverifikasi dengan membaca impornya). Ia satu-satunya proses runtime di repo dan tidak memiliki data.

## 3. Risiko demi risiko: gerbang, celah, fixture negatif usulan

Panduan membaca. **Gerbang** adalah tes atau skrip yang sudah ada. **Menolak** adalah hal yang terbukti memerahkannya. **Celah** adalah perubahan yang lolos darinya. **Fixture** adalah kasus negatif usulan yang memakai ulang berkas tes dan pola yang sudah ada, bukan alat baru. Dua pola yang sudah ada di repo dipakai ulang: pendeteksi murni yang diekspor dengan kasus mutasi merah dan hijau (`periksaKosakataNews` di `tests/kosakata-news.test.mjs`) dan pohon berkas sementara yang diumpankan ke skrip (`pohon()` di `tests/audit-aset.test.mjs`).

### R1. SSR yang tidak dideklarasikan siapa pun

| Butir | Isi | Status |
| --- | --- | --- |
| Gerbang | `tests/peran-situs.test.mjs`: "template ini tidak punya satu pun rute on-demand" dan "tidak ada rute `prerender = false` yang tidak dideklarasikan" | verified |
| Menolak | setiap berkas `src/pages/**/*.{astro,ts}` yang cocok dengan `export\s+const\s+prerender\s*=\s*false` dan jalurnya tidak diawali entri `permukaanAdmin.prefiks` atau salah satu dari `/penjual`, `/affiliate`, `/_portal-api` | verified |
| Celah A | **`output: "static"` di `astro.config.mjs` tidak ditegaskan tes mana pun.** Satu suntingan menjadi `"server"` membuat setiap halaman on-demand, tidak ada berkas yang menyatakan `prerender = false`, dan pendeteksi tetap hijau. Komentar di konfigurasi meminta ADR; tidak ada yang menegakkannya. `grep` atas `tests/` tidak menemukan tes yang membaca `astro.config.mjs` untuk `output` | verified (ketiadaan tes) |
| Celah B | Glob pendeteksi adalah `**/*.{astro,ts}`. Berkas rute dengan ekstensi lain (`.js`, `.mjs`, `.md`, `.mdx`, `.html`) tidak dibaca. Apakah Astro membolehkan tiap ekstensi itu menyatakan `prerender` **tidak diuji di sini** | verified (glob); assumed (perilaku Astro per ekstensi) |
| Celah C | Regex menuntut `export const prerender = false` secara harfiah. `export let`, `export { x as prerender }`, dan `!true` lolos darinya (dijalankan dengan string contoh selama riset ini: ketiganya tidak cocok) | verified |
| Celah D | Pencocokan prefiks memakai `startsWith`, sehingga `/penjual` yang dideklarasikan juga mengizinkan `/penjualan-baru`. Dampaknya rendah hari ini karena daftar prefiks kosong atau tetap | assumed (dibaca dari kode, tidak dijalankan) |
| Fixture | Ekspor pendeteksi sebagai `periksaRuteOnDemand(isi, nama, diizinkan)` di `tests/peran-situs.test.mjs` dan tambahkan kasus merah untuk `export let`, bentuk `export { as }`, dan rute `.mjs` yang tidak dideklarasikan, ditambah satu tes bahwa `astro.config.mjs` masih memuat `output: "static"` setelah komentar dibuang, memakai pembuangan komentar yang sudah ada di berkas itu. Kasus merah membawa teks contoh sebaris, seperti `periksaKosakataNews` | proposed |

### R2. Akses basis data langsung atau logika domain

| Butir | Isi | Status |
| --- | --- | --- |
| Gerbang | `tests/tanpa-backend.test.mjs`: "package.json tidak memuat satu pun paket kelas backend" (denylist per kelas: driver basis data, ORM dan alat migrasi, framework server, antrean dan cache berbagi, sesi dan penerbitan kata sandi atau token), "tidak ada berkas .sql maupun direktori migrasi" | verified |
| Menolak | paket bernama di `dependencies` atau `devDependencies`; berkas `.sql` atau `sql/`, `migrations/`, `prisma/`, `drizzle.config.*`, `knexfile.*`, `ormconfig.json` | verified |
| Celah E | **Bun adalah satu-satunya runtime (ADR-0050 repo ini), dan Bun membawa klien basis data, cache, dan penyimpanan objek di dalam runtime itu sendiri**: `bun:sqlite`, `Bun.sql`, `Bun.redis`, `Bun.S3Client`, ditambah `node:sqlite`. Tidak satu pun entri `package.json`, sehingga denylist tidak dapat melihatnya. `grep` untuk nama-nama itu atas `src/`, `scripts/`, `server/`, dan `tests/` tidak menemukan apa pun hari ini, jadi tidak ada pelanggaran saat ini dan tidak ada gerbang | verified (grep); keberadaan API itu di Bun yang dipin adalah **assumed** dari dokumentasi runtime dan tidak dijalankan di sini |
| Celah F | Gerbang menyatakan batasnya sendiri: ia memeriksa bentuk, bukan niat. Situs yang menyimpan data di layanan pihak ketiga lewat `GET` lolos seluruhnya. Itu batas yang tercatat, bukan cacat | verified (dinyatakan di kepala tes dan ADR-0038) |
| Celah G | `server/` dikecualikan dari `berkasKode()` (ia hanya membaca `src` dan `scripts`). Impor basis data yang ditambahkan ke `server/penyaji.mjs` karena itu berada di luar pemindaian impor, bila pernah ditambahkan | verified (dibaca dari kode) |
| Fixture | Tambahkan satu tes ke `tests/tanpa-backend.test.mjs` dengan pemindaian tanpa-komentar yang sama seperti pemeriksaan `method`, atas `src`, `scripts`, dan `server`, yang menolak specifier impor di atas; kasus merah diumpankan sebagai string sebaris lewat fungsi murni kecil. Tanpa dependensi baru dan tanpa skrip baru | proposed |

### R3. Admin SYSTEM yang merembes masuk

| Butir | Isi | Status |
| --- | --- | --- |
| Gerbang | `tests/peran-situs.test.mjs`: "`owner` DITOLAK, apa pun kapitalisasinya", "prefiks admin tidak boleh menelan situs publiknya", "deklarasi separuh ditolak"; `tests/kosakata-news.test.mjs` untuk `/blog` | verified |
| Menolak | `owner` di `permukaanAdmin.peran` dalam kapitalisasi apa pun; prefiks yang sama dengan `/`, sebuah locale, atau slug tab; prefiks tanpa peran dan sebaliknya; tab, prefiks admin, atau berkas rute yang mengklaim `blog` | verified |
| Celah H | Hanya peran harfiah `owner` yang ditolak. Peran yang dinamai untuk kuasa sistem dengan nama lain (pengelolaan platform, tenant, atau modul) ditolak oleh prosa dan oleh default-deny `awcms`, bukan oleh gerbang di sini. Itu disengaja: kolom kedua tabel peran adalah "apa yang dikelola", dan kendali sesungguhnya adalah otorisasi `awcms`, yang tidak dapat diuji repo ini | verified (desain); sisi `awcms` **belum terverifikasi saat pengambilalihan** |
| Celah I | Aturan 4 ADR-0034, "tidak ada fitur yang hanya ada di sini", tidak dapat digerbangi dari repo ini: katalog izin dan registri layar tinggal di `awcms` | verified (dinyatakan di `AGENTS.md` dan `checklist-repo-baru.md`) |
| Celah J | Tidak ada tes yang menolak `permukaanAdmin.prefiks` yang dideklarasikan dan diawali `/admin`, yang akan membayangi kosakata `/admin/*` milik `awcms` seperti `/blog` (kasus itu ditolak untuk `/blog` oleh `tests/kosakata-news.test.mjs`) | assumed (dibaca dari kode; tidak dijalankan) |
| Fixture | Di `tests/peran-situs.test.mjs`, jadikan pemeriksaan prefiks sebagai `periksaPrefiksAdmin(prefiks, locales, tabs)` murni dengan kasus merah untuk `/admin`, `/admin/x`, dan varian huruf besar, meniru `periksaKosakataBlog`. Celah alias `owner` tetap menjadi batas yang didokumentasikan | proposed |

### R4. Rahasia di keluaran statis

| Butir | Isi | Status |
| --- | --- | --- |
| Gerbang (tidak langsung) | `src/lib/env.ts` membaca rahasia hanya lewat `process.env` dan tidak pernah lewat nama `PUBLIC_`; `.env.example` berkata "jangan menambah alias `PUBLIC_` untuk token"; `.dockerignore` mengecualikan `.env*`; `Dockerfile` hanya menyalin `dist/client`, server terbundel, dan dua berkas kecil ke tahap runtime, sehingga `ARG` untuk token tidak masuk image runtime | verified (dibaca) |
| Gerbang (langsung) | tidak ada. `tests/keluaran-csp.test.mjs` membaca HTML hasil build untuk gaya dan skrip inline serta origin eksternal; `bun run audit:konten` membaca build untuk SEO, tautan, dan key pesan yang bocor; keduanya tidak mencari token atau string bearer | verified (ketiadaan; grep prefiks token atas `scripts/` tidak menemukan apa pun) |
| Celah K | **Tidak ada gerbang yang memindai `dist/client/` untuk token build.** Token punya bentuk yang dapat dikenali (awalan `awcmsm_`, lihat `src/lib/awcms/tenant.ts` dan contoh di `tests/identitas-situs.test.mjs`). Komponen yang menyisipkannya, atau alias berawalan `PUBLIC_`, akan mengirimkannya dan setiap gerbang tetap hijau | verified |
| Celah L | Tidak ada yang menolak variabel `PUBLIC_AWCMS_*` atau pembacaan `import.meta.env.PUBLIC_*` atas nama `AWCMS_*`. `grep` tidak menemukan `PUBLIC_` di `src/` hari ini | verified (grep) |
| Celah M | Bukan rahasia tetapi sensitif: token mencapai `astro build` lewat lingkungan dan URL dasar `awcms` mungkin tampil di log build. Di luar lingkup gerbang di sini | assumed |
| Fixture | Pakai ulang `tests/keluaran-csp.test.mjs`, yang sudah melewati dirinya sendiri tanpa build dan sudah menelusuri setiap `dist/client/**/*.html`: tambahkan satu asersi bahwa tidak ada halaman maupun berkas `.js` atau `.json` yang cocok dengan `awcmsm_[0-9a-f]+_` atau kata `Bearer` diikuti spasi, dengan kasus merah yang menulis berkas palsu ke direktori keluaran sementara. Tambahkan satu tes sumber, di `tests/tanpa-backend.test.mjs` atau `tests/peran-situs.test.mjs`, yang menolak `PUBLIC_` diikuti `AWCMS_` di `src/`, `astro.config.mjs`, dan `.env.example` | proposed |

### R5. Drift kontrak

| Butir | Isi | Status |
| --- | --- | --- |
| Gerbang | `tests/kontrak-awcms.test.mjs`: himpunan permukaan yang dipanggil dikunci dua arah terhadap tabel bertanda di kedua berkas skill; tidak ada permukaan dijanjikan yang juga dipanggil; tenant dari token; perilaku traversal, predikat terbit, urutan, media, dan taksonomi terhadap `fetch` palsu tulisan tangan | verified |
| Menolak | permukaan keempat belas, baris tabel basi, janji hantu; dan perilaku yang disebut. Field yang diganti namanya di hulu **tidak** ditolak | verified |
| Celah N | **Tidak ada tes yang membandingkan fixture konsumen dengan skema OpenAPI hulu** (G-01 di #187). Diputuskan 2026-11-20 tinggal di sisi `awcms` sebagai fixture terpin yang dikonsumsi di sini; isu konsumen [#194](https://github.com/ahliweb/awcms-astro/issues/194) **terbuka** pada riset ini, menunggu Gerbang 9 dan paketnya | verified (status terbuka dibaca dengan `gh`); keputusan `awcms` adalah klaim lintas-repo, lihat bagian 6 |
| Celah O | Status kegagalan klien HTTP selain batas waktu dan konfigurasi buruk tidak teruji (G-02, G-03 di #187) | verified (dibawa dari #187; tidak dijalankan ulang) |
| Celah P | Kontrak AsyncAPI `awcms` yang disebut di baris dependensi isu **tidak ditemukan atau dibaca** selama riset ini. Tidak ada klaim tentangnya | belum terverifikasi saat pengambilalihan |
| Fixture | Tidak ada fixture baru di sini. Drift adalah satu-satunya risiko yang calon yang sudah ada (#194) adalah jawaban yang tepat; dokumen ini hanya mencatat bahwa ia tetap celah terbesar yang terbuka dan tidak boleh digandakan dengan skema salinan tangan | ditunda ke #194 |

### Ringkasan kelimanya

| Risiko | Gerbang yang ada | Celah | Kelas celah |
| --- | --- | --- | --- |
| R1 SSR tak dideklarasikan | peran-situs | A, B, C, D | satu struktural (A), tiga bentuk regex |
| R2 basis data atau logika domain | tanpa-backend | E, G | struktural (API bawaan runtime, `server/` tidak dipindai) |
| R3 admin SYSTEM | peran-situs, kosakata-news | H, I, J | karena desain atau tidak dapat digerbangi di sini, satu kecil (J) |
| R4 rahasia di keluaran statis | tidak ada yang langsung | K, L | struktural |
| R5 drift kontrak | kontrak-awcms | N, O, P | terlacak (#194) |

## 4. Rujukan modularitas (hanya konsep)

Rujukan dipakai untuk kosakata dan satu pertanyaan masing-masing. Tidak ada teks, kode, atau dependensi yang disalin atau diterima. Halaman penerbit untuk tiga di antaranya menolak akses otomatis (HTTP 403), sehingga untuk itu judul, penulis, tempat terbit, dan tahun dibaca dari rekaman metadata Crossref yang terbuka, dan teks lengkapnya **tidak dibaca**.

| Rujukan | Yang diperiksa | Status saat pengambilalihan | Konsep yang dipakai |
| --- | --- | --- | --- |
| Parnas, "On the criteria to be used in decomposing systems into modules", Communications of the ACM, 1972 ([DOI](https://doi.org/10.1145/361598.361623)) | metadata lewat Crossref saja; halaman ACM menjawab 403 | metadata terverifikasi; **teks lengkap belum terverifikasi saat pengambilalihan** | urai berdasarkan keputusan yang disembunyikan modul, bukan langkah pemrosesan. Di sini: unit yang menyembunyikan "siapa otoritas atas data" adalah modul `awcms` (ADR-0038), dan repo ini hanya menyembunyikan presentasi |
| Al-Qora'n dan Al-Said Ahmad, "Modular Monolith Architecture in Cloud Environments: A Systematic Literature Review", Future Internet, 2025 ([DOI](https://doi.org/10.3390/fi17110496)) | metadata dan abstrak lewat Crossref; halaman MDPI menjawab 403 | metadata dan abstrak terverifikasi; **teks lengkap belum terverifikasi saat pengambilalihan** | tinjauan itu melaporkan terminologi yang tidak konsisten, dukungan alat yang lemah, dan tolok ukur empiris yang terbatas untuk monolit modular, sehingga klaim batas apa pun di sini adalah bukti lokal, bukan temuan literatur |
| Fritzsch dkk., "Developing a Framework for the Quality-Driven Migration to Microservices: A Multi-Method Design Science Study", Software: Practice and Experience, 2026 ([DOI](https://doi.org/10.1002/spe.70062)) | metadata dan abstrak lewat Crossref; halaman Wiley menjawab 403 | metadata dan abstrak terverifikasi; **teks lengkap belum terverifikasi saat pengambilalihan** | subjeknya migrasi dari monolit ke layanan. Ia hanya mendukung poin yang lemah dan tidak langsung: memindahkan otoritas melintasi batas adalah keputusan berbasis kualitas dengan ukuran, seperti ADR-0014 memperlakukan BFF. Ia bukan bukti tentang desain statis repo ini |
| Referensi Spring Modulith, "Verifying application module structure" ([halaman](https://docs.spring.io/spring-modulith/reference/verification.html)) | halaman dibaca; hanya diringkas | terverifikasi sebagai contoh konsep | batas dapat diperiksa dengan verifikasi terprogram (tanpa siklus, akses hanya ke API sebuah modul, dependensi yang diizinkan eksplisit) yang melempar saat pelanggaran dan biasanya dijalankan dari rangkaian tes. Itu bentuk yang sama dengan tes penjaga repo ini; ia contoh konsep, **bukan** alat untuk diadopsi, dan tidak ada darinya yang diterima |
| ISO/IEC 25010 ([halaman katalog](https://www.iso.org/standard/78176.html)) | halaman menjawab 403 saat diambil; tautan dikoreksi 2026-12-02 (yang lama, 90219, adalah ISO/IEC/IEEE 12207:2026) | **edisi 2023 dilaporkan hasil pencarian web yang menamai halaman itu; isi halaman belum dibaca** | standar hanya disebut sebagai keluarga karakteristik mutu (kemudahan perawatan dan modularitas di antaranya) tempat "kebugaran arsitektur" diukur. Tidak ada teks standar yang direproduksi |

Yang mengalir dari rujukan, sengaja sederhana: batas adalah keputusan desain (Parnas), diperiksa secara mekanis saat build atau tes (Spring Modulith sebagai contoh bentuk), dan dasar bukti untuk klaim monolit modular secara umum tipis (tinjauan). Tidak satu pun mengubah aturan; ia hanya mendukung menjaga tiap penjaga tetap kecil, bernama, dan lokal.

## 5. Usulan celah terarah dan calon isu implementasi

Hanya usulan. **Dokumen ini tidak membuka isu apa pun.** Menurut alur kerja repo, isu implementasi dibuka setelah tinjauan dokumen ini dan Gerbang 9. Setiap calon bersifat atomik, memakai ulang berkas tes yang ada, dan tidak menambah dependensi. Ukuran memakai skala S, M repo.

| # | Judul calon | Menutup | Kriteria (singkat) | Ukuran |
| --- | --- | --- | --- | --- |
| C1 | test: tegaskan `output: "static"` di `astro.config.mjs` | A | tes di `tests/peran-situs.test.mjs` membaca konfigurasi tanpa komentar dan gagal pada `output` lain; kasus merah lewat string sebaris | S |
| C2 | test: perkeras pendeteksi on-demand (bentuk dan ekstensi) | B, C | pendeteksi menjadi fungsi murni dengan kasus merah untuk `export let`, `export { as prerender }`, dan rute `.mjs`; keputusan tentang `.js`, `.md`, `.mdx`, dan `.html` dicatat setelah pemeriksaan `astro build` sekali jalan | S |
| C3 | test: tolak API basis data dan cache bawaan runtime | E, G | satu pemindaian `src`, `scripts`, dan `server` untuk `bun:sqlite`, `Bun.sql`, `Bun.redis`, `Bun.S3Client`, `node:sqlite`; kasus merah sebaris; kata-kata `AGENTS.md` dan ADR-0038 tidak berubah | S |
| C4 | test: tanpa token build atau alias `PUBLIC_` di keluaran | K, L | asersi di `tests/keluaran-csp.test.mjs` atas `dist/client/`, melewati diri dengan pesan yang ada bila tanpa build, dan pemeriksaan sumber untuk `PUBLIC_` ditambah `AWCMS_` | S |
| C5 | test: prefiks admin tidak boleh membayangi kosakata `awcms` | J | `periksaPrefiksAdmin` dengan kasus merah untuk `/admin` | S |
| C6 | docs: koreksi pernyataan "tepat tiga" dan "Proposed" | D-01, D-03, D-04 (bagian 7) | `AGENTS.md`, `AGENTS.id.md`, `permukaan-admin-user`, `checklist-repo-baru` dan cerminnya menyebut tiga belas dan Accepted | S |
| C7 | yang sudah ada: konsumsi paket fixture `awcms` | N | [#194](https://github.com/ahliweb/awcms-astro/issues/194), sudah terbuka; menunggu Gerbang 9 dan paketnya | M |

Urutan dan ketergantungan: C1 sampai C5 saling bebas tetapi semuanya menyentuh dua atau tiga berkas tes yang sama, sehingga dikerjakan berurutan untuk menghindari konflik merge. C6 menyunting `AGENTS.md` sehingga masuk perubahan tersendiri setelah pekerjaan dokumentasi yang terbuka. C7 tidak berubah dan mandiri.

Sengaja tidak diusulkan: pemindai baru, alat graf dependensi, kerangka tes arsitektur, atau kode BFF apa pun. Kriteria isu sendiri berkata memakai ulang pemeriksaan yang ada alih-alih menambah alat yang redundan, dan kelima celah di atas semuanya dapat ditutup di dalam berkas tes yang ada.

## 6. Pernyataan lintas-repo dan kepemilikannya

Pernyataan ini menggambarkan repositori `awcms`, yang tidak dapat disunting atau diverifikasi penuh oleh repo ini. Masing-masing ditandai milik repo itu. Nomor ADR di bawah adalah ADR `awcms` kecuali dinyatakan lain.

- `awcms` ADR-0045 (sistem pencatat dan gagasan BFF), ADR-0065 (kontrak konsumen dibekukan), ADR-0070 (peran keluarga, dengan ADR-0034 repo ini sebagai pasangannya), ADR-0012 (admisi modul), dan ADR-0156 (alur pengembangan v2) ada sebagai berkas di repositori `awcms` saat penulisan; keberadaannya dipastikan dari daftar direktori `docs/adr/`-nya, isinya **tidak dibaca ulang**.
- `awcms` ADR-0167 (fixture turunan kontrak dan pemeriksaan kesesuaian dua sisi) juga ada di sana sebagai berkas. Keputusannya sebagaimana diringkas di inventaris #187 repo ini dibawa, **tidak diverifikasi ulang saat pengambilalihan**.
- Isu `awcms` yang disebut inventaris untuk paket fixture (awcms#1379): dibaca dengan `gh` selama riset ini, isu `awcms` bernomor 1379 berjudul "[F0/92] riset: rancang mock OpenAPI dan uji kontrak dua arah" dan sudah tertutup, yang tidak jelas cocok dengan isu generator dan paket fixture. Rujukan silang di inventaris perlu diperiksa ulang sebelum ada yang bersandar padanya. Ini dicatat sebagai ketidakpastian, bukan kesalahan.
- Apakah otorisasi default-deny `awcms` benar-benar menolak setiap operasi yang mungkin dipanggil tombol admin USER berada di luar jangkauan repo ini dan **tidak terverifikasi**.

## 7. Drift dokumentasi yang ditemukan (tidak diperbaiki di sini)

Memperbaikinya menyunting dokumen bersama yang tidak boleh disentuh tugas ini, sehingga hanya didaftar.

| ID | Pernyataan | Kenyataan pada commit yang dipin |
| --- | --- | --- |
| D-01 (terbuka sejak #187) | `AGENTS.md` (Definition of Done), `docs/awcms-astro/permukaan-admin-user.md` dan cermin menyebut gerbang mengeraskan permukaan menjadi "tepat tiga" | `tests/kontrak-awcms.test.mjs` mengeraskan tiga belas |
| D-03 (terbuka sejak #187) | `docs/awcms-astro/checklist-repo-baru.md` menyebut "tepat tiga" | sama |
| D-04 (baru) | `AGENTS.md` ("The mandatory workflow") dan `checklist-repo-baru.md` menyebut ADR-0057 "Proposed" | ADR itu sendiri mencatat Accepted pada 20 November 2026 |

Brief tugas untuk riset ini memakai angka "tiga"; angka itu berasal dari D-01.

## 8. Yang dijalankan dan yang tidak

| Langkah | Hasil |
| --- | --- |
| `git rev-parse HEAD` di work tree | `a25a5a4558bfb16710a0ac17a9805f1bbc5c2a8d` |
| Penghitungan berkas dan `grep` atas `src/`, `scripts/`, `server/`, `tests/` | sebagaimana dinyatakan di bagian 2 dan 3 |
| String contoh melalui dua ekspresi reguler pendeteksi | `export let`, `export { as prerender }`, `!true` tidak cocok; `fetch(u,{method})`, `method: verb`, `<form method="post">`, `navigator.sendBeacon`, `xhr.open("POST")`, dan kunci `"method"` bertanda kutip tidak cocok dengan regex jalur tulis (semuanya nol kecocokan) |
| `gh issue view` untuk #216, #136, #194 dan isu `awcms` 1379; daftar `gh api` untuk `docs/adr/` `awcms` | sebagaimana dinyatakan |
| Halaman rujukan | tabel di bagian 4 |
| `bun test` atas empat tes penjaga | **tidak selesai**: antrean CI lokal dipegang sesi lain dan eksekusi dihentikan pelaksana setelah menunggu lebih dari tiga menit, atas instruksi orchestrator; tidak ada hasil. Perilaku penjaga di atas berasal dari membaca kode, bukan dari eksekusi baru |
| `bun run audit:translation`, `bun run audit:dokumen`, `bun run audit:rilis` | **tidak dijalankan lokal** karena alasan yang sama; CI pull request adalah buktinya |
| `bun run build`, `audit:konten`, axe, `awcms` sungguhan | tidak dijalankan; tidak diperlukan untuk perubahan khusus dokumentasi |

Risiko lanjutan terhadap kesimpulan: temuan ekspresi reguler hanya mengenai kasus yang dicoba; klaim API bawaan Bun bergantung pada versi Bun yang dipin; dan verifikasi pernyataan hulu terbatas sebagaimana dikatakan bagian 6.

## Changelog

- v1.0.1 (2026-12-02): tautan katalog ISO/IEC 25010 dikoreksi; tautan lama (90219) mengarah ke ISO/IEC/IEEE 12207:2026.
- v1.0.0 (2026-11-29): versi pertama dari isu #216; matriks bukti, tabel risiko dengan fixture usulan, daftar rujukan, calon isu, dan daftar drift; cermin Indonesia.
