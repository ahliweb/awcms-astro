/**
 * Gerbang penyajian: aturan yang berpindah dari nginx ke proses Bun (ADR-0016).
 *
 * ADR-0016 menuntut pembuktian, bukan pemindahan saja — dan alasannya ada pada
 * sifat aturan-aturan itu: **semuanya berperilaku benar secara diam-diam
 * ketika hilang.** Situs tanpa `Cache-Control` tetap tayang. Situs tanpa
 * `X-Frame-Options` tetap tayang. Situs yang mengirim HTML dengan cache satu
 * tahun juga tetap tayang — sampai sebuah rebuild yang sukses tidak pernah
 * terlihat oleh pembaca yang sudah pernah membuka halamannya. Tidak satu pun
 * dari keadaan itu menggagalkan build.
 *
 * ## Two layers
 *
 * 1. **Without `dist/`**, through `buatServer()` and a stand-in handler: this
 *    repo's own rules (security headers, the two cache rules, compression).
 * 2. **With `dist/`**, through the real artefact (`dist/server/penyaji.mjs`):
 *    what comes from the adapter (files, the `index.html` of a folder, the 404
 *    page, dotfiles refused) and what the bundler can change.
 *
 * The second layer skips itself without a build. CI runs it after the browser
 * gate has built the site; see `tests/build-output.mjs`.
 */
import { test, describe, expect, afterEach } from "bun:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  CACHE_ASET,
  CACHE_HALAMAN,
  SMAXAGE_HALAMAN,
  CSP,
  HEADER_KEAMANAN,
  HSTS,
  PERMISSIONS_POLICY,
  asalMediaTerkonfigurasi,
  asalPencarianTerkonfigurasi,
  aturanCache,
  buatServer,
  headerKeamanan,
  jalurNormal,
  TIPE_FEED,
  tipeIsi,
  VARY_DILARANG
} from "../server/penyaji.mjs";
import { NAMA_BERKAS_FEED } from "../src/lib/feed.ts";
import { hasBuild } from "./build-output.mjs";

/**
 * Menyalakan `buatServer` pada port ephemeral, memanggilnya, lalu menutupnya.
 *
 * Badan respons dibaca habis SEBELUM server ditutup, lalu dikembalikan sebagai
 * `Response` yang sudah di-buffer. `server.close()` menunggu setiap koneksi
 * selesai; badan yang belum dibaca menahan koneksinya terbuka, dan tes yang
 * hanya memeriksa header (mis. gerbang `Vary`) menggantung sampai batas 5 detik.
 * Sejak `compression` 1.8.2 itu terjadi pada sebagian besar run, bukan sesekali.
 */
