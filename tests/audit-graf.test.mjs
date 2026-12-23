/**
 * Gerbang atas gerbangnya sendiri — `scripts/audit-graf.mjs`.
 *
 * ## Kenapa gerbang ini butuh tesnya sendiri
 *
 * Ia lahir dari cacat yang tak satu pun gerbang lain bisa lihat: 60 dari 101
 * label komunitas menempel pada komunitas yang salah, di dalam JSON yang sah,
 * di sebelah laporan yang rapi. Sebuah pemeriksa yang menjawab "bersih" untuk
 * artefak secacat itu mengulang cacatnya satu tingkat lebih tinggi — kali ini
 * dengan tanda centang di sampingnya, yang lebih buruk daripada tidak ada
 * pemeriksa sama sekali.
 *
 * Jadi tiap gerbang di bawah dibuktikan **dua arah**: MERAH saat cacatnya ada,
 * HIJAU saat tidak. Fixture-nya pohon berkas sungguhan di direktori sementara —
 * termasuk repo git sungguhan untuk gerbang yang memang bertanya kepada git —
 * bukan string yang di-mock. Skripnya membaca disk dan memanggil `git`, jadi
 * yang diuji harus disk dan git.
 *
 * Kasus terakhir menjalankannya atas repo ini sendiri. Itu yang membuat tes ini
 * ikut menjaga `graphify-out/`, bukan hanya menjaga skripnya.
 */
