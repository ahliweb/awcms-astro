# Graph Report - .  (2026-12-23)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2106 nodes · 4105 edges · 115 communities (101 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `092a4f0f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- opengrep-scan.ts
- audit-graf.mjs
- penyaji.mjs
- TabIndex.astro
- portable-text.ts
- site.ts
- aksesibilitas.test.mjs
- a11y.axe.mjs
- rilis.mjs
- pasang-bandit-phpstan.ts
- content.ts
- ADR-0049 — A reader may subscribe, and it is the first WRITE from a stranger's browser
- AGENTS.md working contract
- audit-dokumen.mjs
- ArtikelLayout.astro
- audit-konten.mjs
- BaseLayout.astro
- pencarian.ts
- schema.ts
- arsip-taksonomi.ts
- awcms backend (system of record)
- po.ts
- awcms-astro-performa-keamanan skill
- scripts
- ADR-0059 OpenGrep replaces CodeQL
- ADR-0034 — Public by default; USER admin only when declared
- jalankan-l1.ts
- ADR-0057 awcms-first orders ownership and contract
- l1.test.ts
- pasang-alat-l1.ts
- Input Validation and Sanitization Standard
- verifikasi-tanda-tangan.test.ts
- kontrak-awcms.test.mjs
- audit-graf.test.mjs
- ADR-0061 development flow v2.1 and AI output quality review
- awcms-astro Design System
- knowledge-obsidian-export.mjs
- menu.ts
- ADR-0018 — The build contract against awcms
- ADR index (Architecture Decision Records)
- BFF shared egress, upstream rate limits and 429 client contract (v1.0.0)
- audit-rilis.mjs
- pengecualian.ts
- Four upstream principles against the rules here: two reused, two extended
- ADR-0019 — A strict CSP sent by the server
- newsletter.ts
- jalankan-l1.test.ts
- Nine audit gates (check, test, audit:*)
- article-images.ts
- client.ts
- cmdScan
- CHANGELOG.md (releases up to 0.7.5)
- ADR-0040 — A changeset declares its own semver bump
- bun
- purge-cdn.test.mjs
- navigasi.ts
- knowledge-graph-label.mjs
- dependencies
- audit-aset.mjs
- audit-serapan.mjs
- ADR-0052 GitHub Releases are release convention
- package.json
- sbom.mjs
- audit-konten.test.mjs
- knowledge-graph-label.test.mjs
- jalankanLinter
- ADR-0032 — The last two gaps closed with honesty conditions
- Lessons learned
- overrides
- aksesibilitas-halaman.test.mjs
- lebar-360.test.mjs
- verifikasi-tanda-tangan.ts
- tenant.ts
- ADR-0030 — Written rules finally get a checker
- cek-lockfile.mjs
- ADR-0028
- beacon.ts
- knowledge-obsidian-export.test.mjs
- Governance
- betterleaks-pilot.ts
- versi-toolchain.test.mjs
- Bun as runtime and package manager
- Strict Content-Security-Policy sent by penyaji.mjs
- TypeScript ^6 pin
- Favicon Brand Mark (Traffic Light App Icon)
- audit-serapan.test.mjs
- knowledge-graph-update.mjs
- CI workflow (check + build jobs)
- devDependencies
- runtime-bun.test.mjs
- What counts as backend: stores, decides permissions, runs business rules, cross-tenant, or serves others
- compilerOptions
- reporter.mjs
- audit-aset.test.mjs
- A template's operator is not a deployment's operator — a flag would arrive pre-wired
- Security index
- Security Policy
- A site DECLARES the beacon; the template ships it off by default
- Exact paths, never patterns; locale prefixes written out explicitly
- robots.txt.ts
- keluaran-csp.test.mjs
- Family divergence `public-locale-url-shape` requested of awcms
- Non-deterministic community detection (92/90/91)
- Dependabot package-ecosystem bun
- Rule 4 Has No Checker Here
- A Skill Is FOLLOWED, a Document Is Doubted
- Kerentanan keamanan lewat GitHub Security Advisory, bukan issue publik
- Konten situs tinggal di instans awcms, bukan di repo template
- Lab Core Web Vitals via Lighthouse CI, conditioned on a content source
- Content-Type for feeds set by penyaji.mjs
- *.id.md excluded from the knowledge graph so concepts are not entered twice
- The declaration must be refused when rawIpEnabled is on — stated, not gateable from here
- Entri ignore typescript >=7

