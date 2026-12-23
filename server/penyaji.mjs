#!/usr/bin/env bun
/**
 * Penyaji produksi: proses Bun yang menyajikan keluaran build, di belakang
 * Traefik/Coolify (ADR-0016).
 *
 * ## Kenapa berkas ini ada, dan kenapa isinya sesedikit ini
 *
 * ADR-0016 melepas nginx dari stack dan menyerahkan penyajian ke Bun. Yang
 * TIDAK ikut berpindah adalah cara berkas dicari: penerjemahan URL menjadi
 * path berkas tetap dikerjakan adapter `@astrojs/node` (lewat `send`), bukan
 * oleh kode di sini. Alasannya keamanan, bukan kenyamanan — setiap baris yang
 * memetakan URL ke berkas adalah baris yang bisa keliru menjadi pembacaan
 * berkas arbitrer: `..`, path ter-encode ganda, dan symlink adalah kelas cacat
 * yang sudah selesai bertahun-tahun lalu di pustaka yang dipakai adapter.
 *
 * This file does only what the adapter does not:
 *
 *   1. the security headers: five everywhere, plus HSTS in production only
 *      (ADR-0019, ADR-0029; the reasons are beside each constant below);
 *   2. an explicit `Cache-Control` for HTML and for hashed assets;
 *   3. response compression, which was `gzip on` in nginx;
 *   4. the redirect for an address that has moved (`jawabPengalihan`);
 *   5. the refusal of HTTP methods nobody uses (`refuseMethod`).
 *
 * ## Kenapa `Cache-Control` aset ditulis ulang di sini padahal adapter punya
 *
 * Adapter memasang `immutable` untuk `/_astro/` dari event `stream` milik
 * `send` — dan event itu **tidak pernah terjadi pada permintaan HEAD**, karena
 * `send` menjawab HEAD sebelum membuka berkasnya. Akibatnya `curl -I` (HEAD)
 * melaporkan `public, max-age=0` sementara GET yang sama melaporkan
 * `immutable`. Itu bukan sekadar aneh: perintah verifikasi setelah deploy di
 * `docs/deploy-coolify.md` memakai `curl -sI`, jadi header yang benar akan
 * terbaca salah oleh orang yang memeriksanya. Menetapkannya lebih dulu di sini
 * membuat GET dan HEAD menjawab hal yang sama; nilai yang dipasang adapter
 * kemudian identik, jadi keduanya tidak bisa berselisih.
 *
 * ## Kenapa HTML hanya boleh di-cache singkat, dan hanya oleh cache bersama
 *
 * Seluruh premis rebuild lewat webhook adalah konten baru tayang cepat. Cache
 * HTML satu jam membatalkannya tanpa ada yang menyadarinya — situs terlihat
 * "belum ter-rebuild" padahal rebuild-nya sukses. Karena itu browser tidak
 * pernah diberi jendela segar (`max-age=0`). Cache bersama diberi jendela
 * pendek (`s-maxage`, ADR-0054) supaya CDN bisa menyerap pembacaan, dan setiap
 * deploy mem-purge CDN lewat `server/purge-cdn.mjs`; jendela pendek itulah
 * yang membatasi kebasian bila purge tidak berjalan. Sebaliknya aset `/_astro/`
 * ber-hash pada namanya, jadi ia aman di-cache selamanya dan itulah
 * satu-satunya cara rebuild tidak memaksa pembaca mengunduh ulang seluruh CSS.
 */
import { existsSync, readFileSync } from "node:fs";
import http from "node:http";
import { posix } from "node:path";

import compression from "compression";

// Satu-satunya impor dari `src/` di berkas ini, dan ia disengaja: nama berkas
// feed dipakai rute, tautan penemuan-otomatis, gerbang, DAN header di sini.
// Menyalinnya ke sini sebagai string kelima akan membuat penyaji memasang tipe
// feed pada path yang tidak ada lagi, pada hari nama itu berubah — tanpa satu
// gerbang pun merah. `src/lib/feed.ts` tidak mengimpor apa pun, jadi ia tidak
// menarik konfigurasi atau `awcms` ke dalam proses penyaji.
import { NAMA_BERKAS_FEED } from "../src/lib/feed.ts";
import { PENGALIHAN, targetPengalihan } from "../src/config/pengalihan.mjs";

