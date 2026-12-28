🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](README.id.md)

# Architecture Decision Records

A record of decisions and the reasoning behind them. Written so the same
proposal does not come back six months later with nobody remembering why it was
turned down the first time.

A change needs an ADR when it:

- changes the shape of the output (static ↔ server, route structure);
- changes the security posture (CSP, headers, allowed origins);
- adds a runtime dependency or a third-party service;
- changes where content or assets come from;
- reverses one of the decisions below.

What does **not** need an ADR: editing page copy, adding a section, adjusting
styling, adding tests.

| # | Decision | Status |
| --- | --- | --- |
| [0014](0014-rendering-campuran-dan-bff-portal.md) | Mixed rendering (static-by-default + declared on-demand routes) and the marketplace portal BFF | Accepted |
| [0015](0015-runtime-bun-menutup-divergence-keluarga.md) | Bun runtime, closing the runtime divergence from the AWCMS family | Accepted |
| [0016](0016-penyajian-bun-di-belakang-traefik-tanpa-nginx.md) | Served by Bun behind Traefik/Coolify; nginx dropped | Accepted |
| [0017](0017-peran-admin-owner-internal.md) | This repo carries the OWNER/INTERNAL admin pages | Superseded by [ADR-0020](0020-layar-admin-kembali-ke-awcms.md) |
| [0018](0018-kontrak-build-token-mesin-dan-traversal-konten.md) | Build contract against `awcms`: tenant from the machine token, cursor traversal, translation gate | Accepted |
| [0019](0019-csp-ketat-dikirim-penyaji.md) | Strict CSP sent by the server; scripts no longer live inside the HTML | Accepted |
| [0020](0020-layar-admin-kembali-ke-awcms.md) | Admin screens return to `awcms`; this repo is purely public + BFF — **narrowed** by [ADR-0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) to SYSTEM admin screens only | Accepted |
| [0021](0021-tahan-pengembangan-menunggu-fondasi-awcms.md) | Development of this repo held until the `awcms` foundation is finished | Superseded by [ADR-0027](0027-penahanan-adr-0021-selesai.md) |
| [0022](0022-situs-menerbitkan-tenant-default-awcms.md) | This site publishes the `awcms` DEFAULT (owner) tenant | Accepted |
| [0023](0023-penahanan-dipersempit-pekerjaan-tanpa-awcms.md) | The ADR-0021 hold is narrowed: work that does not need `awcms` may land | Accepted |
| [0024](0024-seni-lokal-di-src-assets.md) | Local artwork in `src/assets/`, resolved to URLs by `import.meta.glob` | Accepted |
| [0025](0025-gambar-artikel-dari-media-awcms.md) | Article images from `awcms` media: resolved once per build, with an `img-src` that is asked for | Accepted |
| [0026](0026-kartu-share-per-artikel-dari-media-awcms.md) | Per-article share cards from `awcms` media, with the metadata travelling alongside | Accepted |
| [0027](0027-penahanan-adr-0021-selesai.md) | The ADR-0021 hold is over: both of its own indicators are met | Accepted |
| [0028](0028-jangkar-standar-performa-dan-keamanan.md) | Performance and security posture anchored to standards that are named (OWASP, ISO 27001, SSDF, Core Web Vitals) | Accepted |
| [0029](0029-hsts-digerbangi-produksi-tanpa-includesubdomains.md) | HSTS sent by the server, gated to production, without `includeSubDomains` | Accepted |
| [0030](0030-aturan-tertulis-mendapat-pemeriksanya.md) | Four already-written rules get their checkers; the supply chain is pinned to SHAs and digests | Accepted |
| [0031](0031-sbom-cyclonedx-dari-lockfile-pada-rilis.md) | A CycloneDX SBOM derived from `bun.lock` on every release, deterministic and with no new dependency | Accepted |
| [0032](0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) | The last two ADR-0028 gaps closed: CodeQL with its coverage counted and stated, and lab CWV conditioned on a content source | Accepted |
| [0033](0033-seksi-berita-urutan-dari-tanggal-dan-dua-tanggal-yang-terpisah.md) | News sections: ordering from `publishedAt`, the `awcms` published predicate mirrored, and `datePublished`/`dateModified` no longer folded into one | Accepted |
| [0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) | Public as the primary function; USER admin only when declared, main admin (`owner`) never | Accepted |
| [0035](0035-feed-atom-per-seksi-berita-dan-gerbang-atas-xml.md) | An Atom feed per news section, and a gate over EVERY `.xml` in the output | Accepted |
| [0036](0036-news-adalah-kosakata-repo-ini-dan-sebuah-tab-yang-memikulnya.md) | `/news/` is this repo's URL vocabulary and `/blog/` is `awcms`'s; its form is a tab named `news` declaring `urutanSeksi: "terbaru"`, not a new route family | Accepted |
| [0037](0037-pin-typescript-6-adalah-syarat-hidupnya-gerbang-astro-check.md) | Pinning TypeScript 6.x is what keeps the `astro check` gate alive; raising it is a family-level decision, and its gate lands with it | Accepted |
| [0038](0038-kebutuhan-backend-menjadi-modul-di-awcms.md) | The unit of a backend need is a MODULE in `awcms`; this repo reads and does not write, and all four of its limits are gated | Accepted |
| [0039](0039-english-is-the-source-language.md) | English is the source language at the bare path, Indonesian its mirror at `<name>.id.md`; a shrink-only ledger, and three gates that had to move first | Accepted |
| [0040](0040-changeset-menyatakan-bump-semver.md) | A changeset declares its own `bump`, and the release derives `vX.Y.Z` from the largest one waiting; strict parsing ends the tag that read `v0.2.NaN` | Accepted |
| [0041](0041-locale-stays-at-the-root-and-two-vary-names-are-refused.md) | The default locale keeps the ROOT — `awcms` ADR-0098's prefix is not adopted, because a static build has nothing for a shared cache to get wrong; what IS imported is its refusal of `Vary: Cookie` and `Vary: Accept-Language`, and `/blog/**` finally gets the checker ADR-0036 never had | Accepted |
| [0042](0042-a-byline-is-the-first-per-person-data-this-template-publishes.md) | A byline is rendered on all three surfaces that name an author, absent stays absent rather than falling back to the publisher name, the `Person` node carries a name and nothing else, and the "zero per-person data" property three documents stated is retired for the obligation behind it | Accepted |
| [0043](0043-the-readers-browser-calls-awcms-and-nothing-else-changes.md) | The reader's browser calls `awcms` search directly — no headers, no credentials, tenant from the `Origin`; the snippet never becomes HTML and no markup is assembled in JavaScript; a facet value with no readable label renders no chip; `connect-src` travels the same road `img-src` already travels | Accepted |
| [0044](0044-what-a-page-view-may-cost-a-reader.md) | A site may call the visitor beacon only when it declares it, and always WITHOUT credentials — so the `awcms_visitor_key` cookie is never stored, "no analytics that bind an identity" survives word for word, and there is nothing to put a consent banner in front of | Accepted |
| [0045](0045-a-section-comes-from-the-cms-vocabulary-not-from-a-sidecar-only-we-write.md) | An article's section is resolved from the tenant's taxonomy, with `contentJson.awcmsAstro` kept as an explicit override — because that sidecar is written by ONE migration CLI and by no authoring path, so every article an editor wrote in awcms was dropped from the build with nothing failing | Accepted |
| [0046](0046-a-video-embed-is-refused-here-and-that-is-a-divergence-not-an-omission.md) | A video embed is refused here on every deployment with no switch — `awcms` ADR-0110 gives its operator a `frame-src` origin, this template's operator is the organisation that owns the domain, and an unrecorded difference reads as one side not having got to it yet | Accepted |
| [0047](0047-this-origin-answers-its-own-content-redirects-and-the-edge-keeps-the-rest.md) | This origin answers its own CONTENT redirects — a renamed slug, a merged section — from a gated exact-path map, while the edge keeps protocol/host normalisation and legacy-domain migration; until now `server/penyaji.mjs` contained zero occurrences of `301`, and awcms ADR-0114 measured 67 rules against it that all 404'd | Accepted |
| [0048](0048-a-release-is-cut-when-the-backlog-crosses-a-bound.md) | A release is due when the waiting backlog crosses a bound — at most 12 changesets, the oldest at most 14 days — checked by `audit:rilis` and not by memory; ADR-0040 moved "how big" to the author and left "when" to whoever remembered, and thirty changesets then waited twenty days behind `v0.2.0` with every gate green | Accepted |
| [0049](0049-a-reader-may-subscribe-and-the-first-write-from-a-strangers-browser.md) | A site may publish a newsletter by declaring `SITE_NEWSLETTER`, turning on the footer form and the two token pages together — and it is the FIRST call in this repo that writes from a stranger's browser. The token is posted on a CLICK and never on page load, because a mail-client link scanner would otherwise record consent no human gave; `/newsletter/confirm` and `/newsletter/unsubscribe` are awcms's paths, not this repo's to rename; the neutral answer is rendered as-is on all three surfaces | Accepted |
| [0050](0050-bun-is-this-repos-only-runtime-and-a-gate-finally-says-so.md) | Bun is this repo's only runtime — already true in `package.json` scripts, CI, `Dockerfile`, and `server/penyaji.mjs`'s shebang, and until now unguarded; `tests/runtime-bun.test.mjs` gates its absence end to end, while `node:*` built-ins (Bun's own implementation) and `@astrojs/node`/`compression` (both executed BY Bun, kept for URL-path resolution and Brotli negotiation) are named as deliberate keeps, not omissions | Accepted |
| [0051](0051-a-knowledge-tree-points-at-the-code-and-owns-none-of-it.md) | A Graphify + Obsidian knowledge tree, ported from a sibling consumer product repo's design and diverging from it where its shape does not fit here — `knowledge/generated/` gitignored rather than tracked, bounded content staleness at `MAX_STALE_FILES = 40`, exactly three `knowledge:*` scripts with no redundant `knowledge:graph:check`, and `knowledge/**` written in English with no `.id.md` mirror | Accepted |
| [0052](0052-github-releases-are-part-of-this-repos-release-convention.md) | GitHub Releases ARE this repo's release convention, not an optional extra — seven exist, created by hand, and once drifted three versions behind the tags with every gate green; `scripts/rilis.mjs` now prints (never runs) the `gh release create` command, and `audit:rilis` gains a fourth, network-dependent, fail-closed check that every remote tag has a matching Release | Accepted |
| [0053](0053-main-is-fenced-by-a-ruleset-that-no-gate-can-see.md) | `main` is fenced by a repository ruleset (`main-protection`: no deletion, no force push, pull request required with 0 approvals, strict required checks `Check`, `Build`, `Analyze (javascript-typescript)`, no bypass actor) — and no gate in this repo can detect it being removed, so it is verified manually; tags are not covered, and `Build` is not an independent fence | Accepted |
| [0054](0054-html-gets-a-shared-cache-lifetime-and-every-deploy-purges-the-cdn.md) | HTML gets a shared-cache lifetime (`s-maxage=300`, browsers still revalidate with `max-age=0`) and every deploy purges the CDN by hostname — amends [ADR-0016](0016-penyajian-bun-di-belakang-traefik-tanpa-nginx.md) decision 5; `/_astro/` stays `immutable`, a missing credential warns and `s-maxage` bounds staleness | Accepted |
| [0055](0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.md) | Reading preferences are a native same-origin panel (text size, contrast, monochrome, dyslexia-friendly text, link emphasis, reduced motion; `localStorage` key `awcms-a11y`, `data-a11y-*` attributes on `<html>`), not a third-party overlay widget — no server, no tracking, CSP unchanged; OS preferences are the default and the reader may override them; the asset budget moves (script 13,000 → 18,500 B, total 40,000 → 53,700 B); browser tests and real-user testing are follow-ups | Accepted |
| [0056](0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.md) | Accessibility is gated by axe-core in a real Chromium (Playwright) against the production build and a stand-in `awcms`, in the `check` job; tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`; every public page kind, both themes, each reading-preferences mode and the open panel; any violation fails, no exclusions; specs live in `e2e/` outside `bun test`; Playwright 1.65.0 and `@axe-core/playwright` 4.14.0 pinned — closes follow-up 1 of [ADR-0055](0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.md) | Accepted |
| [0057](0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.md) | "`awcms` first" orders ownership and contract, not code: three gates (design readiness, build against a generated mock, integration and release) so a mock never substitutes for the real backend; clarifies ADR-0034 §4 and ADR-0038 without changing a norm | Accepted |
| [0058](0058-editorial-neutralisation-of-entity-names-meaning-unchanged.md) | Editorial neutralisation of entity names in accepted ADRs: names are read as categories, only link targets were edited, no decision changes | Accepted |
| [0059](0059-opengrep-replaces-codeql-with-copied-rules-and-a-shrink-only-baseline.md) | OpenGrep replaces CodeQL as the static-analysis engine (copied rules at a pinned commit, a baseline that only shrinks, gitleaks over a commit range, required check renamed to `keamanan / sast-rahasia-dependensi`) — supersedes [ADR-0032](0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) §A | Accepted |
| [0060](0060-the-security-leg-gains-the-l1-per-ecosystem-layer-and-a-betterleaks-pilot.md) | The security leg of [ADR-0059](0059-opengrep-replaces-codeql-with-copied-rules-and-a-shrink-only-baseline.md) gains the L1 per-ecosystem layer of the internal cross-portfolio standard (DL-122): pinned checkers (OSV-Scanner offline, zizmor, actionlint, hadolint, ShellCheck) copied into `tools/ci/l1/` and run inside the same required job, OpenGrep now cosign-verified, a baseline that only shrinks and dated exceptions of 7, 30 and 90 days (neither file created at adoption), plus an informational Betterleaks pilot as a separate non-required job with active validation off; depends on the ADR-0059 pull request merging first | Accepted |
| [0061](0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md) | Product work here follows development flow v2.1.0, kept in `awcms`, and the skill `aw-ai-quality-review` is mandatory for a change to an interface, public copy or a visual spec, with a Delivery record in the pull request that a human reads and no gate checks | Accepted |
| [0062](0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.md) | Public pages aim for OWASP ASVS 4.0.3 level 1, and pages that ask people to sign in aim for level 2; the standards document draws the data flows with their trust boundaries, and its gap 12 says that nobody has checked level 1 in full | Accepted |
| [0063](0063-the-npm-registry-is-only-a-reference-and-bun-pins-follow-the-latest-stable-release.md) | The npm registry is only a reference for package versions, requirements and files; Node.js and npm are never installed or run; Bun pins follow the latest stable release together, and the `engines.bun` floor is not a pin | Accepted |

> **Why the numbering starts at 0014.** The ADRs in this repo continue the
> sequence of the reference repo whose identity was released in
> [#11](https://github.com/ahliweb/awcms-astro/pull/11); decisions 0001–0013
> belong to that repo, not this one.
>
> **And this table once listed six decisions, not one of which existed here.**
> The file landed alongside ADR-0014/0015 (commit `52baf90`) with the reference
> repo's table still inside it, and then nine ADRs landed without a single one
> being recorded — `git log --diff-filter=A -- docs/adr/` shows all six of those
> files never existed, so every one of their links was dead from day one. One of
> its rows, "One language, no i18n engine", even **contradicted the code here**:
> this repo serves two locales through PO catalogues. A wrong index is worse
> than no index, because it reads as a list of decisions that are in force.
>
> **This table is now GUARDED.** `bun run audit:dokumen` requires it complete in
> both directions — every ADR in this directory recorded, every row pointing at a
> file that exists — and requires the Status column to agree with
> `- **Status:**` in the file itself. It runs in the CI `check` job, with no
> build and no network.
>
> **And the same requirement covers the Indonesian mirror of this index** since
> [ADR-0039](0039-english-is-the-source-language.md). The translation hash keeps
> a mirror the same AGE as its source; it does not keep it CORRECT against the
> contents of this directory — so a mirror one decision short would pass with a
> matching hash. For the same reason the Status column accepts either language:
> the question is whether the table agrees with its ADR file, not what language
> the table is written in.
>
> Before that, nothing checked it: `bun run audit:konten` reads links in the
> **build output**, and markdown is never built. The gate was held back for a
> while by [ADR-0021](0021-tahan-pengembangan-menunggu-fondasi-awcms.md), then
> landed once [ADR-0023](0023-penahanan-dipersempit-pekerjaan-tanpa-awcms.md)
> narrowed that hold to work which genuinely needs `awcms`.
