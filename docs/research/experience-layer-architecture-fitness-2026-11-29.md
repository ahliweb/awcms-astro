🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](experience-layer-architecture-fitness-2026-11-29.id.md)

# Experience-layer architecture fitness and API boundary

## Document control

- **Version:** v1.0.1
- **Last updated:** 2026-12-02
- **Status:** Research and reference only. Every proposed fixture, gap and candidate issue below is a **proposal**. No product code, no route, no dependency, no test change, no Gate 9 or Gate 15 decision, and no permission to implement. No issue is opened by this document.
- **Tracker:** [#216](https://github.com/ahliweb/awcms-astro/issues/216) (closed when this document merges, by the owner's decision of 2026-11-29: research accepted as a proposal; candidate issues C1–C7 are opened only after review and Gate 9). Builds on the closed ownership issue #136 and on the inventory of [`docs/ui-contract-inventory.md`](../ui-contract-inventory.md) (issue #187); it does not repeat that inventory, it asks a narrower question about the **boundary**.
- **Evidence snapshot:** `origin/main` at `a25a5a4558bfb16710a0ac17a9805f1bbc5c2a8d` (2026-11-28, merge of #213). Every "verified" row below was read at that commit.
- **Provenance:** written by an AI executor session under an orchestrator, on the owner's instruction, as a documentation-only change. Not a merge approval.
- **Document Changeset:** ISO/IEC 25010 catalogue link corrected from 90219 (ISO/IEC/IEEE 12207:2026) to 78176.

## Question and short answer

**Question.** Is this repo still what its rules say it is, an experience layer that owns no data, no domain logic and no authority, and does each way of silently becoming something else have a gate that goes red?

**Short answer.**

- **Current state, verified.** 29 route files under `src/pages/` (26 `.astro`, 3 `.ts`), **zero** declare `prerender = false`, `permukaanAdmin` is empty, and the source calls **13** `awcms` operations: 7 at build time with a read-only machine token, 6 from the reader's browser with no credentials. No USER admin and no BFF exists in code.
- **Planned, not built.** The USER admin surface (ADR-0034) and the marketplace portal BFF (ADR-0014) are documents only.
- **Five risks, five partial guards.** Each risk named in the issue has at least one existing gate. Every one of those gates checks a **shape** with a regular expression or a name list, and each has a gap that a plausible change would pass through. Three gaps are worth closing and need no new tool: `output: "static"` is asserted by no test; Bun's built-in database and key-value APIs are invisible to the dependency denylist; and no gate scans the built output for the build token.
- **One discrepancy to correct elsewhere.** The task brief and several documents speak of "three" `awcms` surfaces. The test hardens **thirteen**. This was already recorded as D-01 in #187 and is still stale at the pinned commit (section 7).

## 1. Method and evidence classes

Four classes, the same words as the #187 inventory so the two reports can be read together.

| Class | Meaning here |
| --- | --- |
| **verified** | Read at the pinned commit, with a file path and a test that would fail, or a command run during this research with its result. |
| **assumed** | Stated by a comment, ADR or document, or inferred from reading code, and not proven by a test or run. |
| **planned** | Documented as future work, no code. |
| **deferred** | Postponed by a recorded decision. |

What was done: reading `AGENTS.md`, ADR-0014, ADR-0034, ADR-0038, ADR-0043, ADR-0049, ADR-0050 (this repo's Bun runtime decision, not the `awcms` ADR with the same number), ADR-0057, `docs/awcms-astro/portal-bff/`, `docs/ui-contract-inventory.md`, and the five named guard tests; `grep` and file counts over `src/`, `scripts/`, `server/`, `tests/`; a small throwaway script that feeds sample strings to the two detector regular expressions copied from `tests/peran-situs.test.mjs` and `tests/tanpa-backend.test.mjs`, to turn "the regex looks like it misses X" into "the regex misses X". The throwaway script is not part of the repository.

## 2. Evidence matrix: current versus planned

### 2.1 Routes that exist (all build-time static)

| Family | Files at the pinned commit | Rendering | Data source | Guard |
| --- | --- | --- | --- | --- |
| Home | `src/pages/index.astro`, `src/pages/[lang]/index.astro` (2) | static | build-time `awcms` reads | `tests/peran-situs.test.mjs` ("template ini tidak punya satu pun rute on-demand") |
| Section list, pages, article, Atom feed | `[tab]/index.astro`, `[tab]/halaman/[nomor].astro`, `[tab]/[...slug].astro`, `[tab]/feed.xml.ts` and the same four under `[lang]/` (8) | static (`getStaticPaths`) | posts, terms, media | same, plus `tests/kontrak-awcms.test.mjs` |
| Category and tag archives | `kategori/[slug]/…` and `tag/[slug]/…`, each with and without `[lang]` (8) | static | terms, posts | same |
| Search page | `cari.astro`, `[lang]/cari.astro` (2) | static shell; the **browser** calls `awcms` | search query and suggest | `tests/kotak-cari.test.mjs`, `tests/pencarian.test.mjs` (per #187) |
| Privacy, sitemap, 404 | `privasi`, `sitemap`, `404`, each with and without `[lang]` (6) | static | site profile, posts | same |
| Newsletter token pages | `newsletter/confirm.astro`, `newsletter/unsubscribe.astro` (2) | static; the **browser** posts the token on a click | newsletter confirm and unsubscribe | `tests/newsletter.test.mjs` |
| `robots.txt` | `robots.txt.ts` (1) | static | none | `bun run audit:konten` after a build |

Total 2 + 8 + 8 + 2 + 6 + 2 + 1 = **29** files. 21 contain `getStaticPaths`; the other eight are single pages and the `robots.txt` endpoint. **Routes that declare `prerender = false`: 0** (verified by `grep` over `src/`, and by the detector in `tests/peran-situs.test.mjs`, which asserts the empty list). `astro.config.mjs` sets `output: "static"` and installs `node({ mode: "standalone" })` only to **serve** the build (ADR-0016); this is verified by reading the file, but see gap A in section 3.

### 2.2 `awcms` operations the source calls

The marked table in `.claude/skills/awcms-astro-integrasi/SKILL.md` and `tests/kontrak-awcms.test.mjs` ("kode sumber memanggil tepat tiga belas permukaan") fix the set. The `dijanjikan` (promised) block is empty.

| Who calls | Count | Operations | Credential |
| --- | --- | --- | --- |
| The **build** (Bun process at `astro build`, plus `scripts/asal-media.mjs`) | 7 | `blog/posts`, `blog/terms`, `blog/menus`, `blog/widgets`, `media/objects`, `media/public-origin`, `site-profile/composed` (all `GET`) | `AWCMS_API_TOKEN`, a read-class machine credential; tenant derived from the token (`tests/kontrak-awcms.test.mjs`, "tenant diturunan dari token") |
| The **reader's browser** | 6 | `site-search/query`, `site-search/suggest` (`GET`); `analytics/collect`, `newsletter/subscribe`, `newsletter/confirm`, `newsletter/unsubscribe` (`POST`) | none: anonymous, `credentials` never set (ADR-0043, ADR-0044, ADR-0049) |

All seven build calls are `GET` reads. The two `POST` exceptions are one file each (`src/components/BeaconKunjungan.astro`, `src/lib/newsletter.ts`) and `tests/tanpa-backend.test.mjs` asserts they carry no `credentials` and no authorization header. Upstream existence of each operation was checked in #187 against the `awcms` OpenAPI at a different SHA and is **not re-verified here** (assumed, carried over).

### 2.3 Authenticated surfaces

| Surface | Class | Evidence |
| --- | --- | --- |
| USER admin through `permukaanAdmin` (ADR-0034) | **planned**, no code | `permukaanAdmin.prefiks` and `.peran` are empty; `tests/peran-situs.test.mjs` ("template ini TIDAK menyatakan satu pun permukaan admin") |
| Marketplace portal BFF: `/penjual/**`, `/affiliate/**`, `/_portal-api/**` (ADR-0014) | **planned**, held behind `docs/awcms-astro/portal-bff/04-kesiapan.md` | no such string under `src/` or `server/`; `PREFIKS_ADR_0014` in `tests/peran-situs.test.mjs` is only an allow-list of prefixes |
| SYSTEM admin (modules, roles, tenants, audit trail) | **not here, by decision** | ADR-0020, ADR-0034 section 3; `owner` refused by `tests/peran-situs.test.mjs` ("`owner` DITOLAK") |
| Public lead, consent and realtime client | **planned** (documents marked proposed) | `docs/crm-public-ux-contract.md`, `docs/bun-realtime-client-boundary.md`; not repeated here |

`server/penyaji.mjs` is a static-file server with headers (`http.createServer`, no `fetch`, no database import, verified by reading its imports). It is the one runtime process in the repo and owns no data.

## 3. Risk by risk: gate, gap, proposed negative fixture

Reading guide. **Gate** is an existing test or script. **Refuses** is what it provably turns red on. **Gap** is a change that passes it. **Fixture** is a proposed negative case that reuses an existing test file and an existing pattern, not a new tool. Two patterns already in the repo are reused: a pure, exported detector with red and green mutation cases (`periksaKosakataNews` in `tests/kosakata-news.test.mjs`) and a temporary file tree fed to a script (`pohon()` in `tests/audit-aset.test.mjs`).

### R1. SSR that nobody declared

| Item | Content | Status |
| --- | --- | --- |
| Gate | `tests/peran-situs.test.mjs`: "template ini tidak punya satu pun rute on-demand" and "tidak ada rute `prerender = false` yang tidak dideklarasikan" | verified |
| Refuses | any `src/pages/**/*.{astro,ts}` file matching `export\s+const\s+prerender\s*=\s*false` whose path does not start with a `permukaanAdmin.prefiks` entry or one of `/penjual`, `/affiliate`, `/_portal-api` | verified |
| Gap A | **`output: "static"` in `astro.config.mjs` is asserted by no test.** A single edit to `"server"` turns every page on demand, no file declares `prerender = false`, the detector stays green. The comment in the config asks for an ADR; nothing enforces it. `grep` over `tests/` finds no test that reads `astro.config.mjs` for `output` | verified (absence of a test) |
| Gap B | The detector's glob is `**/*.{astro,ts}`. Route files with other extensions (`.js`, `.mjs`, `.md`, `.mdx`, `.html`) are not read. Whether Astro lets each of those declare `prerender` was **not tested here** | verified (glob); assumed (Astro behaviour per extension) |
| Gap C | The regex requires `export const prerender = false` literally. `export let`, `export { x as prerender }` and `!true` pass it (run with sample strings during this research: all three returned no match) | verified |
| Gap D | Prefix matching is `startsWith`, so a declared `/penjual` also admits `/penjualan-baru`. Low impact today because the prefix list is empty or fixed | assumed (read from code, not run) |
| Fixture | Export the detector as `periksaRuteOnDemand(isi, nama, diizinkan)` in `tests/peran-situs.test.mjs` and add red cases for `export let`, the `export { as }` form and an undeclared `.mjs` route, plus one test that `astro.config.mjs` still contains `output: "static"` once comments are stripped, using the same comment-stripping the file already has. Red cases carry the sample text inline, as `periksaKosakataNews` does | proposed |

### R2. Direct database access or domain logic

| Item | Content | Status |
| --- | --- | --- |
| Gate | `tests/tanpa-backend.test.mjs`: "package.json tidak memuat satu pun paket kelas backend" (denylist by class: database drivers, ORMs and migration tools, server frameworks, queues and shared caches, sessions and password or token issuing), "tidak ada berkas .sql maupun direktori migrasi" | verified |
| Refuses | a named package in `dependencies` or `devDependencies`; `.sql` files or `sql/`, `migrations/`, `prisma/`, `drizzle.config.*`, `knexfile.*`, `ormconfig.json` | verified |
| Gap E | **Bun is the only runtime (ADR-0050 of this repo), and Bun ships database, cache and object-storage clients in the runtime itself**: `bun:sqlite`, `Bun.sql`, `Bun.redis`, `Bun.S3Client`, plus `node:sqlite`. None of these is a `package.json` entry, so the denylist cannot see them. `grep` for those names over `src/`, `scripts/`, `server/` and `tests/` returns nothing today, so there is no current violation and no gate | verified (grep); the existence of those APIs in the pinned Bun is **assumed** from the runtime's documentation and not run here |
| Gap F | The gate states its own limit: it checks shape, not intent. A site storing data in a third-party service over `GET` passes entirely. That is a recorded limit, not a defect | verified (stated in the test header and ADR-0038) |
| Gap G | `server/` is excluded from `berkasKode()` (it only reads `src` and `scripts`). A database import added to `server/penyaji.mjs` is therefore outside the import scan, should one be added | verified (read from code) |
| Fixture | Add one test to `tests/tanpa-backend.test.mjs` with the same comment-stripped scan used for the `method` check, over `src`, `scripts` and `server`, refusing the import specifiers above; red cases fed as inline strings through a small pure function. No new dependency and no new script | proposed |

### R3. SYSTEM admin leaking in

| Item | Content | Status |
| --- | --- | --- |
| Gate | `tests/peran-situs.test.mjs`: "`owner` DITOLAK, apa pun kapitalisasinya", "prefiks admin tidak boleh menelan situs publiknya", "deklarasi separuh ditolak"; `tests/kosakata-news.test.mjs` for `/blog` | verified |
| Refuses | `owner` in `permukaanAdmin.peran` in any capitalisation; a prefix equal to `/`, a locale or a tab slug; prefixes without roles and the reverse; a tab, admin prefix or route file claiming `blog` | verified |
| Gap H | Only the literal role `owner` is refused. A role named for system power under another name (platform, tenant or module management) is refused by prose and by `awcms` default-deny, not by a gate here. That is by design: the second column of the roles table is "what is managed", and the real control is `awcms` authorisation, which this repo cannot test | verified (design); the `awcms` side is **not verified at takeover** |
| Gap I | ADR-0034 rule 4, "no feature exists only here", cannot be gated from this repo: the permission catalogue and screen registry live in `awcms` | verified (stated in `AGENTS.md` and `checklist-repo-baru.md`) |
| Gap J | No test refuses a declared `permukaanAdmin.prefiks` that begins with `/admin`, which would shadow the `/admin/*` vocabulary of `awcms` the way `/blog` would (that case is refused for `/blog` by `tests/kosakata-news.test.mjs`) | assumed (read from code; not run) |
| Fixture | In `tests/peran-situs.test.mjs`, turn the prefix checks into a pure `periksaPrefiksAdmin(prefiks, locales, tabs)` with red cases for `/admin`, `/admin/x` and an uppercase variant, mirroring `periksaKosakataBlog`. The `owner` alias gap stays a documented limit | proposed |

### R4. Secrets in the static output

| Item | Content | Status |
| --- | --- | --- |
| Gate (indirect) | `src/lib/env.ts` reads secrets only through `process.env` and never through a `PUBLIC_` name; `.env.example` says "do not add a `PUBLIC_` alias for the token"; `.dockerignore` excludes `.env*`; the `Dockerfile` copies only `dist/client`, the bundled server and two small files into the runtime stage, so the `ARG` for the token does not enter the runtime image | verified (read) |
| Gate (direct) | none. `tests/keluaran-csp.test.mjs` reads built HTML for inline style and script and external origins; `bun run audit:konten` reads the build for SEO, links and leaked message keys; neither looks for the token or a bearer string | verified (absence; grep for the token prefix over `scripts/` finds nothing) |
| Gap K | **No gate scans `dist/client/` for the build token.** The token has a recognisable shape (`awcmsm_` prefix, see `src/lib/awcms/tenant.ts` and the sample in `tests/identitas-situs.test.mjs`). A component that interpolates it, or a `PUBLIC_`-prefixed alias, would ship it and every gate would stay green | verified |
| Gap L | Nothing refuses a `PUBLIC_AWCMS_*` variable or an `import.meta.env.PUBLIC_*` read of an `AWCMS_*` name. `grep` finds no `PUBLIC_` in `src/` today | verified (grep) |
| Gap M | Non-secret but sensitive: the token reaches `astro build` through the environment and the `awcms` base URL may be shown in build logs. Out of scope for a gate here | assumed |
| Fixture | Reuse `tests/keluaran-csp.test.mjs`, which already skips itself without a build and already walks every `dist/client/**/*.html`: add one assertion that no page and no `.js` or `.json` file matches `awcmsm_[0-9a-f]+_` or the word `Bearer` followed by a space, with a red case that writes a fake file into a temporary output directory. Add one source test, in `tests/tanpa-backend.test.mjs` or `tests/peran-situs.test.mjs`, refusing `PUBLIC_` followed by `AWCMS_` in `src/`, `astro.config.mjs` and `.env.example` | proposed |

### R5. Contract drift

| Item | Content | Status |
| --- | --- | --- |
| Gate | `tests/kontrak-awcms.test.mjs`: the called-surface set is fixed in both directions against the marked table in both skill files; no promised surface may also be called; tenant from token; traversal, publish predicate, ordering, media and taxonomy behaviours against hand-written `fetch` fakes | verified |
| Refuses | a fourteenth surface, a stale table row, a ghost promise; and the behaviours listed. A field renamed upstream is **not** refused | verified |
| Gap N | **No test compares the consumer's fixtures with the upstream OpenAPI schemas** (G-01 in #187). Decided on 2026-11-20 to live on the `awcms` side as pinned fixtures consumed here; the consumer issue [#194](https://github.com/ahliweb/awcms-astro/issues/194) is **open** at this research, waiting for Gate 9 and the package | verified (open state read with `gh`); the `awcms` decision is a cross-repo claim, see section 6 |
| Gap O | Failure statuses of the HTTP client other than timeout and bad configuration are untested (G-02, G-03 in #187) | verified (carried from #187; not re-run) |
| Gap P | The `awcms` AsyncAPI contract named in the issue's dependency line was **not located or read** during this research. No claim is made about it | not verified at takeover |
| Fixture | No new fixture here. Drift is the one risk where the existing candidate (#194) is the right answer; this document only records that it remains the largest open gap and must not be duplicated by a hand-copied schema | deferred to #194 |

### Summary of the five

| Risk | Existing gate | Gap | Class of gap |
| --- | --- | --- | --- |
| R1 undeclared SSR | peran-situs | A, B, C, D | one structural (A), three regex shape |
| R2 database or domain logic | tanpa-backend | E, G | structural (runtime-built-in APIs, `server/` unscanned) |
| R3 SYSTEM admin | peran-situs, kosakata-news | H, I, J | by design or not gateable here, one small (J) |
| R4 secret in static output | none direct | K, L | structural |
| R5 contract drift | kontrak-awcms | N, O, P | tracked (#194) |

## 4. Modularity references (concepts only)

The references are used for vocabulary and for one question each. No text, code or dependency is copied or admitted. Publisher pages for three of them refused automated access (HTTP 403), so for those the title, authors, venue and year were read from the open Crossref metadata record instead, and the full text was **not read**.

| Reference | What was checked | Status at takeover | Concept used |
| --- | --- | --- | --- |
| Parnas, "On the criteria to be used in decomposing systems into modules", Communications of the ACM, 1972 ([DOI](https://doi.org/10.1145/361598.361623)) | metadata via Crossref only; the ACM page returned 403 | metadata verified; **full text not verified at takeover** | decompose by the decision a module hides, not by processing steps. Here: the unit that hides "who is the authority over data" is the `awcms` module (ADR-0038), and this repo hides only presentation |
| Al-Qora'n and Al-Said Ahmad, "Modular Monolith Architecture in Cloud Environments: A Systematic Literature Review", Future Internet, 2025 ([DOI](https://doi.org/10.3390/fi17110496)) | metadata and abstract via Crossref; the MDPI page returned 403 | metadata and abstract verified; **full text not verified at takeover** | the review reports inconsistent terminology, weak tool support and limited empirical benchmarking for modular monoliths, so any boundary claim here is local evidence, not a literature finding |
| Fritzsch et al., "Developing a Framework for the Quality-Driven Migration to Microservices: A Multi-Method Design Science Study", Software: Practice and Experience, 2026 ([DOI](https://doi.org/10.1002/spe.70062)) | metadata and abstract via Crossref; the Wiley page returned 403 | metadata and abstract verified; **full text not verified at takeover** | its subject is migration from a monolith to services. It supports only a weak, indirect point: moving an authority across a boundary is a quality-driven decision with measures, which is how ADR-0014 treats the BFF. It is not evidence about this repo's static design |
| Spring Modulith reference, "Verifying application module structure" ([page](https://docs.spring.io/spring-modulith/reference/verification.html)) | page read; summarised only | verified as a concept example | a boundary can be checked by a programmatic verification (no cycles, access only to a module's API, explicitly allowed dependencies) that throws on violation and is normally run from a test suite. That is the same shape as this repo's guard tests; it is an example of the concept, **not** a tool to adopt, and nothing from it is admitted |
| ISO/IEC 25010 ([catalogue page](https://www.iso.org/standard/78176.html)) | the page returned 403 when fetched; link corrected 2026-12-02 (the old one, 90219, is ISO/IEC/IEEE 12207:2026) | **edition 2023 reported by a web search result titled the page; page body not read** | the standard is only named as the family of quality characteristics (maintainability and modularity among them) that "architecture fitness" is measured against. No standard text is reproduced |

What follows from the references, deliberately modest: the boundary is a design decision (Parnas), checked mechanically at build or test time (Spring Modulith as an example of shape), and the evidence base for modular-monolith claims in general is thin (the review). None of this changes a rule; it only supports keeping each guard small, named and local.

## 5. Targeted gap proposals and candidate implementation issues

Proposals only. **No issue is opened by this document.** Per the repo workflow an implementation issue is opened after review of this document and Gate 9. Each candidate is atomic, reuses an existing test file and adds no dependency. Sizes use the repo's S, M scale.

| # | Candidate title | Closes | Acceptance (short) | Size |
| --- | --- | --- | --- | --- |
| C1 | test: assert `output: "static"` in `astro.config.mjs` | A | a test in `tests/peran-situs.test.mjs` reads the config with comments stripped and fails on any other `output`; red case via an inline string | S |
| C2 | test: harden the on-demand detector (forms and extensions) | B, C | the detector is a pure function with red cases for `export let`, `export { as prerender }` and a `.mjs` route; the decision on `.js`, `.md`, `.mdx` and `.html` is recorded after a one-off `astro build` check | S |
| C3 | test: refuse runtime built-in database and cache APIs | E, G | one scan of `src`, `scripts` and `server` for `bun:sqlite`, `Bun.sql`, `Bun.redis`, `Bun.S3Client`, `node:sqlite`; red cases inline; `AGENTS.md` and ADR-0038 wording unchanged | S |
| C4 | test: no build token or `PUBLIC_` alias in the output | K, L | an assertion in `tests/keluaran-csp.test.mjs` over `dist/client/`, skipping with the existing message when there is no build, and a source check for `PUBLIC_` plus `AWCMS_` | S |
| C5 | test: admin prefix may not shadow `awcms` vocabulary | J | `periksaPrefiksAdmin` with red cases for `/admin` | S |
| C6 | docs: correct the "exactly three" and "Proposed" statements | D-01, D-03, D-04 (section 7) | `AGENTS.md`, `AGENTS.id.md`, `permukaan-admin-user`, `checklist-repo-baru` and their mirrors say thirteen and Accepted | S |
| C7 | existing: consume the `awcms` fixture package | N | [#194](https://github.com/ahliweb/awcms-astro/issues/194), already open; waits for Gate 9 and the package | M |

Order and dependencies: C1 to C5 are independent of each other but all touch the same two or three test files, so they should be done in series to avoid merge conflicts. C6 edits `AGENTS.md` and so belongs in its own change after the open documentation work. C7 is unchanged and independent.

Not proposed, on purpose: a new scanner, a dependency-graph tool, a framework for architecture tests, or any BFF code. The issue's own acceptance says to reuse existing checks rather than add a redundant tool, and the five gaps above are all closable inside the existing test files.

## 6. Cross-repo statements and their ownership

These statements describe the `awcms` repository, which this repo cannot edit or fully verify. Each is marked as belonging to that repo. The ADR numbers below are `awcms` ADRs unless stated otherwise.

- `awcms` ADR-0045 (system of record and the BFF idea), ADR-0065 (the consumer contract is frozen), ADR-0070 (family roles, with ADR-0034 of this repo as its counterpart), ADR-0012 (module admission) and ADR-0156 (development flow v2) exist as files in the `awcms` repository at the time of writing; existence was confirmed from the directory listing of its `docs/adr/`, the content was **not re-read**.
- `awcms` ADR-0167 (contract-derived fixtures and two-sided conformance checks) also exists there as a file. Its decision as summarised in this repo's #187 inventory is carried over, **not re-verified at takeover**.
- The `awcms` issue that the inventory names for the fixture package (awcms#1379): read with `gh` during this research, the `awcms` issue numbered 1379 is titled "[F0/92] riset: rancang mock OpenAPI dan uji kontrak dua arah" and is closed, which does not obviously match a generator-and-fixture-package issue. The cross-reference in the inventory should be rechecked before anyone relies on it. This is recorded as an uncertainty, not as an error.
- Whether `awcms` default-deny authorisation actually refuses every operation a USER admin button might call is outside this repo's reach and is **not verified**.

## 7. Documentation drift found (not fixed here)

Fixing these edits shared documents that this task must not touch, so they are listed only.

| ID | Statement | Reality at the pinned commit |
| --- | --- | --- |
| D-01 (open since #187) | `AGENTS.md` (Definition of Done), `docs/awcms-astro/permukaan-admin-user.md` and mirrors say the gate hardens the surfaces to "exactly three" | `tests/kontrak-awcms.test.mjs` hardens thirteen |
| D-03 (open since #187) | `docs/awcms-astro/checklist-repo-baru.md` says "exactly three" | same |
| D-04 (new) | `AGENTS.md` ("The mandatory workflow") and `checklist-repo-baru.md` call ADR-0057 "Proposed" | the ADR itself records Accepted on 20 November 2026 |

The task brief for this research used the figure "three"; that figure comes from D-01.

## 8. What was run and what was not

| Step | Result |
| --- | --- |
| `git rev-parse HEAD` in the work tree | `a25a5a4558bfb16710a0ac17a9805f1bbc5c2a8d` |
| File counts and `grep` over `src/`, `scripts/`, `server/`, `tests/` | as stated in sections 2 and 3 |
| Sample strings through the two detector regular expressions | `export let`, `export { as prerender }`, `!true` unmatched; `fetch(u,{method})`, `method: verb`, `<form method="post">`, `navigator.sendBeacon`, `xhr.open("POST")` and a quoted `"method"` key unmatched by the write-path regular expression (all returned zero matches) |
| `gh issue view` for #216, #136, #194 and `awcms` issue 1379; `gh api` listing of `awcms` `docs/adr/` | as stated |
| Reference pages | table in section 4 |
| `bun test` over the four guard tests | **not completed**: the local CI queue was held by another session and the run was stopped by the executor after more than three minutes of waiting, on the orchestrator's instruction; no result exists. The guard behaviour above is from reading the code, not from a fresh run |
| `bun run audit:translation`, `bun run audit:dokumen`, `bun run audit:rilis` | **not run locally** for the same reason; the pull request's CI is the proof |
| `bun run build`, `audit:konten`, axe, real `awcms` | not run; not needed for a documentation-only change |

Further risks to the conclusions: the regular-expression findings concern only the cases tried; the Bun built-in API claim depends on the pinned Bun version; and the verification of upstream statements is limited as section 6 says.

## Changelog

- v1.0.1 (2026-12-02): ISO/IEC 25010 catalogue link corrected; the old link (90219) pointed to ISO/IEC/IEEE 12207:2026.
- v1.0.0 (2026-11-29): first version from issue #216; evidence matrix, risk table with proposed fixtures, reference register, candidate issues and drift list; Indonesian mirror.