/** Prefiks aset ber-hash Astro (`build.assets`, baku `_astro`). */
const PREFIKS_ASET = "/_astro/";

export const CACHE_ASET = "public, max-age=31536000, immutable";

/**
 * Seberapa lama cache BERSAMA (CDN, Traefik) boleh menyimpan HTML, dalam detik
 * (ADR-0054). Sengaja pendek: pada deploy purge CDN yang menjadi pembatas
 * utama, dan angka ini hanya batas atas basi bila purge itu tidak berjalan.
 */
export const SMAXAGE_HALAMAN = 300;

/**
 * Dua aturan untuk dua pembaca: browser selalu memvalidasi ulang
 * (`max-age=0`, `must-revalidate`), cache bersama boleh menyimpan
 * `SMAXAGE_HALAMAN` detik. `stale-while-revalidate` sengaja tidak dipakai
 * (ADR-0054): ia memanjangkan ekor basi melewati batas yang dinyatakan.
 */
export const CACHE_HALAMAN = `public, max-age=0, s-maxage=${SMAXAGE_HALAMAN}, must-revalidate`;

/**
 * The `Vary` names a response from this server may NEVER carry (ADR-0041,
 * importing `awcms` ADR-0098 decision 2).
 *
 * Every response here is public and cacheable — `CACHE_HALAMAN` above says
 * `public`, and Traefik, a CDN, or a corporate proxy may all hold a copy. A
 * `Vary` naming either of these two headers is what turns that shared copy into
 * a cross-serving machine, and the two fail differently:
 *
 *   - `Cookie` puts a credential-bearing header into the cache key. The object
 *     count then multiplies by the number of DISTINCT cookie strings, not by
 *     the number of readers' languages, so the hit rate collapses toward zero —
 *     worse than having no cache, because the origin now pays for the cache's
 *     misses too.
 *   - `Accept-Language` looks like the correct tool and is the one someone
 *     reaches for when they decide this server should choose a reader's
 *     language. It cannot see an explicit choice, so a reader who clicked
 *     Indonesian keeps getting English while the switch behaves exactly as
 *     specified.
 *
 * Neither is set today, and that is precisely why the rule is written where the
 * next editor reads it rather than left to be inferred: the failure is silent —
 * a stranger, minutes later, gets the wrong page, and no gate that measures
 * this repo's own build would notice. `Vary: Accept-Encoding` from `compression`
 * below is untouched by this and is correct: it names a TRANSPORT encoding, not
 * a different body.
 *
 * ADR-0041 keeps `awcms`'s wording — the names are REFUSED, not stripped.
 * Stripping would cache a body whose author had just declared it varies, which
 * is the same defect arrived at politely. `tests/penyaji.test.mjs` reads this
 * constant in both directions: no response may carry these names, and this file
 * may not name them outside a comment.
 */
export const VARY_DILARANG = Object.freeze(["cookie", "accept-language"]);

