🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md)

<!-- i18n-source-hash: sha256:c2f4f1bd0483201d39386120a089994bf2051e39f2c47973f1eea306a562bc69 -->

# ADR-0061 — Alur pengembangan v2.1.0, dan tinjauan kualitas keluaran AI yang wajib untuk tampilan dan teks publik

- **Status:** Diterima
- **Tanggal:** 22 Desember 2026 (diusulkan dan diterima)
- **Pengambil keputusan:** pemilik, yang memilih arah ini lalu menerima teks ini pada 22 Desember 2026, keduanya lewat dialog pilihan baku; dicatat di pull request yang menerapkannya
- **Mengikuti:** `awcms` [ADR-0195](https://github.com/ahliweb/awcms/blob/main/docs/adr/0195-adopt-development-flow-v2-1-security-architecture-performance-and-ai-output-quality-items-in-two-pull-requests.id.md), yang menaikkan alur di sana dari v2.0.0 (`awcms` ADR-0156) ke v2.1.0
- **Terkait:** [ADR-0030](0030-aturan-tertulis-mendapat-pemeriksanya.id.md) (aturan tertulis membawa pemeriksanya), [ADR-0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.id.md) (halaman publik adalah fungsi utama), [ADR-0056](0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.id.md) (axe di peramban nyata), [`docs/ai-quality-adoption.id.md`](../ai-quality-adoption.id.md) (isu #240)

**Hanya dokumen dan satu skill.** Tidak ada kode, rute, dependensi, uji, gerbang, atau cek wajib yang berubah.

## Konteks

`AGENTS.md` mengarahkan pekerjaan produk di sini lewat alur 18 langkah milik portofolio dan menyebut v2.0.0. Pada 21 Desember 2026 `awcms` naik ke v2.1.0 dan mewajibkan skill `aw-ai-quality-review` untuk pekerjaan tampilan dan teks publik. Di repo ini gagasan yang sama baru berupa panduan tidak mengikat, di sebuah dokumen yang meminta ADR sebelum ada yang diadopsi lebih jauh.

Halaman publik adalah fungsi utama repo ini, jadi tinjauan itu dibutuhkan di sini setidaknya sebesar di `awcms`. Gerbang di sini membaca struktur: kunci katalog yang hilang, tautan mati, pelanggaran axe, halaman yang melewati anggaran byte. Gerbang tidak menilai apakah sebuah klaim benar, apakah arah desainnya disepakati, atau apakah ada yang melihat kondisi yang bisa dijumpai pembaca.

Menjalankan tinjauan ini sekali pada 22 Desember 2026, atas build produksi dengan backend tiruan, menemukan tiga cacat yang tidak dilaporkan gerbang mana pun:

- halaman seksi tanpa artikel menampilkan kisi kosong tanpa pesan;
- tombol tema tetap tampil saat JavaScript mati, dan tidak berbuat apa-apa;
- tombol salin tautan juga begitu, padahal komponennya sendiri dan [`ui-ux-design-system.id.md`](../awcms-astro/ui-ux-design-system.id.md) sama-sama menyatakan ia disembunyikan saat itu.

Dua yang terakhir melanggar aturan yang sudah tertulis di `AGENTS.md`. Memperbaiki ketiganya berarti mengubah kode, jadi tempatnya di pull request lain.

## Keputusan

### 1. Pekerjaan produk di sini mengikuti alur v2.1.0

`AGENTS.md` §Alur kerja wajib butir 6 menyebut v2.1.0. Alurnya disimpan di satu tempat, [`alur-pengembangan.id.md`](https://github.com/ahliweb/awcms/blob/main/docs/awcms/alur-pengembangan.id.md) di `awcms`, dan repo ini tidak menyimpan salinannya. Dibaca untuk repo ini, v2.1.0 menambahkan:

| Langkah | Ditambahkan v2.1.0 | Di repo ini |
| --- | --- | --- |
| 1 | Target level ASVS, diagram alur data dengan batas kepercayaan, kebutuhan nonfungsional | Target performa dan edisi ASVS ada di [`standar-performa-dan-keamanan.id.md`](../awcms-astro/standar-performa-dan-keamanan.id.md). Pemilik belum memilih satu level target, dan diagram itu belum ada. Keduanya dicatat sebagai celah |
| 2 | Satu kalimat yang bisa diuji per kebutuhan, dengan sedikitnya satu skenario Given/When/Then | Berlaku untuk kriteria penerimaan fitur baru |
| 3 dan gerbang 9 | Ancaman High tanpa kontrol dan tanpa penerima risiko yang disebut namanya memblokir | Berlaku untuk permukaan terautentikasi yang dinyatakan dan untuk BFF portal ([ADR-0014](0014-rendering-campuran-dan-bff-portal.id.md)) |
| 4, 11.1, dan 12 | Tinjauan kualitas keluaran AI | Wajib, sebagaimana diuraikan §2 sampai §4 |
| 9, 15, dan 17 | Risalah gerbang, bukti rilis, sumber target tingkat layanan, jalur darurat | Tidak diadopsi. Isinya mengatur sistem berjalan yang menyimpan data, sedangkan rilis di sini tidak men-deploy apa pun |

`awcms` kemudian menaikkan alurnya ke v2.1.1 dan v2.1.2 (`awcms` ADR-0196 dan ADR-0197). Keduanya menetapkan `awcms` sebagai High Approval Area dan mengisi angka kebijakannya. Keputusan itu tentang `awcms`, bukan tentang repo ini.

### 2. Cakupan tinjauan

Skill [`aw-ai-quality-review`](../../.claude/skills/aw-ai-quality-review/SKILL.id.md) wajib untuk pekerjaan yang membuat atau mengubah salah satu dari ini, siapa atau apa pun penulisnya:

- **tampilan:** halaman, komponen, layout, gaya, atau interaksi;
- **teks publik:** teks yang dilihat pembaca situs. Di sini itu berarti katalog PO, teks di `src/config/site.ts`, judul dan deskripsi, teks alternatif, dan teks di dalam seni lokal;
- **rancangan visual atau prototipe.**

Isi artikel di luar cakupan, karena editor menulis dan meninjaunya di `awcms`. Begitu juga dokumen repo, ADR, dan pesan commit.

### 3. Yang diminta

- **Langkah 4:** arah desainnya disepakati, atau hasilnya diberi label **draf desain** dan tidak ada yang menyebutnya siap.
- **Langkah 11.1:** setiap kondisi yang bisa dijumpai pembaca sudah dibuka di situs hasil build, aksesibilitas diuji dan bukan dinilai dari tangkapan layar, dan tidak ada angka, klaim, atau testimoni karangan.
- **Langkah 12:** isi pull request memuat **Delivery record**: PASS, FAIL, NOT RUN, atau N/A per butir, masing-masing dengan bukti atau alasannya. FAIL atau NOT RUN pada butir yang berlaku berarti pull request belum siap. Pull request yang tidak menyentuh §2 menulis satu baris N/A beserta alasannya.

### 4. Catatan itu dibaca manusia, dan tidak ada gerbang yang memeriksanya

ADR-0030 meminta aturan baru membawa pemeriksanya. Aturan ini tidak punya, dan ia mengatakannya alih-alih tampak terjaga. Sebuah uji bisa membuktikan bagian itu ada di isi pull request, bukan bahwa isinya benar, dan bagian yang hanya diperiksa keberadaannya akan terisi tanpa pekerjaannya. `awcms` memutuskan hal yang sama. Yang bisa diputuskan mesin di sini sudah punya gerbang, dan skill-nya menyebut gerbang itu beserta apa yang tidak ditangkapnya.

### 5. Tidak ada yang diimpor

Skill ini ditulis untuk repo ini dari standar lintas-portofolio internal. Konsepnya berasal dari proyek publik [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop) (MIT, hak cipta 2026 Miqdad Badjuber), dibaca pada revisi `823aa67efe89`. Tidak ada berkas, aturan, atau skrip yang disalin, jadi tidak ada dependensi untuk diaudit. Pemberitahuannya tetap ada di skill dan di `docs/ai-quality-adoption.id.md`, dan inilah ADR yang diminta dokumen itu.

## Konsekuensi

- Pull request tampilan memakan waktu lebih lama: seseorang membuka halaman hasil build dan menuliskan apa yang dilihatnya.
- Catatan yang tipis masih bisa lolos, karena hanya manusia yang membacanya.
- Skill dan `AGENTS.md` ikut ke setiap situs yang dibuat dari template ini, jadi aturannya berlaku juga di sana. Skill hanya menyebut perintah dan berkas yang ikut bersama template.
- Ketiga cacat di §Konteks tetap terbuka sampai pull request-nya sendiri.

## Alternatif yang dipertimbangkan

- **Tetap di v2.0.0 dengan panduan tidak mengikat.** Ditolak: jenis layar yang sama akan tunduk pada aturan di `awcms` dan hanya pada niat baik di sini.
- **Menautkan skill di `awcms` alih-alih menyimpannya di sini.** Ditolak: pemeriksaannya milik repo itu. Ia menyebut `design:token-contrast:check`, yang tidak ada di sini, dan tidak menyebut `test:a11y`, yang ada.
- **CI memeriksa catatannya.** Ditolak, dengan alasan di §4.
- **Mengadopsi juga bukti rilis dan jalur darurat.** Ditolak untuk sekarang: repo ini tidak menjalankan layanan dan tidak menyimpan data. Situs yang menjalankannya bisa memutuskan sendiri.

## Amandemen (2026-12-23: levelnya dipilih dan diagramnya digambar)

Baris pertama tabel di §1 mencatat dua celah. [ADR-0062](0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.id.md) menutup keduanya: halaman publik menargetkan ASVS level 1, halaman yang meminta orang masuk menargetkan level 2, dan diagramnya ada di [`standar-performa-dan-keamanan.id.md`](../awcms-astro/standar-performa-dan-keamanan.id.md) §Alur data dan batas kepercayaan.