async function lewatServer(handler, jalur, init = {}, opsi = {}) {
  const server = buatServer(handler, opsi);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}${jalur}`, init);
    const badan = await res.arrayBuffer();
    const tanpaBadan = [101, 204, 205, 304].includes(res.status);
    return new Response(tanpaBadan ? null : badan, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

/** Handler tiruan: satu respons HTML yang cukup besar untuk melewati ambang kompresi. */
const HTML_PANJANG = `<!doctype html><title>uji</title>${"<p>isi</p>".repeat(400)}`;

function handlerTiruan(_req, res) {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(HTML_PANJANG);
}

describe("penilaian jalur", () => {
  test("path dinormalkan sebelum dinilai aset atau bukan", () => {
    assert.equal(jalurNormal("/panduan/"), "/panduan/");
    assert.equal(jalurNormal("/panduan/?utm=1"), "/panduan/");
    assert.equal(jalurNormal("/panduan/#bagian"), "/panduan/");
    assert.equal(jalurNormal("/_astro/x.css"), "/_astro/x.css");
  });

  test("aset ber-hash boleh di-cache selamanya", () => {
    assert.equal(aturanCache("/_astro/BaseLayout.abc123.css"), CACHE_ASET);
    assert.equal(aturanCache("/_astro/page.abc123.js?v=1"), CACHE_ASET);
  });

  test("HTML tidak pernah di-cache lama", () => {
    // Ini butir yang paling mahal bila hilang: rebuild lewat webhook yang
    // sukses akan tetap terlihat "belum jalan" bagi pembaca yang sudah pernah
    // membuka halamannya, dan tidak ada yang gagal di mana pun.
    for (const jalur of ["/", "/panduan/", "/en/", "/sitemap-index.xml", "/robots.txt"]) {
      assert.equal(aturanCache(jalur), CACHE_HALAMAN, jalur);
    }
  });

  test("path yang keluar dari /_astro/ TIDAK dianggap aset", () => {
    // `send` menormalkan path sebelum menyajikannya, jadi ketiga permintaan di
    // bawah mengirim `index.html`. Menilai "ini aset" dari prefiks mentah akan
    // menempelkan `immutable` pada halaman depan — satu tahun di cache pembaca
    // dan di cache perantara, untuk berkas yang berubah setiap rebuild.
    assert.equal(aturanCache("/_astro/../index.html"), CACHE_HALAMAN);
    assert.equal(aturanCache("/_astro/%2e%2e/index.html"), CACHE_HALAMAN);
    assert.equal(aturanCache("/_astro/../../etc/passwd"), CACHE_HALAMAN);
  });

  test("URL yang tidak bisa di-decode tidak melempar", () => {
    // Adapter menjawabnya 400; yang penting di sini hanya bahwa penilaian
    // header tidak merobohkan proses sebelum permintaan itu sampai ke sana.
    assert.equal(aturanCache("/%E0%A4%A"), CACHE_HALAMAN);
  });
});

describe("tipe isi feed (ADR-0035)", () => {
  test("berkas feed mendapat application/atom+xml", () => {
    assert.equal(tipeIsi(`/berita/${NAMA_BERKAS_FEED}`), TIPE_FEED);
    assert.equal(tipeIsi(`/en/berita/${NAMA_BERKAS_FEED}`), TIPE_FEED);
    assert.equal(tipeIsi(`/berita/${NAMA_BERKAS_FEED}?utm=1`), TIPE_FEED);
  });

  test("tidak ada yang lain yang tipenya dipaksakan", () => {
    // Yang dipaksakan di sini MENANG atas penilaian adapter, jadi pola yang
    // terlalu lebar akan mengirim `application/atom+xml` untuk sitemap — berkas
    // XML juga, dan bukan langganan.
    assert.equal(tipeIsi("/"), undefined);
    assert.equal(tipeIsi("/sitemap-0.xml"), undefined);
    assert.equal(tipeIsi("/berita/"), undefined);
    assert.equal(tipeIsi("/berita/feed.xml.html"), undefined);
  });

  test("path dinormalkan sebelum dinilai", () => {
    assert.equal(tipeIsi(`/berita/../berita/${NAMA_BERKAS_FEED}`), TIPE_FEED);
  });

  test("tipe itu benar-benar sampai ke respons", async () => {
    // Handler tiruan menulis `text/xml`, yang persis dilakukan adapter untuk
    // sebuah `.xml`. Yang diuji adalah bahwa nilai di `pasangHeader` menang —
    // tanpa itu seluruh fungsi di atas benar dan tidak berpengaruh apa pun.
    const respons = await lewatServer(
      (_req, res) => {
        res.writeHead(200);
        res.end("<feed/>");
      },
      `/berita/${NAMA_BERKAS_FEED}`
    );

    assert.equal(respons.headers.get("content-type"), TIPE_FEED);
  });
});

describe("header pada respons sungguhan", () => {
  test("lima header keamanan ada di setiap respons", async () => {
    // Di nginx ketiganya harus di-include ulang di setiap `location`, dan
    // melupakannya menghasilkan halaman tanpa satu pun header — tanpa
    // peringatan. Di sini mereka dipasang sekali, dan tes ini yang memastikan
    // "sekali" itu benar-benar berlaku untuk semuanya.
    for (const jalur of ["/", "/_astro/x.css", "/tidak-ada/"]) {
      const res = await lewatServer(handlerTiruan, jalur);
      for (const [nama, nilai] of Object.entries(HEADER_KEAMANAN)) {
        assert.equal(res.headers.get(nama.toLowerCase()), nilai, `${jalur} ${nama}`);
      }
    }
  });

  test("CSP tidak melonggarkan dirinya sendiri", async () => {
    // Sebuah CSP yang ada tetapi memuat `'unsafe-inline'` pada script-src
    // adalah keadaan terburuk dari keduanya: header terlihat di `curl -I`,
    // laporan kepatuhan menyebutnya terpasang, dan justru serangan yang paling
    // ingin dicegahnya tetap lewat. Karena itu yang diuji bukan kehadirannya
    // (sudah dijamin tes di atas) melainkan isinya.
    const res = await lewatServer(handlerTiruan, "/");
    const kebijakan = res.headers.get("content-security-policy") ?? "";

    assert.equal(kebijakan, CSP);
    assert.match(kebijakan, /(^|;\s*)default-src 'self'(;|$)/);
    assert.match(kebijakan, /(^|;\s*)script-src 'self'(;|$)/);
    assert.match(kebijakan, /(^|;\s*)object-src 'none'(;|$)/);
    assert.match(kebijakan, /(^|;\s*)frame-ancestors 'none'(;|$)/);
    assert.doesNotMatch(kebijakan, /unsafe-inline|unsafe-eval/);

    // `base-uri 'self'` masih mengizinkan `<base href="/apa-pun/">` yang
    // menggeser resolusi SETIAP tautan relatif di halaman. Situs statis tidak
    // pernah memakai `<base>`, jadi `'none'` — dan ini juga nilai yang dipakai
    // `awcms`, sehingga kedua permukaan keluarga ini tidak berselisih.
    assert.match(kebijakan, /(^|;\s*)base-uri 'none'(;|$)/);
  });

  test("Permissions-Policy mematikan kemampuan yang tidak dipakai siapa pun", async () => {
    // Situs dari template ini tidak punya form, tidak mengumpulkan data pribadi
    // pembaca, dan tidak memuat skrip pihak ketiga. Menyatakannya membuat skrip
    // yang suatu saat lolos tetap tidak bisa meminta kamera atau lokasi.
    const res = await lewatServer(handlerTiruan, "/");
    const nilai = res.headers.get("permissions-policy") ?? "";

    assert.equal(nilai, PERMISSIONS_POLICY);
    for (const kemampuan of ["geolocation", "camera", "microphone", "payment"]) {
      assert.match(nilai, new RegExp(`${kemampuan}=\\(\\)`), kemampuan);
    }
  });

  test("HSTS TIDAK dikirim di luar produksi", async () => {
    // Ini asersi yang benar-benar menjaga sesuatu, dan arahnya sengaja
    // terbalik dari yang orang harapkan dari sebuah gerbang keamanan.
    //
    // HSTS tidak bisa dibatalkan dari sisi situs: sekali browser menerimanya,
    // ia menolak berbicara HTTP ke host itu selama `max-age`. Pada `localhost`
    // yang terkunci bukan hanya situs ini — melainkan SETIAP proyek lain yang
    // dikembangkan pemilik mesin di `http://localhost:<port>`, selama setahun,
    // tanpa cara mencabutnya selain menyunting internal browser.
    //
    // `bun run serve` dan `bun run preview` menjalankan berkas yang sama dengan
    // produksi. Tanpa gerbang ini, satu pratinjau lokal merusak mesin yang
    // menjalankannya, dan tidak ada satu pun yang gagal saat itu terjadi.
    assert.equal(process.env.NODE_ENV === "production", false, "tes ini mengasumsikan bukan produksi");

    const res = await lewatServer(handlerTiruan, "/");
    assert.equal(res.headers.get("strict-transport-security"), null);
    assert.equal(headerKeamanan(false)["Strict-Transport-Security"], undefined);
  });

  test("HSTS dikirim di produksi, dan tanpa includeSubDomains", async () => {
    // Kehadirannya diuji lewat fungsi murni, bukan dengan menyetel NODE_ENV di
    // dalam proses tes: menyetelnya di sini akan bocor ke berkas tes lain yang
    // berjalan di proses yang sama, dan kegagalannya akan muncul di tempat yang
    // tidak ada hubungannya dengan penyebabnya.
    const produksi = headerKeamanan(true);

    assert.equal(produksi["Strict-Transport-Security"], HSTS);
    assert.match(HSTS, /^max-age=31536000$/);

    // Lima yang lain tidak boleh hilang saat yang keenam ditambahkan.
    for (const [nama, nilai] of Object.entries(HEADER_KEAMANAN)) {
      assert.equal(produksi[nama], nilai, nama);
    }

    // `includeSubDomains` DENGAN SENGAJA tidak ada, berbeda dari `awcms`
    // (ADR-0029). Berkas ini template: ia berjalan di domain milik organisasi
    // yang hampir pasti punya layanan lain di subdomain lain, dan direktif itu
    // memaksa SELURUH subdomain menjadi HTTPS-saja selama setahun di browser
    // setiap pengunjung. Sebuah situs boleh menambahkannya — di penyaji, lalu
    // baris ini ikut diperbarui. Yang tidak boleh: menambahkannya tanpa
    // memeriksa apakah subdomainnya memang seluruhnya HTTPS.
    assert.doesNotMatch(HSTS, /includeSubDomains/i);

    // `preload` menuntut `includeSubDomains` dan pendaftarannya praktis tidak
    // bisa ditarik. Ia tidak boleh masuk lewat pintu belakang.
    assert.doesNotMatch(HSTS, /preload/i);
  });

  test("tidak ada header yang membocorkan teknologi penyaji", async () => {
    // ASVS V14.4. Keduanya memang tidak dikirim Node hari ini — tetapi "tidak
    // dikirim hari ini" dan "tidak akan dikirim" adalah dua hal berbeda, dan
    // yang membedakannya cuma asersi ini. Sebuah middleware yang ditambahkan
    // kelak (kompresi, proxy, logging) bisa memasangnya tanpa siapa pun
    // memutuskannya.
    for (const jalur of ["/", "/_astro/x.css", "/tidak-ada/"]) {
      const res = await lewatServer(handlerTiruan, jalur);
      assert.equal(res.headers.get("server"), null, jalur);
      assert.equal(res.headers.get("x-powered-by"), null, jalur);
    }
  });

  test("HTML: browser memvalidasi ulang, cache bersama dibatasi; aset immutable (ADR-0054)", async () => {
    const halaman = await lewatServer(handlerTiruan, "/panduan/");
    assert.equal(halaman.headers.get("cache-control"), CACHE_HALAMAN);

    const arahan = CACHE_HALAMAN.split(",").map((a) => a.trim());
    assert.ok(arahan.includes("public"));
    assert.ok(arahan.includes("max-age=0"), "browser tidak boleh diberi jendela segar");
    assert.ok(arahan.includes("must-revalidate"));
    assert.ok(arahan.includes(`s-maxage=${SMAXAGE_HALAMAN}`));
    assert.ok(
      Number.isInteger(SMAXAGE_HALAMAN) && SMAXAGE_HALAMAN > 0 && SMAXAGE_HALAMAN <= 600,
      "s-maxage HTML harus bilangan bulat positif dan konservatif (<= 600 detik)"
    );
    assert.doesNotMatch(CACHE_HALAMAN, /immutable|stale-while-revalidate|stale-if-error/);

    const aset = await lewatServer(handlerTiruan, "/_astro/BaseLayout.abc123.css");
    assert.equal(aset.headers.get("cache-control"), CACHE_ASET);
    assert.doesNotMatch(CACHE_ASET, /s-maxage/, "aset ber-hash tetap immutable saja");
  });

  test("penyaji tidak membaca kredensial purge CDN (ADR-0054)", () => {
    // Langkah purge berjalan di kontainer yang sama, tetapi proses yang melayani
    // pembaca tidak punya urusan dengan token itu.
    const isi = readFileSync("server/penyaji.mjs", "utf8");
    assert.doesNotMatch(isi, /CLOUDFLARE_|CDN_PURGE/);
  });

  test("header sama pada GET dan HEAD", async () => {
    // Adapter memasang `immutable` dari event `stream` milik `send`, dan event
    // itu tidak pernah terjadi pada HEAD. Perintah verifikasi setelah deploy di
    // docs/deploy-coolify.md memakai `curl -sI` — yaitu HEAD — jadi selisih ini
    // akan membuat header yang benar terbaca salah oleh orang yang memeriksanya.
    const jalur = "/_astro/BaseLayout.abc123.css";
    const get = await lewatServer(handlerTiruan, jalur);
    const head = await lewatServer(handlerTiruan, jalur, { method: "HEAD" });
    assert.equal(head.headers.get("cache-control"), get.headers.get("cache-control"));
  });

  test("respons teks dikompresi saat klien menerimanya", async () => {
    // `gzip on` milik nginx ikut hilang bersama nginx. Tanpa penggantinya
    // setiap halaman dikirim utuh dan tidak ada yang gagal — hanya lebih besar.
    const res = await lewatServer(handlerTiruan, "/panduan/", {
      headers: { "Accept-Encoding": "gzip" }
    });
    assert.equal(res.headers.get("content-encoding"), "gzip");
    assert.match(res.headers.get("vary") ?? "", /accept-encoding/i);
    // Isinya harus tetap utuh setelah didekompresi transport.
    assert.equal(await res.text(), HTML_PANJANG);
  });

  test("klien yang tidak menerima kompresi tetap dilayani", async () => {
    const res = await lewatServer(handlerTiruan, "/panduan/", {
      headers: { "Accept-Encoding": "identity" }
    });
    assert.equal(res.headers.get("content-encoding"), null);
    assert.equal(await res.text(), HTML_PANJANG);
  });
});