/**
 * Content-Security-Policy situs publik.
 *
 * ## Kenapa ia baru bisa ada sekarang
 *
 * Kebijakan ini bukan setelan yang bisa dipasang lebih awal: `script-src
 * 'self'` memblokir setiap `<script>` inline, dan sampai keluaran build masih
 * membawa pengalih tema serta skrip tombol salin di dalam HTML-nya, memasang
 * header ini berarti mematikan keduanya. Yang membuka jalannya ada dua:
 * `public/tema.js` menjadi berkas tersendiri, dan
 * `vite.build.assetsInlineLimit: 0` menghentikan Astro menyisipkan bundel kecil
 * ke dalam halaman. `tests/keluaran-csp.test.mjs` menjaga keduanya tetap
 * begitu — tanpa gerbang itu, kebijakan di sini akan merusak halaman pada
 * perubahan komponen yang tampak tidak berbahaya.
 *
 * ## Yang TIDAK diblokirnya, supaya tidak dikira lebih dari yang ia lakukan
 *
 * JSON-LD (`<script type="application/ld+json">`) tetap inline di setiap
 * halaman dan itu bukan celah: tipe yang bukan MIME JavaScript membuat browser
 * berhenti sebelum langkah mana pun yang mengeksekusi, sehingga blok itu adalah
 * data, bukan skrip. Isinya tetap dirangkai `JSON.stringify` dari nilai yang
 * sudah tertutup kontrak — CSP bukan yang menjaganya.
 *
 * ## Menyesuaikannya di sebuah situs
 *
 * `img-src` sudah dilonggarkan untuk **satu** hal, dan hanya lewat satu jalur:
 * origin media `awcms`, yang `scripts/asal-media.mjs` tanyakan ke
 * `GET /api/v1/media/public-origin` saat build lalu tulis ke
 * `dist/server/asal-media.json` (ADR-0025). Nilai itu milik deployment `awcms`,
 * bukan pilihan situs ini — menuliskannya dengan tangan di sini berarti dua
 * salinan satu nilai yang sepakat sampai salah satunya disunting, dan
 * kegagalannya tidak menyebut sebabnya di mana pun: gambar diblokir diam-diam
 * oleh kebijakan yang tampak baik-baik saja.
 *
 * `connect-src` dilonggarkan lewat jalur yang SAMA persis, dan itu disengaja
 * (ADR-0043): `scripts/asal-pencarian.mjs` menulis `dist/server/asal-pencarian.json`
 * dari `AWCMS_API_URL`, dan satu fungsi membaca kedua berkas. Yang dibukanya
 * adalah kotak pencarian pembaca — panggilan pertama dari situs ini yang terjadi
 * di peramban seorang asing dan bukan saat build. Nilainya diturunkan dari
 * variabel yang sama dengan yang dipakai halaman untuk merender kotaknya, jadi
 * kebijakan dan kotaknya tidak bisa berselisih: sebuah situs yang menerbitkan
 * kotak tanpa direktifnya adalah kotak yang setiap permintaannya diblokir
 * peramban, tanpa satu pun kesalahan di sisi server.
 *
 * Origin LAIN — CDN, host gambar pihak ketiga — tetap ditambahkan di berkas
 * ini dengan tangan, lalu `tests/penyaji.test.mjs` diperbarui. Yang tidak boleh
 * berubah: kebijakan tetap dirangkai **di sini saja**. Berkas JSON itu data,
 * bukan kebijakan kedua. Dua sumber kebijakan yang saling menimpa adalah cara
 * paling sunyi untuk berakhir tanpa kebijakan sama sekali.
 *
 * `frame-ancestors 'none'` sengaja tumpang tindih dengan `X-Frame-Options`:
 * yang pertama yang dipatuhi browser modern, yang kedua masih dibaca perantara
 * lama. `upgrade-insecure-requests` TIDAK dipasang — TLS diterminasi Traefik,
 * dan direktif itu hanya akan menyulitkan `bun run serve` di localhost tanpa
 * menambah apa pun di produksi.
 */
/**
 * Origin media yang ditulis build, atau `undefined`.
 *
 * Dibaca dari letak berkas ini sendiri, bukan dari cwd: penyaji dijalankan
 * `bun dist/server/penyaji.mjs` dari akar repo di pengembangan dan dari `/app`
 * di dalam image, dan jalur relatif-cwd akan benar di satu tempat saja.
 *
 * Berkas yang tidak ada bukan kesalahan — build tanpa `awcms` (atau deployment
 * yang memang tidak menyajikan media publik) menghasilkan situs yang tidak
 * merujuk satu gambar media pun, dan `img-src 'self'` justru kebijakan yang
 * benar untuknya. Yang TIDAK boleh terjadi adalah nilai rusak yang lolos:
 * apa pun selain origin http(s) yang bisa di-parse diperlakukan sebagai tidak
 * ada, karena satu nilai cacat di dalam header membuat browser menolak SELURUH
 * kebijakan — bersama setiap direktif lain di dalamnya.
 */
