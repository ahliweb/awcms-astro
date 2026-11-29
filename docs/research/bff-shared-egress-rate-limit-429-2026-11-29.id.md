🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](bff-shared-egress-rate-limit-429-2026-11-29.md)

<!-- i18n-source-hash: sha256:90da70a1b5409ee05075c47497d8c4d70ca49025be3d30c888ec6c3e3f290b7a -->

# Egress BFF bersama, pembatasan laju di hulu, dan kontrak klien 429

## Kendali dokumen

- **Versi:** v1.0.0
- **Terakhir diperbarui:** 2026-11-29
- **Status:** Hanya riset, spesifikasi, dan rencana uji. Semua kebutuhan, kontrol, dan ID uji di bawah ini adalah **usulan**. Dokumen ini tidak menambah kode, rute, dependensi, endpoint, atau deployment, tidak memberi keputusan Gerbang 9 atau Gerbang 15, dan tidak memberi izin mengimplementasikan. Tidak ada uji yang dijalankan untuknya dan tidak ada yang diklaim.
- **Pelacak:** [#214](https://github.com/ahliweb/awcms-astro/issues/214) (ditutup saat dokumen ini di-merge, atas keputusan pemilik 2026-11-29: riset diterima sebagai usulan; implementasi apa pun menjadi isu baru setelah tinjauan dan Gate 9).
- **Rekaman bukti:** pemeriksaan baca-saja atas working tree pada commit dasar `a25a5a4` (`main`, 2026-11-29). Fakta repositori diberi status pada daftar di §9; fakta yang dibaca dari berkas diberi **verified**, yang diambil dari isu atau repo lain dan tidak dibaca di sini diberi **assumed**.
- **Asal-usul:** ditulis oleh sesi AI terorkestrasi dari teks isu dan berkas yang disebut di §2. Ini draf untuk tinjauan manusia, bukan persetujuan.
- **Document Changeset:** Versi awal.

## 1. Tujuan dan cakupan

[`AGENTS.md`](../../AGENTS.id.md) (§Peran repo ini, [ADR-0034](../adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.id.md)) menyatakan halaman statis publik sebagai fungsi utama template ini dan nol permukaan terautentikasi secara bawaan. BFF dan permukaan admin USER hanya **dinyatakan atau direncanakan** ([ADR-0014](../adr/0014-rendering-campuran-dan-bff-portal.id.md), [cetak biru](../awcms-astro/portal-bff/README.id.md)). Isu mencatat bahwa lapisan autentikasi dan sesi di hulu membatasi permintaan menurut **IP sumber**, sehingga BFF yang memanggil dari satu alamat egress bersama dapat menyebabkan **pembatasan kolateral**: kegagalan atau lonjakan satu pengguna memperlambat semua pengguna lain di balik BFF yang sama.

Dokumen ini menspesifikasikan, untuk permukaan terautentikasi yang kelak dinyatakan:

1. bagaimana masalah egress bersama dipahami dan apa yang **diasumsikan** tentang hulu;
2. identitas apa yang boleh disajikan BFF ke hulu, dan apa yang tidak boleh diteruskan;
3. kontrak sisi klien untuk `429`, `Retry-After`, retry, idempotensi, dan `503`;
4. pengalaman pengguna yang aksesibel untuk penolakan;
5. rencana uji sintetis, yang dibangun **hanya** setelah ADR terkait dan Gerbang 9;
6. apa yang tidak berubah (profil statis, tanpa folder backend, tanpa SSR secara bawaan).

Dokumen ini tidak mengimplementasikan BFF, tidak memilih batas angka, dan tidak memutuskan kebijakan hulu. Kebijakan hulu dimiliki `awcms` (repo rujukan) dan menjadi dependensi, bukan sesuatu yang ditetapkan repo ini.

## 2. Dasar bukti dan metode

Dibaca untuk dokumen ini: `AGENTS.md`; ADR-0014, ADR-0034, ADR-0038, [ADR-0039](../adr/0039-english-is-the-source-language.id.md), [ADR-0057](../adr/0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.id.md); [`docs/awcms-astro/portal-bff/`](../awcms-astro/portal-bff/README.id.md) (README, [kontrak 02](../awcms-astro/portal-bff/02-kontrak-bff.id.md), [kesiapan 04](../awcms-astro/portal-bff/04-kesiapan.id.md)); skill integrasi [`.claude/skills/awcms-astro-integrasi/SKILL.md`](../../.claude/skills/awcms-astro-integrasi/SKILL.md); dan tiga gerbang `tests/kontrak-awcms.test.mjs`, `tests/peran-situs.test.mjs`, `tests/tanpa-backend.test.mjs` menurut namanya (isinya dirujuk lewat aturan `AGENTS.md` yang menggambarkannya, tidak diaudit ulang baris demi baris). Pencarian tumpang tindih di pelacak isu (`429 OR rate limit OR BFF`, semua status, 2026-11-29) tidak menemukan isu terbuka lain selain #214 tentang topik ini; #216 (kelayakan lapisan pengalaman dan batas API) bersebelahan dan terbuka. Butir tertutup #123, #127, #136, #168, #186, dan #187 masing-masing menyentuh realtime, penangkapan prospek, penggunaan ulang admin, cache CDN, dan inventaris kontrak, bukan kontrak pembatasan laju.

Konsep bersifat mandiri dan orisinal; tidak ada kode, dependensi, teks, produk, atau klaim vendor pihak ketiga yang dipakai. Rujukan primer ada di §10 beserta hasil membuka tiap halaman.

## 3. Masalah egress bersama

### 3.1 Mengapa batas per-IP salah sasaran di balik BFF

BFF mengakhiri koneksi browser dan membuka koneksinya sendiri ke hulu. Dari sudut pandang jaringan hulu, **semua pengguna datang dari alamat BFF** (atau dari sedikit alamat gerbang NAT di depannya). Batas yang berkunci pada alamat itu tidak dapat membedakan pengguna. RFC 6269 menyatakan masalah umum alamat bersama: memblokir atau menantang alamat "will cause collateral damage" (§4), "penalty box solutions to service abuse simply will not work" di bawah pembagian alamat yang meluas (§13.1), dan kendali akses berbasis alamat gagal karena alamat menjadi token bersama (§13.2). RFC 6269 membahas pembagian alamat skala operator, bukan BFF; analoginya struktural (banyak subjek, satu alamat terlihat) dan dinyatakan di sini sebagai penalaran, bukan sesuatu yang dikatakan RFC tentang BFF.

Mode kegagalan konkret yang dirancang untuk dicegah:

| ID | Mode kegagalan | Dampak |
| --- | --- | --- |
| F-1 | Lonjakan permintaan sah satu pengguna menghabiskan anggaran alamat | Semua pengguna di balik BFF menerima `429` |
| F-2 | Login gagal berulang (atau token tidak valid) satu pengguna memicu pembatas "percobaan gagal" hulu yang berkunci alamat | Pengguna lain terkunci; login menjadi tuas penolakan layanan |
| F-3 | BFF mencoba ulang seketika dan serempak setelah `429` | Badai retry, gangguan lebih panjang, beban berlipat |
| F-4 | BFF meneruskan header "IP klien" dari klien untuk menghindari F-1 | Identitas dipalsukan; batas hulu dapat dilewati dan atribusi keliru |
| F-5 | `429` atau `503` yang membawa konteks pribadi atau sesi disimpan cache bersama | Pengguna lain menerimanya, atau respons privat tersimpan (RFC 6585 §4: `429` TIDAK BOLEH disimpan cache) |
| F-6 | Penolakan ditampilkan sebagai halaman kosong atau yang tampak sukses | Pengguna mengirim ulang, yang memperparah F-1 |

### 3.2 Apa yang diasumsikan tentang hulu

**Diasumsikan, tidak diverifikasi di sini:** permukaan autentikasi dan sesi hulu menerapkan batas berdasarkan IP sumber (diambil dari teks isu). Apakah hulu juga berkunci pada identitas layanan terverifikasi, sesi, akun, atau kombinasinya **tidak diketahui repo ini**. Apakah hulu memercayai header peneruan, dan yang mana, **tidak diketahui repo ini**. Ini pertanyaan untuk pemilik `awcms` (repo rujukan), dicantumkan sebagai dependensi di §8. Tidak ada di bawah ini yang bergantung pada jawaban tertentu kecuali opsi "disarankan" di §4, dan tiap opsi diberi label.

## 4. Identitas yang disajikan ke hulu (spesifikasi)

### 4.1 Prinsip

1. **Hulu menentukan kunci batas dari identitas yang diverifikasinya sendiri.** BFF tidak memilih, menghitung, atau menegaskan kunci batas.
2. **Tanpa peneruan header sembarang.** BFF meneruskan daftar-izin header eksplisit yang didefinisikan hulu dan tidak lebih. Tidak ada passthrough generik (sudah diwajibkan cetak biru, 02 §4). Header ala `X-Forwarded-For`, `Forwarded`, identitas, tenant, atau "klien asli" dari pengguna **dibuang di tepi BFF**, tidak pernah diteruskan dan tidak pernah dipercaya.
3. **Tanpa pengenal yang diklaim klien.** Pengenal dari browser (id pengguna, tenant, referensi sesi, id perangkat) adalah masukan tak tepercaya; BFF menurunkan identitas di sisi server dari penyimpanan sesinya sendiri dan, di hulu, dari kredensial terverifikasi. Ini sejalan dengan aturan yang sudah ada bahwa tenant berasal dari host atau token, tidak pernah dari header klien (cetak biru 04 §2 butir 4; tabel aturan skill integrasi).
4. **Atribusi tidak boleh menjadi jalan pintas.** Bila hulu memerlukan asal jaringan pengguna akhir untuk penanganan penyalahgunaan, itu harus disampaikan dalam bentuk yang dapat diautentikasi hulu (lihat opsi C di bawah), bukan sebagai header telanjang.

### 4.2 Opsi (trade-off; rekomendasi lebih dulu)

| Opsi | Gagasan | Kelebihan | Kekurangan | Status |
| --- | --- | --- | --- | --- |
| **A (disarankan untuk kontrak pertama): identitas layanan ditambah subjek per sesi.** BFF mengautentikasi diri ke hulu sebagai **layanan** dengan kredensialnya sendiri. Hulu mengunci batas pada (layanan, subjek sesi atau akun) yang dapat diverifikasinya dari kredensial dan token sesi, dengan **plafon tingkat layanan yang longgar** dan batas per subjek yang lebih ketat. | Tidak bergantung pada IP sumber; satu pengguna ribut tidak menghabiskan plafon layanan bagi yang lain bila batas per subjek lebih rendah; bekerja di balik NAT | Perlu dukungan kebijakan hulu; perlu klaim subjek dan nilai plafon layanan yang didefinisikan | **planned**, butuh kontrak `awcms` |
| B: alamat egress khusus per tenant atau per kelas lalu lintas | Mengisolasi radius dampak tanpa perubahan hulu | Berat secara operasional; tidak memisahkan pengguna dalam satu tenant; tetap berbasis IP sumber; alamat bukan identitas (RFC 6269 §13.2) | **deferred** (hanya cadangan) |
| C: BFF menyampaikan asal jaringan pengguna akhir dalam bentuk terautentikasi yang didefinisikan hulu (misalnya nilai yang tercakup tanda tangan kredensial layanan) | Hulu tetap dapat melakukan atribusi penyalahgunaan | Biaya privasi (pengenal jaringan adalah data pribadi); model kepercayaan perlu dirancang dan ditinjau; mudah keliru | **deferred**, butuh tinjauan privasi |
| D: BFF menerapkan batas per pengguna sendiri sebelum memanggil hulu | Melindungi hulu dan memberi UX dini | **Tidak** menggantikan batas hulu; pemeriksaan yang hanya ada di sini dianggap tidak ada (aturan README cetak biru); menggandakan kebijakan | **planned** hanya sebagai pertahanan berlapis, tidak pernah sebagai otoritas |

Rekomendasi: A, dengan D sebagai penjaga dini non-otoritatif, dan C hanya bila hulu menunjukkan kebutuhan. Batas sisi BFF (D) tidak boleh lebih ketat dengan cara yang tidak dapat direproduksi hulu, kalau tidak dua kebijakan berselisih secara diam-diam.

### 4.3 Penanganan percobaan gagal

Pembatas untuk autentikasi gagal tidak boleh berkunci pada alamat egress bersama (F-2). NIST SP 800-63B (revisi 4 seri 800-63, bertanggal 26 Agustus 2025, §3.2.2) membingkai pembatasan sebagai berlaku pada **percobaan gagal berturut-turut pada satu authenticator untuk satu akun**, dengan batas atas 100 kecuali bagian authenticator itu sendiri menyatakan lain, dan mencantumkan ukuran opsional seperti jeda yang makin panjang setelah kegagalan (misalnya 30 detik sampai satu jam). Usulan di sini: **penghitung kegagalan dicakup per akun atau authenticator, tidak pernah per alamat egress**, dan angka spesifiknya dipilih hulu dalam bingkai itu. Dokumen ini tidak menyebut nilai batas.

## 5. Kontrak klien untuk `429` dan `503` (spesifikasi)

### 5.1 Makna status

| Status | Makna bagi BFF dan kliennya | Panduan retry |
| --- | --- | --- |
| `429` | Hulu (atau BFF) menolak **permintaan ini sekarang** karena batas tercapai; sistem selebihnya sehat | Tunggu setidaknya jeda yang diiklankan; retry hanya menurut §5.3 |
| `503` | Layanan atau dependensinya tidak tersedia atau kelebihan beban; bukan pernyataan tentang laju klien ini | Retry menurut §5.3 dengan backoff; `Retry-After`, bila ada, adalah batas bawah |
| `401`/`403` | Tidak terkait laju | Tidak pernah di-retry otomatis; `401` menghapus sesi portal (cetak biru 02 §7) |

Keduanya **berbeda di jaringan dan berbeda di UI**: `429` berkata "Anda, pelankan"; `503` berkata "kami tidak tersedia". Keduanya tidak boleh dilebur menjadi satu galat generik dan tidak boleh dipetakan satu ke yang lain. RFC 6585 §4 mendefinisikan `429` dan menyatakan respons BOLEH menyertakan `Retry-After` dan representasinya SEHARUSNYA menjelaskan kondisinya; identifikasi dan penghitungan sengaja diserahkan ke server. Format nilai `Retry-After` (detik atau tanggal HTTP) dan semantik `503` berasal dari RFC 9110; halaman itu dibuka tetapi teks bagiannya tidak terbaca saat pengambilalihan, sehingga rinciannya **not verified at takeover** dan fixture di §7 harus ditulis dari teks RFC saat implementasi.

### 5.2 Aturan respons (BFF ke browser)

1. Teruskan `429` sebagai `429` (bukan `500` atau `200`), dengan `Retry-After` bila hulu atau BFF mengetahuinya. Jepit nilai hulu ke rentang `[min, max]` terkonfigurasi; jangan pernah meneruskan nilai tak terbatas atau non-numerik.
2. Isi: kode yang stabil dan terbaca mesin (misalnya `RATE_LIMITED`, berbeda dari `UNAVAILABLE`), kunci pesan manusia untuk katalog locale, **referensi korelasi singkat** (cetak biru 02 §7), dan jeda dalam detik. Tanpa internal hulu, penghitung, kunci, alamat, atau informasi pengguna lain.
3. **`Cache-Control: no-store` pada setiap respons permukaan terautentikasi atau pembawa sesi, termasuk `429`, `503`, pengalihan, dan halaman galat**, ditambah `X-Robots-Tag: noindex` (cetak biru 02 §6). RFC 6585 mewajibkan `429` tidak disimpan cache; `no-store` menegaskan maksud bagi perantara yang tidak mengikutinya. Aturan header per permukaan itu belum ada di `server/penyaji.mjs` hari ini (cetak biru 02 §6 menyatakannya) dan harus dibangun serta diuji lewat `tests/penyaji.test.mjs` sebelum rute privat apa pun dirilis.
4. Keseragaman: `429` login tidak boleh mengungkap apakah akun ada (cetak biru 02 §4 mewajibkan "uniform responses" untuk login).
5. Jangan menyetel atau merotasi cookie pada `429`.

### 5.3 Kebijakan retry klien

| Kelas permintaan | Retry otomatis | Aturan |
| --- | --- | --- |
| Baca aman (`GET`, `HEAD`) | **Ya, terbatas** | Paling banyak N percobaan (usulan N=2 setelah yang pertama), jeda = maks(`Retry-After`, backoff eksponensial) ditambah **jitter acak terbatas** (misalnya hingga 20 persen dari jeda), total waktu dibatasi; berhenti pada status pertama yang tidak dapat di-retry; satu rantai retry per sumber daya per tab |
| Mutasi (`POST`, `PATCH`, `DELETE`) tanpa kunci idempotensi | **Tidak** | Tampilkan penolakan dan biarkan pengguna memutuskan |
| Mutasi dengan kunci idempotensi sah | **Opsional, sekali**, hanya setelah jeda yang diiklankan | Kunci dan muatan sama; lihat §5.4 |
| Login dan pengiriman kredensial | **Tidak** | Tidak pernah retry otomatis; menghindari amplifikasi F-2 |

Angka di atas adalah hipotesis untuk diukur, bukan keputusan. Jitter ada untuk memecah keserempakan (F-3); jeda tetap tanpa jitter tidak sesuai kontrak ini. Konkurensi: saat `429` tiba, permintaan tertunda lain pada sesi yang sama berhenti selama jeda yang diiklankan (gerbang bersama sisi klien), bukan masing-masing mencoba ulang sendiri.

### 5.4 Idempotensi untuk mutasi

- Setiap mutasi yang membuat atau memindahkan sesuatu membawa **kunci idempotensi** yang dibuat BFF per tindakan pengguna (bukan per percobaan HTTP) dan diteruskan sebagai header yang didefinisikan hulu (cetak biru 02 §4 sudah mewajibkannya untuk panggilan katalog dan pencairan; pencairan ditandai wajib).
- Kunci dibuat di sisi server dan terikat pada sesi; kunci dari browser tidak dipercaya sebagai otoritas, hanya diterima sebagai token klien yang dicakup dan disimpan BFF.
- Setelah `429`/`503` atau kegagalan jaringan pada mutasi, hasilnya **tidak diketahui**; UI harus mengatakannya dan menawarkan "periksa status" sebelum "coba lagi". Memutar ulang dengan kunci sama harus mengembalikan hasil asli di hulu (kontrak hulu; **assumed**).
- Hulu memiliki idempotensi dan memeriksanya ulang; BFF tidak memegang buku besar (ADR-0038: cache tulis adalah kepemilikan data dengan nama lain).

### 5.5 Yang tidak boleh dilakukan BFF saat penolakan

Tanpa passthrough generik; tanpa peneruan header sembarang; tanpa retry `401`; tanpa memakai instruksi "retry" klien yang tidak divalidasi; tanpa menyimpan isi permintaan yang ditolak untuk diputar ulang nanti (itu kepemilikan data); tanpa menyimpan pengenal pengguna untuk menghitung batas melebihi yang diminta kontrak hulu sendiri.

## 6. Pengalaman penolakan yang aksesibel (WCAG 2.2 AA)

WCAG 2.2 adalah Rekomendasi W3C (12 Desember 2024; lihat §10). Berikut kriteria penerimaan usulan, dipetakan ke kriteria sukses yang dilayaninya, bukan hasil audit.

1. **Pesan yang dapat dipersepsi dan dipahami.** Bahasa lugas di setiap katalog locale, menyatakan apa yang terjadi ("terlalu banyak permintaan"), apa yang tidak terpengaruh, dan **kapan mencoba lagi** dalam satuan manusia; nilai hitung mundur berupa teks, bukan hanya warna atau ikon. Bedakan "Anda terlalu cepat" (`429`) dari "layanan tidak tersedia" (`503`) dalam redaksi.
2. **Status terprogram.** Umumkan penolakan dan perubahan sisa waktu lewat live region sopan (`role="status"`), bukan alert yang merebut fokus, karena penolakan bukan keadaan darurat (SC 4.1.3 Status Messages). Hitung mundur tidak boleh diumumkan tiap detik; umumkan di awal, pada langkah bermakna, dan saat retry tersedia.
3. **Fokus.** Jangan memindahkan fokus pada penolakan tak memblokir; biarkan di tempat pengguna. Untuk penolakan memblokir yang menggantikan konten, pindahkan fokus sekali ke judul pesan dan jaga kontrol pemicu tetap terjangkau (SC 2.4.3 Focus Order, SC 3.2.2 On Input).
4. **Keadaan kontrol.** Selama menunggu, kontrol coba-lagi tetap di DOM dan dinyatakan tidak tersedia dengan alasan teks (`aria-disabled` dengan deskripsi terkait), bukan dihapus; ia aktif saat jeda berakhir. Tidak ada batas waktu yang menghapus masukan pengguna: nilai formulir terjaga selama menunggu (SC 3.3.7 Redundant Entry).
5. **Tanpa tekanan waktu.** Penantian adalah milik server, bukan tenggat pengguna; pengguna tidak boleh kehilangan pekerjaan atau sesi semata karenanya (SC 2.2.1 Timing Adjustable bila berlaku).
6. **Tanpa JavaScript.** Halaman bekerja dengan JavaScript mati (Definition of Done [`AGENTS.md`](../../AGENTS.id.md)): `429` pada kiriman formulir menampilkan halaman penuh dengan pesan dan tautan atau tombol kembali, dengan teks yang sama dan teks statis "coba lagi setelah"; hitung mundur langsung adalah peningkatan.
7. **Reflow, zoom, kontras.** Lebar 360 px dan kedua tema, seperti setiap permukaan di repo ini; ukuran target dan fokus terlihat menurut design system.
8. **Referensi korelasi** adalah teks yang dapat dipilih untuk dikutip ke dukungan; tidak memuat data pribadi.

Preseden yang ada, **verified**: formulir buletin publik sudah memetakan `429` ke keadaan "terlalu sering" tersendiri dengan pesannya di katalog locale (`src/lib/newsletter.ts`, `FormBuletin.astro`, `HalamanTokenBuletin.astro`). Pemetaan saat ini tidak membaca `Retry-After` dan tidak menyebut waktu tunggu; memperluasnya di luar cakupan dokumen ini dan dicatat sebagai tindak lanjut mungkin di §11.

## 7. Rencana uji (usulan; dibangun hanya setelah ADR terkait dan Gerbang 9)

Prinsip: hanya data dan identitas sintetis; tanpa hulu, pelanggan, atau target publik sungguhan; tiruan hulu **dihasilkan dari kontrak yang disepakati**, tidak pernah ditulis tangan agar cocok dengan layar (ADR-0057 §2, gerbang B); tiruan tidak menggantikan gerbang C. Tidak ada uji di bawah ini yang dijalankan.

### 7.1 Simulasi banyak pengguna, egress bersama

| ID | Skenario | Hasil yang diharapkan |
| --- | --- | --- |
| RL-001 | M pengguna sintetis (M di atas ambang per alamat, misalnya 50) memanggil lewat satu egress BFF dengan sesi sah pada laju per pengguna normal | Tidak ada pengguna dibatasi oleh perilaku pengguna lain; plafon per subjek dan layanan berperilaku sesuai spesifikasi; alamat bukan kunci batas |
| RL-002 | Satu pengguna sintetis melonjak di atas batas per subjek sementara yang lain normal | Hanya pengguna itu menerima `429` dengan `Retry-After`; yang lain menerima respons normal |
| RL-003 | Satu pengguna sintetis mengirim token tidak valid atau kredensial salah berulang | Penghitungan kegagalan per akun atau authenticator; pengguna lain tetap dapat mengautentikasi; pelaku melihat penolakan seragam |
| RL-004 | Lonjakan mencapai **plafon tingkat layanan** | Semua pengguna mendapat `429` dengan `Retry-After` terjepit; UI menampilkan keadaan `429`; pulih setelah jeda tanpa badai retry |
| RL-005 | Hulu mengembalikan `429` ke BFF sendiri (batas BFF terlampaui) | BFF melaporkan kondisi secara jujur ke browser (bukan `500`), menerapkan backoff bersama, dan tidak melipatgandakan percobaan |

### 7.2 Kebersihan identitas dan header

| ID | Skenario | Hasil yang diharapkan |
| --- | --- | --- |
| RL-010 | Browser mengirim `X-Forwarded-For`, `Forwarded`, IP klien palsu, id pengguna, tenant, atau header id sesi | Tidak satu pun sampai ke hulu; identitas dan tenant diturunkan di sisi server; kunci batas tidak berubah |
| RL-011 | Browser mengirim token tidak valid, kedaluwarsa, atau milik pengguna lain | `401` seragam; kunci batas tidak berubah; cookie tidak berubah; tanpa retry |
| RL-012 | Permintaan ke path yang tidak terdaftar eksplisit | Ditolak; tidak ada passthrough generik |
| RL-013 | Permintaan dengan `Origin` asing atau tanpa token CSRF pada mutasi | Ditolak sebelum panggilan hulu apa pun, sehingga tidak memakai anggaran hulu |

### 7.3 Perilaku retry klien

| ID | Skenario | Hasil yang diharapkan |
| --- | --- | --- |
| RL-020 | Baca aman menerima `429` dengan `Retry-After: 2` | Menunggu minimal 2 dtk plus jitter; paling banyak percobaan terkonfigurasi; berhenti saat sukses atau status tak dapat di-retry |
| RL-021 | N klien menerima `Retry-After` yang sama | Waktu retry tersebar (jitter) dan tidak sejajar; diukur dengan sumber acak ber-seed dan jam yang disuntikkan |
| RL-022 | `Retry-After` hilang, sangat besar, negatif, non-numerik, atau tanggal HTTP | Dijepit ke `[min, max]` atau memakai bawaan; tidak pernah menunggu tak terbatas |
| RL-023 | Mutasi tanpa kunci idempotensi menerima `429` atau gagal jaringan | Tanpa retry otomatis; pengguna melihat "hasil tidak diketahui, periksa status" |
| RL-024 | Mutasi dengan kunci kehabisan waktu, lalu diputar ulang dengan kunci sama | Satu efek di hulu; hasil yang sama dikembalikan |
| RL-025 | Permintaan paralel satu sesi saat salah satunya mendapat `429` | Yang lain berhenti (gerbang bersama); tanpa retry serentak |
| RL-026 | Login menerima `429` | Tanpa retry otomatis |

### 7.4 Paritas fixture `429` / `503`

Fixture berada bersama kontrak dan dihasilkan darinya. Untuk `429` dan `503` himpunan kasus yang sama ditegaskan, agar keduanya tidak menyimpang:

| ID | Penegasan |
| --- | --- |
| RL-030 | Keduanya muncul sebagai kode mesin dan pesan yang berbeda di setiap katalog locale; tidak ada yang dipetakan ke yang lain atau ke `500` |
| RL-031 | Keduanya membawa `Cache-Control: no-store` dan `X-Robots-Tag: noindex` pada setiap permukaan terautentikasi; tidak ada yang dapat di-cache oleh cache bersama atau CDN |
| RL-032 | Keduanya membawa `Retry-After` terjepit bila diiklankan dan perilaku bawaan terdokumentasi bila tidak ada |
| RL-033 | Keduanya membawa referensi korelasi dan tanpa rincian hulu |
| RL-034 | Bentuk fixture yang sama ada untuk kontrak sisi `awcms`, sehingga penyimpangan di salah satu sisi tertangkap lebih dulu di sisinya (aturan lintas repo, `awcms` ADR-0065 seperti dikutip skill integrasi) |
| RL-035 | `503` dari hulu saat mutasi diperlakukan sebagai hasil-tidak-diketahui, seperti `429` |

### 7.5 Pemeriksaan aksesibilitas

| ID | Pemeriksaan |
| --- | --- |
| RL-040 | Lintasan hanya-papan-ketik dan pembaca layar atas keadaan penolakan: status diumumkan sopan, penanganan fokus seperti §6, keadaan kontrol coba-lagi terpapar |
| RL-041 | JavaScript mati: halaman penuh dengan pesan dan jalan kembali, teks sama |
| RL-042 | Lebar 360 px, kedua tema, zoom teks: tidak ada konten atau fungsi yang hilang |
| RL-043 | Hitung mundur tidak diumumkan tiap detik |

### 7.6 Privasi dan pencatatan log

| ID | Pemeriksaan |
| --- | --- |
| RL-050 | Log penolakan memuat referensi korelasi, status, nama permukaan, dan waktu; tanpa token, cookie, kredensial, isi permintaan, alamat jaringan mentah pengguna, atau kunci batas |
| RL-051 | Isi penolakan tidak pernah mengungkap aktivitas pengguna lain atau keberadaan akun |
| RL-052 | Bila pengenal jaringan pernah disampaikan ke hulu (opsi C), ada penilaian privasi, batas retensi, dan dasar hukum sebelumnya; bila tidak, tidak ada yang disampaikan |
| RL-053 | Tidak ada pengenal yang disimpan di browser untuk menghitung batas |

### 7.7 Profil statis tidak berubah

| ID | Pemeriksaan |
| --- | --- |
| RL-060 | Gerbang yang ada tetap hijau dengan dokumen ini di-merge: `tests/peran-situs.test.mjs`, `tests/tanpa-backend.test.mjs`, `tests/kontrak-awcms.test.mjs`, dan `bun run audit:dokumen` / `audit:translation` (ini perintah yang sudah ada; tidak ada hasil diklaim di sini) |
| RL-061 | Build bawaan menghasilkan nol rute on-demand dan tanpa keluaran yang dirender adapter; `output` tetap `static` |
| RL-062 | Tidak ada folder backend, antrean, penyimpanan sesi, basis data, atau kerangka server di `src/`, `scripts/`, atau `package.json` |

## 8. Keadaan repositori, batas, dan dependensi

### 8.1 Yang ada hari ini versus yang direncanakan

| Permukaan | Hari ini | Direncanakan atau dinyatakan |
| --- | --- | --- |
| Rute on-demand (`export const prerender = false`) | **Tidak ada.** Pencarian di `src/` saat pengambilalihan tidak menemukan deklarasi semacam itu | Hanya di bawah prefiks `permukaanAdmin` yang dinyatakan ([ADR-0034](../adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.id.md)), setelah ADR dan gerbang |
| BFF `/_portal-api/**` | **Tidak ada.** Cetak biru ditandai PLANNED dan menyatakan tidak ada adapter dan tidak ada rute itu | Dispesifikasikan di [cetak biru](../awcms-astro/portal-bff/02-kontrak-bff.id.md) |
| Panggilan ke `awcms` | Pembacaan saat build oleh kredensial mesin dari host build, dan beberapa panggilan sisi browser pembaca (pencarian, beacon, buletin) seperti didaftarkan di skill integrasi | BFF yang merangkai panggilan menurut [ADR-0014](../adr/0014-rendering-campuran-dan-bff-portal.id.md) |
| Kontrak pembatasan laju | Tidak dispesifikasikan di mana pun di cetak biru kecuali "rate-limited, uniform responses" untuk login dan endpoint interaksi publik | **Dokumen ini** (usulan) |

Catatan yang berkaitan dengan masalah hari ini: klien build **tidak punya loop retry secara sengaja** (`src/lib/awcms/client.ts`; build gagal yang tidak merilis apa pun lebih disukai daripada konten parsial) dan pemanggil saat build adalah satu proses, sehingga masalah egress bersama **tidak ada saat build**. Panggilan sisi browser berasal dari alamat tiap pembaca, jadi per pembaca dan bukan egress bersama. Masalah egress bersama karenanya **hanya di masa depan** dan muncul bersama BFF pertama yang dinyatakan. Pembantu purge CDN di `server/purge-cdn.mjs` sudah menghormati `Retry-After` yang dijepit dan melakukan backoff pada `5xx`, yang merupakan preseden untuk aturan jeda terjepit, walau jalur panggilannya berbeda.

### 8.2 Batas yang dijaga

- Profil statis tidak berubah; `output` tetap `static`; tidak ada adapter ditambahkan; tidak ada rute `src/pages` ditambahkan; tidak ada yang mengubah `astro.config.mjs`, `site.ts`, uji, skrip, atau CI di sini.
- **Tidak ada folder backend atau SSR baru.** Menurut [ADR-0038](../adr/0038-kebutuhan-backend-menjadi-modul-di-awcms.id.md) kebutuhan backend adalah modul di `awcms`. BFF di sini hanya merangkai panggilan; kebijakan pembatasan laju, penghitung batas, dan buku besar idempotensi milik hulu.
- **Bila pemeriksaan hanya ada di repo ini, ia dianggap tidak ada.** Batas sisi BFF mana pun (opsi D) adalah kemudahan yang harus turun dengan aman; ia tidak pernah menggantikan otoritas hulu.
- Menurut ADR-0057, ini paling jauh bahan gerbang A (kebutuhan kontrak disebut). Gerbang B memerlukan mock yang dihasilkan dari kontrak yang disepakati; gerbang C memerlukan instance nyata. Dokumen ini memenuhi keduanya tidak.

### 8.3 Dependensi pada repo hulu (`awcms`, repo rujukan)

Keputusan pemilik yang diperlukan di `awcms` sebelum implementasi apa pun di sini. Masing-masing **assumed atau unknown hari ini**:

1. Identitas mana yang diverifikasi hulu untuk pembatasan laju (layanan, sesi, akun) dan struktur kuncinya.
2. Plafon tingkat layanan dan batas per subjek, dan apakah dapat dikonfigurasi per deployment.
3. Apakah dan bagaimana hulu menerima asal jaringan pengguna akhir dari layanan tepercaya, bila sama sekali.
4. Bentuk amplop `429`, format `Retry-After` yang dipancarkannya, dan himpunan kode galat yang membedakan `429` dari `503`.
5. Semantik idempotensi untuk tiap mutasi (nama header, jendela retensi, respons pemutaran ulang).
6. Keadaan isu hulu #1385 yang disebut pelacak sebagai tertutup: **not verified at takeover** (tidak ada akses baca ke pelacak repo rujukan yang dipakai); perlakukan sebagai konteks, bukan bukti.

Menurut `tests/kontrak-awcms.test.mjs` dan ADR-0057, permukaan baru disepakati di `awcms` lebih dulu dan baru kemudian dipanggil dari sini.

## 9. Daftar status

| # | Butir | Status | Dasar |
| --- | --- | --- | --- |
| 1 | Nol rute `prerender = false` hari ini | **verified** | Pencarian `src/` pada commit dasar; tidak ditemukan |
| 2 | Tidak ada rute `/_portal-api/**` atau adapter; cetak biru PLANNED | **verified** | README cetak biru dan dokumen 02/04 |
| 3 | Cetak biru sudah melarang passthrough generik dan mewajibkan `no-store` serta respons login seragam | **verified** | Cetak biru 02 §4 dan §6 |
| 4 | Header respons per permukaan (private, no-store) belum diimplementasikan di server | **verified** | Cetak biru 02 §6 menyatakannya |
| 5 | Formulir buletin memetakan `429` ke keadaan khusus; tidak membaca `Retry-After` | **verified** | `src/lib/newsletter.ts` |
| 6 | Klien build tidak punya loop retry secara sengaja | **verified** | `src/lib/awcms/client.ts` |
| 7 | Efek egress bersama ada saat build atau pada panggilan sisi browser | **verified tidak berlaku** (satu proses build; panggilan browser per pembaca); hanya BFF masa depan | Penalaran dari butir di atas |
| 8 | Hulu membatasi permukaan autentikasi dan sesi menurut IP sumber | **assumed** | Teks isu; tidak dibaca dari repo rujukan |
| 9 | Hulu dapat mengunci batas pada identitas layanan terverifikasi ditambah subjek | **assumed / planned** | Butuh kontrak `awcms` |
| 10 | Hulu memercayai atau mengabaikan header peneruan | **unknown** | Tidak dibaca |
| 11 | Opsi A (identitas layanan + subjek) | **planned** | §4.2 |
| 12 | Opsi B (egress per tenant) dan C (petunjuk asal terautentikasi) | **deferred** | §4.2 |
| 13 | Opsi D (penjaga sisi BFF) | **planned**, non-otoritatif | §4.2 |
| 14 | Kontrak klien `429` / `Retry-After` / `503` | **planned** | §5 |
| 15 | Angka retry (percobaan, fraksi jitter, jepitan) | **planned**, hipotesis | §5.3 |
| 16 | UX penolakan aksesibel | **planned** | §6 |
| 17 | Rencana uji RL-001 sampai RL-062 | **planned**; belum dijalankan | §7 |
| 18 | `no-store` per permukaan di `server/penyaji.mjs` | **planned**, digerbangi `tests/penyaji.test.mjs` | §5.2 |
| 19 | Membaca `Retry-After` di formulir buletin yang ada | **deferred** (tindak lanjut opsional) | §6 |
| 20 | Backend, folder SSR, penyimpanan sesi, penghitung batas di repo ini | **refused** | ADR-0038 |
| 21 | Keputusan Gerbang 9, Gerbang 15, Release | **tidak diminta; tidak diberikan** | — |

## 10. Daftar rujukan

Status adalah hasil membuka halaman pada 2026-11-29 dengan pengambilan baca-saja. "Not verified at takeover" berarti halaman atau bagian yang diperlukan tidak dapat dibaca; itu bukan temuan bahwa rujukan keliru.

| Rujukan | Status | Yang dipakai |
| --- | --- | --- |
| RFC 6269, Issues with IP Address Sharing, Juni 2011, Informational ([halaman](https://www.rfc-editor.org/rfc/rfc6269)) | **Checked** | §4 dan Gambar 1 (kerusakan kolateral), §13.1 (penalty box), §13.2 (kendali akses menurut alamat). Tidak menyebut pembatasan laju secara nama; keberlakuan pada BFF adalah penalaran, §3.1 |
| RFC 6585, Additional HTTP Status Codes, April 2012, Proposed Standard ([halaman](https://www.rfc-editor.org/rfc/rfc6585)) | **Checked** | §4: representasi `429` SEHARUSNYA menjelaskan kondisi; `Retry-After` BOLEH disertakan; identifikasi dan penghitungan diserahkan ke server; `429` TIDAK BOLEH disimpan cache |
| OWASP API Security Top 10 2023, API4:2023 Unrestricted Resource Consumption ([halaman](https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/)) | **Checked** | Batasi seberapa sering klien memanggil dalam jangka waktu; batasi operasi sensitif per klien atau pengguna; pembatasan laju saja mungkin tidak cukup (batching dapat melewatinya). Halaman tidak menyebut `429` atau header apa pun, sehingga tidak dikutip untuk itu |
| NIST SP 800-63B (seri 800-63-4, 26 Agustus 2025) ([halaman](https://pages.nist.gov/800-63-4/sp800-63b.html)) | **Partly checked** | §3.2.2 pembatasan laju: batas pada percobaan gagal berturut-turut per authenticator dan akun (batas atas 100), jeda yang makin panjang opsional. Halaman panjang; hanya bagian awal dibaca, sehingga persyaratan manajemen sesi (§5) **not verified at takeover** dan tidak dijadikan sandaran |
| Dokumentasi perintah `INCR` Redis, pola pembatas laju ([halaman](https://redis.io/docs/latest/commands/incr/)) | **Checked** | Penghitung jendela tetap berkunci alamat dengan kedaluwarsa, dan kondisi balapan terdokumentasi bila kedaluwarsa tidak diterapkan secara atomik. Dipakai hanya untuk menggambarkan bahwa pola buku teks berkunci pada alamat, persis yang gagal di balik egress bersama; tidak ada penyimpanan data yang diusulkan |
| RFC 9110, HTTP Semantics, Juni 2022 ([halaman](https://www.rfc-editor.org/rfc/rfc9110.html)) | **Not verified at takeover** untuk §9.2.2 (metode idempoten), §10.2.3 (`Retry-After`) dan §15.6.4 (`503`) | Halaman dibuka tetapi pengambilan berhenti sebelum bagian itu; hanya judul dan tanggal yang terkonfirmasi. Fixture harus ditulis dari teks RFC |
| WCAG 2.2 ([TR](https://www.w3.org/TR/WCAG22/)) | **Checked di daftar riset saudara** (Rekomendasi W3C, 12 Desember 2024) | Nomor kriteria sukses di §6 dikutip dari pengetahuan umum WCAG 2.2 dan **tidak dibuka ulang untuk dokumen ini**; verifikasi ulang tiap butir sebelum implementasi mengklaim kesesuaian |

Repo `awcms` adalah repo rujukan; nomor ADR-nya muncul di sini hanya di tempat skill integrasi sudah mengutipnya, dan tidak ada yang dibaca ulang.

## 11. Pertanyaan terbuka dan tindak lanjut (tidak diputuskan di sini)

1. Pemilik nilai plafon layanan dan batas per subjek (hulu) dan cara mengukurnya.
2. Apakah opsi C pernah dibenarkan; ia butuh penilaian privasinya sendiri.
3. Apakah formulir buletin publik sebaiknya membaca `Retry-After` (perubahan kecil dan terpisah; tidak dicakup di sini).
4. Mekanisme header per permukaan di `server/penyaji.mjs` dan ujinya, sebagai prasyarat rute privat apa pun.
5. Rekonsiliasi dengan #216 (kelayakan lapisan pengalaman dan batas API) agar keduanya tidak menspesifikasikan batas yang sama dua kali.

## 12. Gerbang berikutnya

Hanya isu riset yang diotorisasi. Sebelum implementasi apa pun: ADR terkait di repo ini dan kontrak yang disepakati di `awcms` (gerbang A), mock yang dihasilkan dari kontrak itu (gerbang B), instance nyata dan layar pengelolaan owner (gerbang C, [ADR-0057](../adr/0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.id.md)), lalu Gerbang 9 dan Gerbang 15 siklus hidup lintas-portofolio internal untuk rilis. Rollback dokumen ini adalah penghapusannya (tanpa efek runtime).

## Changelog

- v1.0.0 (2026-11-29): riset, spesifikasi, dan rencana uji awal; cermin Indonesia.