/**
 * HTTP methods (ASVS v4.0.3-14.5.1, gap 12 of the standards document).
 *
 * Until 24 December 2026 every method below was answered 200 with the page.
 * Nothing here reads a request body, so nothing could be changed that way, and
 * nothing turned red either.
 */
describe("only GET and HEAD are answered", () => {
  const UNUSED_METHODS = ["POST", "PUT", "PATCH", "DELETE", "OPTIONS", "TRACE", "PROPFIND"];

  test("any other method gets 405, the list of methods that work, and no page", async () => {
    for (const method of UNUSED_METHODS) {
      let calls = 0;
      const res = await lewatServer(
        (req, response) => {
          calls += 1;
          handlerTiruan(req, response);
        },
        "/panduan/",
        { method }
      );

      assert.equal(res.status, 405, method);
      assert.equal(res.headers.get("allow"), "GET, HEAD", method);
      assert.equal(await res.text(), "", method);
      assert.equal(calls, 0, `${method} still reached the page`);
    }
  });

  test("a refusal keeps the security headers and is never cached", async () => {
    // The feed's address, because `pasangHeader` has already promised a type there.
    const res = await lewatServer(handlerTiruan, `/berita/${NAMA_BERKAS_FEED}`, {
      method: "POST",
      body: "x"
    });

    assert.equal(res.status, 405);
    for (const [name, value] of Object.entries(HEADER_KEAMANAN)) {
      assert.equal(res.headers.get(name), value, name);
    }
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(res.headers.get("content-type"), null);
  });

  test("a page that has moved refuses them too, and still redirects a reader", async () => {
    const opsi = { peta: { "/lama/": "/baru/" } };
    const send = (method) =>
      lewatServer(handlerTiruan, "/lama/", { method, redirect: "manual" }, opsi);

    const refused = await send("POST");
    assert.equal(refused.status, 405);
    assert.equal(refused.headers.get("location"), null);

    for (const method of ["GET", "HEAD"]) {
      const moved = await send(method);
      assert.equal(moved.status, 301, method);
      assert.equal(moved.headers.get("location"), "/baru/", method);
    }
  });
});

