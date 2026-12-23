/**
 * Gerbang atas gerbangnya sendiri — `scripts/audit-dokumen.mjs`.
 *
 * ## Kenapa gerbang ini butuh tesnya sendiri
 *
 * Ia lahir dari cacat yang bertahan sembilan ADR tanpa terlihat: indeks ADR
 * yang mendaftarkan enam keputusan yang tak pernah ada di repo ini. Sebuah
 * pemeriksa yang menjawab "bersih" untuk pohon yang cacat mengulang cacat itu
 * satu tingkat lebih tinggi — dan kali ini dengan tanda centang di sampingnya,
 * yang lebih buruk daripada tidak ada pemeriksa sama sekali.
 *
 * Jadi tiap gerbang di bawah dibuktikan **dua arah**: MERAH saat cacatnya ada,
 * HIJAU saat tidak. Fixture-nya pohon berkas sungguhan di direktori sementara,
 * bukan string yang di-mock — skripnya membaca disk, jadi yang diuji harus
 * disk.
 *
 * Kasus terakhir menjalankannya atas repo ini sendiri. Itu yang membuat tes ini
 * ikut menjaga dokumen, bukan hanya menjaga skripnya.
 */
import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SKRIP = "scripts/audit-dokumen.mjs";

/** @type {string[]} */
const sementara = [];

afterEach(() => {
  while (sementara.length) rmSync(sementara.pop(), { recursive: true, force: true });
});

/** Pohon fixture: `{ "docs/adr/README.md": "isi" }` → direktori sungguhan. */
function pohon(berkas) {
  const akar = mkdtempSync(join(tmpdir(), "audit-dokumen-"));
  sementara.push(akar);

  for (const [jalur, isi] of Object.entries(berkas)) {
    const penuh = join(akar, jalur);
    mkdirSync(join(penuh, ".."), { recursive: true });
    writeFileSync(penuh, isi);
  }

  return akar;
}

function jalankan(akar) {
  const hasil = Bun.spawnSync(["bun", SKRIP, akar]);
  return {
    kode: hasil.exitCode,
    keluaran: hasil.stdout.toString() + hasil.stderr.toString()
  };
}

/** ADR minimal yang sah: baris status yang dibaca gerbang, dan tak lebih. */
function adr(nomor, status = "Accepted") {
  return `# ADR-${nomor} — contoh\n\n- **Status:** ${status}\n`;
}

function indeks(...baris) {
  return `# Architecture Decision Records\n\n| # | Keputusan | Status |\n| --- | --- | --- |\n${baris.join("\n")}\n`;
}