import { afterEach, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SKRIP = "scripts/audit-graf.mjs";

/** @type {string[]} */
const sementara = [];

afterEach(() => {
  while (sementara.length) rmSync(sementara.pop(), { recursive: true, force: true });
});

/** Pohon fixture: `{ "graphify-out/graph.json": "isi" }` → direktori sungguhan. */
function pohon(berkas) {
  const akar = mkdtempSync(join(tmpdir(), "audit-graf-"));
  sementara.push(akar);

  for (const [jalur, isi] of Object.entries(berkas)) {
    const penuh = join(akar, jalur);
    mkdirSync(join(penuh, ".."), { recursive: true });
    writeFileSync(penuh, typeof isi === "string" ? isi : JSON.stringify(isi));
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

/**
 * Node graf minimal. `community_name` sengaja wajib disebut pemanggil: yang
 * diuji gerbang ini adalah nama, jadi tidak boleh ada nilai default yang
 * diam-diam membuat kasus lulus.
 */
function node(id, community, community_name, source_file = "src/a.ts") {
  return { id, label: id, community, community_name, source_file };
}

function graf(nodes, tambahan = {}) {
  return JSON.stringify({
    nodes,
    links: [],
    built_at_commit: "0".repeat(40),
    ...tambahan
  });
}

/**
 * Laporan minimal: baris Summary yang dibaca gerbang, plus heading komunitas
 * bila kasusnya menguji kesepakatan nama antar-artefak.
 */
function laporan({ node: n, edge = 0, komunitas, heading = [] }) {
  return [
    "# Graph Report - fixture",
    "",
    "## Summary",
    `- ${n} nodes · ${edge} edges · ${komunitas} communities`,
    "",
    ...heading.map(([id, nama]) => `### Community ${id} - "${nama}"`),
    ""
  ].join("\n");
}

/** Pohon paling sederhana yang LULUS — dasar tiap kasus negatif di bawah. */
function pohonBersih(nodes, opsi = {}) {
  return pohon({
    "graphify-out/graph.json": graf(nodes),
    "graphify-out/GRAPH_REPORT.md": laporan({
      node: nodes.length,
      komunitas: new Set(nodes.map((n) => n.community)).size,
      ...opsi
    })
  });
}

describe("artefak yang terlacak git", () => {
  /** Repo git sungguhan; `git ls-files` membaca index, jadi commit tak perlu. */
  function repo(berkas, dilacak) {
    const akar = pohon(berkas);
    Bun.spawnSync(["git", "-C", akar, "init", "-q"]);
    Bun.spawnSync(["git", "-C", akar, "add", "-f", ...dilacak]);
    return akar;
  }

  // manifest.json must record at least one entry whose extension matches a
  // tracked fixture file, or `auditKesegaranTerbatas` now refuses an empty
  // manifest / empty candidate set outright (fix 2) instead of reporting a
  // silent, meaningless "0 file(s) changed" — see "bounded content staleness"
  // below for that behaviour's own dedicated tests. The seed cannot be any
  // path under `graphify-out/` itself — that whole prefix is out of staleness
  // scope by design (a rebuild changing its own artefacts must never count as
  // the SOURCE drifting) — so a top-level `README.md` is seeded instead, with
  // a manifest entry whose hash matches its real on-disk content, giving
  // staleness a real, zero-drift candidate to measure.
  const readmeContent = "# fixture\n";
  const empatArtefak = {
    "graphify-out/graph.json": graf([node("a", 0, "Konten Terstruktur")]),
    "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 }),
    "graphify-out/manifest.json": JSON.stringify({
      "README.md": { ast_hash: createHash("md5").update(readmeContent).digest("hex") }
    }),
    "graphify-out/cost.json": "{}",
    "README.md": readmeContent
  };

  test("hanya empat artefak bersama lolos", () => {
    const akar = repo(empatArtefak, [
      "graphify-out/graph.json",
      "graphify-out/GRAPH_REPORT.md",
      "graphify-out/manifest.json",
      "graphify-out/cost.json",
      "README.md"
    ]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("terlacak: 4/4 artefak bersama");
    expect(keluaran).toContain("staleness: 0/40");
    expect(kode).toBe(0);
  });

  test("graph.html yang terlacak memerahkan gerbang", () => {
    const akar = repo(
      { ...empatArtefak, "graphify-out/graph.html": "<html></html>" },
      ["graphify-out/graph.json", "graphify-out/GRAPH_REPORT.md", "graphify-out/graph.html"]
    );

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("graph.html");
    expect(keluaran).toContain("membusuk diam-diam");
    expect(kode).toBe(1);
  });

  test("cache yang terlacak memerahkan gerbang", () => {
    const akar = repo({ ...empatArtefak, "graphify-out/cache/x.json": "{}" }, [
      "graphify-out/graph.json",
      "graphify-out/GRAPH_REPORT.md",
      "graphify-out/cache/x.json"
    ]);

    const { keluaran, kode } = jalankan(akar);
    expect(keluaran).toContain("cache spesifik mesin");
    expect(kode).toBe(1);
  });

  test("berkas ber-titik yang terlacak memerahkan gerbang", () => {
    const akar = repo({ ...empatArtefak, "graphify-out/.graphify_root": "/x" }, [
      "graphify-out/graph.json",
      "graphify-out/GRAPH_REPORT.md",
      "graphify-out/.graphify_root"
    ]);

    const { keluaran, kode } = jalankan(akar);
    expect(keluaran).toContain("intermediate/penanda");
    expect(kode).toBe(1);
  });

  test("salinan bertanggal yang terlacak memerahkan gerbang", () => {
    const akar = repo({ ...empatArtefak, "graphify-out/2026-08-04/graph.json": "{}" }, [
      "graphify-out/graph.json",
      "graphify-out/GRAPH_REPORT.md",
      "graphify-out/2026-08-04/graph.json"
    ]);

    const { keluaran, kode } = jalankan(akar);
    expect(keluaran).toContain("duplikat penuh");
    expect(kode).toBe(1);
  });

  test("bukan repo git: DILEWATI dengan suara, bukan lulus diam-diam", () => {
    const akar = pohonBersih([node("a", 0, "Konten Terstruktur")]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("terlacak: DILEWATI");
    expect(kode).toBe(0);
  });
});

describe("laporan sepakat dengan graf", () => {
  test("jumlah yang sama lolos", () => {
    const akar = pohonBersih([node("a", 0, "Konten Terstruktur"), node("b", 1, "Gerbang Mutu")]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("sepakat: laporan 2/0/2 vs graf 2/0/2");
    expect(kode).toBe(0);
  });

  test("jumlah node yang berbeda memerahkan gerbang", () => {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const akar = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 99, komunitas: 1 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("menyebut 99 node, graph.json memuat 1");
    expect(kode).toBe(1);
  });

  test("jumlah komunitas yang berbeda memerahkan gerbang", () => {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const akar = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 7 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("menyebut 7 komunitas, graph.json memuat 1");
    expect(kode).toBe(1);
  });

  test("laporan tanpa baris Summary memerahkan gerbang", () => {
    const akar = pohon({
      "graphify-out/graph.json": graf([node("a", 0, "Konten Terstruktur")]),
      "graphify-out/GRAPH_REPORT.md": "# Graph Report\n\ntanpa ringkasan\n"
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("tidak punya baris Summary");
    expect(kode).toBe(1);
  });
});

describe("label komunitas", () => {
  test("nama bahasa manusia yang unik lolos", () => {
    const akar = pohonBersih([
      node("a", 0, "Konten Terstruktur"),
      node("b", 1, "Gerbang Mutu"),
      node("c", 2, "Penyajian Bun")
    ]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("label: 3 komunitas, 3 nama berbeda");
    expect(kode).toBe(0);
  });

  test("nama berkas memerahkan gerbang", () => {
    const akar = pohonBersih([node("a", 0, "client.ts"), node("b", 1, "Gerbang Mutu")]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain('komunitas 0 bernama "client.ts"');
    expect(keluaran).toContain("nama berkas");
    expect(kode).toBe(1);
  });

  test("nama berkas .astro dan .md juga tertangkap", () => {
    const akar = pohonBersih([
      node("a", 0, "BaseLayout.astro"),
      node("b", 1, "0020-layar-admin-kembali-ke-awcms.md")
    ]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("BaseLayout.astro");
    expect(keluaran).toContain("0020-layar-admin-kembali-ke-awcms.md");
    expect(kode).toBe(1);
  });

  test("placeholder Community N memerahkan gerbang", () => {
    const akar = pohonBersih([node("a", 0, "Community 0"), node("b", 1, "Gerbang Mutu")]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("masih placeholder");
    expect(kode).toBe(1);
  });

  test("komunitas tanpa nama memerahkan gerbang", () => {
    const akar = pohonBersih([node("a", 0, undefined), node("b", 1, "Gerbang Mutu")]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("komunitas 0 tanpa community_name");
    expect(kode).toBe(1);
  });

  test("dua komunitas bernama sama memerahkan gerbang", () => {
    const akar = pohonBersih([
      node("a", 0, "Gerbang Mutu"),
      node("b", 1, "Gerbang Mutu"),
      node("c", 2, "Konten Terstruktur")
    ]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain('nama "Gerbang Mutu" dipakai 2 komunitas sekaligus (0, 1)');
    expect(kode).toBe(1);
  });

  test("nama yang berbeda antara laporan dan graf memerahkan gerbang", () => {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const akar = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({
        node: 1,
        komunitas: 1,
        heading: [[0, "Sesuatu Yang Lain"]]
      })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain('bernama "Sesuatu Yang Lain" di laporan tetapi "Konten Terstruktur" di graph.json');
    expect(kode).toBe(1);
  });

  test("komunitas tipis yang tidak muncul di laporan bukan pelanggaran", () => {
    // Laporan sengaja menghilangkan komunitas tipis. Ketidakhadiran BUKAN
    // ketidaksepakatan — memerahkannya akan menghukum perilaku normal graphify.
    const nodes = [node("a", 0, "Konten Terstruktur"), node("b", 1, "Gerbang Mutu")];
    const akar = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({
        node: 2,
        komunitas: 2,
        heading: [[0, "Konten Terstruktur"]]
      })
    });

    expect(jalankan(akar).kode).toBe(0);
  });
});

describe("pengecualian .graphifyignore", () => {
  test("korpus yang menghormati pengecualian lolos", () => {
    const nodes = [node("a", 0, "Konten Terstruktur", "src/lib/content.ts")];
    const akar = pohon({
      ".graphifyignore": "# alasan\n.changesets/\n",
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("pengecualian: 1 entri ditegakkan");
    expect(kode).toBe(0);
  });

  test("node dari direktori yang dikecualikan memerahkan gerbang", () => {
    const nodes = [
      node("a", 0, "Konten Terstruktur", "src/lib/content.ts"),
      node("b", 0, "Konten Terstruktur", ".changesets/0001-x.md"),
      node("c", 0, "Konten Terstruktur", ".changesets/0002-y.md")
    ];
    const akar = pohon({
      ".graphifyignore": ".changesets/\n",
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 3, komunitas: 1 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("2 node dari 2 berkas di bawah pengecualian `.changesets`");
    expect(kode).toBe(1);
  });

  test("pola glob dilaporkan sebagai TIDAK ditegakkan, bukan dilewati diam-diam", () => {
    const nodes = [node("a", 0, "Konten Terstruktur", "vendor/x/y.ts")];
    const akar = pohon({
      ".graphifyignore": "vendor/**/*.ts\n",
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("TIDAK ditegakkan (vendor/**/*.ts)");
    expect(kode).toBe(0);
  });

  test("tanpa .graphifyignore: dikatakan, bukan didiamkan", () => {
    const akar = pohonBersih([node("a", 0, "Konten Terstruktur")]);

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("pengecualian: tidak ada .graphifyignore");
    expect(kode).toBe(0);
  });
});

describe("artefak yang tidak ada atau rusak", () => {
  test("repo tanpa graphify-out/ lolos dengan catatan", () => {
    const akar = pohon({ "README.md": "# situs turunan" });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("tidak ada artefak graf untuk diperiksa");
    expect(kode).toBe(0);
  });

  test("graphify-out/ tanpa graph.json memerahkan gerbang", () => {
    const akar = pohon({ "graphify-out/cost.json": "{}" });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("tidak ada padahal graphify-out/ ada");
    expect(kode).toBe(1);
  });

  test("graph.json yang bukan JSON memerahkan gerbang", () => {
    const akar = pohon({
      "graphify-out/graph.json": "{ rusak",
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 0, komunitas: 0 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("tidak bisa dibaca sebagai JSON");
    expect(kode).toBe(1);
  });

  test("graph.json tanpa array nodes memerahkan gerbang", () => {
    const akar = pohon({
      "graphify-out/graph.json": '{"links":[]}',
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 0, komunitas: 0 })
    });

    const { kode, keluaran } = jalankan(akar);
    expect(keluaran).toContain("tidak punya array `nodes`");
    expect(kode).toBe(1);
  });
});

test("repo ini sendiri lolos", () => {
  const { kode, keluaran } = jalankan(".");
  if (kode !== 0) console.log(keluaran);
  expect(kode).toBe(0);
  // Well under a second on an idle machine, and more than bun's limit of 5 s on a full one.
}, 60_000);

// ---------------------------------------------------------------------------
// English addendum (issue #113) — the two checks added after the Indonesian
// section above: `auditKnowledgeGeneratedUntracked` and
// `auditKesegaranTerbatas` (MAX_STALE_FILES = 40). New code in this repo is
// English post-ADR-0039; the cases above are not translated, and these below
// follow this file's own established fixture-tree + `git` pattern exactly,
// proven both directions (red on the injected defect, green when clean).
// ---------------------------------------------------------------------------

describe("knowledge/generated/ and .obsidian/ are never tracked (D2)", () => {
  /** Real git repo; `git ls-files` reads the index, so no commit is needed. */
  function repo(files, tracked) {
    const root = pohon(files);
    Bun.spawnSync(["git", "-C", root, "init", "-q"]);
    Bun.spawnSync(["git", "-C", root, "add", "-f", ...tracked]);
    return root;
  }

  test("a tracked file under knowledge/generated/ reddens the gate", () => {
    const root = repo(
      { "knowledge/generated/graphify/note.md": "# note\n" },
      ["knowledge/generated/graphify/note.md"]
    );

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("knowledge/generated/graphify/note.md");
    expect(keluaran).toContain("must never enter history");
    expect(kode).toBe(1);
  });

  // The single exemption, adopted from `awcms` ADR-0124: the directory's own
  // README stays tracked so a fresh clone does not read it as missing. It is
  // matched by its EXACT path rather than by a pattern, and the next test is
  // why — graphify emits one note per node, so a node labelled `README.md`
  // becomes `knowledge/generated/graphify/README.md`, which a basename pattern
  // would have waved through.
  test("knowledge/generated/README.md is the one tracked file that passes", () => {
    const root = repo(
      { "knowledge/generated/README.md": "# generated\n" },
      ["knowledge/generated/README.md"]
    );

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("knowledge-generated-untracked");
    expect(keluaran).not.toContain("must never enter history");
    expect(kode).toBe(0);
  });

  test("a README.md DEEPER than that exemption still reddens the gate", () => {
    const root = repo(
      { "knowledge/generated/graphify/README.md": "# a node happened to be called README.md\n" },
      ["knowledge/generated/graphify/README.md"]
    );

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("knowledge/generated/graphify/README.md");
    expect(keluaran).toContain("must never enter history");
    expect(kode).toBe(1);
  });

  test("a tracked .obsidian/ path anywhere in the repo reddens the gate", () => {
    const root = repo(
      { ".obsidian/workspace.json": "{}" },
      [".obsidian/workspace.json"]
    );

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain(".obsidian/workspace.json");
    expect(keluaran).toContain("workspace/session state");
    expect(kode).toBe(1);
  });

  test("none tracked under knowledge/generated/ or .obsidian/ passes", () => {
    const root = repo(
      { "knowledge/curated/hand-written.md": "# curated\n" },
      ["knowledge/curated/hand-written.md"]
    );

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("knowledge-generated-untracked: nothing tracked");
    expect(kode).toBe(0);
  });

  test("runs even when graphify-out/ does not exist at all", () => {
    const root = repo(
      { "knowledge/generated/graphify/note.md": "# note\n" },
      ["knowledge/generated/graphify/note.md"]
    );

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("must never enter history");
    expect(kode).toBe(1);
  });
});

describe("bounded content staleness (MAX_STALE_FILES = 40)", () => {
  /**
   * Real git repo with the four graph artefacts, a manifest seeded with ONE
   * unchanged `.ts` entry (so the candidate scope learns the `.ts` extension
   * without itself contributing any drift), and `n` additional tracked `.ts`
   * files the manifest has never seen — each one counts as `added` staleness.
   * `known` files are unchanged manifest entries, which is how a case teaches the
   * scope another extension; `added` files are tracked but not in the manifest.
   */
  function repoWithStaleFiles(n, { known = {}, added = {} } = {}) {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const seedContent = "export const seed = 0;\n";
    const seedHash = createHash("md5").update(seedContent).digest("hex");
    const files = {
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 }),
      "graphify-out/manifest.json": JSON.stringify({
        "src/seed.ts": { ast_hash: seedHash },
        ...Object.fromEntries(
          Object.entries(known).map(([path, content]) => [
            path,
            { ast_hash: createHash("md5").update(content).digest("hex") }
          ])
        )
      }),
      "graphify-out/cost.json": "{}",
      "src/seed.ts": seedContent,
      ...known,
      ...added
    };
    const tracked = [
      "graphify-out/graph.json",
      "graphify-out/GRAPH_REPORT.md",
      "graphify-out/manifest.json",
      "graphify-out/cost.json",
      "src/seed.ts",
      ...Object.keys(known),
      ...Object.keys(added)
    ];
    for (let i = 0; i < n; i++) {
      const path = `src/stale${i}.ts`;
      files[path] = `export const x${i} = ${i};\n`;
      tracked.push(path);
    }

    const root = pohon(files);
    Bun.spawnSync(["git", "-C", root, "init", "-q"]);
    Bun.spawnSync(["git", "-C", root, "add", "-f", ...tracked]);
    return root;
  }

  test("staleness at the bound (40) is only a note — exit 0", () => {
    const root = repoWithStaleFiles(40);

    const { kode, keluaran } = jalankan(root);
    if (kode !== 0) console.log(keluaran);
    expect(keluaran).toContain("staleness: 40/40 file(s)");
    expect(kode).toBe(0);
  });

  test("staleness under the bound is only a note — exit 0", () => {
    const root = repoWithStaleFiles(10);

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("staleness: 10/40 file(s)");
    expect(kode).toBe(0);
  });

  test("staleness over the bound is a violation naming the changed/added/removed breakdown and the remedy", () => {
    const root = repoWithStaleFiles(41);

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("41 file(s) changed/added/removed");
    expect(keluaran).toContain("bound is 40");
    expect(keluaran).toContain("41 added");
    expect(keluaran).toContain("bun run knowledge:graph:update");
    expect(kode).toBe(1);
  });

  test("rule files copied from a third party do not count, the repo's own rule files do", () => {
    const root = repoWithStaleFiles(0, {
      known: { ".github/workflows/ci.yml": "name: CI\n", "README.md": "# fixture\n" },
      added: {
        "tools/ci/sast/rules/javascript/express/copied.yml": "rules: []\n",
        "tools/ci/sast/rules/typescript/aws-cdk/copied.yml": "rules: []\n",
        "tools/ci/sast/rules/yaml/github-actions/copied.yml": "rules: []\n",
        "tools/ci/sast/rules/SUMBER.md": "# source note written by the sync script\n",
        "tools/ci/sast/rules/lokal/own.yml": "rules: []\n"
      }
    });

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("staleness: 1/40 file(s)");
    expect(kode).toBe(0);
  });

  test("the skill that .graphifyignore keeps out of the graph does not count, every other skill does", () => {
    // `.graphifyignore` excludes this one skill directory, so its SKILL.md can
    // never enter manifest.json. Counted, it is one `added` file forever, and the
    // bound of 40 is really 39.
    const root = repoWithStaleFiles(0, {
      known: { "README.md": "# fixture\n" },
      added: {
        ".claude/skills/pengetahuan-ringkas/SKILL.md": "# how to read the graph\n",
        ".claude/skills/awcms-astro-gerbang/SKILL.md": "# indexed like any other document\n"
      }
    });

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("staleness: 1/40 file(s)");
    expect(kode).toBe(0);
  });

  test("SKIPPED, not silently passed as clean, when graphify-out/manifest.json does not exist", () => {
    // manifest.json missing also fails the SEPARATE "four shared artefacts
    // tracked" check (it is one of the four) — that failure is real and
    // expected here, not a staleness bug. What this case actually proves is
    // narrower: the staleness check itself reports SKIPPED with a named
    // reason rather than silently reporting a clean 0/40, which would make a
    // missing manifest indistinguishable from a genuinely fresh graph.
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const root = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 }),
      "graphify-out/cost.json": "{}"
    });
    Bun.spawnSync(["git", "-C", root, "init", "-q"]);
    Bun.spawnSync(["git", "-C", root, "add", "-A"]);

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("staleness: SKIPPED — graphify-out/manifest.json does not exist");
    expect(keluaran).not.toContain("[staleness]");
    expect(kode).toBe(1);
  });

  // Fix 2, first fail-open state: an empty manifest.json (`{}`) used to yield
  // an empty candidate set, hence `total = 0`, hence a clean note — a green
  // verdict over a manifest that describes nothing at all. `auditKesegaranTerbatas`
  // now refuses this explicitly rather than reporting zero drift it never
  // measured.
  test("an empty manifest.json ({}) reddens the gate instead of reporting 0 drift", () => {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const root = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 }),
      "graphify-out/manifest.json": "{}",
      "graphify-out/cost.json": "{}"
    });
    Bun.spawnSync(["git", "-C", root, "init", "-q"]);
    Bun.spawnSync(["git", "-C", root, "add", "-A"]);

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("records no file at all");
    expect(keluaran).toContain("graphify-out/manifest.json");
    expect(kode).toBe(1);
  });

  // The clean case still passes: a non-empty manifest whose extensions really
  // are present among tracked files, with zero drift, stays a NOTE at exit 0.
  // This is the same fixture shape as "hanya empat artefak bersama lolos"
  // above, restated here explicitly as the paired positive case for fix 2 so
  // this describe block proves both directions on its own.
  test("a non-empty manifest with a real, unchanged candidate stays a clean note", () => {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const readmeContent = "# fixture\n";
    const root = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 }),
      "graphify-out/manifest.json": JSON.stringify({
        "README.md": { ast_hash: createHash("md5").update(readmeContent).digest("hex") }
      }),
      "graphify-out/cost.json": "{}",
      "README.md": readmeContent
    });
    Bun.spawnSync(["git", "-C", root, "init", "-q"]);
    Bun.spawnSync(["git", "-C", root, "add", "-A"]);

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("staleness: 0/40");
    expect(kode).toBe(0);
  });

  // Fix 2, second fail-open state: a candidate set that comes out empty while
  // the repo genuinely has tracked files — realistic when the manifest only
  // indexes an extension no tracked file carries any more (e.g. the manifest
  // is stale enough to predate a rename/removal, or was hand-edited). Unlike
  // the empty-manifest case above, `Object.keys(manifest).length` is NOT zero
  // here — the manifest has an entry — so this exercises the SECOND refusal
  // branch (`kandidat.length === 0`) specifically, not the first.
  test("a non-empty manifest whose extension matches no tracked file yields an empty candidate set and is refused", () => {
    const nodes = [node("a", 0, "Konten Terstruktur")];
    const root = pohon({
      "graphify-out/graph.json": graf(nodes),
      "graphify-out/GRAPH_REPORT.md": laporan({ node: 1, komunitas: 1 }),
      // The manifest indexes a `.xyz` file that does not exist anywhere in
      // the tracked tree, and no tracked file happens to end in `.xyz`
      // either — so the extension vocabulary this manifest contributes maps
      // to zero in-scope candidates, even though the manifest itself is
      // non-empty and the repo has tracked files.
      "graphify-out/manifest.json": JSON.stringify({ "long/gone/file.xyz": { ast_hash: "0".repeat(32) } }),
      "graphify-out/cost.json": "{}"
    });
    Bun.spawnSync(["git", "-C", root, "init", "-q"]);
    Bun.spawnSync(["git", "-C", root, "add", "-A"]);

    const { kode, keluaran } = jalankan(root);
    expect(keluaran).toContain("yielded no staleness candidate at all");
    expect(keluaran).toContain("graphify-out/manifest.json");
    expect(kode).toBe(1);
  });
});
