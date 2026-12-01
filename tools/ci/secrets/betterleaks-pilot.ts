/**
 * betterleaks-pilot.ts — pilot Betterleaks, INFORMASIONAL, paralel dengan gitleaks.
 *
 * Standar lintas-portofolio internal DL-122 (aturan 19, keputusan pemilik 2026-11-30): gitleaks tetap
 * gerbang; Betterleaks hanya dipilot dan TIDAK PERNAH memblokir merge. Hasilnya dipakai pemilik untuk
 * memutuskan migrasi.
 *
 *   bun tools/ci/secrets/betterleaks-pilot.ts --rentang "<base>..<head>" [--repo .] [--ringkasan <berkas.md>]
 *
 * Jaminan:
 *   - biner dipasang oleh pemasang L1 terpin (`tools/ci/l1/pasang-alat-l1.ts`): arsip dari rilis resmi,
 *     bundle sigstore atas `checksums.txt` diverifikasi, sha256 arsip dan biner dicocokkan sebelum
 *     dieksekusi; gagal keras (kode keluar 2) bila tidak cocok. Tanpa `go install`, tanpa `latest`.
 *   - verifikasi aktif DIMATIKAN eksplisit (`--validation=false`): tidak ada permintaan ke penyedia
 *     rahasia, tidak ada kredensial yang dikirim keluar.
 *   - `--redact` 100%: nilai rahasia tidak pernah tercetak, dan ringkasan hanya memuat jumlah per aturan
 *     dan lokasi berkas:baris, tanpa nilai, penulis, atau surel.
 *   - konfigurasi repo TIDAK dimuat otomatis (tanpa `--unsafe-auto-load-config`).
 *
 * Exit: 0 pemindaian selesai (ada temuan atau tidak; temuan hanya dilaporkan), 2 galat alat atau integritas.
 * Runtime: Bun saja.
 */
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pasangAlat } from "../l1/pasang-alat-l1";

export interface RawLeak {
  RuleID?: string;
  File?: string;
  StartLine?: number;
}

export interface Ringkasan {
  jumlah: number;
  perAturan: Array<[string, number]>;
  lokasi: string[];
}

/** Hanya field non-sensitif yang dibaca; Secret, Match, Author, Email sengaja diabaikan. */
export function ringkaskan(laporan: unknown, batasLokasi = 25): Ringkasan {
  const daftar: RawLeak[] = Array.isArray(laporan) ? (laporan as RawLeak[]) : [];
  const hitung = new Map<string, number>();
  const lokasi: string[] = [];
  for (const t of daftar) {
    const aturan = String(t.RuleID ?? "tanpa-aturan");
    hitung.set(aturan, (hitung.get(aturan) ?? 0) + 1);
    if (lokasi.length < batasLokasi) lokasi.push(`${String(t.File ?? "?")}:${Number(t.StartLine ?? 0)} (${aturan})`);
  }
  const perAturan = [...hitung.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { jumlah: daftar.length, perAturan, lokasi };
}

export function formatRingkasan(r: Ringkasan, rentang: string, versi: string): string {
  const baris = [
    "## Pilot Betterleaks (informasional, tidak memblokir merge)",
    "",
    `- Versi: \`${versi}\` (terpin; bundle sigstore dan sha256 diverifikasi sebelum eksekusi); verifikasi aktif dimatikan; nilai rahasia disamarkan.`,
    `- Rentang commit: \`${rentang}\``,
    `- Temuan: **${r.jumlah}** (gitleaks di job \`keamanan / sast-rahasia-dependensi\` tetap satu-satunya gerbang).`
  ];
  if (r.jumlah > 0) {
    baris.push("", "| Aturan | Jumlah |", "| --- | ---: |");
    for (const [a, n] of r.perAturan) baris.push(`| \`${a}\` | ${n} |`);
    baris.push("", `Lokasi (maksimal ${r.lokasi.length}, tanpa nilai):`, "");
    for (const l of r.lokasi) baris.push(`- \`${l}\``);
  }
  return baris.join("\n") + "\n";
}

/** Argumen CLI Betterleaks. `--validation=false` eksplisit; tidak ada flag auto-load konfigurasi. */
export function argvBetterleaks(biner: string, repo: string, rentang: string, laporan: string): string[] {
  return [
    biner,
    "git",
    "--no-banner",
    "--no-color",
    "--redact",
    "--validation=false",
    "--report-format",
    "json",
    "--report-path",
    laporan,
    `--log-opts=${rentang}`,
    repo
  ];
}

export function parseArgs(argv: string[]): { rentang: string; repo: string; ringkasan?: string } {
  const out: { rentang?: string; repo: string; ringkasan?: string } = { repo: "." };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    const nilai = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Argumen ${a} butuh nilai`);
      return v;
    };
    if (a === "--rentang") out.rentang = nilai();
    else if (a === "--repo") out.repo = nilai();
    else if (a === "--ringkasan") out.ringkasan = nilai();
    else throw new Error(`Argumen tidak dikenal: ${a}`);
  }
  if (!out.rentang) throw new Error("--rentang wajib (opsi `git log`, mis. base..head)");
  return { rentang: out.rentang, repo: out.repo, ringkasan: out.ringkasan };
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  const pasang = await pasangAlat("betterleaks");
  const tmp = mkdtempSync(join(tmpdir(), "betterleaks-"));
  try {
    const laporan = join(tmp, "laporan.json");
    const proc = Bun.spawn(argvBetterleaks(pasang.exe, args.repo, args.rentang, laporan), { stdout: "inherit", stderr: "inherit" });
    const rc = await proc.exited;
    // 0 = bersih, 1 = ada temuan (kode bawaan); lainnya = galat alat.
    if (rc !== 0 && rc !== 1) throw new Error(`Betterleaks keluar dengan kode ${rc}`);
    const isi: unknown = existsSync(laporan) ? JSON.parse(readFileSync(laporan, "utf8") || "[]") : [];
    const r = ringkaskan(isi);
    const md = formatRingkasan(r, args.rentang, pasang.versi);
    console.log(md);
    const sink = args.ringkasan ?? process.env["GITHUB_STEP_SUMMARY"];
    if (sink) appendFileSync(sink, md);
    if (r.jumlah > 0) console.log(`::warning title=Pilot Betterleaks::${r.jumlah} temuan informasional (tidak memblokir); lihat ringkasan job`);
    return 0;
  } finally {
    rmSync(tmp, { recursive: true, force: true }); // laporan mentah ikut terhapus (DL-062)
  }
}

if (import.meta.main) {
  main().then(
    (c) => process.exit(c),
    (e) => {
      console.error(`betterleaks-pilot: ${(e as Error).message}`);
      process.exit(2);
    }
  );
}