describe("tautan relatif", () => {
  test("tautan ke berkas yang ada lolos", () => {
    const akar = pohon({
      "README.md": "Lihat [AGENTS](AGENTS.md) dan [teknis](docs/teknis.md).",
      "AGENTS.md": "# Agents",
      "docs/teknis.md": "# Teknis"
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("tautan ke berkas yang tidak ada MERAH", () => {
    const akar = pohon({ "README.md": "Lihat [hilang](docs/hilang.md)." });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("tautan-mati");
    expect(keluaran).toContain("docs/hilang.md");
  });

  test("diselesaikan dari letak berkasnya, bukan dari akar repo", () => {
    // Aturan `.changesets/`: tautannya ditulis dari sudut pandang `.changesets/`,
    // jadi `../docs/x.md` benar dan `docs/x.md` justru salah. Dua kasus ini yang
    // membuktikan gerbang ini menegakkan aturan itu tanpa pengecualian khusus.
    const benar = pohon({
      ".changesets/catatan.md": "Lihat [ADR](../docs/adr/0001-x.md).",
      "docs/adr/0001-x.md": "# x"
    });
    expect(jalankan(benar).kode).toBe(0);

    const salah = pohon({
      ".changesets/catatan.md": "Lihat [ADR](docs/adr/0001-x.md).",
      "docs/adr/0001-x.md": "# x"
    });
    expect(jalankan(salah).kode).toBe(1);
  });

  test("URL eksternal, anchor, dan blok kode dilewati", () => {
    const akar = pohon({
      "README.md": [
        "[situs](https://example.com/tidak/ada.md)",
        "[surel](mailto:a@example.com)",
        "[bagian](#gambar)",
        "[berkas ber-anchor](AGENTS.md#gambar)",
        "",
        "```md",
        "[contoh](tidak/pernah/ada.md)",
        "```",
        "",
        "Inline `[juga](tidak/ada.md)` tidak dihitung."
      ].join("\n"),
      "AGENTS.md": "# Agents"
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("anchor pada berkas yang TIDAK ada tetap MERAH", () => {
    const akar = pohon({ "README.md": "[x](AGENTS.md#gambar)" });
    expect(jalankan(akar).kode).toBe(1);
  });
});

describe("indeks ADR", () => {
  test("lengkap dua arah lolos", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0002-dua.md": adr("0002", "Superseded by ADR-0001"),
      "docs/adr/README.md": indeks(
        "| [0001](0001-satu.md) | Satu | Diterima |",
        "| [0002](0002-dua.md) | Dua | Digantikan ADR-0001 |"
      )
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("ADR yang ada tetapi tidak tercatat MERAH — cacat 3 Agustus 2026, arah pertama", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0002-dua.md": adr("0002"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |")
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("indeks-adr");
    expect(keluaran).toContain("0002-dua.md");
  });

  test("baris yang ditempel sesudah tabel MERAH — cacat ADR-0053, 26 Oktober 2026", () => {
    // Lolos dua arah (berkasnya ada, barisnya ada), tetapi tanpa header ia
    // dirender sebagai teks biasa: pembaca tidak pernah melihatnya di tabel.
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0002-dua.md": adr("0002"),
      "docs/adr/README.md":
        indeks("| [0001](0001-satu.md) | Satu | Diterima |") +
        "\n> Catatan penutup.\n| [0002](0002-dua.md) | Dua | Diterima |\n"
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("baris 0002 berada di luar tabel");
  });

  test("baris tabel yang berkasnya tak pernah ada MERAH — arah kedua", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks(
        "| [0001](0001-satu.md) | Satu | Diterima |",
        "| [0002](0002-tak-pernah-ada.md) | Dua | Diterima |"
      )
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("0002-tak-pernah-ada.md");
  });

  test("status tabel yang tidak setuju dengan status ADR-nya MERAH", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001", "Superseded by ADR-0002"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |")
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("status-adr");
  });

  test("status yang tidak dikenal DILAPORKAN, bukan dilewati diam-diam", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001", "Sedang dipikirkan"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |")
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("tidak dikenal");
  });

  test("ADR tanpa baris Status MERAH", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": "# ADR-0001 — contoh\n",
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |")
    });

    expect(jalankan(akar).kode).toBe(1);
  });

  test("repo tanpa docs/adr/ dilewati dan MENGATAKANNYA", () => {
    const akar = pohon({ "README.md": "# Situs tanpa ADR" });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(0);
    expect(keluaran).toContain("DILEWATI");
  });
});

describe("indeks ADR — dwibahasa (ADR-0039)", () => {
  /**
   * Cacat yang paling mungkin terjadi saat terjemahan pertama mendarat: nama
   * `0001-satu.id.md` cocok dengan pola `^\d{4}-.+\.md$`, jadi sebelum
   * pengecualiannya ada, setiap cermin dituntut punya barisnya sendiri di tabel
   * — dan gerbang ini memerah pada terjemahan pertama, bukan pada cacat.
   */
  test("cermin .id.md BUKAN ADR tersendiri dan tidak dituntut masuk tabel", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0001-satu.id.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |")
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("kolom status boleh berbahasa Inggris maupun Indonesia", () => {
    const inggris = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0002-dua.md": adr("0002", "Superseded by ADR-0001"),
      "docs/adr/README.md": indeks(
        "| [0001](0001-satu.md) | One | Accepted |",
        "| [0002](0002-dua.md) | Two | Superseded by ADR-0001 |"
      )
    });
    expect(jalankan(inggris).kode).toBe(0);

    // Dan yang salah tetap salah dalam bahasa mana pun: gerbangnya melonggar
    // pada BAHASA, tidak pada kesesuaian statusnya.
    const salah = pohon({
      "docs/adr/0001-satu.md": adr("0001", "Superseded by ADR-0002"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | One | Accepted |")
    });
    expect(jalankan(salah).kode).toBe(1);
  });

  test("tabel di cermin indeks ikut diperiksa, tidak hanya di sumbernya", () => {
    // Hash terjemahan menjaga cermin tetap SEUSIA sumbernya; ia tidak menjaga
    // cermin tetap BENAR terhadap isi docs/adr/. Tanpa pemeriksaan ini, sebuah
    // cermin yang tertinggal satu keputusan lolos dengan hash yang cocok.
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0002-dua.md": adr("0002"),
      "docs/adr/README.md": indeks(
        "| [0001](0001-satu.md) | One | Accepted |",
        "| [0002](0002-dua.md) | Two | Accepted |"
      ),
      "docs/adr/README.id.md": indeks(
        "| [0001](0001-satu.md) | Satu | Diterima |"
      )
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("indeks-adr");
    expect(keluaran).toContain("README.id.md");
    expect(keluaran).toContain("0002-dua.md");
  });

  test("cermin indeks yang lengkap lolos", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | One | Accepted |"),
      "docs/adr/README.id.md": indeks(
        "| [0001](0001-satu.md) | Satu | Diterima |"
      )
    });

    expect(jalankan(akar).kode).toBe(0);
  });
});

