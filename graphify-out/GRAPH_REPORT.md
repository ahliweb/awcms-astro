# Graph Report - .  (2026-12-22)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1952 nodes · 3740 edges · 122 communities (105 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 70 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87a326ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- opengrep-scan.ts
- penyaji.mjs
- rilis.mjs
- portable-text.ts
- audit-konten.mjs
- site.ts
- AGENTS.md working contract
- aksesibilitas.test.mjs
- audit-dokumen.mjs
- client.ts
- ADR-0049 — A reader may subscribe, and it is the first WRITE from a stranger's browser
- arsip-taksonomi.ts
- content.ts
- po.ts
- navigasi.ts
- pasang-bandit-phpstan.ts
- verifikasi-tanda-tangan.test.ts
- awcms-tiruan.mjs
- ArtikelLayout.astro
- awcms-astro-performa-keamanan skill
- scripts
- BaseLayout.astro
- schema.ts
- pencarian.ts
- jalankan-l1.ts
- ADR-0052 GitHub Releases are release convention
- TabIndex.astro
- cek-lockfile.mjs
- audit-graf.mjs
- knowledge-obsidian-export.mjs
- jalankan-l1.test.ts
- pasang-alat-l1.ts
- osv-basis-data.ts
- pengecualian.ts
- bun
- article-images.ts
- ADR-0018 — The build contract against awcms
- feed-seksi.ts
- newsletter.ts
- docs-i18n-checks.mjs
- ADR-0040 — A changeset declares its own semver bump
- docs-i18n-stamp.mjs
- knowledge-graph-label.mjs
- cmdScan
- jalankanLinter
- dependencies
- audit-aset.mjs
- audit-serapan.mjs
- package.json
- knowledge-graph-label.test.mjs
- kontrak-awcms.test.mjs
- ADR-0019 — A strict CSP sent by the server
- ADR index (Architecture Decision Records)
- ADR-0033 — News sections order by date; two dates separated
- beacon.ts
- aksesibilitas-halaman.test.mjs
- audit-graf.test.mjs
- Strict Content-Security-Policy sent by penyaji.mjs
- Checklist: starting a new site on awcms-astro
- check-docs-translation.mjs
- audit-rilis.test.mjs
- tanpa-backend.test.mjs
- knowledge-obsidian-export.test.mjs
- Portal BFF: route map, UI porting, components
- awcms backend (system of record)
- ADR-0039
- audit-dokumen.test.mjs
- Knowledge tree README (graphify workflow)
- Governance
- l1.test.ts
- betterleaks-pilot.ts
- USER admin surface (permukaanAdmin, planned)
- versi-toolchain.test.mjs
- TypeScript ^6 pin
- What counts as backend: stores, decides permissions, runs business rules, cross-tenant, or serves others
- UI, data and consumer-contract inventory
- Favicon Brand Mark (Traffic Light App Icon)
- audit-serapan.test.mjs
- knowledge-graph-update.mjs
- devDependencies
- runtime-bun.test.mjs
- Bun as runtime and package manager
- Bun version pinned in places that must move together
- ADR-0017 — This repo carries the OWNER/INTERNAL admin pages
- Reading preferences panel (native, same-origin)
- Boundary is WHAT IS MANAGED, not who uses it
- Accessibility and SEO index
- awcms-astro Performance and Security Standard
- overrides
- compilerOptions
- reporter.mjs
- audit-aset.test.mjs
- A template's operator is not a deployment's operator — a flag would arrive pre-wired
- LocalizedArticle adapter contract (content.ts)
- Portal experience layer architecture
- kotak-cari.test.mjs
- Artwork resolved by import.meta.glob with query ?url
- Security index
- diffManifestStaleness
- Security Policy
- A site DECLARES the beacon; the template ships it off by default
- Exact paths, never patterns; locale prefixes written out explicitly
- awcms identity model facts to imitate (groups, MFA, tenant selection, lockout)
- robots.txt.ts
- keluaran-csp.test.mjs
- awcms-astro Project Skills Catalogue
- Family divergence `public-locale-url-shape` requested of awcms
- Non-deterministic community detection (92/90/91)
- Dependabot package-ecosystem bun
- Rule 4 Has No Checker Here
- A Skill Is FOLLOWED, a Document Is Doubted
- Kerentanan keamanan lewat GitHub Security Advisory, bukan issue publik
- Konten situs tinggal di instans awcms, bukan di repo template
- PR Definition of Done Checklist
- Lab Core Web Vitals via Lighthouse CI, conditioned on a content source
- Content-Type for feeds set by penyaji.mjs
- *.id.md excluded from the knowledge graph so concepts are not entered twice
- The declaration must be refused when rawIpEnabled is on — stated, not gateable from here
- Entri ignore typescript >=7

## God Nodes (most connected - your core abstractions)
1. `t()` - 33 edges
2. `bun` - 29 edges
3. `scripts` - 29 edges
4. `getArticles()` - 26 edges
5. `arsipUntuk()` - 21 edges
6. `localePath()` - 21 edges
7. `AGENTS.md working contract` - 21 edges
8. `pasangAlat()` - 21 edges
9. `siteConfig` - 19 edges
10. `cmdScan()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Defect Classes That Do Not Fail a Build` --semantically_similar_to--> `Support`  [INFERRED] [semantically similar]
  .github/PULL_REQUEST_TEMPLATE.md → SUPPORT.md
- `Gate-count table drift incident` --semantically_similar_to--> `Practice overruled the written decision`  [INFERRED] [semantically similar]
  knowledge/curated/lessons-learned.md → docs/adr/0052-github-releases-are-part-of-this-repos-release-convention.md
- `output: static is a premise, not a default` --semantically_similar_to--> `Stack: Astro 7 static, Bun, no UI framework, PO i18n`  [INFERRED] [semantically similar]
  knowledge/curated/rendering-index.md → docs/awcms-astro/standar-teknis.md