export function asalTerkonfigurasi(berkas) {
  if (!existsSync(berkas)) return undefined;

  let isi;
  try {
    isi = JSON.parse(readFileSync(berkas, "utf8"));
  } catch {
    return undefined;
  }

  if (isi?.configured !== true || typeof isi.origin !== "string") return undefined;

  let parsed;
  try {
    parsed = new URL(isi.origin);
  } catch {
    return undefined;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return undefined;

  // `origin` dari URL yang di-parse, bukan string aslinya: itu yang membuang
  // path, query, dan spasi yang bisa menyelundupkan direktif kedua ke header.
  return parsed.origin;
}

export function asalMediaTerkonfigurasi(
  berkas = new URL("./asal-media.json", import.meta.url).pathname
) {
  return asalTerkonfigurasi(berkas);
}

/**
 * Origin `awcms` yang boleh dihubungi kotak pencarian, atau `undefined`.
 *
 * Ditulis `scripts/asal-pencarian.mjs` dari `AWCMS_API_URL`, dan dibaca dengan
 * pemeriksa yang SAMA dengan origin media — satu fungsi, dua berkas. Sebuah
 * salinan kedua dari pemeriksaan itu adalah tempat kedua yang harus diingat
 * ketika seseorang mengeraskannya.
 *
 * Berkas yang tidak ada berarti `connect-src 'self'`, dan itu kebijakan yang
 * benar: build tanpa `awcms` tidak menerbitkan kotak pencarian sama sekali
 * (`pencarianAktif` di `src/config/site.ts`), jadi tidak ada yang perlu
 * dihubungi. Keduanya diturunkan dari nilai yang sama, jadi keduanya tidak bisa
 * berselisih.
 */
export function asalPencarianTerkonfigurasi(
  berkas = new URL("./asal-pencarian.json", import.meta.url).pathname
) {
  return asalTerkonfigurasi(berkas);
}

const ASAL_MEDIA = asalMediaTerkonfigurasi();
const ASAL_PENCARIAN = asalPencarianTerkonfigurasi();

export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  ASAL_MEDIA ? `img-src 'self' ${ASAL_MEDIA}` : "img-src 'self'",
  "font-src 'self'",
  // Dilebarkan hanya ke origin `awcms` deployment ini, dan hanya bila build
  // menuliskannya. `'self'` tetap ada: skrip situs ini tidak pernah memanggil
  // origin lain, dan `connect-src` yang menghilangkannya akan memblokir
  // permintaan same-origin apa pun yang ditambahkan kemudian — termasuk yang
  // tidak berhubungan dengan pencarian.
  ASAL_PENCARIAN ? `connect-src 'self' ${ASAL_PENCARIAN}` : "connect-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  // `'none'`, bukan `'self'`: situs statis tidak pernah memakai `<base>`, dan
  // `'self'` masih mengizinkan sebuah `<base href>` yang disuntikkan menggeser
  // resolusi SETIAP tautan relatif di halaman. Nilai ini menyamai postur
  // `awcms` (`BASE_CSP_DIRECTIVES` di `src/lib/security/security-headers.ts`).
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

/**
 * Kemampuan browser yang dimatikan untuk seluruh permukaan ini.
 *
 * Disamakan dengan header yang sudah dikirim `awcms`. Situs dari template ini
 * tidak punya form, tidak mengumpulkan data pribadi pembaca, dan tidak memuat
 * satu pun skrip pihak ketiga — jadi keempat kemampuan di bawah tidak dipakai
 * siapa pun, dan menyatakannya membuat sebuah skrip yang suatu saat lolos tidak
 * bisa meminta kamera atau lokasi pembaca hanya karena ia berhasil berjalan.
 */
export const PERMISSIONS_POLICY =
  "geolocation=(), camera=(), microphone=(), payment=()";

/**
 * Header yang dulu tinggal di `ops/nginx-header-keamanan.conf`, ditambah CSP dan
 * Permissions-Policy.
 *
 * Di nginx ketiganya harus di-`include` ulang di setiap `location`, karena
 * `add_header` dibuang seluruhnya begitu sebuah `location` punya `add_header`
 * sendiri. Di sini jebakan itu tidak ada: header dipasang sekali, sebelum
 * handler apa pun menyentuh respons.
 *
 * Kelimanya dikirim di SETIAP lingkungan. Yang keenam — HSTS — tidak; lihat di
 * bawah.
 */
export const HEADER_KEAMANAN = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": CSP,
  "Permissions-Policy": PERMISSIONS_POLICY
};

