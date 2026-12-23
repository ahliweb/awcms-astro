---
name: aw-ai-quality-review
description: Meninjau tampilan, teks publik, rancangan visual, atau prototipe di awcms-astro sebelum dinyatakan selesai — arah desain yang disepakati atau label "draf desain", setiap kondisi yang bisa dijumpai pembaca, aksesibilitas yang diuji, tanpa klaim karangan, dan Delivery record di isi pull request. Wajib di langkah 4, 11.1, dan 12 (ADR-0061); pull request yang tidak menyentuh semua itu menulis satu baris N/A beserta alasannya.
---

🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](SKILL.md)

<!-- i18n-source-hash: sha256:e13e32175558c8d986e28dbea9254162757f2a13a6477656d3f4506a7d82b890 -->

# awcms-astro — tinjauan kualitas keluaran AI

Wajib sejak [ADR-0061](../../../docs/adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.id.md)
(alur pengembangan v2.1.0). Lisensi dan asal-usulnya ada di
[`docs/ai-quality-adoption.id.md`](../../../docs/ai-quality-adoption.id.md).

Ini sebuah prosedur. Ia tidak memberi izin, tidak menambah alat atau cek CI, dan
tidak mengubah aturan. Aturannya ada di [`AGENTS.id.md`](../../../AGENTS.id.md)
§Antarmuka dan §Gambar; di sinilah cara menunjukkan bahwa aturan itu dipatuhi.

## Kapan wajib

Saat pekerjaan membuat atau mengubah salah satu dari ini, siapa atau apa pun
penulisnya:

| Apa | Artinya di sini |
| --- | --- |
| Tampilan | `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/`, dan skrip di `public/` |
| Teks publik | Katalog PO, teks di `src/config/site.ts`, judul dan deskripsi, teks alternatif, teks di dalam seni lokal |
| Rancangan visual atau prototipe | `design/`, dan apa pun yang dibuat di alat desain |

Isi artikel tidak termasuk: editor menulis dan meninjaunya di `awcms`. Komentar
kode hanya dihitung bila tugasnya memang menulis atau merapikannya. Pekerjaan
pada penyaji, build, gerbang, dependensi, atau dokumen menulis **satu baris N/A
beserta alasannya** di pull request, sehingga tidak ada yang perlu menebak apakah
tinjauannya terlewat.

## Prosedur

1. **Sepakati arahnya (langkah 4).** Sebutkan siapa pembacanya, apa yang mereka
   cari, dan kriteria penerimaan mana yang membuktikannya berhasil. Tanpa arah
   yang disepakati, hasilnya diberi label **draf desain** dan tidak ada yang
   menyebutnya siap. Keluaran alat desain tetap draf sampai halaman hasil build
   lolos langkah-langkah di bawah. Pakai ulang token dan komponen di
   [`ui-ux-design-system.id.md`](../../../docs/awcms-astro/ui-ux-design-system.id.md).
2. **Buka setiap kondisi yang bisa dijumpai pembaca**, di situs hasil build,
   bukan di kodenya:
   - seksi tanpa artikel, artikel tanpa gambar, artikel yang tampil dalam bahasa
     bawaan karena belum diterjemahkan, dan halaman 404;
   - pencarian tanpa kata kunci, sedang mencari, dengan hasil, tanpa hasil, dan
     saat backend tidak menjawab;
   - formulir buletin dan dua halaman tokennya: mengirim, diterima, tidak valid,
     terlalu sering, gagal, dan tautan tanpa token;
   - halaman yang sama dengan JavaScript mati. Kontrol yang butuh JavaScript
     tidak boleh tampil saat itu.

   Situs yang menyatakan permukaan terautentikasi menambah kondisi belum masuk
   dan tanpa izin. Menyembunyikan tombol bukan otorisasi: `awcms` yang memutuskan.
3. **Buang yang tidak memberi apa-apa kepada pembaca**: kartu di dalam kartu,
   hiasan, tautan atau tombol yang tidak ke mana-mana, angka yang tidak pernah
   diukur siapa pun. Jangan menyembunyikan kontrol yang dibutuhkan tugas itu demi
   halaman yang tampak lebih tenang.