- `susunMenu()` --indirect_call--> `item()`  [INFERRED]
  src/lib/menu.ts → tests/menu-widget.test.mjs
- `jalankan()` --references--> `bun`  [EXTRACTED]
  tests/audit-konten.test.mjs → package.json

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CI gate suite over repo and build output** — _github_workflows_ci, concept_audit_gates_suite, concept_a11y_axe_gate, concept_build_conditioned_on_awcms_api_url [INFERRED 0.85]
- **Role boundary: public primary, USER admin declared, owner refused, backend as awcms module** — concept_permukaan_admin_user_admin, concept_owner_refused_gate, concept_backend_need_becomes_awcms_module, docs_adr_0020_layar_admin_kembali_ke_awcms [EXTRACTED 1.00]
- **Serving stack: Bun penyaji, CSP, HSTS/cache, Traefik** — concept_penyaji_headers_csp, concept_strict_csp_no_inline, concept_traefik_not_static_server, concept_astrojs_node_adapter_standalone, concept_html_shared_cache_cdn_purge [EXTRACTED 1.00]
- **awcms-first three-gate model across ADR and guides** — docs_adr_0057_awcms_first_orders_ownership_and_contract_not_code_and_three_gates_separate_design_mock_and_release, docs_awcms_astro_permukaan_admin_user, docs_awcms_astro_checklist_repo_baru [EXTRACTED 1.00]
- **Accessibility chain: reading panel, axe gate, stand-in fixture** — docs_adr_0055_reading_preferences_are_a_native_same_origin_panel_not_an_overlay_widget_reading_preferences_panel, docs_adr_0056_accessibility_is_gated_by_axe_in_a_real_browser_with_no_exceptions_axe_gate, docs_adr_0056_accessibility_is_gated_by_axe_in_a_real_browser_with_no_exceptions_standin_awcms_fixture [EXTRACTED 1.00]
- **Marketplace portal BFF blueprint** — docs_awcms_astro_portal_bff_01_arsitektur_experience, docs_awcms_astro_portal_bff_02_kontrak_bff, docs_adr_0014_rendering_campuran_dan_bff_portal [EXTRACTED 1.00]
- **Marketplace portal BFF planning document set** — docs_awcms_astro_portal_bff_readme, docs_awcms_astro_portal_bff_03_peta_rute_dan_ui, docs_awcms_astro_portal_bff_04_kesiapan [EXTRACTED 1.00]
- **Static-by-default rendering with two declared authenticated surfaces** — knowledge_curated_rendering_index_static_output_premise, knowledge_curated_rendering_index_two_on_demand_route_classes, user_admin_surface_permukaan_admin, docs_awcms_astro_portal_bff_readme_marketplace_portal_bff [EXTRACTED 1.00]
- **awcms-astro technical, security and design standards** — docs_awcms_astro_standar_teknis, docs_awcms_astro_standar_performa_dan_keamanan, docs_awcms_astro_ui_ux_design_system [INFERRED 0.85]
- **Server-decided security header policy** — claude_skills_awcms_astro_performa_keamanan_skill_penyaji, claude_skills_awcms_astro_performa_keamanan_skill_headers, claude_skills_awcms_astro_performa_keamanan_skill_hsts, claude_skills_awcms_astro_performa_keamanan_skill_csp [EXTRACTED 1.00]
- **Checks required before merging to main** — governance_main_protection [EXTRACTED 1.00]
- **Template-propagation rationale driving governance rules** — governance_defect_travels, governance_new_rule_needs_checker, governance_adr_triggers [INFERRED 0.85]
- **The response-header posture assembled in server/penyaji.mjs** — docs_adr_0019_csp_ketat_dikirim_penyaji_csp_ketat, docs_adr_0029_hsts_digerbangi_produksi_tanpa_includesubdomains_hsts_digerbangi_produksi, docs_adr_0025_gambar_artikel_dari_media_awcms_asal_media_diminta, docs_adr_0035_feed_atom_per_seksi_berita_dan_gerbang_atas_xml_tipe_isi_feed [EXTRACTED 1.00]
- **The green-build / empty-or-wrong-output defect class and its floor gates** — docs_adr_0018_kontrak_build_token_mesin_dan_traversal_konten_cacat_build_hijau_situs_kosong, docs_adr_0018_kontrak_build_token_mesin_dan_traversal_konten_gerbang_terjemahan, docs_adr_0025_gambar_artikel_dari_media_awcms_gerbang_nol_dari_n, docs_adr_0033_seksi_berita_urutan_dari_tanggal_dan_dua_tanggal_yang_terpisah_predikat_terbit_ditiru, docs_adr_0035_feed_atom_per_seksi_berita_dan_gerbang_atas_xml_gerbang_atas_xml [INFERRED 0.85]
- **The development-hold cycle: imposed, narrowed, ended** — docs_adr_0023_penahanan_dipersempit_pekerjaan_tanpa_awcms_uji_ditulis_ulang_jika_awcms_berubah, docs_adr_0027_penahanan_adr_0021_selesai_penahanan_selesai [EXTRACTED 1.00]
- **The reader-browser call class — anonymous calls from a stranger's browser** — docs_adr_0043_the_readers_browser_calls_awcms_and_nothing_else_changes_reader_browser_call_class, docs_adr_0043_the_readers_browser_calls_awcms_and_nothing_else_changes_tenant_from_origin, docs_adr_0044_what_a_page_view_may_cost_a_reader_beacon_without_credentials, docs_adr_0049_a_reader_may_subscribe_and_the_first_write_from_a_strangers_browser_first_write_from_stranger_browser, docs_adr_0044_what_a_page_view_may_cost_a_reader_beacon_must_carry_a_header [EXTRACTED 1.00]

## Communities (122 total, 17 thin omitted)