## God Nodes (most connected - your core abstractions)
1. `bun` - 39 edges
2. `AGENTS.md working contract` - 34 edges
3. `t()` - 34 edges
4. `scripts` - 29 edges
5. `getArticles()` - 26 edges
6. `ADR-0061 development flow v2.1 and AI output quality review` - 23 edges
7. `localePath()` - 21 edges
8. `arsipUntuk()` - 21 edges
9. `pasangAlat()` - 21 edges
10. `ADR-0059 OpenGrep replaces CodeQL` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Defect Classes That Do Not Fail a Build` --semantically_similar_to--> `Support`  [INFERRED] [semantically similar]
  .github/PULL_REQUEST_TEMPLATE.md → SUPPORT.md
- `Gate-count table drift incident` --semantically_similar_to--> `Practice overruled the written decision`  [INFERRED] [semantically similar]
  knowledge/curated/lessons-learned.md → docs/adr/0052-github-releases-are-part-of-this-repos-release-convention.md
- `output: static is a premise, not a default` --semantically_similar_to--> `Stack: Astro 7 static, Bun, no UI framework, PO i18n`  [INFERRED] [semantically similar]
  knowledge/curated/rendering-index.md → docs/awcms-astro/standar-teknis.md
- `End-to-end DevSecOps plan without redundant scanners` --conceptually_related_to--> `keamanan.yml security workflow`  [INFERRED]
  docs/ci-cd-hybrid-roadmap.md → .github/workflows/keamanan.yml
- `Development flow v2.1.0, kept in awcms` --semantically_similar_to--> `Development flow v2.1.0`  [INFERRED] [semantically similar]
  AGENTS.md → docs/adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **awcms-astro technical, security and design standards** — docs_awcms_astro_standar_teknis, docs_awcms_astro_standar_performa_dan_keamanan, docs_awcms_astro_ui_ux_design_system [INFERRED 0.85]
- **Security leg: one required job with gitleaks, OpenGrep, coverage and L1 steps** — _github_workflows_keamanan_job_sast_rahasia_dependensi, _github_workflows_keamanan_step_gitleaks_commit_range, _github_workflows_keamanan_step_opengrep_gate, _github_workflows_keamanan_step_cakupan_statement, _github_workflows_keamanan_step_l1_per_ecosystem [EXTRACTED 1.00]
- **L1 layer components: layer, gate, baseline and dated exceptions** — docs_adr_0060_the_security_leg_gains_the_l1_per_ecosystem_layer_and_a_betterleaks_pilot_l1_per_ecosystem_layer, docs_adr_0060_the_security_leg_gains_the_l1_per_ecosystem_layer_and_a_betterleaks_pilot_l1_gate_blocking_levels, docs_adr_0060_the_security_leg_gains_the_l1_per_ecosystem_layer_and_a_betterleaks_pilot_baseline_only_shrinks_l1, docs_adr_0060_the_security_leg_gains_the_l1_per_ecosystem_layer_and_a_betterleaks_pilot_dated_exceptions [INFERRED 0.75]
- **Four jobs of untrusted input: validation, normalization, encoding and sanitization** — docs_awcms_astro_input_validation_and_sanitization_validate_at_trust_boundary, docs_awcms_astro_input_validation_and_sanitization_decode_once_normalize, docs_awcms_astro_input_validation_and_sanitization_output_encoding_per_context, docs_awcms_astro_input_validation_and_sanitization_rich_content_two_patterns [EXTRACTED 1.00]
- **OpenBot-derived event contract components (mock envelope, snapshot, transport, controls)** — docs_openbot_hermes_reference_2026_11_25_mock_event_contract, docs_openbot_hermes_reference_2026_11_25_snapshot_cursor_replay, docs_openbot_hermes_reference_2026_11_25_transport_ladder, docs_openbot_hermes_reference_2026_11_25_default_deny_controls [EXTRACTED 1.00]
- **Refusal contract components for a future BFF (429, retry, idempotency, tests)** — docs_research_bff_shared_egress_rate_limit_429_2026_11_29_429_503_contract, docs_research_bff_shared_egress_rate_limit_429_2026_11_29_retry_policy, docs_research_bff_shared_egress_rate_limit_429_2026_11_29_idempotency_outcome_unknown, docs_research_bff_shared_egress_rate_limit_429_2026_11_29_test_plan_rl [EXTRACTED 1.00]
- **CI gate suite over repo and build output** — _github_workflows_ci, concept_audit_gates_suite, concept_a11y_axe_gate, concept_build_conditioned_on_awcms_api_url [INFERRED 0.85]
- **Role boundary: public primary, USER admin declared, owner refused, backend as awcms module** — concept_permukaan_admin_user_admin, concept_owner_refused_gate, concept_backend_need_becomes_awcms_module, docs_adr_0020_layar_admin_kembali_ke_awcms [EXTRACTED 1.00]
- **Marketplace portal BFF blueprint** — docs_awcms_astro_portal_bff_01_arsitektur_experience, docs_awcms_astro_portal_bff_02_kontrak_bff, docs_adr_0014_rendering_campuran_dan_bff_portal [EXTRACTED 1.00]
- **Server-decided security header policy** — claude_skills_awcms_astro_performa_keamanan_skill_penyaji, claude_skills_awcms_astro_performa_keamanan_skill_headers, claude_skills_awcms_astro_performa_keamanan_skill_hsts, claude_skills_awcms_astro_performa_keamanan_skill_csp [EXTRACTED 1.00]
- **Checks required before merging to main** — governance_main_protection [EXTRACTED 1.00]
- **Template-propagation rationale driving governance rules** — governance_defect_travels, governance_new_rule_needs_checker, governance_adr_triggers [INFERRED 0.85]
- **Serving stack: Bun penyaji, CSP, HSTS/cache, Traefik** — concept_penyaji_headers_csp, concept_strict_csp_no_inline, concept_traefik_not_static_server, concept_astrojs_node_adapter_standalone, concept_html_shared_cache_cdn_purge [EXTRACTED 1.00]
- **awcms-first three-gate model across ADR and guides** — docs_adr_0057_awcms_first_orders_ownership_and_contract_not_code_and_three_gates_separate_design_mock_and_release, docs_awcms_astro_permukaan_admin_user, docs_awcms_astro_checklist_repo_baru [EXTRACTED 1.00]
- **Accessibility chain: reading panel, axe gate, stand-in fixture** — docs_adr_0055_reading_preferences_are_a_native_same_origin_panel_not_an_overlay_widget_reading_preferences_panel, docs_adr_0056_accessibility_is_gated_by_axe_in_a_real_browser_with_no_exceptions_axe_gate, docs_adr_0056_accessibility_is_gated_by_axe_in_a_real_browser_with_no_exceptions_standin_awcms_fixture [EXTRACTED 1.00]
- **Marketplace portal BFF planning document set** — docs_awcms_astro_portal_bff_readme, docs_awcms_astro_portal_bff_03_peta_rute_dan_ui, docs_awcms_astro_portal_bff_04_kesiapan [EXTRACTED 1.00]
- **Static-by-default rendering with two declared authenticated surfaces** — knowledge_curated_rendering_index_static_output_premise, knowledge_curated_rendering_index_two_on_demand_route_classes, user_admin_surface_permukaan_admin, docs_awcms_astro_portal_bff_readme_marketplace_portal_bff [EXTRACTED 1.00]
- **The response-header posture assembled in server/penyaji.mjs** — docs_adr_0019_csp_ketat_dikirim_penyaji_csp_ketat, docs_adr_0029_hsts_digerbangi_produksi_tanpa_includesubdomains_hsts_digerbangi_produksi, docs_adr_0025_gambar_artikel_dari_media_awcms_asal_media_diminta, docs_adr_0035_feed_atom_per_seksi_berita_dan_gerbang_atas_xml_tipe_isi_feed [EXTRACTED 1.00]
- **The green-build / empty-or-wrong-output defect class and its floor gates** — docs_adr_0018_kontrak_build_token_mesin_dan_traversal_konten_cacat_build_hijau_situs_kosong, docs_adr_0018_kontrak_build_token_mesin_dan_traversal_konten_gerbang_terjemahan, docs_adr_0025_gambar_artikel_dari_media_awcms_gerbang_nol_dari_n, docs_adr_0033_seksi_berita_urutan_dari_tanggal_dan_dua_tanggal_yang_terpisah_predikat_terbit_ditiru, docs_adr_0035_feed_atom_per_seksi_berita_dan_gerbang_atas_xml_gerbang_atas_xml [INFERRED 0.85]
- **The development-hold cycle: imposed, narrowed, ended** — docs_adr_0023_penahanan_dipersempit_pekerjaan_tanpa_awcms_uji_ditulis_ulang_jika_awcms_berubah, docs_adr_0027_penahanan_adr_0021_selesai_penahanan_selesai [EXTRACTED 1.00]
- **The reader-browser call class — anonymous calls from a stranger's browser** — docs_adr_0043_the_readers_browser_calls_awcms_and_nothing_else_changes_reader_browser_call_class, docs_adr_0043_the_readers_browser_calls_awcms_and_nothing_else_changes_tenant_from_origin, docs_adr_0044_what_a_page_view_may_cost_a_reader_beacon_without_credentials, docs_adr_0049_a_reader_may_subscribe_and_the_first_write_from_a_strangers_browser_first_write_from_stranger_browser, docs_adr_0044_what_a_page_view_may_cost_a_reader_beacon_must_carry_a_header [EXTRACTED 1.00]

## Communities (115 total, 14 thin omitted)

### Community 0 - "Skrip pemindai OpenGrep dan ujinya"
Cohesion: 0.05
Nodes (78): ambilUpstream(), assertNoAdditions(), bangkitkanManifest(), Baseline, BASELINE_REL, BaselineEntry, baselineOrEmpty(), BerkasManifest (+70 more)

### Community 1 - "Gerbang audit graf dan terjemahan dokumen"
Cohesion: 0.05
Nodes (61): ADR-0023, ARTEFAK_TERLACAK, auditArtefakTerlacak(), auditKesegaranTerbatas(), auditKnowledgeGeneratedUntracked(), auditLabelKomunitas(), auditLaporanSepakat(), auditPengecualian() (+53 more)

### Community 2 - "Penyaji Bun, pengalihan, dan feed Atom"
Cohesion: 0.06
Nodes (56): LOCALE_PREFIXES, ADR-0014, ADR-0016, ADR-0035, neutralPath(), serialize(), SITE, ASAL_MEDIA (+48 more)

### Community 3 - "Rute seksi, arsip, paginasi, dan feed"
Cohesion: 0.09
Nodes (36): artikelPerFeed, artikelPerHalaman, defaultLocale, prefixedLocales, SEGMEN_HALAMAN, siteConfig, TabSlug, urutanSeksiTab() (+28 more)

### Community 4 - "Perender blok konten dan Portable Text"
Cohesion: 0.07
Nodes (50): ADR-0046, ADR-0110, badanSintetis(), hasil, kolom, lebar, postSintetis(), ukur() (+42 more)

### Community 5 - "Konfigurasi situs, locale, dan peran situs"
Cohesion: 0.05
Nodes (30): ADR-0017, ADR-0036, jalur, judul, locale, asalPencarianSitus, beaconKunjungan, isLocale() (+22 more)

### Community 6 - "Panel aksesibilitas dan uji axe"
Cohesion: 0.07
Nodes (37): ADR-0055, announce(), commit(), render(), applyAttributes(), attributesFor(), AttributeTarget, CHANGE_EVENT (+29 more)

### Community 7 - "Uji peramban axe dan server tiruan awcms"
Cohesion: 0.06
Nodes (32): buka(), HALAMAN, markKinds(), MATI, ADR-0056, MODE, openStill(), PHONE (+24 more)

### Community 8 - "Skrip rilis dan changeset"
Cohesion: 0.08
Nodes (39): ADR-0119, CHANGESET_IMPACTS, CHANGESET_TYPES, changesetBody(), isChangesetFile(), parseChangeset(), validateChangeset(), gitRunInherit() (+31 more)

### Community 9 - "Pemasang Bandit dan PHPStan terpin"
Cohesion: 0.12
Nodes (38): cariEkosistem(), EkosistemSiap, bacaPin(), cacheDir(), PIN_BAWAAN, PinPaketPython, argValue(), argvBandit() (+30 more)

### Community 10 - "Pembacaan konten dari awcms"
Cohesion: 0.07
Nodes (36): ADR-0024, UrutanSeksi, resolveObjekMedia(), resetTaksonomiCacheForTests(), assertFeedReturnedFullRows(), assertTranslationsArePairable(), AwcmsAstroBlock, AwcmsBlogPost (+28 more)

### Community 11 - "Keputusan /news, locale, nama penulis, dan panggilan dari peramban"
Cohesion: 0.05
Nodes (40): ADR-0036 — /news/ is this repo's vocabulary, and a tab that carries it, kosakata-news gate: a tab slugged `news` must declare urutanSeksi "terbaru", `news` is a tab slug a site chooses, not a reserved word, No category/tag taxonomy in this repo — archives deliberately do not follow, URL vocabulary split: /news/ here, /blog/ in awcms, ADR-0041 — The default locale stays at the ROOT, and two `Vary` names are refused, A tab, admin prefix or route claiming `/blog` is refused — ADR-0036's ungated half, The default locale keeps the root because a static build has no negotiation (+32 more)

### Community 12 - "Kontrak kerja agen dan skill repo"
Cohesion: 0.09
Nodes (39): pelaksana-kompleks agent definition, Limits of a delegated agent: untrusted text is data, least privilege, audit trail (EKS-17 to EKS-19), pelaksana-sederhana agent definition, awcms-astro-integrasi skill (integration contract), AGENTS.md working contract, Orchestrator starts on tier 3 and moves only on a recorded trigger, set:html accepts only the two body renderers and serializeJsonLd, New and changed code is written in US English (EKS-27) (+31 more)

### Community 13 - "Gerbang audit dokumen"
Cohesion: 0.10
Nodes (35): ADR-0053, ADR-0062, antaraPenanda(), auditIndeksAdr(), auditJalurDisebut(), auditKutipanAdr(), auditPermukaanKilau(), auditSatuIndeks() (+27 more)

### Community 14 - "Tata halaman artikel, beranda, dan peta situs"
Cohesion: 0.12
Nodes (20): labelSeksi(), jalurArtikel(), namaKanal(), t(), tanggalMesin(), breadcrumbItems, locale, sections (+12 more)

### Community 15 - "Gerbang audit konten"
Cohesion: 0.12
Nodes (29): artikelDiJsonLd(), auditAnggaranGambar(), auditFeed(), auditGambar(), auditKeluaran(), auditPrioritasGambar(), auditSvg(), bacaXml() (+21 more)

### Community 16 - "Kerangka halaman, identitas situs, dan pencarian"
Cohesion: 0.12
Nodes (22): muatan, getSiteUrl(), SEGMEN_CARI, ambilProfil(), bacaTautanSosial(), penolakanYangDiharapkan(), peringatkan(), PROFIL_KOSONG (+14 more)

### Community 17 - "Pencarian situs"
Cohesion: 0.09
Nodes (27): origin, alamatKueri(), alamatSaran(), asalPencarian(), bacaEntitas(), bacaFilter(), ButirHasil, dengan() (+19 more)

### Community 18 - "Skema JSON-LD dan gambar berbagi"
Cohesion: 0.09
Nodes (25): ADR-0026, breadcrumbSchema, fullItems, locale, locale, Locale, localeHtmlLang, ADR-0109 (+17 more)

### Community 19 - "Taksonomi awcms dan peta arsipnya"
Cohesion: 0.10
Nodes (25): SEGMEN_KATEGORI, SEGMEN_TAG, tabBentrokSegmen(), arsipMenurutSlug(), ArsipTerm, cacheArsip, SEGMEN_JENIS, susunArsip() (+17 more)

### Community 20 - "Backend awcms, pohon pengetahuan, dan blueprint portal"
Cohesion: 0.08
Nodes (30): ADR-0023 test: would this change be rewritten if awcms changed?, Upstream AWCMS realtime design #1168, awcms backend (system of record), ADR-0051 Knowledge tree points at the code, audit:graf gate with MAX_STALE_FILES=40, awcms-one Graphify workflow prior art, knowledge/** English-only, no .id.md mirror, knowledge/generated/ gitignored (+22 more)

### Community 21 - "Katalog PO dan komponen halaman"
Cohesion: 0.09
Nodes (13): namaJenis(), locale, locale, locale, locale, jalurArsip(), jalurHalaman(), catalogs (+5 more)

### Community 22 - "Standar performa dan header keamanan"
Cohesion: 0.08
Nodes (29): awcms-astro-performa-keamanan skill, Image and script/stylesheet byte budgets, COOP and SRI refusals are premises that fail once permukaanAdmin is declared, Content-Security-Policy strict (ADR-0019), Core Web Vitals targets LCP/INP/CLS at p75, Security headers decided only in server/penyaji.mjs, Honesty condition on static analysis (.astro) and lab CWV claims, Strict-Transport-Security production-only, no includeSubDomains (+21 more)

### Community 23 - "Skrip paket"
Cohesion: 0.07
Nodes (29): scripts, audit:aset, audit:dokumen, audit:graf, audit:konten, audit:rilis, audit:serapan, audit:translation (+21 more)

### Community 24 - "Leg keamanan CI: lapis L1 dan pilot Betterleaks"
Cohesion: 0.11
Nodes (27): keamanan.yml security workflow, keamanan / pilot-betterleaks job (informational), keamanan / sast-rahasia-dependensi job, Gitleaks step over commit range, L1 per-ecosystem gate steps, OpenGrep SAST gate step, ADR-0059 OpenGrep replaces CodeQL, Copied, pinned OpenGrep rules (no registry) (+19 more)

### Community 25 - "Riset event agent, realtime, dan intelligence mandiri"
Cohesion: 0.09
Nodes (27): Four rules binding any authenticated surface, Permissions do not move with the screen, ADR-0034 — Public by default; USER admin only when declared, ADR-0038 — A backend need becomes a MODULE in awcms, Bun-only realtime consumer boundary, CarikBot conversation UI reference, CarikBot-inspired channel-neutral conversation contract (candidate), Public lead, consent and realtime consumer UX contract (+19 more)

### Community 26 - "Runner L1 dan deteksi ekosistem"
Cohesion: 0.10
Nodes (24): adalahPemblokir(), anak, BASELINE_REL, BaselineL1, beriFingerprint(), Deteksi, DiffBaseline, EntriBaseline (+16 more)

### Community 27 - "Checklist situs baru dan urutan kontrak awcms"
Cohesion: 0.10
Nodes (24): A Short List of Skills, on Purpose, awcms-astro Project Skills Catalogue, ADR-0057 awcms-first orders ownership and contract, Checklist: starting a new site on awcms-astro, Audit gates that must stay green (check, test, audit:konten, audit:dokumen, audit:translation, audit:graf), Contract first, content next, presentation last, News section declaration (urutanSeksi terbaru, Atom feed), awcms-astro to awcms integration contract (+16 more)

### Community 28 - "Basis data OSV bertanggal"
Cohesion: 0.14
Nodes (17): adalahLockfile(), periksaBasisDataOsv(), sementara, adalahZip(), ambilBasisData(), argValue(), bacaSnapshot(), ekosistemDariBerkas() (+9 more)

### Community 29 - "Pemasangan alat L1"
Cohesion: 0.13
Nodes (23): Biner, argValue(), BerkasPin, cetakVerifikasi(), HasilPasang, main(), NAMA_BINER, OpsiPasang (+15 more)

### Community 30 - "Standar validasi input, SEO, dan deploy"
Cohesion: 0.09
Nodes (23): Untrusted input is validated at the server-side boundary (DL-190), CSP and response headers decided only in server/penyaji.mjs (ADR-0016/0019), Input Validation and Sanitization Standard, Decode once, then NFC; NFKC only for comparison keys, Field matrix as compliance evidence, Shared hostile corpus of synthetic values, Reject control and invisible format characters in every text field, One shared validator per field type (+15 more)

### Community 31 - "Uji verifikasi tanda tangan alat L1"
Cohesion: 0.14
Nodes (19): sha256Bytes(), prasyaratGpg(), HasilAnak, SpekCosignBlobCert, SpekCosignBundleChecksums, SpekSlsaProvenance, blob(), bundleSpek() (+11 more)

### Community 32 - "Uji kontrak awcms dan larangan backend"
Cohesion: 0.10
Nodes (11): ADR-0057, ADR-0092, ADR-0018, ADR-0115, ADR-0038, ADR-0100, pasangFetchTiruan(), ringkas() (+3 more)

### Community 33 - "Uji gerbang audit graf dan audit rilis"
Cohesion: 0.14
Nodes (18): graf(), jalankan(), laporan(), node(), pohon(), pohonBersih(), repo(), repoWithStaleFiles() (+10 more)

### Community 34 - "Tinjauan kualitas keluaran AI dan alur v2.1"
Cohesion: 0.17
Nodes (20): aw-ai-quality-review skill, Delivery record (PASS, FAIL, NOT RUN, N/A), Design draft label, Mandatory scope: interface, public copy, visual spec, PR Definition of Done Checklist, Delivery record section of the pull request template, AI output quality review is mandatory for interface, public copy and visual specs, Development flow v2.1.0, kept in awcms (+12 more)

### Community 35 - "Sistem desain dan aksesibilitas"
Cohesion: 0.15
Nodes (18): Accessibility tested by hand beyond axe, Mapping onto AWCMS design system vocabulary (token swap at integration), Accessibility gate: axe in real Chromium (ADR-0056), awcms-astro Design System, Text on the home page banner is read from pixels, Design tokens (colours, dark theme, hover shine), A section with no articles says so, on its page and in the sitemap, No heading sits more than one level below the one before it (+10 more)

### Community 36 - "Ekspor Obsidian"
Cohesion: 0.16
Nodes (15): ALLOWED_TO_CLEAR, CURATED, entries, GENERATED, rejections, STAGING, syncable, ALLOWED_EXTENSIONS (+7 more)

### Community 37 - "Penyusun menu dan widget"
Cohesion: 0.14
Nodes (16): ItemMenu, Menu, peringatkanSekali(), resetNavigasiCacheForTests(), HasilMenu, IndeksPost, ItemTerbuang, menuDenganKey() (+8 more)

### Community 38 - "Kontrak build dan token mesin awcms"
Cohesion: 0.12
Nodes (19): Two missing awcms contracts blocking the first internal screen, ADR-0018 — The build contract against awcms, The green-build-empty-site defect class, Translations that cannot be paired fail the build, awcms machine credentials with narrowest scope, Tenant decided by the machine token, config as assertion, Keyset cursor traversal over created_at, The build feed (view=full) (+11 more)

### Community 39 - "Keputusan preferensi baca, axe, dan cache CDN"
Cohesion: 0.15
Nodes (19): ADR-0021 Development hold until awcms foundation, Development hold (security patches + dependency bumps only), Resumption points (article images, locale filter, share card, portal BFF), ADR-0054 HTML shared-cache lifetime and CDN purge, purge-cdn.mjs post-deploy CDN purge by hostname, HTML Cache-Control with s-maxage=300, ADR-0055 Reading preferences native panel, awcms-a11y localStorage key and data-a11y-* attribute contract (+11 more)

### Community 40 - "Batas admin USER dan kontrak BFF"
Cohesion: 0.11
Nodes (19): awcms /admin/* screens relevant to USER admin vs SYSTEM admin, Boundary is WHAT IS MANAGED, not who uses it, Frozen consumer contract: exactly three surfaces gate (kontrak-awcms test), Never built here: audit trail, roles, data subject, partner screens, permukaanAdmin declaration (prefiks + peran, owner refused), Portal experience layer architecture, Build-time vs request-time variables, Rendering matrix (prerendered vs on-demand routes, cache, session) (+11 more)

### Community 41 - "Gerbang audit rilis"
Cohesion: 0.14
Nodes (12): dated, ADR-0030, ADR-0040, oldest, pending, rawRefsRemote, REPO_SLUG, reporter (+4 more)

### Community 42 - "Pengecualian bertanggal dan gerbang OSV"
Cohesion: 0.16
Nodes (17): argValue(), bacaPengecualian(), hariDariTanggal(), HasilGerbang, HasilValidasi, main(), nilaiGerbangOsv(), OsvJson (+9 more)

### Community 43 - "Panduan kontribusi dan riset disiplin implementasi"
Cohesion: 0.16
Nodes (17): Bug report issue form, Epic issue form, Research issue form, Feature/task issue form, Code of Conduct, English source, Indonesian .id.md mirror (ADR-0039), Roadmap and issue standard DL-041 (S/M sizes, no L), Contributing guide (+9 more)

### Community 44 - "Keputusan gambar artikel dan masa penahanan"
Cohesion: 0.17
Nodes (17): ADR-0019 — A strict CSP sent by the server, ADR-0023 — The hold is narrowed to work that needs awcms, 'The endpoint already exists' is not an answer of no, The 'would this be rewritten if awcms changed?' test, ADR-0024 — Local artwork in src/assets, The image/placeholder branch lives in one component, Artwork resolved by import.meta.glob with query ?url, No fallback from an article to its section's artwork (+9 more)

### Community 45 - "Langganan dan token buletin"
Cohesion: 0.21
Nodes (14): ADR-0103, ADR-0118, bacaHasil(), HALAMAN_BERHENTI, HALAMAN_KONFIRMASI, HasilLangganan, HasilNetral, HEADER_LANGGANAN (+6 more)

### Community 46 - "Alur jalankan L1 dan ujinya"
Cohesion: 0.15
Nodes (16): adalahDockerfile(), adalahWorkflow(), buatBaseline(), cocokPola(), deteksiEkosistem(), dikecualikan(), EXCLUDE_BAWAAN, pastikanTanpaTambahan() (+8 more)

### Community 47 - "Sembilan gerbang audit dan kelaikan arsitektur"
Cohesion: 0.14
Nodes (16): Reader-reachable states checklist, awcms-astro-gerbang skill (nine gates), Behaviour cases axe cannot express run inside the browser gate, Nine audit gates (check, test, audit:*), A new rule must bring its own checker, Shrink-only SAST baseline, Portable Astro CI/CD and frontend validation roadmap, Ansible optional for hosting operators (+8 more)

### Community 48 - "Gambar artikel dan seni lokal"
Cohesion: 0.22
Nodes (11): ADR-0021, ArticleVisual, getArticleImage(), getTabImage(), heroImage, MODUL, SENI, cariSeni() (+3 more)

### Community 49 - "Klien HTTP awcms dan variabel env"
Cohesion: 0.24
Nodes (12): ADR-0019, awcmsGet(), baseUrl(), batasWaktuMs(), describeTenantResolution(), Envelope, tenant(), AsalMediaPublik (+4 more)

### Community 50 - "Perintah scan L1 dan gerbang"
Cohesion: 0.17
Nodes (16): bacaJson(), bandingkanBaseline(), barisPertama(), berkasBiasa(), cariSemuaBiner(), cetakTemuan(), cmdBaseline(), cmdScan() (+8 more)

### Community 51 - "Riwayat rilis dan riset kerja dengan AI"
Cohesion: 0.14
Nodes (15): CHANGELOG.md (releases up to 0.7.5), Absorption ledger of awcms ADRs (diserap/diperiksa/belum), Reading preferences panel (ADR-0055), Agentic Engineering Loop research and pilot proposal (v0.2.1), Independent review in a fresh context pinned to diff and spec, Verified handoff record; approval is never inferred from a summary, Loop stages mapped to the 18-step development lifecycle, Pilot with rollback and pass/fail criteria (proposed, not run) (+7 more)

### Community 52 - "Keputusan bahasa sumber, changeset, dan batas rilis"
Cohesion: 0.15
Nodes (15): ADR-0039 — English is the source language; Indonesian is the mirror, audit:translation gate — coverage and currency checked separately, DOCS_AWAITING_MIRROR — a shrink-only migration ledger of 52 documents, English at the bare path is authoritative; `<name>.id.md` is the mirror, i18n-source-hash staleness marker living in the mirror, ADR-0040 — A changeset declares its own semver bump, A changeset declares `bump: major|minor|patch`; the release takes the largest waiting, A command-line level may override upward only, never smaller (+7 more)

### Community 53 - "Unduh, cache, dan ekstraksi alat L1"
Cohesion: 0.23
Nodes (15): bun, cariBiner(), bacaCatatanVerifikasi(), ekstrakAnggota(), kunciPlatform(), pasangAlat(), sha256File(), trustedRootDariPin() (+7 more)

### Community 54 - "Purge cache CDN setelah deploy"
Cohesion: 0.23
Nodes (11): ADR-0054, API_BASE_BAWAAN, bacaKonfigurasi(), badanPurge(), pesanGalat(), purgeCdn(), tungguDariHeader(), urlPurge() (+3 more)

### Community 55 - "Pembacaan menu dan widget dari awcms"
Cohesion: 0.22
Nodes (14): ambilMenu(), ambilWidget(), bacaItem(), bacaMenu(), bacaWidget(), daftarMenu(), daftarWidget(), penolakanYangDiharapkan() (+6 more)

### Community 56 - "Penamaan komunitas graf"
Cohesion: 0.14
Nodes (11): byName, GRAPH, graphText, LABELS, members, problems, REPORT, rewrittenGraph (+3 more)

### Community 57 - "Dependensi runtime"
Cohesion: 0.15
Nodes (13): astro, @astrojs/check, @astrojs/node, @astrojs/sitemap, compression, dependencies, astro, @astrojs/check (+5 more)

### Community 58 - "Audit anggaran aset halaman"
Cohesion: 0.31
Nodes (12): ADR-0070, ADR-0101, asetHalaman(), AUDIENS_PUBLIC, auditKeluaran(), auditSumber(), berkasDi(), ekstensi() (+4 more)

### Community 59 - "Gerbang audit serapan"
Cohesion: 0.18
Nodes (10): ADR-0116, baris(), BATAS_MS, blok, isi, ADR-0030, ADR-0100, nomorDari() (+2 more)

### Community 60 - "SBOM, rilis, dan proteksi main"
Cohesion: 0.15
Nodes (13): ADR-0031 CycloneDX SBOM from bun.lock, CycloneDX 1.5 SBOM format, scripts/sbom.mjs generator, tests/sbom.test.mjs checker, ADR-0052 GitHub Releases are release convention, audit:rilis check every remote tag has a Release, scripts/rilis.mjs prints gh release create, scripts/lib/tag-rilis.mjs (+5 more)

### Community 61 - "Manifes paket"
Cohesion: 0.15
Nodes (12): description, engines, homepage, license, name, packageManager, private, repository (+4 more)

### Community 62 - "SBOM dan uji rilis"
Cohesion: 0.21
Nodes (10): ADR-0031, repoRoot, susunPurl(), susunSbom(), ci, ADR-0030, perilis, lock (+2 more)

### Community 63 - "Uji gerbang audit konten"
Cohesion: 0.18
Nodes (7): halaman(), jalankan(), pohon(), sementara, situs(), SKRIP, SUMBER

### Community 64 - "Tes penamaan komunitas graf"
Cohesion: 0.23
Nodes (11): assertRefusedWithoutWriting(), cleanFixture(), cleanup, graphOf(), node(), REPO_ROOT, reportOf(), run() (+3 more)

### Community 65 - "Eksekusi dan parsing linter L1"
Cohesion: 0.32
Nodes (13): daftarBerkas(), jalankan(), jalankanLinter(), jsonArray(), normPath(), parseActionlint(), parseBandit(), parseHadolint() (+5 more)

### Community 66 - "Jangkar standar, HSTS, dan rantai pasok terpatok"
Cohesion: 0.15
Nodes (15): Coverage statement step (Nyatakan cakupan), Bun version pinned in places that must move together, The extension list living in three places, The standards anchor with pinned editions, Five recommended controls refused in writing, Nine gaps, each recorded with its checker, ADR-0029 — HSTS gated to production without includeSubDomains, HSTS sent only when NODE_ENV is production (+7 more)

### Community 67 - "Pelajaran dan indeks kontrak"
Cohesion: 0.17
Nodes (12): Practice overruled the written decision, Contracts index, TENANT_SUSPENDED and PARTNER_SUSPENDED refusals, Tenant comes from the token, Three frozen build-time awcms surfaces, view=full requirement, Lessons learned, padding on .container deletes side padding incident (+4 more)

### Community 68 - "Override dependensi"
Cohesion: 0.17
Nodes (12): css-select is pinned to 7.0.0 through overrides until svgo asks for 7, Stack: Astro 7 static, Bun, no UI framework, PO i18n, Rendering index, output: static is a premise, not a default, overrides, css-select, css-what, @emnapi/core (+4 more)

### Community 69 - "Tes aksesibilitas halaman"
Cohesion: 0.18
Nodes (8): buletin, contrast(), css, home, lang, layout, luminance(), themes

### Community 70 - "Uji lebar 360px"
Cohesion: 0.17
Nodes (5): AGENTS, BLOK_CONTAINER, CSS_GLOBAL, DOKUMEN_CSS, ADR-0030

### Community 71 - "Verifikasi tanda tangan alat L1"
Cohesion: 0.29
Nodes (11): periksaPin(), ambilDanCek(), ekor(), identitasSpek(), KonteksVerifikasi, lingkunganVerifikasi(), periksaSpek(), periksaUnduh() (+3 more)

### Community 72 - "Tenant dari token build"
Cohesion: 0.22
Nodes (9): ADR-0022, ADR-0093, ADR-0049, refuseRetiredVariables(), resolveTenant(), TenantNotConfiguredError, TenantResolution, toUuid() (+1 more)

### Community 73 - "Keputusan feed, urutan berita, dan aturan berpemeriksa"
Cohesion: 0.31
Nodes (9): ADR-0030 — Written rules finally get a checker, A rule without its checker is a rule that will be broken, ADR-0033 — News sections order by date; two dates separated, publishedDate and updatedDate read from ONE row, Finding: no gate reads any .xml other than sitemap*.xml, ADR-0035 — An Atom feed per news section, and a gate over every .xml, Atom 1.0 chosen over RSS 2.0 because it can be gated, An Atom feed per news section with contents (+1 more)

### Community 74 - "Pemeriksa lockfile dan dependensi"
Cohesion: 0.24
Nodes (8): ADR-0015, bacaJsonc(), BLOK_DEPENDENCY, lock, masalah, pkg, repoRoot, buangTrailingComma()

### Community 75 - "Uji analisis statik dan Core Web Vitals lab"
Cohesion: 0.22
Nodes (8): ADR-0059, ADR-0028, ADR-0032, ci, konfigurasi, keamanan, ADR-0030, pkg

### Community 76 - "Beacon kunjungan halaman"
Cohesion: 0.38
Nodes (8): alamatBeacon(), JALUR_BEACON, MuatanBeacon, PANJANG_JALUR_MAKS, PANJANG_KODE_TENANT_MAKS, TIPE_ISI_BEACON, ADR-0044, webOrigin()

### Community 77 - "Tes ekspor Obsidian"
Cohesion: 0.27
Nodes (8): buildFixture(), cleanup, EXPORT_SCRIPT, fakeGraph(), fakeGraphifyBin(), REPO_ROOT, runExport(), write()

### Community 78 - "Tata kelola repo"
Cohesion: 0.22
Nodes (9): Governance, When a change needs an ADR, Decision flow (ADR, branch, gates, review, release), A defect here travels to every derived site, main-protection ruleset with no bypass actor (ADR-0053), A new rule must bring its own checker, Changes that may not be made alone, Releases via bun run release (rilis.mjs) (+1 more)

### Community 79 - "Pilot Betterleaks informasional"
Cohesion: 0.44
Nodes (7): argvBetterleaks(), formatRingkasan(), main(), parseArgs(), RawLeak, Ringkasan, ringkaskan()

### Community 80 - "Tes versi toolchain"
Cohesion: 0.25
Nodes (6): ADR-0037, ci, dockerfile, ADR-0030, pkg, VERSI

### Community 81 - "Keputusan runtime Bun dan rilis"
Cohesion: 0.25
Nodes (8): ADR-0015 — The Bun runtime closes the family divergence, Lockfile identity check before install, Bun as runtime and package manager, No script may share a name with the binary it invokes, ADR-0017 — This repo carries the OWNER/INTERNAL admin pages, The checker runs the built artefact, not the source, bun build folds dotted process.env.NODE_ENV into a literal, The releaser runs the gates its documents demand

### Community 82 - "Keputusan CSP dan data terstruktur berita"
Cohesion: 0.29
Nodes (8): vite assetsInlineLimit set to 0, Strict Content-Security-Policy sent by penyaji.mjs, JSON-LD stays inline as a data block, Permissions-Policy as the fifth security header, Theme switcher moved to public/tema.js, NewsArticle with an organisation-level author, A tab declares itself a news section (urutanSeksi), A feed carries a summary, not the article's markup

### Community 83 - "Keputusan pin TypeScript dan runtime Bun"
Cohesion: 0.25
Nodes (8): ADR-0037 TypeScript 6.x pin keeps astro check alive, astro check Type check gate, awcms divergence astro-files-not-type-checked, TypeScript ^6 pin, tests/versi-toolchain.test.mjs, @astrojs/node and compression deliberate keeps, node:* built-ins are Bun's own, kept, tests/runtime-bun.test.mjs gate

### Community 84 - "Ikon situs"
Cohesion: 0.39
Nodes (8): Rounded Square Icon Backdrop (64x64, rx=14), Sky-to-Emerald Brand Palette (Tailwind-family hues), Diagonal Blue-to-Green Linear Gradient (id=f), Favicon Brand Mark (Traffic Light App Icon), Three Stacked Signal Lamps (red, amber, green), Red/Amber/Green Status Color Semantics, Traffic Light Housing Glyph (dark pill, 85% opacity), Traffic Signal Motif (lampu lalu lintas)

### Community 85 - "Tes audit serapan"
Cohesion: 0.25
Nodes (5): ADR-0117, jalankan(), LIB, sementara, SKRIP

### Community 86 - "Pembaruan graf pengetahuan"
Cohesion: 0.29
Nodes (5): after, before, fail(), GRAPH_PATH, run()

### Community 87 - "Alur CI dan pembangunan ulang"
Cohesion: 0.33
Nodes (7): CI workflow (check + build jobs), Workflow values reach the shell through env, and checkout keeps no credentials, Rebuild workflow (Coolify deploy trigger), GitHub Actions pinned to commit SHA, Build job conditioned on vars.AWCMS_API_URL, Coolify deploy endpoint via POST, Publish to webhook to rebuild chain

### Community 88 - "Dependensi pengembangan"
Cohesion: 0.29
Nodes (7): @axe-core/playwright, devDependencies, @axe-core/playwright, @playwright/test, @types/bun, @playwright/test, @types/bun

### Community 89 - "Tes runtime Bun"
Cohesion: 0.29
Nodes (5): ADR-0050, dockerfile, ADR-0030, pkg, RUNTIME_BINARIES

### Community 90 - "Batas backend dan baca-saja ke awcms"
Cohesion: 0.29
Nodes (7): What counts as backend: stores, decides permissions, runs business rules, cross-tenant, or serves others, The unit of a backend need is a module in awcms, through module admission, A BFF may call, assemble and hide credentials; it may not store, decide, or become the last reference, This repo READS awcms and does not write, tanpa-backend gate: no backend-class dependency, no non-GET fetch, no persistence artefacts, A one-file exemption to the non-GET gate, bought with two new assertions, The reader-browser class grows from three to four, and the fourth WRITES

### Community 91 - "Konfigurasi TypeScript"
Cohesion: 0.29
Nodes (6): astro/tsconfigs/strict, compilerOptions, jsx, jsxImportSource, moduleResolution, extends

### Community 92 - "Pelapor gerbang dan standar skrip"
Cohesion: 0.33
Nodes (4): createReporter(), formatReport(), ADR-0030, scripts

### Community 93 - "Uji gerbang aset"
Cohesion: 0.29
Nodes (4): jalankan(), PUBLIC_LENGKAP, sementara, SKRIP

### Community 94 - "Keputusan menolak sematan video dan peta pengalihan kosong"
Cohesion: 0.33
Nodes (6): The snippet never becomes HTML, and no markup is assembled in JavaScript, ADR-0046 — A video embed is refused here, and that is a divergence rather than an omission, A template's operator is not a deployment's operator — a flag would arrive pre-wired, video_news renders as a link; frame-src stays absent from the CSP, The template's own redirect map is EMPTY — a template has no URL history, A template's version number is the only thing its derived sites have

### Community 95 - "Indeks keamanan"
Cohesion: 0.40
Nodes (5): Security index, COOP/CORP premise collapses on first admin surface, CSP decided only in server/penyaji.mjs, HSTS production-only, reverse-tested, No raw-HTML path from the CMS (content-blocks.ts)

### Community 96 - "Dukungan dan kebijakan keamanan"
Cohesion: 0.50
Nodes (4): Defect Classes That Do Not Fail a Build, This Repo's Attack Surface, Security Policy, Support

### Community 97 - "Beacon dan buletin hanya bila dinyatakan"
Cohesion: 0.50
Nodes (4): The box is hidden until its script runs, and `[hidden]` is made to win over author display rules, A site DECLARES the beacon; the template ships it off by default, The privacy page grows a section when, and only when, the form does, SITE_NEWSLETTER: three surfaces appear together or not at all, and only where AWCMS_API_URL is set

### Community 98 - "Aturan peta pengalihan dan label faset"
Cohesion: 0.67
Nodes (3): A value with no readable PO-catalogue label renders no chip; facet parameters are an allow-list, Exact paths, never patterns; locale prefixes written out explicitly, pengalihan gate: no chain, no loop, no non-canonical key or target

## Ambiguous Edges - Review These
- `Three Stacked Signal Lamps (red, amber, green)` → `Sky-to-Emerald Brand Palette (Tailwind-family hues)`  [AMBIGUOUS]
  public/favicon.svg · relation: conceptually_related_to

## Knowledge Gaps
- **529 isolated node(s):** `Kerentanan keamanan lewat GitHub Security Advisory, bukan issue publik`, `Konten situs tinggal di instans awcms, bukan di repo template`, `Dependabot package-ecosystem bun`, `Entri ignore typescript >=7`, `Grup update minor-dan-patch` (+524 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `Three Stacked Signal Lamps (red, amber, green)` and `Sky-to-Emerald Brand Palette (Tailwind-family hues)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **Why does `bun` connect `bun` to `opengrep-scan.ts`, `audit-graf.mjs`, `penyaji.mjs`, `portable-text.ts`, `a11y.axe.mjs`, `rilis.mjs`, `pasang-bandit-phpstan.ts`, `audit-dokumen.mjs`, `verifikasi-tanda-tangan.test.ts`, `audit-graf.test.mjs`, `purge-cdn.test.mjs`, `package.json`, `audit-konten.test.mjs`, `knowledge-graph-label.test.mjs`, `jalankanLinter`, `verifikasi-tanda-tangan.ts`, `knowledge-obsidian-export.test.mjs`, `betterleaks-pilot.ts`, `audit-serapan.test.mjs`, `knowledge-graph-update.mjs`, `audit-aset.test.mjs`?**
  _High betweenness centrality (0.265) - this node is a cross-community bridge._
- **Why does `Four upstream principles against the rules here: two reused, two extended` connect `Four upstream principles against the rules here: two reused, two extended` to `kontrak-awcms.test.mjs`, `ADR-0061 development flow v2.1 and AI output quality review`, `ADR-0030 — Written rules finally get a checker`, `AGENTS.md working contract`, `Nine audit gates (check, test, audit:*)`, `ADR-0034 — Public by default; USER admin only when declared`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Why does `ADR-0039` connect `audit-graf.mjs` to `kontrak-awcms.test.mjs`, `audit-graf.test.mjs`, `site.ts`, `cek-lockfile.mjs`, `audit-dokumen.mjs`, `audit-serapan.mjs`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AGENTS.md working contract` (e.g. with `Encode per output context, store the original value` and `Two rich-content patterns: HTML sanitization or closed vocabulary`) actually correct?**
  _`AGENTS.md working contract` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Kerentanan keamanan lewat GitHub Security Advisory, bukan issue publik`, `Konten situs tinggal di instans awcms, bukan di repo template`, `Dependabot package-ecosystem bun` to the rest of the system?**
  _529 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `opengrep-scan.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05280437756497948 - nodes in this community are weakly interconnected._