/**
 * `Strict-Transport-Security` — header keenam, dan satu-satunya yang bersyarat
 * (ADR-0029).
 *
 * ## Kenapa ia sempat tidak ada sama sekali
 *
 * Alasan yang terbaca masuk akal selama dua bulan: TLS diterminasi Traefik,
 * jadi HSTS "urusan lapisan di depan". Alasan itu tidak bertahan diperiksa —
 * Traefik tidak memasang HSTS tanpa middleware yang dinyatakan, jadi yang
 * terjadi bukan "dipasang di tempat lain" melainkan **tidak dipasang di mana
 * pun**. Dan ADR-0016 sudah melarang penyelesaiannya ditaruh di Traefik: header
 * respons ditentukan di berkas ini, bukan di dua tempat.
 *
 * ## Kenapa ia DIGERBANGI produksi, dan kenapa gerbang itu bukan kerapian
 *
 * HSTS tidak bisa dibatalkan dari sisi situs. Sekali sebuah browser
 * menerimanya, ia menolak berbicara HTTP ke host itu selama `max-age` — dan
 * pada `localhost` itu berarti setiap proyek lain yang dikembangkan pemilik
 * mesin di `http://localhost:<port>` ikut terkunci, selama setahun, tanpa cara
 * mencabutnya selain menyunting internal browser. `bun run serve` dan
 * `bun run preview` menjalankan berkas ini, jadi tanpa gerbang ini sebuah
 * pratinjau lokal akan merusak mesin yang menjalankannya.
 *
 * `NODE_ENV` dipakai karena `Dockerfile` stage runtime sudah menyetelnya
 * `production` dan tidak ada tempat kedua yang perlu diingat. Yang menjadikan
 * ini aman: kesalahan ke arah "lupa" hanya kehilangan HSTS, sementara kesalahan
 * ke arah "terlalu awal" mengunci mesin pengembang — jadi bawaannya mati.
 *
 * ## Kenapa TANPA `includeSubDomains`, berbeda dari `awcms`
 *
 * `awcms` mengirim `max-age=31536000; includeSubDomains`, dan itu benar untuk
 * `awcms`: ia SATU deployment yang operatornya tahu persis apa saja
 * subdomainnya. Berkas ini adalah TEMPLATE — ia berjalan di domain yang belum
 * ada saat baris ini ditulis, milik organisasi yang hampir pasti punya layanan
 * lain di subdomain lain. `includeSubDomains` dari `contoh.go.id` memaksa
 * `mail.contoh.go.id` dan setiap subdomain lainnya menjadi HTTPS-saja selama
 * setahun, di browser setiap orang yang pernah membuka situsnya, dan yang
 * mematikannya bukan situs ini melainkan layanan-layanan itu.
 *
 * Divergence ini disengaja dan sempit. Sebuah situs yang subdomainnya memang
 * seluruhnya HTTPS **boleh** menambahkannya di sini — di berkas ini, lalu
 * perbarui `tests/penyaji.test.mjs`, sama seperti melebarkan `img-src`.
 * `preload` sengaja tidak disebut sama sekali: ia menuntut `includeSubDomains`,
 * dan pendaftarannya ke daftar preload browser praktis tidak bisa ditarik.
 */
export const HSTS = "max-age=31536000";

/** Nilai yang sudah dirangkai, supaya tidak ada alokasi per permintaan. */
const HEADER_PRODUKSI = { ...HEADER_KEAMANAN, "Strict-Transport-Security": HSTS };

/**
 * Header yang dikirim pada lingkungan ini — lima, atau enam di produksi.
 *
 * `produksi` adalah parameter, bukan pembacaan langsung, supaya KEDUA keadaan
 * bisa diuji tanpa menyalakan proses dengan env berbeda. Yang membuat gerbang
 * itu berarti bukan asersi bahwa HSTS ADA di produksi, melainkan asersi bahwa
 * ia TIDAK ADA di luar produksi.
 *
 * @param {boolean} [produksi]
 */
export function headerKeamanan(
  // Akses BRACKET, dan itu bukan gaya penulisan. `bun build --target=bun`
  // MELIPAT `process.env.NODE_ENV` bertitik menjadi literal saat bundling —
  // sehingga `dist/server/penyaji.mjs` yang dikirim ke produksi memuat
  // `headerKeamanan(produksi = false)` dan HSTS tidak akan pernah terkirim,
  // berapa pun nilai `NODE_ENV` pada container. Itu bukan dugaan: ia ditemukan
  // pada image produksi tanggal 14 Agustus 2026, dengan `NODE_ENV=production`
  // di container dan header keenam tetap absen dari respons sungguhan.
  //
  // Bentuk bracket, `Bun.env`, dan `globalThis.process.env` ketiganya SELAMAT
  // dari pelipatan itu; yang bertitik tidak. Gerbangnya membaca bundelnya, dan
  // ada di `tests/penyaji.test.mjs` — sebuah asersi atas sumber tidak bisa
  // melihat kelas cacat ini sama sekali.
  produksi = process.env["NODE_ENV"] === "production"
) {
  return produksi ? HEADER_PRODUKSI : HEADER_KEAMANAN;
}