/**
 * The forbidden-`Vary` gate (ADR-0041, importing `awcms` ADR-0098 decision 2).
 *
 * Its defect class is the one no gate in this repo could see before: every
 * response this server sends is `public`, so a proxy, a CDN, or Traefik may
 * hold one copy and hand it to everybody. A `Vary` naming `Cookie` or
 * `Accept-Language` makes that copy depend on a header the cache is now
 * expected to key on — and what a reader sees is a page in a stranger's
 * language, minutes later, on a build that was green.
 *
 * The rule is checked in BOTH directions on purpose, because they fail at
 * different times:
 *
 *   - over a real response, which catches a middleware adding the header
 *     without anyone here writing it;
 *   - over the source of `server/penyaji.mjs`, which catches the edit that
 *     WOULD add it — the realistic path, since the obvious way to make this
 *     server choose a reader's language is to negotiate `Accept-Language`
 *     here, exactly as `awcms` rejected doing at its edge.
 *
 * `Vary: Accept-Encoding` from `compression` must keep passing: it names a
 * transport encoding, not a different body, and a gate that swept it up would
 * be turned off within a week.
 */
describe("Vary terlarang pada respons publik (ADR-0041)", () => {
  test("the forbidden list is exactly the two names ADR-0098 refuses", () => {
    // Pinned, not merely read: a third name added here would be a widening of
    // the rule, and widening it is an ADR decision rather than an edit.
    assert.deepEqual([...VARY_DILARANG], ["cookie", "accept-language"]);
  });

  test("a real response names neither, even when the request offers both", async () => {
    const res = await lewatServer(handlerTiruan, "/panduan/", {
      headers: {
        "Accept-Encoding": "gzip",
        "Accept-Language": "id-ID,id;q=0.9",
        Cookie: "tema=gelap"
      }
    });

    const vary = (res.headers.get("vary") ?? "").toLowerCase();

    for (const nama of VARY_DILARANG) {
      assert.ok(
        !vary.split(",").some((bagian) => bagian.trim() === nama),
        `respons membawa "Vary: ${nama}" — sebuah cache bersama akan ` +
          `menyilangkan jawabannya antar pembaca (ADR-0041)`
      );
    }

    // And the legitimate one is still there, so the assertion above is not
    // passing because `Vary` went missing altogether.
    assert.match(vary, /accept-encoding/);
  });

  test("the server source sets no Vary of its own", () => {
    // Comments are stripped first for the reason `tests/peran-situs.test.mjs`
    // gives: this file DESCRIBES the rule at length, and a gate counting
    // docblocks would go red over the paragraph that explains it. The constant
    // holding the rule is removed with them — it is the one place the names are
    // supposed to appear.
    const isi = readFileSync("server/penyaji.mjs", "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "")
      .replaceAll("VARY_DILARANG", "");

    // Deliberately STRICTER than the rule it guards, and said so rather than
    // dressed up: it refuses every `Vary` written from this file, not only the
    // two forbidden names. `Accept-Encoding` already arrives correctly from
    // `compression`, so this file has no legitimate reason to write one — and a
    // gate that has to parse a header value to judge it would be the gate
    // getting the judgement wrong. A third value that is genuinely needed is an
    // ADR, which is where the two forbidden names came from.
    assert.ok(
      !/vary/i.test(isi),
      `server/penyaji.mjs menulis header "Vary" sendiri. Setiap respons di ` +
        `sini publik, jadi itu keputusan caching: ADR-0041 MENOLAK "Cookie" ` +
        `dan "Accept-Language" — menolak, bukan membuangnya, karena ` +
        `membuangnya meng-cache badan yang penulisnya baru saja menyatakan ` +
        `bervariasi. Nilai lain butuh ADR-nya sendiri.`
    );
  });
});

// ---------------------------------------------------------------------------
// Lapis kedua: artefak produksi sungguhan. Butuh `bun run build` lebih dulu.
// ---------------------------------------------------------------------------
const ARTEFAK = "dist/server/penyaji.mjs";
const adaArtefak = hasBuild(ARTEFAK);

describe.skipIf(!adaArtefak)("artefak produksi menyajikan hasil build", () => {
  /** @type {{ proc: import("bun").Subprocess, port: number }} */
  let jalan;

  async function nyalakan() {
    // Port 0 tidak bisa dipakai: prosesnya yang memilih port, dan tes perlu
    // tahu nomornya. Port tinggi tetap yang jarang bertabrakan sudah cukup.
    const port = 43917;
    const proc = Bun.spawn(["bun", ARTEFAK], {
      env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
      stdout: "pipe",
      stderr: "pipe"
    });

    for (let i = 0; i < 100; i += 1) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        return { proc, port };
      } catch {
        await Bun.sleep(50);
      }
    }

    proc.kill();
    throw new Error("penyaji tidak pernah menjawab dalam 5 detik");
  }

  test("aturan cache dan header berlaku pada berkas sungguhan", async () => {
    jalan ??= await nyalakan();
    const { port } = jalan;

    const beranda = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(beranda.status, 200);
    assert.equal(beranda.headers.get("cache-control"), CACHE_HALAMAN);
    assert.equal(beranda.headers.get("x-frame-options"), "DENY");

    // CSP dibandingkan DIREKTIF demi direktif, bukan sebagai satu string, dan
    // itu bukan pelonggaran.
    //
    // `CSP` yang diimpor di sini dirakit dari `server/penyaji.mjs` di pohon
    // sumber, yang tidak punya `asal-media.json` maupun `asal-pencarian.json` di
    // sebelahnya. Yang MENYAJIKAN adalah `dist/server/penyaji.mjs`, yang punya
    // keduanya — jadi build terhadap `awcms` sungguhan melebarkan `img-src` dan
    // `connect-src`, dengan benar, dan perbandingan string persis akan memerah
    // di setiap situs yang menjalankan Definition of Done repo ini apa adanya.
    //
    // Yang dijaga karena itu: setiap direktif LAIN identik karakter demi
    // karakter, dan kedua yang boleh melebar hanya boleh MELEBAR — nilai
    // sumbernya harus tetap menjadi awalannya, sehingga sebuah build tidak bisa
    // mengganti `'self'` dengan sesuatu yang lain tanpa gerbang ini melihatnya.
    const disajikan = beranda.headers.get("content-security-policy").split("; ");
    const sumber = CSP.split("; ");
    const BOLEH_MELEBAR = ["img-src", "connect-src"];

    assert.equal(disajikan.length, sumber.length, "jumlah direktif berubah");

    for (const [i, direktifSumber] of sumber.entries()) {
      const nama = direktifSumber.split(" ")[0];
      if (BOLEH_MELEBAR.includes(nama)) {
        assert.ok(
          disajikan[i].startsWith(direktifSumber),
          `${nama} tidak lagi diawali nilai sumbernya: ${disajikan[i]}`
        );
      } else {
        assert.equal(disajikan[i], direktifSumber);
      }
    }

    // `/tema.js` tinggal di `public/`, bukan di `/_astro/`, jadi ia sengaja
    // TIDAK immutable: namanya tidak ber-hash, dan cache setahun berarti
    // pengalih tema yang diperbaiki tidak pernah sampai ke pembaca lama.
    const tema = await fetch(`http://127.0.0.1:${port}/tema.js`);
    assert.equal(tema.status, 200);
    assert.equal(tema.headers.get("cache-control"), CACHE_HALAMAN);

    // `build.format: 'directory'` — `/panduan/` adalah `/panduan/index.html`.
    // Tanpa penyelesaian ini SETIAP halaman 404, jadi ia diuji terpisah dari
    // beranda: beranda bisa saja bekerja lewat `index` bawaan.
    const seksi = await fetch(`http://127.0.0.1:${port}/panduan/`);
    assert.equal(seksi.status, 200);
    expect(await seksi.text()).toContain("</html>");

    const daftarAset = [...new Bun.Glob("*.css").scanSync("dist/client/_astro")];
    assert.ok(daftarAset.length > 0, "build tidak menghasilkan satu pun aset CSS");
    const aset = await fetch(`http://127.0.0.1:${port}/_astro/${daftarAset[0]}`);
    assert.equal(aset.status, 200);
    assert.equal(aset.headers.get("cache-control"), CACHE_ASET);
  });

  test("halaman 404, berkas ber-titik, dan traversal", async () => {
    jalan ??= await nyalakan();
    const { port } = jalan;

    const hilang = await fetch(`http://127.0.0.1:${port}/tidak-ada-sama-sekali/`);
    assert.equal(hilang.status, 404);
    // Bukan 404 kosong: halaman 404 hasil build yang dikirim.
    expect(await hilang.text()).toContain("</html>");

    for (const jalur of ["/.env", "/.git/config"]) {
      const res = await fetch(`http://127.0.0.1:${port}${jalur}`);
      assert.equal(res.status, 404, jalur);
    }

    // Keluar dari root tidak boleh menyajikan apa pun dari mesin.
    const keluar = await fetch(`http://127.0.0.1:${port}/_astro/../../package.json`);
    assert.ok(keluar.status === 404 || keluar.status === 403, `status ${keluar.status}`);
  });

  test("a method nobody uses is refused on a page, an asset and a missing address", async () => {
    jalan ??= await nyalakan();

    for (const path of ["/", "/tema.js", "/tidak-ada-sama-sekali/"]) {
      const res = await fetch(`http://127.0.0.1:${jalan.port}${path}`, { method: "POST", body: "x" });
      assert.equal(res.status, 405, path);
      assert.equal(res.headers.get("allow"), "GET, HEAD", path);
    }
  });

  test("HSTS menyala di ARTEFAK saat NODE_ENV=production, dan hanya di sana", async () => {
    // Gerbang ini mengukur BUNDEL, bukan sumber, dan itu seluruh alasannya ada.
    //
    // `bun build --target=bun` melipat `process.env.NODE_ENV` bertitik menjadi
    // literal saat bundling. Artefak yang tayang di produksi 14 Agustus 2026
    // karena itu memuat `headerKeamanan(produksi = false)`: `NODE_ENV=production`
    // terpasang di container, respons sungguhan tidak membawa HSTS, dan setiap
    // gerbang tetap hijau — karena semuanya membaca `server/penyaji.mjs`, tempat
    // gerbangnya memang masih benar.
    //
    // Dua arah, karena satu arah saja adalah cacat yang mahal di kedua sisi:
    // tanpa asersi PRODUKSI, HSTS hilang diam-diam; tanpa asersi NON-produksi,
    // satu pratinjau lokal mengunci `localhost` selama setahun (ADR-0029).
    const port = 43919;

    async function jawabanDengan(nodeEnv) {
      const proc = Bun.spawn(["bun", ARTEFAK], {
        env: { ...process.env, NODE_ENV: nodeEnv, PORT: String(port), HOST: "127.0.0.1" },
        stdout: "pipe",
        stderr: "pipe"
      });

      try {
        for (let i = 0; i < 100; i += 1) {
          try {
            const res = await fetch(`http://127.0.0.1:${port}/`);
            return res.headers.get("strict-transport-security");
          } catch {
            await Bun.sleep(50);
          }
        }
        throw new Error(`penyaji tidak menjawab untuk NODE_ENV=${nodeEnv}`);
      } finally {
        proc.kill("SIGTERM");
        await Promise.race([proc.exited, Bun.sleep(3000)]);
      }
    }

    assert.equal(
      await jawabanDengan("production"),
      HSTS,
      "artefak produksi tidak mengirim HSTS. Bila `NODE_ENV` dibaca dengan " +
        "akses BERTITIK di `server/penyaji.mjs`, bundler melipatnya menjadi " +
        "`false` dan gerbangnya mati di dalam bundel — pakai `process.env[\"NODE_ENV\"]`."
    );

    assert.equal(
      await jawabanDengan("development"),
      null,
      "artefak mengirim HSTS di luar produksi — satu pratinjau lokal akan " +
        "mengunci setiap proyek di `localhost` selama setahun (ADR-0029)"
    );
  });

  test("URL bertoken yang dikirim awcms dilayani APA ADANYA", async () => {
    // `awcms` merangkai tautan emailnya sebagai `{origin}/newsletter/confirm`
    // — TANPA garis miring penutup, dan dengan `?token=` di belakangnya
    // (ADR-0049). Situs ini membangun `newsletter/confirm/index.html`, jadi
    // yang menghubungkan keduanya adalah perilaku penyaji terhadap bentuk URL
    // itu, bukan sesuatu yang bisa dilihat dari kode halamannya.
    //
    // Diverifikasi terhadap artefak produksi pada 28 Agustus 2026: 200
    // langsung, tanpa pengalihan, dengan query utuh. Bila sebuah perubahan
    // `trailingSlash` kelak mengubahnya menjadi 301, uji ini tetap hijau
    // selama query-nya ikut berpindah — yang ditolak adalah kehilangan token,
    // bukan lompatannya.
    jalan ??= await nyalakan();
    const { port } = jalan;

    for (const halaman of ["/newsletter/confirm", "/newsletter/unsubscribe"]) {
      const alamat = `http://127.0.0.1:${port}${halaman}?token=abc123`;
      const jawaban = await fetch(alamat, { redirect: "manual" });

      if (jawaban.status === 301 || jawaban.status === 302) {
        const tujuan = new URL(jawaban.headers.get("location") ?? "", alamat);
        assert.equal(
          tujuan.searchParams.get("token"),
          "abc123",
          `${halaman} dialihkan tanpa membawa tokennya — tautan di kotak masuk mati`
        );
        continue;
      }

      assert.equal(jawaban.status, 200, `${halaman} tidak dilayani`);
    }
  });

  test("proses berhenti pada SIGTERM", async () => {
    // Container dihentikan dengan SIGTERM. Proses yang mengabaikannya membuat
    // setiap deploy membayar tenggang paksa Docker.
    jalan ??= await nyalakan();
    jalan.proc.kill("SIGTERM");
    const kode = await Promise.race([
      jalan.proc.exited,
      Bun.sleep(5000).then(() => "tidak berhenti")
    ]);
    jalan = undefined;
    assert.notEqual(kode, "tidak berhenti");
  });
});