describe("daftar permukaan kilau", () => {
  /** Fixture minimal: hanya kedua berkas bertanda yang dibaca gerbang ini. */
  function pohonKilau(selectorCss, barisTabel) {
    return pohon({
      "src/styles/global.css": [
        "/* kilau:permukaan:mulai */",
        `${selectorCss} {`,
        "  overflow: hidden;",
        "}",
        "/* kilau:permukaan:selesai */"
      ].join("\n"),
      "docs/awcms-astro/ui-ux-design-system.md": [
        "# Design system",
        "",
        "<!-- kilau:permukaan:mulai -->",
        "| Permukaan | Dipakai untuk |",
        "| --- | --- |",
        ...barisTabel,
        "<!-- kilau:permukaan:selesai -->"
      ].join("\n")
    });
  }

  test("daftar yang sama persis lolos", () => {
    const akar = pohonKilau(".kilau,\n.card", [
      "| `.kilau` | Class umum |",
      "| `.card` | Kartu |"
    ]);

    expect(jalankan(akar).kode).toBe(0);
  });

  test("tabel mendaftarkan permukaan yang tidak ada di CSS MERAH — cacat `.wilayah-filter-btn`", () => {
    const akar = pohonKilau(".kilau", [
      "| `.kilau` | Class umum |",
      "| `.wilayah-filter-btn` | Tombol repo rujukan |"
    ]);
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("permukaan-kilau");
    expect(keluaran).toContain(".wilayah-filter-btn");
  });

  test("permukaan baru di CSS yang lupa dicatat MERAH — arah sebaliknya", () => {
    const akar = pohonKilau(".kilau,\n.tombol-baru", ["| `.kilau` | Class umum |"]);
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain(".tombol-baru");
  });

  test("penanda yang tidak lengkap MERAH, bukan dilewati", () => {
    const akar = pohon({
      "src/styles/global.css": "/* kilau:permukaan:mulai */\n.kilau { }",
      "docs/awcms-astro/ui-ux-design-system.md": "# Design system"
    });

    expect(jalankan(akar).kode).toBe(1);
  });

  test("satu sisi hilang MERAH — kontrak sepihak bukan kontrak yang terpenuhi", () => {
    const akar = pohon({
      "src/styles/global.css":
        "/* kilau:permukaan:mulai */\n.kilau { }\n/* kilau:permukaan:selesai */"
    });

    expect(jalankan(akar).kode).toBe(1);
  });

  test("kedua sisi tidak ada dilewati dan MENGATAKANNYA", () => {
    const akar = pohon({ "README.md": "# Situs tanpa design system" });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(0);
    expect(keluaran).toContain("kilau");
  });
});

