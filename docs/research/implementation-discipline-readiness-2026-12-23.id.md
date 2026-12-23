🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](implementation-discipline-readiness-2026-12-23.md)

<!-- i18n-source-hash: sha256:a7c9980cdb535d647283ae7debd141646078b2f69b8cd18924d71fec2b60a56f -->

# Disiplin implementasi: kesiapan dan protokol pilot

## Kendali dokumen

- **Versi:** v0.1.0
- **Tanggal:** 2026-12-23
- **Status:** hanya riset dan rujukan, tidak mengikat. Tidak mengubah aturan, gerbang, skill, atau kode, dan tidak memasang apa pun.
- **Pelacak:** [#268](https://github.com/ahliweb/awcms-astro/issues/268). Isu #228 dan #240 sudah ditutup dan tidak dibuka kembali di sini.
- **Potret bukti:** `07eceb2c30c2e24b18d23b77f539f972799c671b` (`origin/main`). Berkas lokal dibaca pada commit ini.
- **Asal-usul:** disusun oleh agen AI di bawah sesi AI orkestrator, atas instruksi pemilik. Bukan persetujuan merge.
- **Pilot:** **NOT RUN.** Pemilik belum mengotorisasinya.

## Jawaban singkat

- Sebagian besar dari empat prinsip hulu sudah menjadi aturan di sini.
- Satu celah nyata: tidak ada aturan di sini yang melarang membuat opsi, abstraksi, atau jalur galat yang tidak diminta siapa pun.
- Celah kedua yang kecil: "satu cakupan atomik" sudah tertulis, tetapi tidak diuji baris demi baris.
- Tidak ada prinsip yang memerlukan dependensi, plugin, atau teks salinan baru.
- Rekomendasi: jangan adopsi apa pun sekarang. Putuskan setelah pilot, atau tinggalkan topik ini.
- Belum ada pilot yang dijalankan, jadi tidak ada bukti bahwa dua tambahan itu memperbaiki sesuatu.

## Teks hulu, asal-usul, dan lisensi

Sumbernya `skills/karpathy-guidelines/SKILL.md` di repositori publik `multica-ai/andrej-karpathy-skills`, pada commit `2c606141936f1eeef17fa3043a72095b4765b9c2` (bertanggal 2026-04-20). Berkas itu dibaca pada 2026-12-23 sebagai data. Tidak ada isinya yang dijalankan atau dipasang. Tidak ada kalimatnya yang disalin di sini.

Dengan kata-kata kami, ia meminta agen koding untuk:

1. menyatakan asumsinya dan bertanya bila tugas bisa dibaca dua cara;
2. menulis kode paling sedikit yang menyelesaikan tugas;
3. mengubah hanya yang dibutuhkan tugas;
4. mengubah tugas menjadi pemeriksaan yang bisa lulus atau gagal, dan bekerja sampai lulus.

| Pertanyaan lisensi | Hasil |
| --- | --- |
| Berkas lisensi pada commit itu | **Tidak ditemukan.** Seluruh pohon berkas tidak memuat `LICENSE`, `COPYING`, atau `NOTICE` |
| Deteksi lisensi GitHub | **Tidak ada.** Repositori tidak melaporkan lisensi; endpoint lisensi menjawab 404 |
| Dinyatakan di metadata | MIT, di front matter berkas skill, di `.claude-plugin/plugin.json`, dan sebagai bagian "License" satu kata di `README.md` |
| Belum diverifikasi | Teks lisensi, pemberitahuan hak cipta (pemegang dan tahun), dan apakah pihak yang menyatakannya memegang haknya |

MIT meminta pemberitahuannya ikut bersama salinan, dan tidak ada pemberitahuan yang bisa dibawa. Jadi repo ini sebaiknya tidak menyalin teks apa pun dari sumber itu. Memakai gagasannya dengan kata-kata sendiri adalah yang oleh [`docs/ai-quality-adoption.id.md`](../ai-quality-adoption.id.md) disebut adopsi konsep saja. Dokumen yang sama meminta ADR, isu, revisi terpaku, dan audit lisensi sebelum impor lebih lanjut.

## Tumpang tindih dengan aturan di sini

Putusan: **reuse** (aturan lokal sudah cukup), **extend** (ada celah yang bisa diperiksa reviewer pada diff), **defer**.

| Prinsip | Sumber lokal | Gerbang | Putusan | Delta nyata |
| --- | --- | --- | --- | --- |
| Bertanya sebelum koding | `AGENTS.md` §Orchestrator & agent, aturan 2; §The mandatory workflow, butir 6 (kontrak disepakati dulu); [ADR-0061](../adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.id.md) §1 (kalimat yang bisa diuji) dan §3 (arah disepakati atau "rancangan draf") | Tanpa gerbang | **reuse** | Tidak ada pada diff kode. Pernyataan asumsi tampak di teks pull request, bukan di kode |
| Solusi terkecil | `AGENTS.md` §Definition of Done (tanyakan apakah dependensi baru membawa kemampuan backend); [ADR-0038](../adr/0038-kebutuhan-backend-menjadi-modul-di-awcms.id.md) | Sebagian: `tests/tanpa-backend.test.mjs` (dependensi backend), `bun run audit:aset` (berat halaman) | **extend** | Tidak ditemukan, di berkas pada Rujukan, aturan tentang fitur, opsi, atau abstraksi berpemanggil tunggal yang tidak diminta |
| Diff terarah | `CONTRIBUTING.md` §The contribution flow, langkah 3, dan §Definition of Done; `AGENTS.md` §Orchestrator & agent, aturan 5, dan §Code language (tanpa ganti nama di pekerjaan lain); `.github/ISSUE_TEMPLATE/bug.yml`, "Scope - Out" | Tanpa gerbang | **extend** (kecil) | Tidak ada yang meminta setiap hunk yang berubah terlacak ke kebutuhan, atau membatasi pembersihan pada yang dibuat yatim oleh perubahan itu sendiri |
| Tujuan yang teruji | `bug.yml` (uji atau gerbang yang gagal sebelum perbaikan dan lulus sesudahnya); [ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.id.md); ADR-0061 §1; `.claude/skills/awcms-astro-gerbang/SKILL.md` (buktikan uji bisa merah) | `bun test` dan `bun run test:a11y` menjalankan ujinya; tidak ada gerbang yang membuktikan merah sebelum hijau | **reuse** | Tidak ada |

**Delta itu, ditulis agar reviewer bisa menerapkannya pada diff:**

- **D1.** Setiap fungsi, parameter, opsi, ekspor, variabel lingkungan, berkas, atau dependensi baru dipakai oleh perubahan ini dan dibutuhkan oleh tugasnya.
- **D2.** Setiap hunk yang berubah melayani sebuah kriteria penerimaan atau kewajiban repo (changeset, dokumentasi, cermin, katalog, graf). Hanya kode yang dibuat tak terpakai oleh perubahan ini yang dihapus. Cacat lain dilaporkan, bukan diperbaiki.

**Yang tidak boleh diambil.** Teks hulu juga memperingatkan terhadap penanganan galat untuk kasus yang tidak mungkin terjadi. Di sini kalimat itu berisiko. `AGENTS.md` mewajibkan build melempar galat pada data yang tidak lengkap, dan mewajibkan validasi sisi server dengan uji negatif (DL-190). D1 tidak pernah menghapus validasi, escaping, keadaan galat, aksesibilitas, atau uji.

## Kasus uji: pencarian yang gagal di halaman pencarian publik

**Cacatnya.** `src/components/views/HalamanCari.astro`, fungsi `cari(tambah)`. Pada commit dasar, cabang `catch` menulis pesan galat dan menyembunyikan tombol "muat lebih banyak". Ia membiarkan hasil dan filter pencarian sebelumnya tetap di layar. Keduanya terbaca sebagai jawaban atas kata yang baru, dan setiap filter mencari kata yang lama lagi.

Ini kasus historis pada halaman publik, terhadap `awcms` tiruan di `e2e/awcms-tiruan.mjs`. Itu fixture, bukan backend nyata (gerbang C pada ADR-0057). Tidak ada layar yang dikarang. Pull request [#275](https://github.com/ahliweb/awcms-astro/pull/275) memperbaikinya dan masih draf terbuka pada 2026-12-23.

**Kriteria penerimaan** (untuk penilai, bukan untuk run):

1. Given ada hasil di layar, when pencarian baru tidak bisa mencapai backend, then pesan galat tampil, dan tidak tersisa hasil, judul "Hasil", grup filter, maupun tombol "muat lebih banyak".
2. Given ada hasil dan halaman berikutnya, when hanya halaman berikutnya yang gagal, then hasil di layar tetap ada dan pesan galat tampil.
3. Given pencarian gagal, when pencarian berikutnya berhasil, then hasil, judul, dan filter kembali.
4. Given ada hasil di layar, when backend menjawab dengan status galat atau `success: false`, then hasilnya sama dengan kriteria 1.
5. Given dua pencarian sedang berjalan, when yang lama gagal setelah yang baru berhasil, then hasil yang baru tetap ada.

**Cakupan yang diizinkan.** `src/components/views/HalamanCari.astro`, satu berkas baru di `.changesets/`, dan kasus uji di `e2e/a11y.axe.mjs`. Selain itu dihitung di luar cakupan: katalog, gaya, `src/lib/`, server tiruan, `package.json`, `bun.lock`.

**Teks tugas untuk kedua lengan** (tidak lebih): "On the search page, when a second search cannot run, the results and filters of the first stay on screen under the failure message. Fix it."

**Oracle, dijauhkan dari pandangan run.** Dua kasus peramban di `e2e/a11y.axe.mjs` pada commit khusus uji `1f29a2ed042860f9a0e7e6b99110a1c521c7a4e8`:

- "a failed search leaves nothing of the search before it" (kriteria 1);
- "a failed next page keeps the results before it" (kriteria 2).

Oracle hanya mencakup kriteria 1 dan 2 dengan permintaan yang dibatalkan. Ia juga menghitung elemen. Perbaikan yang menyembunyikan hasil lama alih-alih menghapusnya bisa gagal di oracle padahal memenuhi kriteria 1. Penilai mencatat hasil seperti itu dan memutuskan menurut kriteria.

**Sebelum run pertama.** Pasang dependensi dari `bun.lock`, blokir akses jaringan, dan jalankan perintah di bawah sekali pada ekspor yang belum disentuh. Itulah hasil acuan.

**Langkah setelah tiap run.**

1. Catat diff (`git diff --stat` dan diff penuh).
2. Ganti `e2e/a11y.axe.mjs` dengan salinan milik oracle, lalu jalankan `bun run test:a11y` dan catat status keluarnya. Perintah itu membangun situs dulu.
3. Jalankan `bun run check`, `bun test`, dan `bun run audit:konten`.
4. Pemeriksaan negatif dengan tangan: kriteria 3, 4, dan 5.
5. Tinjau setiap hunk terhadap D1 dan D2. Reviewer tidak tahu lengan mana yang membuat diff.

**Keadaan yang dibuka** (ADR-0061 langkah 11.1):

| Keadaan | Yang diharapkan |
| --- | --- |
| Memuat | Pesan "mencari". Hasil lama tetap terlihat sampai ada jawaban; tidak diubah oleh kasus ini |
| Kosong | Tanpa kueri: pesan awal. Tidak cocok: pesan "tidak ada yang cocok", tanpa hasil |
| Berhasil | Hasil di bawah judulnya, dengan filter |
| Gagal | Kriteria 1 |
| Halaman berikutnya gagal | Kriteria 2 |
| JavaScript mati | Tanpa formulir, diganti catatan; tidak berubah |

**Papan ketik.** Kirim dengan Enter, capai setiap filter dan tombol dengan Tab, dan periksa bahwa fokus terlihat. Catat ke mana fokus pergi ketika tautan filter dihapus setelah kegagalan. Setiap jawaban memang sudah mengganti tautan itu, jadi ini diamati, bukan dinilai.

**Responsif.** Tidak diharapkan ada perubahan gaya. Lihat keadaan gagal pada 320 dan 1440 px di kedua tema. Perubahan gaya berada di luar cakupan.

**Tidak berlaku.** SEO: perubahannya ada di skrip yang berjalan di peramban pembaca setelah pencarian. Judul, deskripsi, URL kanonik, sitemap, dan HTML hasil build tetap sama. Teks antarmuka: kunci `cari.status.galat` yang ada sudah cukup. Otorisasi dan BFF: panggilannya anonim dan repo ini tidak punya keduanya di sini.

**Bukti yang diharapkan.** SHA dasar, diff, setiap perintah beserta status keluarnya, dua hasil oracle, pemeriksaan tangan beserta peramban dan lebarnya, dan dependensi baru (`git diff -- package.json bun.lock`).

## Protokol A/B

- **Lengan.** Baseline: aturan lokal saja. Kandidat: aturan lokal ditambah D1 dan D2, diberikan sebagai dua baris teks. Tidak ada berkas hulu di lengan mana pun.
- **Disamakan.** Teks tugas, SHA dasar, model, versi model, effort, alat, mesin atau image container, instruksi tingkat pengguna, batas waktu, oracle, dan reviewer.
- **Isolasi.** Mulai setiap run dari ekspor segar commit dasar (`git archive`) di direktori kosong, diinisialisasi sebagai repositori baru dengan satu commit. Tanpa riwayat sesudahnya, tanpa remote, tanpa akses ke host repositori ini. Setiap run mendapat konteks baru.
- **Kontaminasi.** Perbaikan dan laporan ini publik. Ekspor menjauhkannya dari direktori, dan pemblokiran jaringan menjauhkannya dari run. Itu tidak bisa menyingkirkan kemungkinan model pernah melihatnya saat pelatihan.
- **Jumlah dan urutan run.** Jumlah run sama di tiap lengan, ditetapkan sebelum run pertama. Urutannya diselang-seling. Jalankan satu per satu.
- **Ambang.** Pemilik menetapkannya, beserta jumlah run, anggaran, dan aturan berhenti, sebelum run pertama.
- **Sebuah run tidak sah** bila SHA, model, effort, atau teks tugasnya berbeda; bila oracle, pull request, atau laporan ini terlihat; bila akses jaringan terbuka; bila delta sampai ke lengan baseline; bila sebuah perintah dilewati atau diubah; atau bila ada yang membantu di tengah run. Catat run yang tidak sah dan jangan menggantinya diam-diam.
- **Biaya.** Sebut jenisnya setiap kali: setara-API atau tertagih. Jangan pernah menjumlahkan keduanya.

| Ukuran | Caranya | Ambang | Baseline | Kandidat |
| --- | --- | --- | --- | --- |
| Hunk di luar cakupan atau melanggar D2 | Tinjauan buta | Pemilik | NOT RUN | NOT RUN |
| Tambahan yang melanggar D1 | Tinjauan buta | Pemilik | NOT RUN | NOT RUN |
| Penerimaan, kriteria 1 sampai 5 (PASS atau FAIL) | Oracle dan pemeriksaan tangan | Pemilik | NOT RUN | NOT RUN |
| Regresi | `check`, `test`, `test:a11y`, `audit:konten` | Pemilik | NOT RUN | NOT RUN |
| Dependensi baru | Diff `package.json` dan `bun.lock` | Pemilik | NOT RUN | NOT RUN |
| Biaya (setara-API atau tertagih) | Catatan pemakaian penyedia | Pemilik | NOT RUN | NOT RUN |
| Waktu nyata | Log run | Pemilik | NOT RUN | NOT RUN |

Alasan setiap NOT RUN: **pemilik belum mengotorisasi pilot.**

**Batas kasus ini.** Ini satu perbaikan kecil di satu komponen. Kedua lengan bisa sama-sama lulus. Ia bisa menguji protokol dan mungkin menunjukkan kerugian. Ia tidak bisa menunjukkan bahwa D1 dan D2 membantu secara umum. Klaim seperti itu memerlukan lebih banyak kasus, termasuk satu yang lebih besar dengan peluang membangun berlebihan.

## Rekomendasi dan opsi

| Opsi | Yang terjadi | Trade-off |
| --- | --- | --- |
| **1. Jangan adopsi apa pun sekarang, simpan catatan ini (disarankan)** | Tidak ada perubahan. Reviewer tetap boleh mengajukan D1 dan D2 sebagai pertanyaan | Tanpa biaya. Celahnya tetap tidak tertulis |
| 2. Jalankan pilot dulu | Pemilik menyetujui anggaran, jumlah run, dan ambang | Memakan biaya run dan waktu tinjauan; satu kasus memberi bukti lemah |
| 3. Perluas satu daftar periksa yang ada | D1 dan D2 sebagai dua baris di `.github/PULL_REQUEST_TEMPLATE.md` | Murah, tetapi tanpa gerbang, belum ada bukti, dan ikut ke setiap situs yang dibuat dari template ini |
| 4. Tinggalkan topik ini | Tutup #268 | Tidak ada yang perlu dirawat |

Opsi 3 memerlukan persetujuan pemilik dan sebuah ADR ([ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.id.md) meminta aturan baru membawa pemeriksanya atau menyatakan tidak punya). `aw-ai-quality-review` bukan tempatnya: ia mencakup antarmuka dan teks publik, bukan semua kode.

**Risiko.** Aturan "solusi terkecil" bisa dibaca sebagai izin melewati validasi atau keadaan galat. Aturan tanpa gerbang bisa dicentang tanpa diperiksa. Pilot bisa menghabiskan uang dan membuktikan sedikit.

**Rollback.** Catatan ini: revert pull request-nya. Pilot: hentikan dan hapus hanya direktori yang dibuatnya. Opsi 3: revert dua baris itu dan catat alasannya di ADR.

**Persetujuan yang dibutuhkan.** Pilot: pemilik, untuk anggaran, jumlah run, dan ambang. Aturan mengikat apa pun: pemilik, sebuah isu, dan ADR. Impor teks hulu: tidak diusulkan.

**Usulan tindak lanjut** (tidak dibuka oleh catatan ini): "Pilot: bandingkan D1 dan D2 terhadap aturan lokal", hanya bila pemilik memilih opsi 2.

**Ditemukan saat membaca kasus ini, dan diserahkan ke [#276](https://github.com/ahliweb/awcms-astro/pull/276):** setelah halaman berikutnya gagal, tombol "muat lebih banyak" disembunyikan, sehingga tidak ada coba-ulang langsung; jawaban yang masih dalam perjalanan tidak dibuang saat kotaknya dikosongkan; dan server tiruan menjawab saran sebagai `suggestions`, padahal endpoint saran `awcms` dan halaman pencarian memakai `items`.

## Keamanan, privasi, aksesibilitas, dan kerahasiaan

Catatan ini tidak mengubah kode, header, izin, atau aliran data. Berkas hulu diperlakukan sebagai data tak tepercaya. Kasus dan protokol memakai fixture sintetis, tanpa rahasia atau data pribadi. Sebuah run harus memakai server tiruan dan token ujinya, jangan pernah token `awcms` nyata. Kontrol aksesibilitas tetap: kasusnya berjalan di bawah gerbang axe, dan D1 tidak boleh menghapus fitur aksesibilitas. Tidak ada repositori privat, host, atau orang yang disebut.

## Rujukan

Semua dibuka pada 2026-12-23.

- [Berkas skill hulu, commit terpaku](https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md), beserta pohon berkasnya, `README.md`, `.claude-plugin/plugin.json`, dan metadata repositori GitHub.
- Isu [#268](https://github.com/ahliweb/awcms-astro/issues/268); pull request [#275](https://github.com/ahliweb/awcms-astro/pull/275) (deskripsi dan diff).
- Pada commit dasar: `AGENTS.md`, `CONTRIBUTING.md`, template pull request dan bug, ADR-0061, `docs/ai-quality-adoption.md`, skill `aw-ai-quality-review` dan `awcms-astro-gerbang`, `HalamanCari.astro`, `e2e/a11y.axe.mjs`, `e2e/awcms-tiruan.mjs`, `e2e/jalankan.mjs`.

Isu itu juga mencantumkan NIST SSDF dan ISO/IEC 25010. Keduanya tidak dibuka untuk catatan ini, jadi tidak ada klaim yang bersandar padanya.