// ---------------------------------------------------------------------------
// Asal media → `img-src`.
//
// Nilai ini datang dari build (`scripts/asal-media.mjs`, ADR-0025), bukan dari
// berkas ini, dan ia berakhir DI DALAM sebuah header. Satu nilai cacat yang
// lolos membuat browser menolak SELURUH kebijakan — bersama `script-src`,
// `object-src`, dan setiap direktif lain yang ada di dalamnya. Karena itu tiap
// bentuk masukan yang tidak sah diuji satu per satu, bukan diringkas.
// ---------------------------------------------------------------------------

describe("asal media dari build", () => {
  /** @type {string[]} */
  const sementara = [];

  afterEach(() => {
    while (sementara.length) rmSync(sementara.pop(), { recursive: true, force: true });
  });

  function berkas(isi) {
    const dir = mkdtempSync(join(tmpdir(), "asal-media-"));
    sementara.push(dir);
    const jalur = join(dir, "asal-media.json");
    writeFileSync(jalur, typeof isi === "string" ? isi : JSON.stringify(isi));
    return jalur;
  }

  test("origin yang sah dipakai", () => {
    assert.equal(
      asalMediaTerkonfigurasi(
        berkas({ configured: true, origin: "https://media.contoh.test", baseUrl: "https://media.contoh.test/news" })
      ),
      "https://media.contoh.test"
    );
  });

  test("berkas yang tidak ada BUKAN kesalahan", () => {
    // Build tanpa awcms tidak merujuk satu gambar media pun, dan `img-src
    // 'self'` justru kebijakan yang benar untuknya.
    assert.equal(asalMediaTerkonfigurasi(join(tmpdir(), "tidak-ada-sama-sekali.json")), undefined);
  });

  test("configured: false diperlakukan sebagai tidak ada", () => {
    assert.equal(
      asalMediaTerkonfigurasi(berkas({ configured: false, origin: null, baseUrl: null })),
      undefined
    );
  });

  test("JSON rusak tidak melempar dan tidak melebarkan apa pun", () => {
    assert.equal(asalMediaTerkonfigurasi(berkas("{ bukan json")), undefined);
  });

  test("skema selain http/https ditolak", () => {
    // `data:` di dalam `img-src` membuka kembali persis permukaan injeksi yang
    // kebijakan ketat ini ada untuk menutupnya.
    for (const origin of ["data:image/png;base64,AAAA", "file:///etc/passwd", "ftp://media.test"]) {
      assert.equal(asalMediaTerkonfigurasi(berkas({ configured: true, origin, baseUrl: origin })), undefined);
    }
  });

  test("nilai yang membawa direktif kedua dipangkas menjadi origin saja", () => {
    // Ini yang membuat `new URL(...).origin` dipakai alih-alih string aslinya:
    // tanpa itu, sebuah nilai berspasi menyelundupkan direktif ke dalam header.
    assert.equal(
      asalMediaTerkonfigurasi(
        berkas({
          configured: true,
          origin: "https://media.contoh.test/news; script-src *",
          baseUrl: "x"
        })
      ),
      "https://media.contoh.test"
    );
  });

  test("origin tanpa string ditolak", () => {
    assert.equal(asalMediaTerkonfigurasi(berkas({ configured: true, origin: null })), undefined);
    assert.equal(asalMediaTerkonfigurasi(berkas({ configured: true, origin: 42 })), undefined);
  });

  test("CSP repo template ini tetap `img-src 'self'`", () => {
    // Template ini tidak membawa `dist/server/asal-media.json`, jadi kebijakan
    // bawaannya harus tetap yang paling ketat. Gerbang ini yang menangkap
    // sebuah berkas yang tanpa sengaja ikut ter-commit.
    assert.match(CSP, /img-src 'self'(;|$)/);
  });
});