### Community 0 - "Skrip pemindai OpenGrep dan ujinya"
Cohesion: 0.05
Nodes (83): tulisCatatanVerifikasi(), verifikasiBinerCache(), ambilUpstream(), assertNoAdditions(), bangkitkanManifest(), Baseline, BASELINE_REL, BaselineEntry (+75 more)

### Community 1 - "Penyaji Bun, pengalihan, dan feed Atom"
Cohesion: 0.06
Nodes (52): ADR-0032, ADR-0043, ADR-0098, ASAL_MEDIA, ASAL_PENCARIAN, asalMediaTerkonfigurasi(), asalPencarianTerkonfigurasi(), asalTerkonfigurasi() (+44 more)

### Community 2 - "Skrip rilis dan changeset"
Cohesion: 0.05
Nodes (51): ADR-0119, dated, ADR-0030, ADR-0040, oldest, pending, rawRefsRemote, REPO_SLUG (+43 more)

### Community 3 - "Perender isi artikel dan pengukur skala build"
Cohesion: 0.07
Nodes (50): ADR-0046, ADR-0110, badanSintetis(), hasil, kolom, lebar, postSintetis(), ukur() (+42 more)

### Community 4 - "Gerbang audit konten"
Cohesion: 0.07
Nodes (42): LOCALE_PREFIXES, neutralPath(), serialize(), SITE, ADR-0014, ADR-0035, artikelDiJsonLd(), auditAnggaranGambar() (+34 more)

### Community 5 - "Konfigurasi situs, locale, dan peran situs"
Cohesion: 0.07
Nodes (21): ADR-0017, ADR-0020, ADR-0034, ADR-0036, localeMeta, locales, pencarianAktif, PERAN_DILARANG (+13 more)

### Community 6 - "Kontrak kerja agen dan skill repo"
Cohesion: 0.06
Nodes (54): pelaksana-kompleks agent definition, pelaksana-sederhana agent definition, awcms-astro-gerbang skill (nine gates), awcms-astro-integrasi skill (integration contract), Bug report issue form, Epic issue form, Research issue form, Feature/task issue form (+46 more)

### Community 7 - "Panel aksesibilitas dan uji axe"
Cohesion: 0.07
Nodes (37): ADR-0055, announce(), commit(), render(), applyAttributes(), attributesFor(), AttributeTarget, CHANGE_EVENT (+29 more)

### Community 8 - "Gerbang audit dokumen dan uji lebar 360px"
Cohesion: 0.07
Nodes (38): ADR-0042, ADR-0053, ADR-0059, ADR-0062, antaraPenanda(), auditIndeksAdr(), auditJalurDisebut(), auditKutipanAdr() (+30 more)

### Community 9 - "Klien awcms, tenant, dan purge CDN"
Cohesion: 0.09
Nodes (31): ADR-0022, ADR-0049, ADR-0054, ADR-0090, ADR-0093, API_BASE_BAWAAN, bacaKonfigurasi(), badanPurge() (+23 more)

### Community 10 - "ADR-0049 — A reader may subscribe, and it is the first WRITE from a stranger's browser"
Cohesion: 0.05
Nodes (40): ADR-0036 — /news/ is this repo's vocabulary, and a tab that carries it, kosakata-news gate: a tab slugged `news` must declare urutanSeksi "terbaru", `news` is a tab slug a site chooses, not a reserved word, No category/tag taxonomy in this repo — archives deliberately do not follow, URL vocabulary split: /news/ here, /blog/ in awcms, ADR-0041 — The default locale stays at the ROOT, and two `Vary` names are refused, A tab, admin prefix or route claiming `/blog` is refused — ADR-0036's ungated half, The default locale keeps the root because a static build has no negotiation (+32 more)

### Community 11 - "Arsip taksonomi dan paginasi"
Cohesion: 0.08
Nodes (37): ADR-0104, labelSeksi(), artikelPerFeed, artikelPerHalaman, SEGMEN_HALAMAN, SEGMEN_KATEGORI, SEGMEN_TAG, tabBentrokSegmen() (+29 more)

### Community 12 - "Pembacaan konten dan taksonomi"
Cohesion: 0.08
Nodes (37): ADR-0024, ADR-0114, resolveObjekMedia(), resetTaksonomiCacheForTests(), assertFeedReturnedFullRows(), assertTranslationsArePairable(), AwcmsAstroBlock, AwcmsBlogPost (+29 more)

### Community 13 - "Katalog PO dan komponen halaman"
Cohesion: 0.06
Nodes (27): breadcrumbSchema, fullItems, locale, locale, locale, locale, jalurArsip(), jalur (+19 more)

### Community 14 - "Navigasi, menu, dan widget awcms"
Cohesion: 0.10
Nodes (29): ADR-0105, ambilMenu(), ambilWidget(), bacaItem(), bacaMenu(), bacaWidget(), daftarMenu(), daftarWidget() (+21 more)

### Community 15 - "Pemasang Bandit dan PHPStan terpin"
Cohesion: 0.12
Nodes (30): bacaPin(), PIN_BAWAAN, PinPaketPython, PinPhar, unduhNyata(), argValue(), argvPhpstan(), bacaTerpasangBandit() (+22 more)

### Community 16 - "Verifikasi tanda tangan dan provenance alat L1"
Cohesion: 0.11
Nodes (28): periksaPin(), ambilDanCek(), ekor(), HasilAnak, identitasSpek(), KonteksVerifikasi, lingkunganVerifikasi(), periksaSpek() (+20 more)

### Community 17 - "Server tiruan awcms untuk e2e"
Cohesion: 0.08
Nodes (24): ADR-0019, ADR-0056, HALAMAN, MATI, MODE, SEMUA, TAG_WCAG, amplop() (+16 more)