/**
 * Path permintaan, dinormalkan persis seperti adapter menormalkannya sebelum
 * menyerahkannya ke `send`.
 *
 * Ini bukan kerapian: tanpa normalisasi, `/_astro/../index.html` terbaca
 * sebagai aset dan halaman depan akan dikirim dengan `immutable` — satu tahun
 * di cache pembaca dan di cache perantara, untuk berkas yang berubah setiap
 * rebuild. Yang menyajikan berkasnya tetap adapter; yang disamakan di sini
 * hanya penilaian "ini aset atau bukan".
 *
 * @param {string} url `req.url` apa adanya.
 * @returns {string}
 */
export function jalurNormal(url) {
  const tanpaFragmen = url.includes("#") ? url.slice(0, url.indexOf("#")) : url;
  const [path] = tanpaFragmen.split("?");

  let dekode = path;
  try {
    dekode = decodeURI(path);
  } catch {
    // URL yang tidak bisa di-decode dijawab 400 oleh adapter; di sini cukup
    // diperlakukan sebagai bukan-aset.
  }

  return posix.normalize(dekode.startsWith("/") ? dekode : `/${dekode}`);
}

/** @param {string} url @returns {string} */
export function aturanCache(url) {
  return jalurNormal(url).startsWith(PREFIKS_ASET) ? CACHE_ASET : CACHE_HALAMAN;
}

/** Tipe yang benar untuk sebuah feed Atom, lengkap dengan charset-nya. */
export const TIPE_FEED = "application/atom+xml; charset=utf-8";

/**
 * `Content-Type` sebuah berkas feed — dan kenapa ia harus dipasang DI SINI.
 *
 * ADR-0033 menunda feed dengan satu alasan yang berbunyi tidak bisa disiasati:
 * pada build statis, header respons yang ditulis sebuah endpoint dibuang, dan
 * yang menentukan tipe adalah ekstensi berkas menurut adapter. Bagian pertama
 * kalimat itu benar dan tetap benar. Bagian keduanya yang tidak lengkap: di
 * repo ini yang menyajikan berkas adalah berkas ini (ADR-0016), jadi lapisan
 * yang membuang header itu justru lapisan yang kita miliki.
 *
 * Yang dikirim adapter untuk `.xml` adalah `application/xml` — bukan salah,
 * dan setiap pembaca feed menerimanya. Yang hilang bersamanya bukan
 * kompatibilitas melainkan pernyataan: `application/xml` tidak memberi tahu
 * siapa pun bahwa berkas itu langganan, sehingga browser dan perkakas yang
 * memutuskan dari tipe (tombol "Langganan", pratinjau pembaca feed, klien yang
 * menyaring `Accept`) memperlakukannya sebagai XML sembarang.
 *
 * **Batasnya dinyatakan, bukan disamarkan:** yang menjamin tipe ini hanyalah
 * penyajian oleh berkas ini. Sebuah situs turunan yang menaruh `dist/client`
 * di belakang CDN atau host statis orang lain akan kembali mendapat
 * `application/xml` dari host itu, dan tidak ada yang bisa dilakukan repo ini
 * soal itu selain mengatakannya. Lihat ADR-0035.
 *
 * @param {string} url
 * @returns {string | undefined} Tipe yang harus dipaksakan, atau `undefined`.
 */
export function tipeIsi(url) {
  return jalurNormal(url).endsWith(`/${NAMA_BERKAS_FEED}`) ? TIPE_FEED : undefined;
}