describe("asal pencarian yang melebarkan connect-src (ADR-0043)", () => {
  /** @type {string[]} */
  const sementara = [];

  afterEach(() => {
    while (sementara.length) rmSync(sementara.pop(), { recursive: true, force: true });
  });

  function berkas(isi) {
    const dir = mkdtempSync(join(tmpdir(), "asal-pencarian-"));
    sementara.push(dir);
    const jalur = join(dir, "asal-pencarian.json");
    writeFileSync(jalur, typeof isi === "string" ? isi : JSON.stringify(isi));
    return jalur;
  }

  test("origin yang sah dipakai", () => {
    assert.equal(
      asalPencarianTerkonfigurasi(berkas({ configured: true, origin: "https://cms.contoh.test" })),
      "https://cms.contoh.test"
    );
  });

  test("berkas yang tidak ada BUKAN kesalahan", () => {
    // Build tanpa `awcms` tidak menerbitkan kotak pencarian sama sekali, jadi
    // `connect-src 'self'` justru kebijakan yang benar untuknya.
    assert.equal(asalPencarianTerkonfigurasi(join(tmpdir(), "tidak-ada.json")), undefined);
  });

  test("pemeriksaannya SATU, dipakai dua berkas", () => {
    // Bukan pengujian ulang atas hal yang sama. Sampai ADR-0043 pemeriksa ini
    // hanya punya satu pemanggil, jadi menyalinnya untuk pemanggil kedua akan
    // lolos setiap gerbang — dan salinan itulah yang akan tertinggal pada hari
    // seseorang mengeraskan yang asli. Kasus-kasus di bawah dijalankan lewat
    // pintu yang BARU, bukan lewat pintu yang sudah diuji di atas.
    assert.equal(asalPencarianTerkonfigurasi(berkas({ configured: false, origin: null })), undefined);
    assert.equal(asalPencarianTerkonfigurasi(berkas("{ bukan json")), undefined);
    assert.equal(asalPencarianTerkonfigurasi(berkas({ configured: true, origin: 42 })), undefined);

    for (const origin of ["javascript:alert(1)", "file:///etc/passwd", "ftp://cms.test"]) {
      assert.equal(asalPencarianTerkonfigurasi(berkas({ configured: true, origin })), undefined);
    }
  });

  test("nilai yang membawa direktif kedua dipangkas menjadi origin saja", () => {
    // Di dalam `connect-src` sebuah nilai berspasi tidak sekadar menambah satu
    // host: ia menyelundupkan token yang dibaca peramban sebagai direktif, dan
    // satu nilai cacat membuat peramban menolak SELURUH kebijakan.
    assert.equal(
      asalPencarianTerkonfigurasi(
        berkas({ configured: true, origin: "https://cms.contoh.test/api; script-src *" })
      ),
      "https://cms.contoh.test"
    );
  });

  test("CSP repo template ini tetap `connect-src 'self'`", () => {
    // Sama seperti `img-src`: template ini tidak membawa berkasnya, jadi
    // kebijakan bawaannya harus tetap yang paling ketat.
    assert.match(CSP, /connect-src 'self'(;|$)/);
  });

  test("`'self'` tidak pernah hilang saat direktifnya dilebarkan", () => {
    // Yang menggantikan `'self'` alih-alih menemaninya akan memblokir setiap
    // permintaan same-origin yang ditambahkan kemudian — termasuk yang tidak
    // berhubungan dengan pencarian, dan tanpa apa pun di halaman yang
    // menyebutkan sebabnya.
    const baris = CSP.split("; ").find((d) => d.startsWith("connect-src"));
    assert.ok(baris?.includes("'self'"), `connect-src kehilangan 'self': ${baris}`);
  });
});