4. **Uji aksesibilitasnya; tangkapan layar tidak membuktikan apa-apa.** Jalankan
   `bun run test:a11y`, lalu kerjakan dengan tangan apa yang tidak bisa dilihat
   axe: jangkau semuanya dengan papan ketik, lihat di mana fokusnya, periksa
   apakah tiap label masuk akal, dan baca halamannya pada 320, 375, 768, 1024, dan
   1440 px di kedua tema. Targetnya WCAG 2.2 AA.
5. **Periksa setiap klaim di teksnya.** Angka, tanggal, kutipan, perbandingan, atau
   testimoni butuh sumber yang sudah kamu buka; tanpa itu ia dihapus. Tautan
   menyebut tujuannya, dan tujuannya ada. Setiap locale mengatakan hal yang sama.
6. **Perlakukan desain rujukan sebagai rujukan.** Catat lisensinya, ambil ukuran
   dan perilakunya, lalu gambar sendiri dari token repo ini. Jangan menyalin merek,
   aset, atau tata letak khas tanpa izin.

## Yang dibuktikan gerbang, dan yang tersisa untukmu

| Perintah | Membuktikan | Tersisa untukmu |
| --- | --- | --- |
| `bun run test:a11y` | Tidak ada pelanggaran yang bisa dideteksi axe pada halaman yang terdaftar di `e2e/a11y.axe.mjs`, di kedua tema dan setiap preferensi baca. Kasus perilaku di berkas itu juga lulus: JavaScript mati, urutan judul, seksi tanpa artikel, kontrol yang dipakai selagi skrip dimuat, tautan token tanpa kode dan dengan setiap jawaban yang bisa datang | Urutan fokus dan apakah label masuk akal. Jawaban untuk tautan token diberikan oleh ujinya, jadi yang terbukti adalah halamannya, bukan apa yang benar-benar dikirim `awcms` |
| `bun test tests/lebar-360.test.mjs` | Tidak ada lebar tetap di CSS yang merusak layar 360 px | Halaman yang benar-benar dirender |
| `bun test tests/katalog-po.test.mjs` | Setiap kunci ada di setiap katalog | Apakah terjemahannya benar |
| `bun run audit:konten` | Pada sebuah build: rasio dan format gambar, tautan mati, aset yang dijanjikan metadata, nama kunci di layar | Apakah teksnya benar |
| `bun run audit:aset` | Bobot halaman terhadap anggarannya | Rasa halaman itu |

`bun run test:a11y` membangun situs terhadap `awcms` tiruan dan meninggalkan
hasilnya di `dist/`. `bun run serve` lalu menampilkan halaman itu tanpa backend
nyata, dan karena tiruannya sudah berhenti, pencarian menampilkan kondisi
gagalnya.

## Delivery record (langkah 12)

Isi bagiannya di template pull request, satu baris per butir:

- **PASS** menyebut perintah, berkas, atau halaman yang menunjukkannya.
- **FAIL** menyebut keparahannya, siapa yang memperbaiki, dan caranya.
- **NOT RUN** dan **N/A** menyebut alasannya.

```markdown
- Arah desain: PASS, disepakati di #123
- Kondisi nyata: FAIL, seksi tanpa artikel menampilkan kisi kosong (sedang, diperbaiki di #124)
- Aksesibilitas: PASS, `bun run test:a11y`; papan ketik dan 320 px dengan tangan di Chromium, build tiruan
- Teks dan klaim: N/A, tidak ada teks yang berubah
```

Sebutkan peramban, lebar, dan apakah build-nya membaca `awcms` nyata atau
tiruannya bila itu berpengaruh. FAIL atau NOT RUN pada butir yang berlaku berarti
pull request belum siap.

Catatan itu dibaca manusia. Tinjauan penulisnya sendiri, atau tinjauan sebuah
model, bukan persetujuan, dan tidak ada gerbang yang memeriksanya (ADR-0061 §4).

## Asal-usul

Ditulis untuk repo ini dari standar lintas-portofolio internal. Konsepnya berasal
dari [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop) (MIT, hak cipta 2026
Miqdad Badjuber), dibaca pada revisi `823aa67efe89`. Tidak ada berkas, aturan,
atau skrip yang disalin.
