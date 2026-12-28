🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](README.md)

<!-- i18n-source-hash: sha256:71187b2dac1dcc251148dc2a55397444da2950fd1e9c5dd4ea9e37af4aed7312 -->

# Architecture Decision Records

Catatan keputusan beserta alasannya. Ditulis supaya usulan yang sama tidak
muncul lagi enam bulan kemudian tanpa ada yang ingat kenapa ia ditolak dulu.

Sebuah perubahan butuh ADR bila ia:

- mengubah bentuk keluaran (statis ↔ server, struktur route);
- mengubah postur keamanan (CSP, header, origin yang diizinkan);
- menambah dependency runtime atau layanan pihak ketiga;
- mengubah dari mana konten atau aset berasal;
- membalik salah satu keputusan di bawah.

Yang **tidak** butuh ADR: menyunting salinan halaman, menambah seksi,
menyesuaikan gaya, menambah tes.

| # | Keputusan | Status |
| --- | --- | --- |
| [0014](0014-rendering-campuran-dan-bff-portal.md) | Rendering campuran (static-by-default + rute on-demand) dan BFF portal marketplace | Diterima |
| [0015](0015-runtime-bun-menutup-divergence-keluarga.md) | Runtime Bun, menutup divergence runtime dari keluarga AWCMS | Diterima |
| [0016](0016-penyajian-bun-di-belakang-traefik-tanpa-nginx.md) | Penyajian oleh Bun di belakang Traefik/Coolify; nginx dilepas | Diterima |
| [0017](0017-peran-admin-owner-internal.md) | Repo ini memikul halaman admin OWNER/INTERNAL | Digantikan [ADR-0020](0020-layar-admin-kembali-ke-awcms.md) |
| [0018](0018-kontrak-build-token-mesin-dan-traversal-konten.md) | Kontrak build terhadap `awcms`: tenant dari token mesin, traversal cursor, gerbang terjemahan | Diterima |
| [0019](0019-csp-ketat-dikirim-penyaji.md) | CSP ketat dikirim penyaji; skrip tidak lagi tinggal di dalam HTML | Diterima |
| [0020](0020-layar-admin-kembali-ke-awcms.md) | Layar admin kembali ke `awcms`; repo ini murni publik + BFF — **dipersempit** [ADR-0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) menjadi layar admin SISTEM saja | Diterima |
| [0021](0021-tahan-pengembangan-menunggu-fondasi-awcms.md) | Pengembangan repo ini ditahan sampai fondasi `awcms` selesai | Digantikan [ADR-0027](0027-penahanan-adr-0021-selesai.md) |
| [0022](0022-situs-menerbitkan-tenant-default-awcms.md) | Situs ini menerbitkan tenant DEFAULT (owner) `awcms` | Diterima |
| [0023](0023-penahanan-dipersempit-pekerjaan-tanpa-awcms.md) | Penahanan ADR-0021 dipersempit: pekerjaan yang tidak membutuhkan `awcms` boleh mendarat | Diterima |
| [0024](0024-seni-lokal-di-src-assets.md) | Seni lokal di `src/assets/`, di-resolve `import.meta.glob` sebagai URL | Diterima |
| [0025](0025-gambar-artikel-dari-media-awcms.md) | Gambar artikel dari media `awcms`: resolusi sekali per build, `img-src` yang ditanyakan | Diterima |
| [0026](0026-kartu-share-per-artikel-dari-media-awcms.md) | Kartu share per artikel dari media `awcms`, dengan metadata yang ikut berpindah | Diterima |
| [0027](0027-penahanan-adr-0021-selesai.md) | Penahanan ADR-0021 selesai: kedua indikatornya terpenuhi | Diterima |
| [0028](0028-jangkar-standar-performa-dan-keamanan.md) | Postur performa dan keamanan diikat ke standar yang disebut namanya (OWASP, ISO 27001, SSDF, Core Web Vitals) | Diterima |
| [0029](0029-hsts-digerbangi-produksi-tanpa-includesubdomains.md) | HSTS dikirim penyaji, digerbangi produksi, tanpa `includeSubDomains` | Diterima |
| [0030](0030-aturan-tertulis-mendapat-pemeriksanya.md) | Empat aturan yang sudah tertulis mendapat pemeriksanya; rantai pasok dipin ke SHA dan digest | Diterima |
| [0031](0031-sbom-cyclonedx-dari-lockfile-pada-rilis.md) | SBOM CycloneDX diturunkan dari `bun.lock` pada setiap rilis, deterministik dan tanpa dependency baru | Diterima |
| [0032](0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) | Dua celah terakhir ADR-0028 ditutup: CodeQL dengan cakupan dihitung-dinyatakan, dan CWV lab terkondisi sumber konten | Diterima |
| [0033](0033-seksi-berita-urutan-dari-tanggal-dan-dua-tanggal-yang-terpisah.md) | Seksi berita: urutan dari `publishedAt`, predikat terbit `awcms` ditiru, dan `datePublished`/`dateModified` berhenti dilipat menjadi satu | Diterima |
| [0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) | Publik sebagai fungsi utama; admin USER hanya bila dinyatakan, admin utama (`owner`) tidak pernah | Diterima |
| [0035](0035-feed-atom-per-seksi-berita-dan-gerbang-atas-xml.md) | Feed Atom per seksi berita, dan gerbang atas SETIAP `.xml` di keluaran | Diterima |
| [0036](0036-news-adalah-kosakata-repo-ini-dan-sebuah-tab-yang-memikulnya.md) | `/news/` adalah kosakata URL repo ini dan `/blog/` kosakata `awcms`; bentuknya sebuah tab bernama `news` ber-`urutanSeksi: "terbaru"`, bukan keluarga rute baru | Diterima |
| [0037](0037-pin-typescript-6-adalah-syarat-hidupnya-gerbang-astro-check.md) | Pin TypeScript 6.x adalah syarat hidupnya gerbang `astro check`; menaikkannya keputusan tingkat keluarga, dan gerbangnya mendarat bersamanya | Diterima |
| [0038](0038-kebutuhan-backend-menjadi-modul-di-awcms.md) | Satuan sebuah kebutuhan backend adalah MODUL di `awcms`; repo ini membaca dan tidak menulis, dan keempat batasnya digerbangi | Diterima |
| [0039](0039-english-is-the-source-language.md) | Inggris adalah bahasa sumber di jalur telanjang, Indonesia cerminnya di `<nama>.id.md`; buku besar yang hanya boleh menyusut, dan tiga gerbang yang bergerak lebih dulu | Diterima |
| [0040](0040-changeset-menyatakan-bump-semver.md) | Sebuah changeset menyatakan `bump`-nya sendiri, dan rilis menurunkan `vX.Y.Z` dari yang terbesar di antara yang menunggu; penguraian ketat mengakhiri tag yang berbunyi `v0.2.NaN` | Diterima |
| [0041](0041-locale-stays-at-the-root-and-two-vary-names-are-refused.md) | Locale default tetap memegang AKAR — prefiks `awcms` ADR-0098 tidak diadopsi, karena build statis tidak punya apa pun yang bisa dikelirukan cache bersama; yang DISERAP adalah penolakannya atas `Vary: Cookie` dan `Vary: Accept-Language`, dan `/blog/**` akhirnya mendapat pemeriksa yang tak pernah dimiliki ADR-0036 | Diterima |
| [0042](0042-a-byline-is-the-first-per-person-data-this-template-publishes.md) | Byline dirender pada ketiga permukaan yang menyebut penulis, yang tidak ada tetap tidak ada alih-alih jatuh ke nama penerbit, simpul `Person` membawa nama dan tidak lebih, dan properti "nol data per-orang" yang dinyatakan tiga dokumen dipensiunkan demi kewajiban di baliknya | Diterima |
| [0043](0043-the-readers-browser-calls-awcms-and-nothing-else-changes.md) | Peramban pembaca memanggil pencarian `awcms` langsung — tanpa header, tanpa kredensial, tenant dari `Origin`; snippet tidak pernah menjadi HTML dan tidak ada markup yang dirakit di JavaScript; nilai facet tanpa label yang bisa dibaca tidak merender chip; `connect-src` menempuh jalan yang sama dengan `img-src` | Diterima |
| [0044](0044-what-a-page-view-may-cost-a-reader.md) | Sebuah situs boleh memanggil beacon pengunjung hanya bila ia menyatakannya, dan selalu TANPA kredensial — sehingga cookie `awcms_visitor_key` tidak pernah tersimpan, "tanpa analitik yang mengikat identitas" selamat kata demi kata, dan tidak ada yang perlu diberi banner persetujuan | Diterima |
| [0045](0045-a-section-comes-from-the-cms-vocabulary-not-from-a-sidecar-only-we-write.md) | Seksi sebuah artikel diselesaikan dari taksonomi tenant, dengan `contentJson.awcmsAstro` dipertahankan sebagai penimpa eksplisit — karena sidecar itu ditulis SATU CLI migrasi dan bukan oleh jalur authoring mana pun, sehingga setiap artikel yang ditulis editor di awcms terbuang dari build tanpa satu pun kegagalan | Diterima |
| [0046](0046-a-video-embed-is-refused-here-and-that-is-a-divergence-not-an-omission.md) | Embed video ditolak di sini pada setiap deployment tanpa saklar — `awcms` ADR-0110 memberi operatornya sebuah origin `frame-src`, sementara operator template ini adalah organisasi pemilik domain, dan perbedaan yang tak dicatat terbaca sebagai satu sisi yang belum sempat mengerjakannya | Diterima |
| [0047](0047-this-origin-answers-its-own-content-redirects-and-the-edge-keeps-the-rest.md) | Origin ini menjawab pengalihan KONTEN-nya sendiri — slug yang diganti, seksi yang digabung — dari peta jalur persis yang digerbangi, sementara edge memegang normalisasi protokol/host dan migrasi domain legacy; sampai kini `server/penyaji.mjs` tidak memuat satu pun `301`, dan awcms ADR-0114 mengukur 67 aturan terhadapnya yang semuanya 404 | Diterima |
| [0048](0048-a-release-is-cut-when-the-backlog-crosses-a-bound.md) | Sebuah rilis sudah waktunya saat backlog yang menunggu melewati batas — paling banyak 12 changeset, yang tertua paling banyak 14 hari — diperiksa `audit:rilis` dan bukan oleh ingatan; ADR-0040 memindahkan "seberapa besar" ke penulisnya dan menyerahkan "kapan" ke siapa pun yang teringat, lalu tiga puluh changeset menunggu dua puluh hari di belakang `v0.2.0` dengan setiap gerbang hijau | Diterima |
| [0049](0049-a-reader-may-subscribe-and-the-first-write-from-a-strangers-browser.md) | Sebuah situs boleh menerbitkan buletin dengan menyatakan `SITE_NEWSLETTER`, yang menyalakan formulir footer dan kedua halaman token sekaligus — dan ia panggilan PERTAMA di repo ini yang menulis dari peramban orang asing. Tokennya dikirim saat DIKLIK dan tidak pernah saat halaman dimuat, karena pemindai tautan di klien email akan mencatat persetujuan yang tidak diberikan manusia; `/newsletter/confirm` dan `/newsletter/unsubscribe` jalur milik awcms, bukan milik repo ini untuk diganti; jawaban netralnya dirender apa adanya di ketiga permukaan | Diterima |
| [0050](0050-bun-is-this-repos-only-runtime-and-a-gate-finally-says-so.md) | Bun adalah satu-satunya runtime repo ini — sudah benar di scripts `package.json`, CI, `Dockerfile`, dan shebang `server/penyaji.mjs`, dan sampai kini tak terjaga; `tests/runtime-bun.test.mjs` menggerbangi ketiadaannya dari ujung ke ujung, sementara bawaan `node:*` (implementasi Bun sendiri) dan `@astrojs/node`/`compression` (keduanya dijalankan OLEH Bun, dipertahankan untuk resolusi path URL dan negosiasi Brotli) dinyatakan sebagai keputusan mempertahankan yang disengaja, bukan kealpaan | Diterima |
| [0051](0051-a-knowledge-tree-points-at-the-code-and-owns-none-of-it.md) | Pohon pengetahuan Graphify + Obsidian, di-porting dari desain sebuah repo produk konsumen saudara dan berdivergensi darinya di titik-titik yang bentuknya tak cocok di sini — `knowledge/generated/` diabaikan git alih-alih dilacak, basi konten berbatas pada `MAX_STALE_FILES = 40`, persis tiga skrip `knowledge:*` tanpa `knowledge:graph:check` yang redundan, dan `knowledge/**` ditulis dalam Bahasa Inggris tanpa cermin `.id.md` | Diterima |
| [0052](0052-github-releases-are-part-of-this-repos-release-convention.md) | GitHub Release MEMANG konvensi rilis repo ini, bukan pemanis opsional — tujuh sudah ada, dibuat dengan tangan, dan pernah hanyut tiga versi di belakang tag dengan setiap gerbang hijau; `scripts/rilis.mjs` kini mencetak (tak pernah menjalankan) perintah `gh release create`, dan `audit:rilis` mendapat pemeriksaan keempat yang bergantung jaringan dan gagal tertutup bahwa setiap tag remote punya Release yang cocok | Diterima |
| [0053](0053-main-is-fenced-by-a-ruleset-that-no-gate-can-see.md) | `main` dipagari ruleset repositori (`main-protection`: tanpa penghapusan, tanpa force push, pull request wajib dengan 0 approval, pemeriksaan wajib ketat `Check`, `Build`, `Analyze (javascript-typescript)`, tanpa bypass actor) — dan tak ada gerbang di repo ini yang bisa mendeteksi pencabutannya, jadi diverifikasi manual; tag tidak tercakup, dan `Build` bukan pagar yang berdiri sendiri | Diterima |
| [0054](0054-html-gets-a-shared-cache-lifetime-and-every-deploy-purges-the-cdn.md) | HTML mendapat jendela cache bersama (`s-maxage=300`, browser tetap memvalidasi ulang dengan `max-age=0`) dan setiap deploy mem-purge CDN per nama host — mengamandemen keputusan 5 [ADR-0016](0016-penyajian-bun-di-belakang-traefik-tanpa-nginx.md); `/_astro/` tetap `immutable`, kredensial yang hilang hanya memberi peringatan dan `s-maxage` membatasi kebasian | Diterima |
| [0055](0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.md) | Preferensi baca adalah panel native satu-origin (ukuran teks, kontras, monokrom, teks ramah disleksia, penekanan tautan, kurangi gerakan; kunci `localStorage` `awcms-a11y`, atribut `data-a11y-*` pada `<html>`), bukan widget overlay pihak ketiga — tanpa server, tanpa pelacakan, CSP tidak berubah; preferensi OS menjadi bawaan dan pembaca boleh menimpanya; anggaran aset bergeser (skrip 13.000 → 18.500 B, total 40.000 → 53.700 B); uji browser dan uji pembaca sungguhan adalah tindak lanjut | Diterima |
| [0056](0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.md) | Aksesibilitas dijaga axe-core di Chromium sungguhan (Playwright) atas build produksi dan `awcms` tiruan, di job `check`; tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`; setiap jenis halaman publik, kedua tema, tiap mode preferensi baca, dan panel terbuka; pelanggaran apa pun menggagalkan, tanpa pengecualian; spesifikasi di `e2e/` di luar `bun test`; Playwright 1.65.0 dan `@axe-core/playwright` 4.14.0 dipin — menutup tindak lanjut 1 [ADR-0055](0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.md) | Diterima |
| [0057](0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.md) | "`awcms` dulu" mengurutkan kepemilikan dan kontrak, bukan kode: tiga gerbang (kesiapan desain, build dengan mock hasil kontrak, integrasi dan rilis) agar mock tidak pernah menggantikan backend nyata; menjernihkan ADR-0034 §4 dan ADR-0038 tanpa mengubah norma | Diterima |
| [0058](0058-editorial-neutralisation-of-entity-names-meaning-unchanged.md) | Netralisasi editorial nama entitas di ADR yang diterima: nama dibaca sebagai kategori, hanya target tautan yang disunting, tidak ada keputusan yang berubah | Diterima |
| [0059](0059-opengrep-replaces-codeql-with-copied-rules-and-a-shrink-only-baseline.md) | OpenGrep menggantikan CodeQL sebagai mesin analisis statik (aturan tersalin pada commit terpin, baseline yang hanya menyusut, gitleaks atas rentang commit, check wajib berganti nama menjadi `keamanan / sast-rahasia-dependensi`) — menggantikan [ADR-0032](0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) §A | Diterima |
| [0060](0060-the-security-leg-gains-the-l1-per-ecosystem-layer-and-a-betterleaks-pilot.md) | Leg keamanan [ADR-0059](0059-opengrep-replaces-codeql-with-copied-rules-and-a-shrink-only-baseline.md) memperoleh lapis L1 per ekosistem dari standar lintas-portofolio internal (DL-122): pemeriksa terpin (OSV-Scanner offline, zizmor, actionlint, hadolint, ShellCheck) disalin ke `tools/ci/l1/` dan dijalankan di job wajib yang sama, OpenGrep kini diverifikasi cosign, baseline yang hanya menyusut dan pengecualian bertanggal 7, 30, dan 90 hari (keduanya tidak dibuat saat adopsi), ditambah pilot Betterleaks informasional sebagai job terpisah non-wajib dengan verifikasi aktif mati; bergantung pada pull request ADR-0059 di-merge lebih dulu | Diterima |
| [0061](0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md) | Pekerjaan produk di sini mengikuti alur pengembangan v2.1.0 yang dirawat di `awcms`, dan skill `aw-ai-quality-review` wajib untuk perubahan tampilan, teks publik, atau rancangan visual, dengan Delivery record di pull request yang dibaca manusia dan tidak diperiksa gerbang mana pun | Diterima |
| [0062](0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.md) | Halaman publik menargetkan OWASP ASVS 4.0.3 level 1, dan halaman yang meminta orang masuk menargetkan level 2; dokumen standar menggambar alur data beserta batas kepercayaannya, dan celah 12 di sana menyebut bahwa level 1 belum diperiksa lengkap | Diterima |
| [0063](0063-the-npm-registry-is-only-a-reference-and-bun-pins-follow-the-latest-stable-release.md) | Registry npm hanya rujukan versi, persyaratan, dan sumber berkas paket; Node.js dan npm tidak pernah dipasang atau dijalankan; pin Bun mengikuti rilis stabil terbaru secara bersama, dan batas bawah `engines.bun` bukan pin | Diterima |

> **Kenapa penomoran mulai dari 0014.** ADR di repo ini melanjutkan urutan repo
> rujukan yang identitasnya dilepas di [#11](https://github.com/ahliweb/awcms-astro/pull/11);
> keputusan 0001–0013 milik repo itu, bukan repo ini.
>
> **Dan tabel ini pernah memuat enam keputusan yang tak satu pun ada di sini.**
> Berkas ini mendarat bersama ADR-0014/0015 (commit `52baf90`) dengan tabel repo
> rujukan masih di dalamnya, lalu sembilan ADR mendarat tanpa satu pun tercatat —
> `git log --diff-filter=A -- docs/adr/` menunjukkan keenam berkasnya tidak pernah
> ada, jadi setiap tautannya mati sejak hari pertama. Satu barisnya, "Satu bahasa,
> tanpa mesin i18n", bahkan **membantah kode di sini**: repo ini menyajikan dua
> locale lewat katalog PO. Indeks yang salah lebih buruk daripada tidak ada
> indeks, karena ia dibaca sebagai daftar keputusan yang berlaku.
>
> **Tabel ini kini DIJAGA.** `bun run audit:dokumen` menuntutnya lengkap dua
> arah — tiap ADR di direktori ini tercatat, tiap baris menunjuk berkas yang
> ada — dan menuntut kolom Status setuju dengan `- **Status:**` di berkasnya.
> Ia berjalan di job `check` CI, tanpa build dan tanpa jaringan.
>
> **Dan tuntutan yang sama berlaku atas BERKAS INI**, cermin Indonesia indeks
> itu, sejak [ADR-0039](0039-english-is-the-source-language.md). Hash terjemahan
> menjaga sebuah cermin tetap SEUSIA sumbernya; ia tidak menjaganya tetap BENAR
> terhadap isi direktori ini — jadi cermin yang tertinggal satu keputusan akan
> lolos dengan hash yang cocok. Karena alasan yang sama kolom Status menerima
> kedua bahasa: pertanyaannya apakah tabel setuju dengan berkas ADR-nya, bukan
> tabel ini berbahasa apa.
>
> Sebelumnya tidak ada yang memeriksanya: `bun run audit:konten` membaca tautan
> pada **keluaran build**, dan markdown tidak ikut dibangun. Gerbangnya sempat
> ditahan [ADR-0021](0021-tahan-pengembangan-menunggu-fondasi-awcms.md), lalu
> mendarat begitu [ADR-0023](0023-penahanan-dipersempit-pekerjaan-tanpa-awcms.md)
> menyempitkan penahanan itu ke pekerjaan yang benar-benar membutuhkan `awcms`.