// Without one of these files the server still starts and every page still loads,
// but the reader's browser blocks the article images, or the search. The image
// left `asal-pencarian.json` behind from 23 August to 25 December 2026.
describe("the image carries the files the server reads beside itself", () => {
  test("the runtime stage copies each of them", () => {
    const server = readFileSync("server/penyaji.mjs", "utf8");
    const runtime = readFileSync("Dockerfile", "utf8").split(/^FROM /m).at(-1);
    const names = (matches) => [...matches].map(([, name]) => name);

    const read = names(server.matchAll(/new URL\("\.\/([^"]+)", import\.meta\.url\)/g));
    const copied = names(
      runtime.matchAll(/^COPY --from=build \S*dist\/server\/(\S+) \S*dist\/server\/\1$/gm)
    );

    expect(read).not.toEqual([]);
    expect(read.filter((name) => !copied.includes(name))).toEqual([]);
  });
});

// Plain `docker build` ignores a build argument that the file does not declare: the
// setting is filled in, the build is green, and the site comes out without it.
describe("the image build receives every site setting", () => {
  test("each SITE_ setting in .env.example is declared and exported before the build", () => {
    const settings = readFileSync(".env.example", "utf8").match(/^SITE_\w+(?==)/gm) ?? [];
    const beforeBuild = readFileSync("Dockerfile", "utf8").split(/^RUN bun run build$/m)[0];
    const passed = (name) =>
      new RegExp(`^ARG ${name}$`, "m").test(beforeBuild) &&
      new RegExp(`^(ENV|   ) ${name}=\\$${name}( \\\\)?$`, "m").test(beforeBuild);

    expect(settings).not.toEqual([]);
    expect(settings.filter((name) => !passed(name))).toEqual([]);
  });

  // The same gap one step earlier: without these lines CI checks a site that differs
  // from the image it is about to allow.
  test("the CI build step receives each SITE_ setting too", () => {
    const settings = readFileSync(".env.example", "utf8").match(/^SITE_\w+(?==)/gm) ?? [];
    const step = readFileSync(".github/workflows/ci.yml", "utf8")
      .split(/^ {6}- /m)
      .find((text) => /^ {8}run: bun run build$/m.test(text));
    const lines = (step ?? "").split("\n");

    expect(settings).not.toEqual([]);
    expect(
      settings.filter((name) => !lines.includes(`          ${name}: \${{ vars.${name} }}`))
    ).toEqual([]);
  });
});