/**
 * Memasang header pada respons SEBELUM handler menyentuhnya.
 *
 * Urutannya penting dan mudah terbalik: `send` hanya memasang
 * `Cache-Control`-nya sendiri bila belum ada, jadi nilai yang ditetapkan di
 * sini menang. Jalur SSR (404) memakai `res.writeHead(status, headers)`, yang
 * menggabungkan — bukan membuang — header yang sudah dipasang `setHeader`.
 *
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 */
export function pasangHeader(req, res) {
  for (const [nama, nilai] of Object.entries(headerKeamanan())) {
    res.setHeader(nama, nilai);
  }
  res.setHeader("Cache-Control", aturanCache(req.url ?? "/"));

  // Dipasang SEBELUM handler, sama seperti `Cache-Control` di atasnya, dan
  // karena alasan yang sama: `send` hanya memasang tipenya sendiri bila belum
  // ada, jadi nilai yang ditetapkan di sini menang tanpa perlu membungkus
  // respons atau menunda penulisannya.
  const tipe = tipeIsi(req.url ?? "/");
  if (tipe) res.setHeader("Content-Type", tipe);

  // Node tidak mengirim `Server` dan tidak pernah mengirim `X-Powered-By`
  // (yang terakhir milik Express, yang tidak dipakai di sini). Keduanya
  // dihapus lagi di sini karena "tidak dikirim hari ini" dan "tidak akan
  // dikirim" adalah dua hal berbeda: sebuah middleware yang ditambahkan kelak
  // bisa memasangnya, dan ASVS V14.4 menuntut keduanya tidak membocorkan versi.
  // `removeHeader` atas header yang tidak ada adalah no-op.
  res.removeHeader("Server");
  res.removeHeader("X-Powered-By");
}

/**
 * The only methods this server answers: it serves files, and nothing here reads
 * a request body.
 *
 * A site that adds pages with a sign-in (ADR-0014, ADR-0034) needs more, for
 * its forms and its API. Open them here, only below the prefix that site
 * declared, and extend `tests/penyaji.test.mjs`.
 */
export const ALLOWED_METHODS = Object.freeze(["GET", "HEAD"]);

/**
 * Answers 405 to a method nobody uses, or lets the request through.
 *
 * The refusal is not logged. A log line would hold a reader's IP address, and
 * keeping one needs its own ADR (gap 12 of the standards document).
 *
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @returns {boolean} `true` when the response has been written.
 */
export function refuseMethod(req, res) {
  if (ALLOWED_METHODS.includes(req.method ?? "")) return false;

  res.statusCode = 405;
  res.setHeader("Allow", ALLOWED_METHODS.join(", "));

  // `pasangHeader` has already set both for the page at this address.
  res.setHeader("Cache-Control", "no-store");
  res.removeHeader("Content-Type");
  res.end();

  return true;
}

/**
 * Menjawab 301 bila jalurnya punya target, atau membiarkannya lewat.
 *
 * `301` dan bukan `308`: yang dipertaruhkan adalah ekuitas pencarian, dan `301`
 * adalah kode yang dipahami setiap crawler tanpa kecuali. Perbedaan `308` —
 * mempertahankan metode — tidak berarti apa-apa untuk situs statis yang hanya
 * menjawab `GET` dan `HEAD`.
 *
 * Query DIBAWA SERTA. Sebuah pembaca yang tiba dari kampanye dengan `?utm_...`
 * tidak boleh kehilangan atributnya karena halamannya pindah, dan sebuah tautan
 * berparameter yang kehilangan parameternya mendarat di halaman yang benar
 * dengan keadaan yang salah.
 *
 * `peta` bisa disuntik, dan itu bukan kenyamanan uji. Peta repo TEMPLATE
 * sengaja kosong, jadi tanpa suntikan satu-satunya perilaku yang bisa
 * dibuktikan di sini adalah "tidak mengalihkan apa pun" — yang justru bukan
 * klaim yang selama ini salah. Yang salah adalah bahwa tidak ada yang MEMANGGIL
 * kode ini, dan membuktikan itu menuntut sebuah aturan yang benar-benar cocok.
 *
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {Readonly<Record<string, string>>} [peta]
 * @returns {boolean} `true` bila respons sudah ditulis.
 */
export function jawabPengalihan(req, res, peta = PENGALIHAN) {
  const url = req.url ?? "/";
  const target = targetPengalihan(url, peta);

  if (target === undefined) return false;

  const tanyaAda = url.indexOf("?");
  const query = tanyaAda === -1 ? "" : url.slice(tanyaAda);

  res.statusCode = 301;
  res.setHeader("Location", `${target}${query}`);

  // Tanpa `Content-Type`: `pasangHeader` memasangnya dari EKSTENSI jalur yang
  // diminta, dan sebuah 301 tanpa badan yang mengaku `text/html` adalah
  // respons yang menjanjikan sesuatu yang tidak ada.
  res.removeHeader("Content-Type");
  res.end();

  return true;
}