### Community 18 - "Taksonomi awcms dan artikel terkait"
Cohesion: 0.15
Nodes (14): UrutanSeksi, AwcmsApiError, ambilTerm(), daftarTerm(), JENIS_ARSIP, jenisArsipValid(), penolakanYangDiharapkan(), peringatkan() (+6 more)

### Community 19 - "Standar performa dan header keamanan"
Cohesion: 0.08
Nodes (29): awcms-astro-performa-keamanan skill, Image and script/stylesheet byte budgets, COOP and SRI refusals are premises that fail once permukaanAdmin is declared, Content-Security-Policy strict (ADR-0019), Core Web Vitals targets LCP/INP/CLS at p75, Security headers decided only in server/penyaji.mjs, Honesty condition on CodeQL (.astro) and lab CWV claims, Strict-Transport-Security production-only, no includeSubDomains (+21 more)

### Community 20 - "scripts"
Cohesion: 0.07
Nodes (29): scripts, audit:aset, audit:dokumen, audit:graf, audit:konten, audit:rilis, audit:serapan, audit:translation (+21 more)

### Community 21 - "Profil dan identitas situs"
Cohesion: 0.17
Nodes (20): ADR-0102, getSiteUrl(), ambilProfil(), bacaTautanSosial(), penolakanYangDiharapkan(), peringatkan(), PROFIL_KOSONG, profilSitus (+12 more)

### Community 22 - "Skema JSON-LD dan gambar berbagi"
Cohesion: 0.11
Nodes (22): ADR-0026, ADR-0033, locale, localeHtmlLang, urutanSeksiTab(), articleSchema(), ArticleSchemaInput, defaultSocialImage (+14 more)

### Community 23 - "Pencarian situs"
Cohesion: 0.11
Nodes (23): origin, alamatKueri(), alamatSaran(), asalPencarian(), bacaEntitas(), bacaFilter(), ButirHasil, dengan() (+15 more)

### Community 24 - "Runner L1 dan deteksi ekosistem"
Cohesion: 0.09
Nodes (26): adalahPemblokir(), anak, BASELINE_REL, BaselineL1, beriFingerprint(), Deteksi, DiffBaseline, EkosistemSiap (+18 more)

### Community 25 - "SBOM, rilis, dan proteksi main"
Cohesion: 0.08
Nodes (25): ADR-0031 CycloneDX SBOM from bun.lock, CycloneDX 1.5 SBOM format, scripts/sbom.mjs generator, tests/sbom.test.mjs checker, ADR-0052 GitHub Releases are release convention, audit:rilis check every remote tag has a Release, Practice overruled the written decision, scripts/rilis.mjs prints gh release create (+17 more)

### Community 26 - "Beranda, indeks seksi, dan tanggal"
Cohesion: 0.16
Nodes (12): namaKanal(), t(), tanggalMesin(), tanggalMesin(), siteConfig, getArticleVisual(), LocalizedArticle, collectionSchema() (+4 more)

### Community 27 - "Pemeriksa lockfile dan dependensi"
Cohesion: 0.12
Nodes (18): ADR-0015, ADR-0031, bacaJsonc(), BLOK_DEPENDENCY, lock, masalah, pkg, repoRoot (+10 more)

### Community 28 - "Gerbang audit graf"
Cohesion: 0.17
Nodes (21): ARTEFAK_TERLACAK, auditArtefakTerlacak(), auditKesegaranTerbatas(), auditKnowledgeGeneratedUntracked(), auditLabelKomunitas(), auditLaporanSepakat(), auditPengecualian(), catat() (+13 more)

### Community 29 - "Ekspor Obsidian"
Cohesion: 0.15
Nodes (15): ALLOWED_TO_CLEAR, CURATED, entries, GENERATED, rejections, STAGING, syncable, ALLOWED_EXTENSIONS (+7 more)

### Community 30 - "Alur jalankan L1 dan ujinya"
Cohesion: 0.13
Nodes (19): adalahDockerfile(), adalahWorkflow(), bandingkanBaseline(), buatBaseline(), cocokPola(), deteksiEkosistem(), dikecualikan(), EXCLUDE_BAWAAN (+11 more)

### Community 31 - "Pemasang alat L1 terpin"
Cohesion: 0.15
Nodes (19): Biner, argValue(), cetakVerifikasi(), HasilPasang, main(), NAMA_BINER, OpsiPasang, OpsiVerifikasiBinerCache (+11 more)

### Community 32 - "Basis data OSV bertanggal"
Cohesion: 0.18
Nodes (16): adalahLockfile(), periksaBasisDataOsv(), adalahZip(), ambilBasisData(), argValue(), bacaSnapshot(), ekosistemDariBerkas(), ekosistemDariDaftar() (+8 more)

### Community 33 - "Pengecualian bertanggal dan gerbang OSV"
Cohesion: 0.16
Nodes (17): argValue(), bacaPengecualian(), hariDariTanggal(), HasilGerbang, HasilValidasi, main(), nilaiGerbangOsv(), OsvJson (+9 more)

### Community 34 - "Unduh, cache, dan ekstraksi alat L1"
Cohesion: 0.24
Nodes (17): bun, cariBiner(), bacaCatatanVerifikasi(), cacheDir(), ekstrakAnggota(), kunciPlatform(), pasangAlat(), sha256Bytes() (+9 more)

### Community 35 - "Gambar artikel dan seni lokal"
Cohesion: 0.22
Nodes (11): ADR-0021, ArticleVisual, getArticleImage(), getTabImage(), heroImage, MODUL, SENI, cariSeni() (+3 more)

### Community 36 - "Kontrak build dan token mesin awcms"
Cohesion: 0.15
Nodes (16): Two missing awcms contracts blocking the first internal screen, ADR-0018 — The build contract against awcms, The green-build-empty-site defect class, Translations that cannot be paired fail the build, awcms machine credentials with narrowest scope, Tenant decided by the machine token, config as assertion, Keyset cursor traversal over created_at, The build feed (view=full) (+8 more)

