/**
 * Gerbang analisis statik (celah 7 ADR-0028): workflow `keamanan.yml` ada,
 * dipin ke SHA, tanpa upload SARIF, dan MENYATAKAN cakupannya. Menggantikan
 * `analisis-statik.test.mjs` yang menjaga CodeQL (standar lintas-portofolio
 * internal DL-098; ADR-0059).
 *
 * Yang dijaga adalah hal yang bisa hilang diam-diam saat seseorang merapikan
 * workflow: pin SHA diganti tag (ADR-0030), langkah pernyataan cakupan dihapus
 * (syarat kejujuran ADR-0032 §A), gitleaks kembali memindai seluruh riwayat,
 * dan CodeQL kembali masuk.
 */
import { test, describe } from "bun:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const keamanan = readFileSync(".github/workflows/keamanan.yml", "utf8");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));

describe("workflow keamanan — celah 7 ADR-0028, pengganti CodeQL (ADR-0059)", () => {
  test("setiap action dipin ke SHA commit dengan komentar versi", () => {
    const dipakai = [...keamanan.matchAll(/uses:\s*(\S+)(.*)$/gm)];
    assert.ok(dipakai.length >= 3, "diharapkan checkout + setup-bun + cache");

    for (const [, rujukan, sisa] of dipakai) {
      assert.match(rujukan, /@[0-9a-f]{40}$/, `${rujukan} tidak dipin ke SHA commit (ADR-0030)`);
      assert.match(sisa, /#\s*v\d/, `${rujukan} tanpa komentar versi yang Dependabot baca`);
    }
  });

  test("izin hanya baca, tanpa upload hasil ke code scanning", () => {
    assert.match(keamanan, /^permissions:\s*\n\s+contents:\s*read\s*$/m);
    assert.doesNotMatch(keamanan, /security-events:\s*write/);
    assert.doesNotMatch(keamanan, /upload-sarif/);
  });

  test("tanpa filter paths: check wajib selalu dilaporkan", () => {
    assert.doesNotMatch(keamanan, /^\s+paths(-ignore)?:/m);
  });

  test("nama job sama dengan konteks check wajib", () => {
    assert.match(keamanan, /name: keamanan \/ sast-rahasia-dependensi/);
  });

  test("gitleaks memindai rentang commit, dengan --redact", () => {
    assert.match(keamanan, /--redact/);
    assert.match(keamanan, /--log-opts=/);
    assert.match(keamanan, /PR_BASE\}\.\.\$\{PR_HEAD/);
  });

  test("berkas workflow adalah YAML yang sah", () => {
    // Nama langkah ber-`: ` tanpa kutip pernah membuat berkas ini tidak terurai,
    // dan GitHub baru menyatakannya saat run, bukan saat tinjau.
    const doc = Bun.YAML.parse(keamanan);
    assert.equal(doc.jobs.keamanan.name, "keamanan / sast-rahasia-dependensi");
  });

  test("OpenGrep dijalankan lewat skrip dengan baseline", () => {
    assert.match(keamanan, /tools\/ci\/sast\/opengrep-scan\.ts/);
    assert.ok(existsSync("tools/ci/sast/baseline.json"), "baseline.json hilang");
    assert.ok(existsSync("tools/ci/sast/rules/SUMBER.md"), "aturan tersalin hilang");
  });

  test("bun-version sama dengan packageManager", () => {
    const versi = pkg.packageManager.replace(/^bun@/, "");
    const dipakai = [...keamanan.matchAll(/bun-version:\s*"([^"]+)"/g)].map((m) => m[1]);
    // Dua job memasang Bun (gerbang dan pilot Betterleaks): setiap pemasangan harus sama.
    assert.ok(dipakai.length >= 1, "tidak ada pemasangan Bun di keamanan.yml");
    assert.deepEqual(dipakai, dipakai.map(() => versi));
  });

  test("CodeQL tidak kembali", () => {
    assert.equal(existsSync(".github/workflows/codeql.yml"), false);
    assert.doesNotMatch(keamanan, /github\/codeql-action/);
  });

  // Blok langkah ringkasan, dari namanya sampai akhir berkas, bukan seluruh berkas.
  const blok = keamanan.slice(keamanan.indexOf("name: Nyatakan cakupan"));

  test("cakupan DINYATAKAN di ringkasan run, termasuk batas .astro", () => {
    assert.ok(blok.length > 0 && keamanan.includes("name: Nyatakan cakupan"));
    assert.match(blok, /GITHUB_STEP_SUMMARY/);
    assert.match(blok, /TIDAK dianalisis.*\.astro|\.astro.*TIDAK dianalisis/s);
  });

  test("jumlah dihitung dari berkas TERLACAK, bukan daftar tulisan tangan", () => {
    assert.match(blok, /git ls-files '\*\.astro'/);
    assert.match(blok, /git ls-files '\*\.ts' '\*\.mjs' '\*\.js'/);
  });
});

describe("lapis L1 per ekosistem (DL-122, ADR-0060)", () => {
  const doc = Bun.YAML.parse(keamanan);
  const langkah = doc.jobs.keamanan.steps.map((l) => `${l.name ?? ""}\n${l.run ?? ""}`);
  const indeks = (cari) => langkah.findIndex((l) => l.includes(cari));

  test("langkah L1 ada di JOB WAJIB yang sama: pasang, basis data OSV, lalu gerbang", () => {
    const pasang = indeks("pasang-alat-l1.ts pasang semua");
    const osv = indeks("osv-basis-data.ts ambil");
    const gerbang = indeks("jalankan-l1.ts scan");
    assert.ok(pasang >= 0 && osv > pasang && gerbang > osv, "urutan pasang, basis data OSV, scan rusak atau hilang");
  });

  test("gerbang L1 tidak dilemahkan: tanpa continue-on-error pada job wajib", () => {
    assert.doesNotMatch(JSON.stringify(doc.jobs.keamanan), /continue-on-error/);
  });

  test("L1 tidak memasang Bandit atau PHPStan karena repo tanpa berkas Python atau PHP", () => {
    // Bila berkas Python atau PHP muncul, langkah pemasangan Bandit atau PHPStan WAJIB ditambahkan (runner L1 gagal tertutup).
    assert.equal(indeks("pasang-bandit-phpstan.ts"), -1);
  });

  test("pin L1 dan berkas pendukung ada", () => {
    for (const f of [
      "tools/ci/l1/alat-l1.pin.json",
      "tools/ci/l1/jalankan-l1.ts",
      "tools/ci/l1/sigstore-trusted-root.json",
      "tools/ci/secrets/betterleaks-pilot.ts"
    ]) {
      assert.ok(existsSync(f), `${f} hilang`);
    }
  });

  test("pilot Betterleaks adalah job terpisah tanpa needs dan tanpa menjadi syarat job wajib", () => {
    assert.equal(doc.jobs["pilot-betterleaks"].name, "keamanan / pilot-betterleaks");
    assert.equal(doc.jobs["pilot-betterleaks"].needs, undefined);
    assert.equal(doc.jobs.keamanan.needs, undefined);
  });
});