/**
 * Server HTTP yang membungkus sebuah handler.
 *
 * `handler` diinjeksikan agar perilaku header dan kompresi di berkas ini bisa
 * diuji tanpa `dist/` — repo template ini tidak punya sumber konten, jadi
 * `bun test` di CI-nya berjalan tanpa hasil build. Lihat `tests/penyaji.test.mjs`.
 *
 * @param {(req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse) => unknown} handlerAplikasi
 * @param {{ peta?: Readonly<Record<string, string>> }} [opsi]
 */
export function buatServer(handlerAplikasi, opsi = {}) {
  // Kompresi dulu dikerjakan `gzip on` di nginx. Ia dipakai dari pustaka yang
  // sudah matang, bukan ditulis ulang: negosiasi `Accept-Encoding`, pembuangan
  // `Content-Length`, dan `Vary` adalah tiga tempat yang salahnya menghasilkan
  // respons rusak, bukan respons besar.
  const kompresi = compression();

  return http.createServer((req, res) => {
    pasangHeader(req, res);

    // Before the redirect: a moved address refuses the same methods as a page.
    if (refuseMethod(req, res)) return;

    // SEBELUM kompresi dan sebelum handler aplikasi.
    //
    // Sebuah 301 tidak punya badan yang layak dikompresi, dan menjalankannya
    // lewat handler aplikasi lebih dulu berarti Astro menjawab 404 untuk jalur
    // yang justru punya jawabannya — persis keadaan yang diukur `awcms`
    // ADR-0114 terhadap server ini: 67 aturan diputar ulang, 404 pada setiap
    // satunya, nol header `Location`.
    if (jawabPengalihan(req, res, opsi.peta ?? PENGALIHAN)) return;

    kompresi(req, res, () => handlerAplikasi(req, res));
  });
}

/**
 * `HOST` baku `0.0.0.0` karena tempat berkas ini dijalankan adalah container di
 * belakang Traefik: proses yang hanya mendengarkan `localhost` di dalam
 * container tidak bisa dihubungi siapa pun, dan kegagalannya terbaca sebagai
 * healthcheck yang gagal tanpa sebab. Port 8080 dipertahankan dari image nginx
 * sebelumnya supaya konfigurasi Coolify yang sudah ada tidak perlu berubah.
 */
export async function jalankan() {
  /**
   * Autostart adapter dimatikan SEBELUM entry-nya dievaluasi.
   *
   * `dist/server/entry.mjs` menyalakan servernya sendiri saat diimpor kecuali
   * variabel ini terisi. Server itu menyajikan berkas yang sama tetapi tanpa
   * satu pun header di berkas ini — dan karena ia memakai `PORT` yang sama,
   * keadaan itu tidak menyamar sebagai sukses: `listen` di bawah gagal
   * EADDRINUSE.
   *
   * Impornya sengaja di dalam fungsi, bukan di puncak berkas: `dist/` adalah
   * hasil build, dan repo template ini tidak punya sumber konten sehingga
   * `bun test` di CI-nya berjalan tanpa hasil build sama sekali. Impor puncak
   * akan membuat seluruh berkas ini — termasuk aturan header yang justru
   * paling perlu diuji — tidak bisa diimpor tes mana pun.
   */
  process.env.ASTRO_NODE_AUTOSTART = "disabled";
  const { handler } = await import("../dist/server/entry.mjs");

  const port = Number(process.env.PORT ?? 8080);
  const host = process.env.HOST ?? "0.0.0.0";
  const server = buatServer(handler);

  server.listen(port, host, () => {
    console.log(`awcms-astro disajikan Bun di http://${host}:${port}`);
  });

  // Container dihentikan dengan SIGTERM. Tanpa penanganan ini prosesnya
  // dibunuh paksa setelah tenggang Docker habis, dan setiap deploy membayar
  // jeda itu.
  for (const sinyal of ["SIGTERM", "SIGINT"]) {
    process.on(sinyal, () => {
      server.close(() => process.exit(0));
    });
  }

  return server;
}

if (import.meta.main) jalankan();