### Community 37 - "Feed per seksi dan jalur locale"
Cohesion: 0.27
Nodes (13): jalurArtikel(), defaultLocale, Locale, localePath(), TabSlug, daftarFeed(), isiFeed(), jalurFeed() (+5 more)

### Community 38 - "Langganan dan token buletin"
Cohesion: 0.23
Nodes (13): ADR-0044, bacaHasil(), HALAMAN_BERHENTI, HALAMAN_KONFIRMASI, HasilLangganan, HasilNetral, HEADER_LANGGANAN, JALUR_BERHENTI (+5 more)

### Community 39 - "Logika pemeriksa terjemahan dokumen"
Cohesion: 0.25
Nodes (13): ADR-0023, ADR-0030, ADR-0097, ANY_MARKER_GLOBAL, ANY_MARKER_REGEX, checkMirrorCoverage(), checkTranslationPair(), computeSourceHash() (+5 more)

### Community 40 - "ADR-0040 — A changeset declares its own semver bump"
Cohesion: 0.15
Nodes (15): ADR-0039 — English is the source language; Indonesian is the mirror, audit:translation gate — coverage and currency checked separately, DOCS_AWAITING_MIRROR — a shrink-only migration ledger of 52 documents, English at the bare path is authoritative; `<name>.id.md` is the mirror, i18n-source-hash staleness marker living in the mirror, ADR-0040 — A changeset declares its own semver bump, A changeset declares `bump: major|minor|patch`; the release takes the largest waiting, A command-line level may override upward only, never smaller (+7 more)

### Community 41 - "Penanda hash terjemahan dokumen"
Cohesion: 0.19
Nodes (10): changed, CHECK_ONLY, inBody(), listMirrors(), ROOT, splitFrontmatter(), withMarker(), withoutMarker() (+2 more)

### Community 42 - "Penamaan komunitas graf"
Cohesion: 0.14
Nodes (11): byName, GRAPH, graphText, LABELS, members, problems, REPORT, rewrittenGraph (+3 more)

### Community 43 - "Perintah scan L1 dan gerbang"
Cohesion: 0.22
Nodes (14): bacaJson(), barisPertama(), berkasBiasa(), cariEkosistem(), cariSemuaBiner(), cetakTemuan(), cmdBaseline(), cmdScan() (+6 more)

### Community 44 - "Eksekusi dan parsing linter L1"
Cohesion: 0.29
Nodes (14): daftarBerkas(), jalankan(), jalankanLinter(), jsonArray(), normPath(), parseActionlint(), parseBandit(), parseHadolint() (+6 more)

### Community 45 - "dependencies"
Cohesion: 0.15
Nodes (13): astro, @astrojs/check, @astrojs/node, @astrojs/sitemap, compression, dependencies, astro, @astrojs/check (+5 more)

### Community 46 - "Audit anggaran aset halaman"
Cohesion: 0.31
Nodes (12): ADR-0070, ADR-0101, asetHalaman(), AUDIENS_PUBLIC, auditKeluaran(), auditSumber(), berkasDi(), ekstensi() (+4 more)

### Community 47 - "Gerbang audit serapan"
Cohesion: 0.18
Nodes (10): ADR-0116, baris(), BATAS_MS, blok, isi, ADR-0030, ADR-0100, nomorDari() (+2 more)

### Community 48 - "Manifes paket"
Cohesion: 0.15
Nodes (12): description, engines, homepage, license, name, packageManager, private, repository (+4 more)

### Community 49 - "Tes penamaan komunitas graf"
Cohesion: 0.23
Nodes (11): assertRefusedWithoutWriting(), cleanFixture(), cleanup, graphOf(), node(), REPO_ROOT, reportOf(), run() (+3 more)

### Community 50 - "Uji kontrak awcms"
Cohesion: 0.18
Nodes (5): ADR-0118, ADR-0115, ADR-0100, pasangFetchTiruan(), ringkas()

### Community 51 - "Keputusan penahanan dan gambar media"
Cohesion: 0.26
Nodes (12): ADR-0019 — A strict CSP sent by the server, ADR-0023 — The hold is narrowed to work that needs awcms, 'The endpoint already exists' is not an answer of no, The 'would this be rewritten if awcms changed?' test, ADR-0024 — Local artwork in src/assets, ADR-0025 — Article images from awcms media, Media resolved once per build into LocalizedArticle, ADR-0026 — Per-article share cards from awcms media (+4 more)

### Community 52 - "Keputusan penahanan, cache CDN, dan netralisasi nama"
Cohesion: 0.26
Nodes (12): ADR-0021 Development hold until awcms foundation, Development hold (security patches + dependency bumps only), Resumption points (article images, locale filter, share card, portal BFF), ADR-0054 HTML shared-cache lifetime and CDN purge, purge-cdn.mjs post-deploy CDN purge by hostname, HTML Cache-Control with s-maxage=300, ADR-0055 Reading preferences native panel, ADR-0056 axe accessibility gate (+4 more)

### Community 53 - "ADR-0033 — News sections order by date; two dates separated"
Cohesion: 0.24
Nodes (12): The standards anchor with pinned editions, Nine gaps, each recorded with its checker, ADR-0030 — Written rules finally get a checker, A rule without its checker is a rule that will be broken, ADR-0032 — The last two gaps closed with honesty conditions, ADR-0033 — News sections order by date; two dates separated, publishedDate and updatedDate read from ONE row, Finding: no gate reads any .xml other than sitemap*.xml (+4 more)

### Community 54 - "Beacon kunjungan halaman"
Cohesion: 0.27
Nodes (9): muatan, alamatBeacon(), JALUR_BEACON, MuatanBeacon, PANJANG_JALUR_MAKS, PANJANG_KODE_TENANT_MAKS, TIPE_ISI_BEACON, webOrigin() (+1 more)