describe("jalur yang disebut dokumen", () => {
  test("jalur yang ada lolos", () => {
    const akar = pohon({
      "README.md": "Adapter ada di `src/lib/content.ts`.",
      "src/lib/content.ts": "export {}"
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("jalur yang tidak ada MERAH", () => {
    const akar = pohon({ "README.md": "Isi peta `src/lib/article-images.ts`." });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("jalur-disebut");
  });

  test("span kode yang bukan jalur repo tidak dihitung", () => {
    const akar = pohon({
      "README.md": [
        "Jalankan `bun run build`, baca `--ratio-visual`, panggil `getArticles()`.",
        "Bandingkan dengan `awcms_blog_posts` dan `x/y/z.ts`."
      ].join("\n")
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("jalur berakhiran / dan berpola * dilewati — ia memerikan bentuk, bukan berkas", () => {
    const akar = pohon({
      "README.md": "Struktur: `src/components/`, katalog `src/locales/*/messages.po`."
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("jalur milik repo lain lolos lewat pengecualian ber-alasan", () => {
    // `docs/PROJECT_STATE.md` milik awcms dan tidak akan pernah ada di sini.
    // Tanpa daftar pengecualian, tiap kalimat yang membandingkan diri dengan
    // repo saudaranya akan merah — dan gerbang yang begitu akan dimatikan.
    const akar = pohon({
      "README.md": "Indikatornya di `docs/PROJECT_STATE.md` milik awcms.",
      "docs/awcms-astro/x.md": [
        "`tests/admin-navigation-registry.test.ts`",
        "`docs/awcms/14_ui_ux_design_system.md`",
        "`src/lib/security/security-headers.ts`",
        "`scripts/kartu-share.mjs`",
        "`src/content.config.ts`",
        "`docs/ARCHITECTURE.md`",
        "`docs/adr/x.md`"
      ].join("\n\n")
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("setiap pengecualian masih benar-benar disebut dokumen repo ini", () => {
    // Pengecualian yang membusuk menutupi jalur yang kelak benar-benar hilang.
    // Aturannya milik repo ini, bukan milik skripnya — skrip itu harus tetap
    // benar saat dijalankan atas pohon fixture maupun situs turunan.
    const skrip = readFileSync("scripts/audit-dokumen.mjs", "utf8");
    const blok = skrip.match(/const JALUR_DIKECUALIKAN = new Map\(\[([\s\S]*?)\n\]\);/);

    if (!blok) throw new Error("JALUR_DIKECUALIKAN tidak ditemukan");

    const jalur = [...blok[1].matchAll(/\["([^"]+)",/g)].map((m) => m[1]);
    expect(jalur.length).toBeGreaterThan(0);

    const dokumen = Bun.spawnSync(["git", "ls-files", "*.md"])
      .stdout.toString()
      .trim()
      .split("\n");
    const semua = dokumen.map((f) => readFileSync(f, "utf8")).join("\n");

    const membusuk = jalur.filter((p) => !semua.includes(`\`${p}\``));

    expect(membusuk).toEqual([]);
  });
});

describe("kutipan ADR", () => {
  test("kutipan yang resolve ke berkas lokal lolos", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": "Keputusan ini diambil di ADR-0001 dan tidak berubah."
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("kutipan tanpa berkas dan tanpa penanda MERAH — rujukan ke keputusan yang tidak ada", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": "Lihat ADR-0042 untuk alasannya."
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("kutipan-adr");
    expect(keluaran).toContain("ADR-0042");
  });

  test("kutipan milik repo lain lolos lewat penanda di paragraf yang sama", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": [
        "Kredensial mesin datang dari `awcms` ADR-0049.",
        "",
        "Aturan rasio lahir di ADR-0013 repo rujukan.",
        "",
        "Skill digerbangi [ADR-0062](https://github.com/ahliweb/awcms/blob/main/docs/adr/0062-x.md)."
      ].join("\n")
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("penanda milik repo lain juga dikenali dalam bahasa Inggris (ADR-0039)", () => {
    // "repo rujukan" berbahasa Indonesia. Begitu sebuah dokumen diterjemahkan
    // ia menulis "reference repo", dan tanpa padanan ini SETIAP kutipan ADR
    // repo lain di dokumen itu berubah menjadi pelanggaran sekaligus — 325 di
    // antaranya di repo ini pada hari ADR-0039 mendarat.
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | One | Accepted |"),
      "README.md": "The aspect-ratio rule was born in ADR-0013 of the reference repo."
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("cermin .id.md yatim tidak menambal nomor ADR yang hilang", () => {
    // `0042-x.id.md` tanpa `0042-x.md` adalah cermin yatim — ditangkap
    // `audit:translation`. Yang dijaga di sini: ia tidak boleh membuat kutipan
    // ADR-0042 lolos di seluruh repo, karena keputusannya memang tidak ada.
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/0042-hilang.id.md": adr("0042"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": "Lihat ADR-0042 untuk alasannya."
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("kutipan-adr");
    expect(keluaran).toContain("ADR-0042");
  });

  test("penanda di paragraf LAIN tidak menular — jendelanya paragraf, bukan berkas", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": "Repo ini mengikuti `awcms`.\n\nLihat ADR-0049 untuk kredensial mesin."
    });

    expect(jalankan(akar).kode).toBe(1);
  });

  test("`awcms-astro` BUKAN penanda milik repo lain — nama repo ini sendiri", () => {
    // Tanpa pembuangan `awcms-astro` lebih dulu, setiap paragraf yang menyebut
    // nama repo ini akan meloloskan kutipan rusak di dekatnya sebagai "milik
    // tetangga" — dan gerbang ini justru paling sering membaca dokumen yang
    // menyebut nama repo ini.
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": "Template awcms-astro memutuskan ini di ADR-0042."
    });

    expect(jalankan(akar).kode).toBe(1);
  });

  test("blok kode berpagar dilewati, span kode inline TIDAK", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "README.md": [
        "```",
        "contoh: ADR-0042 di dalam pagar bukan kutipan",
        "```",
        "",
        "Tetapi `ADR-0042` inline adalah kutipan."
      ].join("\n")
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("ADR-0042");
  });

  test("repo tanpa docs/adr/ dilewati dan MENGATAKANNYA", () => {
    const akar = pohon({ "README.md": "Situs turunan tanpa ADR menyebut ADR-0042." });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(0);
    expect(keluaran).toContain("kutipan ADR DILEWATI");
  });
});

// `knowledge/generated/` adalah keluaran mesin `bun run knowledge:obsidian:export`
// (ADR-0051): satu catatan markdown per node graf, 1.496 berkas pada ekspor
// pertama yang dijalankan di repo ini. Ia gitignored — tapi gerbang ini membaca
// POHON KERJA, bukan indeks git, jadi sebelum pengecualian ini satu ekspor
// memerahkan `audit:dokumen` pada mesin siapa pun yang menjalankannya. Dan
// bukan karena ada yang salah: catatan yang dipancarkan graphify mengutip
// `ADR-0090`/`ADR-0098` milik `awcms` dari isi node yang diindeksnya, tanpa
// penanda repo yang dituntut gerbang kutipan. Menuntut keluaran mesin memenuhi
// aturan penulisan dokumen repo ini berarti menuntut graphify menulis prosanya.
describe("knowledge/generated/ tidak pernah dibaca", () => {
  test("catatan hasil ekspor yang melanggar setiap aturan dokumen tetap LOLOS", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      // Tiga pelanggaran sekaligus: kutipan ADR yang tidak resolve dan tanpa
      // penanda, tautan relatif mati, dan jalur dalam span kode yang tidak ada.
      "knowledge/generated/graphify/penyaji.test.mjs.md": [
        "# penyaji.test.mjs",
        "",
        "Lihat ADR-0098 dan [tautan mati](../tidak-ada.md) serta `src/tidak/ada.ts`."
      ].join("\n")
    });

    expect(jalankan(akar).kode).toBe(0);
  });

  test("pengecualiannya BERBASIS JALUR, bukan nama direktori — `generated/` di tempat lain tetap dibaca", () => {
    const akar = pohon({
      "docs/adr/0001-satu.md": adr("0001"),
      "docs/adr/README.md": indeks("| [0001](0001-satu.md) | Satu | Diterima |"),
      "docs/generated/catatan.md": "Lihat ADR-0098 untuk alasannya."
    });
    const { kode, keluaran } = jalankan(akar);

    expect(kode).toBe(1);
    expect(keluaran).toContain("ADR-0098");
  });
});

test("repo ini sendiri lolos", () => {
  const { kode, keluaran } = jalankan(".");

  expect(keluaran).toContain("audit dokumen");
  expect(kode).toBe(0);
  // Well under a second on an idle machine, and more than bun's limit of 5 s on a full one.
}, 60_000);