### Community 55 - "Tes aksesibilitas halaman"
Cohesion: 0.18
Nodes (8): buletin, contrast(), css, home, lang, layout, luminance(), themes

### Community 56 - "Uji gerbang audit graf"
Cohesion: 0.33
Nodes (9): ADR-0124, graf(), laporan(), node(), pohon(), pohonBersih(), repo(), repoWithStaleFiles() (+1 more)

### Community 57 - "Keputusan CSP ketat dan header"
Cohesion: 0.20
Nodes (11): vite assetsInlineLimit set to 0, Strict Content-Security-Policy sent by penyaji.mjs, JSON-LD stays inline as a data block, Permissions-Policy as the fifth security header, Theme switcher moved to public/tema.js, ADR-0029 — HSTS gated to production without includeSubDomains, HSTS sent only when NODE_ENV is production, No includeSubDomains and no preload for a template (+3 more)

### Community 58 - "Checklist situs baru dan posisi keluarga"
Cohesion: 0.25
Nodes (11): ADR-0057 awcms-first orders ownership and contract, Checklist: starting a new site on awcms-astro, Audit gates that must stay green (check, test, audit:konten, audit:dokumen, audit:translation, audit:graf), Contract first, content next, presentation last, awcms-astro to awcms integration contract, USER admin surface: shape, prerequisites, boundary, awcms-astro standard README, Deliberate divergence from family (no database, no API served) (+3 more)

### Community 59 - "Perintah audit terjemahan dokumen"
Cohesion: 0.33
Nodes (9): DOCS_AWAITING_MIRROR, gitList(), listMirrors(), listSources(), ROOT, runChecks(), deriveSourcePath(), isInScope() (+1 more)

### Community 60 - "Uji gerbang audit rilis"
Cohesion: 0.22
Nodes (7): git(), pohon(), repoGit(), sementara, server, SKRIP, berkas()

### Community 61 - "Uji larangan backend"
Cohesion: 0.20
Nodes (7): ADR-0057, ADR-0092, ADR-0103, ADR-0018, ADR-0038, KELAS_BACKEND, paket

### Community 62 - "Tes ekspor Obsidian"
Cohesion: 0.27
Nodes (7): buildFixture(), cleanup, EXPORT_SCRIPT, fakeGraph(), fakeGraphifyBin(), REPO_ROOT, write()

### Community 63 - "Design system dan porting UI portal"
Cohesion: 0.25
Nodes (9): Mapping onto AWCMS design system vocabulary (token swap at integration), Portal BFF: route map, UI porting, components, Elementor porting disposition (PORT/REDESIGN/DYNAMIC/REMOVE/DEFER), Portal component groups (forms, data, status, sensitive), Seller and affiliate portal routes, awcms-astro Design System, Design tokens (colours, dark theme, hover shine), Readable without JavaScript, mobile-first from 360px (+1 more)

### Community 64 - "Kesiapan portal dan roadmap"
Cohesion: 0.23
Nodes (12): ADR-0023 test: would this change be rewritten if awcms changed?, awcms backend (system of record), Portal BFF: readiness, PoC, checklist, P0 prerequisites before a production portal screen, Portal BFF proof-of-concept scope (8 proofs), Marketplace portal experience layer blueprint (README), Rule: a check only in this repo does not exist, Marketplace portal BFF (planned) (+4 more)

### Community 65 - "Uji jumlah yang ditulis di dokumen"
Cohesion: 0.22
Nodes (6): ADR-0039, BERKAS_TES, DOKUMEN, DOKUMEN_META, META_TES, ADR-0030

### Community 66 - "Uji gerbang audit dokumen"
Cohesion: 0.25
Nodes (5): ADR-0051, ADR-0090, pohon(), pohonKilau(), sementara

### Community 67 - "Knowledge tree README"
Cohesion: 0.22
Nodes (9): ADR-0051 Knowledge tree points at the code, audit:graf gate with MAX_STALE_FILES=40, awcms-one Graphify workflow prior art, knowledge/** English-only, no .id.md mirror, knowledge/generated/ gitignored, Knowledge tree README (graphify workflow), Cross-repo source-of-truth rules for awcms contracts, graphify toolchain and knowledge:* scripts (code-only, local) (+1 more)

### Community 68 - "Governance"
Cohesion: 0.22
Nodes (9): Governance, When a change needs an ADR, Decision flow (ADR, branch, gates, review, release), A defect here travels to every derived site, main-protection ruleset with no bypass actor (ADR-0053), A new rule must bring its own checker, Changes that may not be made alone, Releases via bun run release (rilis.mjs) (+1 more)

### Community 69 - "Uji pin berkas alat L1"
Cohesion: 0.22
Nodes (4): sementara, BerkasPin, Pengunduh, OpsiPasangEko

### Community 70 - "Pilot Betterleaks informasional"
Cohesion: 0.44
Nodes (7): argvBetterleaks(), formatRingkasan(), main(), parseArgs(), RawLeak, Ringkasan, ringkaskan()

### Community 71 - "Batas klien realtime, percakapan, dan UX CRM publik"
Cohesion: 0.25
Nodes (8): Upstream AWCMS realtime design #1168, Bun-only realtime consumer boundary, Future Bun SSE/WebSocket consumer contract, CarikBot conversation UI reference, CarikBot-inspired channel-neutral conversation contract (candidate), Public lead, consent and realtime consumer UX contract, Public lead, consent and USER-admin surface ownership matrix, USER admin surface (permukaanAdmin, planned)

### Community 72 - "Tes versi toolchain"
Cohesion: 0.25
Nodes (6): ADR-0037, ci, dockerfile, ADR-0030, pkg, VERSI

### Community 73 - "ADR index"
Cohesion: 0.25
Nodes (8): ADR-0037 TypeScript 6.x pin keeps astro check alive, astro check Type check gate, awcms divergence astro-files-not-type-checked, TypeScript ^6 pin, tests/versi-toolchain.test.mjs, @astrojs/node and compression deliberate keeps, node:* built-ins are Bun's own, kept, tests/runtime-bun.test.mjs gate

### Community 74 - "The unit of a backend need is a module in awcms, through module admission"
Cohesion: 0.25
Nodes (8): ADR-0038 — A backend need becomes a MODULE in awcms, What counts as backend: stores, decides permissions, runs business rules, cross-tenant, or serves others, The unit of a backend need is a module in awcms, through module admission, A BFF may call, assemble and hide credentials; it may not store, decide, or become the last reference, This repo READS awcms and does not write, tanpa-backend gate: no backend-class dependency, no non-GET fetch, no persistence artefacts, A one-file exemption to the non-GET gate, bought with two new assertions, The reader-browser class grows from three to four, and the fourth WRITES

### Community 75 - "Inventaris kontrak UI dan indeks rendering"
Cohesion: 0.20
Nodes (10): Stack: Astro 7 static, Bun, no UI framework, PO i18n, FastPlaz concepts: diagnostics architecture, Six diagnostic validation scenarios, UI, data and consumer-contract inventory, Gap G-01: contract test uses hand-written fetch fakes, not OpenAPI, Three reader-browser runtime calls (search, beacon, newsletter), Thirteen awcms operations consumed, all present in OpenAPI, Rendering index (+2 more)

### Community 76 - "Favicon Brand Mark (Traffic Light App Icon)"
Cohesion: 0.39
Nodes (8): Rounded Square Icon Backdrop (64x64, rx=14), Sky-to-Emerald Brand Palette (Tailwind-family hues), Diagonal Blue-to-Green Linear Gradient (id=f), Favicon Brand Mark (Traffic Light App Icon), Three Stacked Signal Lamps (red, amber, green), Red/Amber/Green Status Color Semantics, Traffic Light Housing Glyph (dark pill, 85% opacity), Traffic Signal Motif (lampu lalu lintas)

### Community 77 - "Tes audit serapan"
Cohesion: 0.25
Nodes (5): ADR-0117, jalankan(), LIB, sementara, SKRIP

### Community 78 - "Pembaruan graf pengetahuan"
Cohesion: 0.29
Nodes (5): after, before, fail(), GRAPH_PATH, run()

### Community 79 - "devDependencies"
Cohesion: 0.29
Nodes (7): @axe-core/playwright, devDependencies, @axe-core/playwright, @playwright/test, @types/bun, @playwright/test, @types/bun

### Community 80 - "Tes runtime Bun"
Cohesion: 0.29
Nodes (5): ADR-0050, dockerfile, ADR-0030, pkg, RUNTIME_BINARIES

### Community 81 - "Bun as runtime and package manager"
Cohesion: 0.29
Nodes (7): ADR-0015 — The Bun runtime closes the family divergence, Lockfile identity check before install, Bun as runtime and package manager, No script may share a name with the binary it invokes, The checker runs the built artefact, not the source, bun build folds dotted process.env.NODE_ENV into a literal, The releaser runs the gates its documents demand

### Community 82 - "Rantai pasok dan versi Bun terpatok"
Cohesion: 0.33
Nodes (7): Bun version pinned in places that must move together, The extension list living in three places, Five recommended controls refused in writing, Supply chain pinned to commit SHAs and image digests, The five Bun version values compared by one gate, CodeQL with its coverage counted rather than claimed, RUM permanently refused — the ban on collecting reader data

### Community 83 - "Keputusan peran publik dan admin USER"
Cohesion: 0.29
Nodes (7): ADR-0017 — This repo carries the OWNER/INTERNAL admin pages, Four rules binding any authenticated surface, Permissions do not move with the screen, ADR-0034 — Public by default; USER admin only when declared, The owner role is mechanically refused, permukaanAdmin — admin only through one declared door, No feature exists ONLY here — a surface is a projection

### Community 84 - "Keputusan aksesibilitas dan tiga gerbang awcms-first"
Cohesion: 0.29
Nodes (7): awcms-a11y localStorage key and data-a11y-* attribute contract, Reading preferences panel (native, same-origin), Third-party accessibility overlay widget (refused), axe-core in Chromium via Playwright gate (test:a11y), Stand-in awcms fixture (e2e/awcms-tiruan.mjs), awcms-first ordering: ownership, contract, owner manageability, Three gates: design readiness, mock build, integration and release

### Community 85 - "Batas admin USER dan matriks rendering"
Cohesion: 0.29
Nodes (7): awcms /admin/* screens relevant to USER admin vs SYSTEM admin, Boundary is WHAT IS MANAGED, not who uses it, Frozen consumer contract: exactly three surfaces gate (kontrak-awcms test), Never built here: audit trail, roles, data subject, partner screens, permukaanAdmin declaration (prefiks + peran, owner refused), Rendering matrix (prerendered vs on-demand routes, cache, session), Rollback path (static build, honest unavailable page)

### Community 86 - "Peta kontrol keamanan dan celah"
Cohesion: 0.40
Nodes (5): Security/performance gaps ledger, Accessibility and SEO index, 360px width floor static gate, Core Web Vitals lab-only measurement, Never advertise an unpublished asset (og:image)

### Community 87 - "Standar teknis dan rantai rebuild"
Cohesion: 0.25
Nodes (9): CSP and response headers decided only in server/penyaji.mjs (ADR-0016/0019), awcms-astro Performance and Security Standard, OWASP/ASVS/ISO 27001/NIST SSDF control mapping, awcms-astro Technical Standard, Content pulled from awcms at build time (ADR-0018), Knowledge graph (graphify-out) policy, Deploying and rebuilding by webhook (Coolify), CDN purge and HTML cache after deploy (ADR-0054) (+1 more)

### Community 88 - "Override dependensi"
Cohesion: 0.29
Nodes (7): overrides, css-what, @emnapi/core, @emnapi/runtime, fast-uri, nanoid, semver

### Community 89 - "compilerOptions"
Cohesion: 0.29
Nodes (6): astro/tsconfigs/strict, compilerOptions, jsx, jsxImportSource, moduleResolution, extends

### Community 90 - "Pelapor gerbang dan standar skrip"
Cohesion: 0.33
Nodes (4): createReporter(), formatReport(), ADR-0030, scripts

### Community 92 - "Uji gerbang aset"
Cohesion: 0.29
Nodes (4): jalankan(), PUBLIC_LENGKAP, sementara, SKRIP

### Community 93 - "04 — Readiness, the proof-of-concept, and the checklist"
Cohesion: 0.33
Nodes (6): The snippet never becomes HTML, and no markup is assembled in JavaScript, ADR-0046 — A video embed is refused here, and that is a divergence rather than an omission, A template's operator is not a deployment's operator — a flag would arrive pre-wired, video_news renders as a link; frame-src stays absent from the CSP, The template's own redirect map is EMPTY — a template has no URL history, A template's version number is the only thing its derived sites have

### Community 94 - "Kontrak adapter LocalizedArticle"
Cohesion: 0.33
Nodes (6): News section declaration (urutanSeksi terbaru, Atom feed), Read-only build token and tenant refusals (TENANT_SUSPENDED, ENTITLEMENT_REQUIRED), Data model mapping to awcms_blog_posts, Content guarantees at risk of being lost in migration, LocalizedArticle adapter contract (content.ts), Section resolved from CMS taxonomy (termSlugs, sidecar override)

### Community 95 - "Arsitektur dan kontrak BFF portal"
Cohesion: 0.33
Nodes (6): Portal experience layer architecture, Build-time vs request-time variables, /_portal-api BFF contract, BFF hard boundary (shapes, never decides business rules), No generic passthrough proxy (confused deputy), File uploads via presigned URL, not through BFF

### Community 97 - "Uji kotak cari"
Cohesion: 0.40
Nodes (4): ADR-0107, isi, markup, skrip

### Community 98 - "Keputusan seni lokal dan gambar artikel"
Cohesion: 0.40
Nodes (5): The image/placeholder branch lives in one component, Artwork resolved by import.meta.glob with query ?url, No fallback from an article to its section's artwork, Specific beats generic: awcms media beat local artwork, MIME type and dimensions travel with the image

### Community 99 - "Accessibility and SEO index"
Cohesion: 0.40
Nodes (5): Security index, COOP/CORP premise collapses on first admin surface, CSP decided only in server/penyaji.mjs, HSTS production-only, reverse-tested, No raw-HTML path from the CMS (content-blocks.ts)

### Community 101 - "Support"
Cohesion: 0.50
Nodes (4): Defect Classes That Do Not Fail a Build, This Repo's Attack Surface, Security Policy, Support

### Community 102 - "A site DECLARES the beacon; the template ships it off by default"
Cohesion: 0.50
Nodes (4): The box is hidden until its script runs, and `[hidden]` is made to win over author display rules, A site DECLARES the beacon; the template ships it off by default, The privacy page grows a section when, and only when, the form does, SITE_NEWSLETTER: three surfaces appear together or not at all, and only where AWCMS_API_URL is set

### Community 103 - "A value with no readable PO-catalogue label renders no chip; facet parameters are an allow-list"
Cohesion: 0.67
Nodes (3): A value with no readable PO-catalogue label renders no chip; facet parameters are an allow-list, Exact paths, never patterns; locale prefixes written out explicitly, pengalihan gate: no chain, no loop, no non-canonical key or target

### Community 104 - "Sesi BFF dan model identitas awcms"
Cohesion: 0.67
Nodes (3): awcms identity model facts to imitate (groups, MFA, tenant selection, lockout), Cookie and CSRF rules, BFF session flow (login, introspection, mutation, logout)

## Ambiguous Edges - Review These
- `Three Stacked Signal Lamps (red, amber, green)` → `Sky-to-Emerald Brand Palette (Tailwind-family hues)`  [AMBIGUOUS]
  public/favicon.svg · relation: conceptually_related_to

## Knowledge Gaps
- **508 isolated node(s):** `SITE`, `origin`, `pelapor`, `localeDefault`, `locales` (+503 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `Three Stacked Signal Lamps (red, amber, green)` and `Sky-to-Emerald Brand Palette (Tailwind-family hues)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **Why does `bun` connect `bun` to `opengrep-scan.ts`, `penyaji.mjs`, `rilis.mjs`, `portable-text.ts`, `audit-konten.mjs`, `betterleaks-pilot.ts`, `docs-i18n-stamp.mjs`, `client.ts`, `jalankanLinter`, `audit-serapan.test.mjs`, `pasang-bandit-phpstan.ts`, `package.json`, `awcms-tiruan.mjs`, `verifikasi-tanda-tangan.test.ts`, `audit-aset.test.mjs`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Why does `gitRun()` connect `docs-i18n-stamp.mjs` to `rilis.mjs`, `check-docs-translation.mjs`, `audit-graf.mjs`, `bun`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Why does `ADR-0039` connect `ADR-0039` to `audit-dokumen.test.mjs`, `site.ts`, `docs-i18n-checks.mjs`, `audit-dokumen.mjs`, `docs-i18n-stamp.mjs`, `cek-lockfile.mjs`, `audit-serapan.mjs`, `audit-graf.test.mjs`, `check-docs-translation.mjs`, `audit-graf.mjs`, `tanpa-backend.test.mjs`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `SITE`, `origin`, `pelapor` to the rest of the system?**
  _508 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `opengrep-scan.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05030525030525031 - nodes in this community are weakly interconnected._
- **Should `penyaji.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06187202538339503 - nodes in this community are weakly interconnected._