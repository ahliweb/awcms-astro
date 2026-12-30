---
name: awcms-astro-integrasi
description: The awcms-astro ↔ awcms integration contract — the tenant coming from the machine token, the build feed traversal (view=full + cursor), media resolution + media origin for img-src, and the refusals that MUST be imitated. Use when touching src/lib/content.ts, src/lib/awcms/**, scripts/asal-media.mjs, or when a build publishes a site that looks right but is missing content.
---

🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](SKILL.id.md)

# awcms-astro — the integration contract with `awcms`

This repo **consumes** `awcms`; it does not serve an API. `src/lib/awcms/client.ts`
is the only file that contacts `awcms`, and `src/lib/content.ts` is the only
place a component touches the result.

## Rules that may not be broken

| Rule | What happens when it is broken |
| --- | --- |
| A component **never** fetches its own data | One HTTP request per rendered card, or an async component |
| The traversal uses `view=full` **and** `order=created_at` | The list returns SUMMARIES; `contentJson` is `undefined`, article bodies are empty, sections are empty, **and the build stays green** |
| Every page is walked through `nextCursor` | The site is published with articles missing — and the ones missing are the newest |
| The tenant comes from the **token**, never from a header | `awcms` derives the tenant from the machine credential and ignores a header that says otherwise |
| A `published` post without `publishedAt` **is not published** | `awcms` answers 404 for that post on its own public surface (`/{locale}/blog/{tenantCode}/**` since its ADR-0098); the static site publishes it — two surfaces disagreeing about what is live |
| Ordering comes from the field the section **declares**, ending on the SOURCE slug | A comparator returning 0 hands the pair over to the API's ordering. Breaking ties on the title makes a section run in a different order in each language |
| `publishedDate` and `updatedDate` are read from **one row** | Paired across rows → `dateModified` precedes `datePublished` on valid content, and the crawler discards the whole block |
| Silently truncating data is a **failure**, not an optimisation | See every row above |

## Surfaces — THIRTEEN that are called, three that are not

**Six of the thirteen are a different CLASS, and reading past that is how the
next one lands wrong.** `/api/v1/site-search/query`, `/suggest`,
`/api/v1/analytics/collect` and the three `/api/v1/newsletter/*` paths are
called from the READER's browser at runtime; the other seven are called by
`astro build` from a machine holding a read-only credential.

**One of the six WRITES**, and it is the only one that does: a subscribe POST
makes `awcms` send mail to an address somebody typed. A wrong shape there does
not leave a page empty — it sends something, or silently stops sending, to a
person who asked for it (ADR-0049).

**And the six do not share one rule.** The two search paths must carry NO
header — there is no `OPTIONS` handler behind them. The beacon and the three
newsletter paths MUST carry one (`content-type: application/json`), because
`checkOrigin` over there refuses a form-like content type and their `OPTIONS`
handlers exist for the preflight that follows. Making them consistent, in either
direction, kills one of them in the browser. The gate below cannot see the
difference — it extracts string literals from `src/`, and who executes them is
not something a regex can know. What the difference decides is where a broken
contract surfaces: in a stranger's browser, silently, rather than in a build
somebody is watching. See ADR-0043.

The difference matters, and it was once written wrongly in this file as "five
surfaces in use". The `awcms` assessment of 4 August 2026 briefly recorded SIX,
and ADR-0065 over there — which landed the same day — still writes "6 path"; it
was never edited, and it should not be. What corrected the number is a commit a
day later that split `CONSUMER_PATHS` into **three** CONSUMED paths (called
today) and **two** COMMITTED ones (promised through an ADR, deliberately frozen
before any caller exists: `/auth/session`, `/access/machine-credentials`).
`GET /blog/posts/{id}`, removed by ADR-0018, was not frozen with them. The gate
over there prints "OK — 5 consumer paths" today, along with the 16 components
reachable through `$ref` closure.

A non-additive change to a response shape is therefore red in `awcms` CI first.
**What obliges this file to change is a regeneration that touches a CONSUMED
path**, not every regeneration: the fixture over there was regenerated on
13 August 2026 and what it touched was only COMMITTED paths — **not** entirely
additively: `summary` and three already-frozen `description` fields were
rewritten too, and that is precisely why that fixture HAD to be regenerated
rather than pass as it stood (its comparator compares scalars by equality). A
rule written more broadly than "a regeneration that touches a CONSUMED path"
would read as a promise that has already been broken.

The list below is therefore **gated**, not written by hand:
`tests/kontrak-awcms.test.mjs` extracts the `/api/v1/…` paths from the `src/`
source code and refuses the list if it diverges from them, in both directions. It
is what makes a new surface unable to land without this file changing too.

**The fourth surface landed on 22 August 2026** — `/api/v1/site-profile/composed`
(`awcms` #596, ADR-0102), which is where a site's own identity comes from. It
went through this gate in the order the Definition of Done requires and that
order is worth reading once, because it is the whole point of a cross-repo
contract: `awcms` froze the shape FIRST, entering it as **COMMITTED** — a
promise, since nothing called it yet — and only then did this repo start
calling it, at which point the entry moves to CONSUMED over there. Doing it the
other way round would put this build on a shape the other repo had not agreed
to keep, which is exactly the failure the fixture exists to move back to where
someone can see it.

**The fifth landed the same way** — `/api/v1/blog/terms` (`awcms` #597 item 1,
ADR-0104), the tenant's vocabulary, which is what makes a category or tag
archive possible at all. Two things about it are not optional:

- **Always `?order=created_at` with `nextCursor`, never the default list.** That
  list is `name ASC` with a bounded `LIMIT` and returns a bare array — nothing
  in it can say "there are more". A tag vocabulary grown over a 23,906-article
  archive would be truncated at around the letter B, and the site would build a
  hundred archive pages out of thousands with every gate green.
- **The build credential's role needs `blog_content.taxonomies.read`.** A
  credential minted before `awcms` ADR-0104 holds it only if its role already
  did. A 403 or 404 warns and builds without archives; anything else throws — an
  empty vocabulary is a legitimate state, so a blanket `catch` would make "your
  CMS is down" and "this newsroom uses no categories" the same event.

**The sixth and seventh landed together** — `/api/v1/blog/menus` and
`/api/v1/blog/widgets` (`awcms` #597 item 6, `awcms` ADR-0105). They could only
be frozen AFTER `awcms` #652 gave both responses an actual schema: before that
each declared an array of bare `object`, which is not a wrong shape but no
shape, and freezing it would have frozen a promise nothing can ever fail
against.

Two rules on them, and neither is optional:

- **The CMS menu does NOT replace the tab bar.** An `awcms` menu item carries
  ONE label — there is no per-locale label in the schema — so a CMS-driven
  primary navigation would put this site's main interface back into a single
  language. The tab bar renders through the PO catalogue and stays; the CMS menu
  is a secondary footer region.
- **`bodyText` is escaped, never rendered as HTML.** The write path over there
  REFUSES markup rather than sanitizing it, so rendering it as HTML would grant
  the trust that path declined.

A menu item of type `page` is dropped with a warning naming it: this template
has no page route, and a published dead link is a reader's problem while the
warning reaches the editor who can fix it.

<!-- permukaan:dipanggil:mulai -->
| Surface called | Called from |
| --- | --- |
| `/api/v1/blog/posts` | `src/lib/content.ts` — the build feed traversal, `view=full` + `order=created_at` + cursor |
| `/api/v1/media/objects` | `src/lib/awcms/media.ts` — media resolution, max 100 ids per request |
| `/api/v1/media/public-origin` | `src/lib/awcms/media.ts` — the media origin for `img-src` |
| `/api/v1/site-profile/composed` | `src/lib/awcms/profil.ts` — who the site is: masthead, footer, contact, social links, `Organization` |
| `/api/v1/blog/terms` | `src/lib/awcms/taksonomi.ts` — the tenant's vocabulary for the category/tag archives, `order=created_at` + cursor (never the default alphabetical list, which truncates silently) |
| `/api/v1/blog/menus` | `src/lib/awcms/navigasi.ts` — the tenant's navigation menus, rendered as a SECONDARY footer region; the localised tab bar is NOT replaced |
| `/api/v1/blog/widgets` | `src/lib/awcms/navigasi.ts` — widgets in their declared positions; `bodyText` is plain text and is escaped, never rendered as HTML |
| `/api/v1/site-search/query` | `src/lib/pencarian.ts` — the reader's search results. The ONLY surface called from the READER's browser at runtime rather than from the build: no headers, no credentials, tenant from the `Origin` (`awcms` ADR-0107) |
| `/api/v1/site-search/suggest` | `src/lib/pencarian.ts` — the typeahead behind the same box, same origin rule, same anonymity |
| `/api/v1/analytics/collect` | `src/lib/beacon.ts` — one page view, posted from the READER's browser WITHOUT credentials so the `awcms_visitor_key` cookie never lands (ADR-0044). The only request in this repo that carries a header, and it MUST: `checkOrigin` over there refuses a form-like content type, so only `application/json` gets through — which is what the `OPTIONS` handler exists for |
| `/api/v1/newsletter/subscribe` | `src/lib/newsletter.ts` — a reader subscribes from the site's own footer form. The FIRST call in this repo that WRITES from a stranger's browser: it makes `awcms` send mail to an address somebody typed. Carries `content-type: application/json` and no credentials; the tenant comes from the `Origin`, verified against `awcms_tenant_domains` (`awcms` ADR-0118) |
| `/api/v1/newsletter/confirm` | `src/lib/newsletter.ts`, from the page at `/newsletter/confirm` — where the link in the confirmation email lands. This is where consent is recorded, so the token is posted on a CLICK and never on page load: a link scanner in a mail client would otherwise record consent no human ever gave |
| `/api/v1/newsletter/unsubscribe` | `src/lib/newsletter.ts`, from the page at `/newsletter/unsubscribe`. Same shape, and `awcms` PRD §30 makes it the one surface that must never ask a reader to prove who they are first |
<!-- permukaan:dipanggil:selesai -->

### Promised, not yet called — NONE today

`awcms`'s own contract keeps CONSUMED and COMMITTED apart, and its reason
transfers exactly: *"a promise and a dependency both deserve stability, but they
fail differently."* This block is that second list, on this side.

A path here appears in `src/` and is **not called** — the feature that would call
it is switched off. The gate over the table above refuses a path that is in the
source and in neither block, so a surface still cannot land silently; what it can
now do is land as a promise rather than as a lie about what the build calls.

**The block is empty, and that is a state rather than an omission.** Its one
entry, `/api/v1/newsletter/subscribe`, sat here from 27 to 28 August 2026 while
four measured things in `awcms` made the endpoint unreachable from a static
site. `awcms` ADR-0118 closed all four and froze the three newsletter paths as
COMMITTED, so they moved up into the called table above — in that order, which
is the order both repos' Definition of Done requires.

<!-- permukaan:dijanjikan:mulai -->
| Surface promised | Blocked on |
| --- | --- |
<!-- permukaan:dijanjikan:selesai -->

```
NOT CALLED (3)
GET /api/v1/blog/posts/{id}    hydrating one post — REMOVED by ADR-0018.
                               It used to be N+1: one request per post, per build,
                               to an admin endpoint, on every publish. The build
                               feed replaced it. Do not bring it back "for one
                               missing field" — that field is in `view=full`.
GET /api/v1/auth/session       session introspection — it belongs to the portal BFF,
                               which does not exist yet. `awcms` refuses machine
                               credentials here with the same 401 as an unknown
                               token (anti-oracle, ADR-0049), so it is NOT a way
                               to check a build token.
POST /api/v1/access/machine-credentials
                               how a HUMAN issues a build token, once, outside the
                               build. It is frozen as COMMITTED over there, not
                               because this repo calls it. Since 13 August 2026
                               this surface also issues WRITE-class credentials —
                               never use it for a build token.
```

All three are outside the marked block above, and **it is this `NOT CALLED (3)`
fenced block** that is not gated — the marked table above it is gated against the
code in both directions. What guards this block is only a reader's eye. If one of
them starts being called from `src/`, the table above goes red first.

## `awcms` refusals that MUST be imitated in the test doubles

A test whose double is more lenient than the real `awcms` will be green for code
that fails in production. `tests/kontrak-awcms.test.mjs` imitates all of these:

- `view=full` without `order=created_at` → **400**, not ignored.
- Without `view=full` → the list gives a **summary**, not full rows.
- `ids` beyond 100 → **400**, not silently truncated.
- A media id that does not resolve is reported in `unresolved`, **not dropped**.

## Images and share cards

Resolved **once per build** in `src/lib/content.ts`, with the results in
`LocalizedArticle.gambar` and `LocalizedArticle.kartuShare` (ADR-0025/0026).

- The share-card order `seoImageMediaId ?? featuredMediaId` **belongs to `awcms`**;
  do not reassemble it here.
- `awcms` media win over local art in `src/assets/` — specific beats generic
  (ADR-0024/0025).
- **One id missing** → placeholder, the build continues. **Zero out of N** → the
  build fails; that means a token without `media.read`, an older `awcms`, or
  media that is not configured.
- A card carries its **own** MIME type and dimensions. The 1200×630 constant
  applies only to `SITE_SOCIAL_IMAGE`, and only because `.env.example` contracts
  it.

## `img-src` is asked for, not copied

`scripts/asal-media.mjs` asks for the media origin at build time and writes
`dist/server/asal-media.json`; `server/penyaji.mjs` reads it and widens
`img-src`. **Do not** copy `NEWS_MEDIA_R2_PUBLIC_BASE_URL` here — two copies of
one value that agree until one of them is edited, with a failure that never names
its cause: images silently blocked by a policy that looks perfectly fine.

The `Dockerfile` **must** copy that file. Without it the server falls back to
`img-src 'self'` and every article image is blocked, on an image whose build was
green.

## Order of work: ownership and contract first, not code (ADR-0057)

[ADR-0057](../../../docs/adr/0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.md)
(Accepted 20 November 2026) reads "`awcms` first" as ordering **ownership and
contract**, not code. It changes no norm of ADR-0034 or ADR-0038.

- **Gate A, design readiness:** the backend need and owner are named and the
  contract operations are agreed in `awcms`. Frontend work may start; no
  handler is required.
- **Gate B, build against a mock:** the mock is generated from the agreed
  contract, never hand-written to fit the screen; every state is exercised.
- **Gate C, integration and release:** the capability exists in `awcms`, the
  `owner` screen exists there, contract tests pass on both sides, and a check
  ran against the real backend. A mock or the stand-in `awcms` never replaces C.
- **Merge rule for the mock stage:** frontend at the mock stage may merge to
  `main` before gate C **only when inert**: nothing declared in
  `permukaanAdmin` and no new surface called by the build. Otherwise it waits
  on a branch until C.
- The contract snapshot is made on the `awcms` side (option C′, `awcms`
  ADR-0167). This repo keeps a pinned part of it, described in the next section.

## The pinned contract copy

`tests/fixtures/awcms-contract/` holds the examples and schemas of the thirteen
called operations, cut from the fixture pack and the OpenAPI document that
`awcms` publishes at one commit. `pin.json` names the commit and the hashes.

- `tests/awcms-contract-fixtures.test.mjs` runs the build adapters over it and
  records every field they read. A field the contract does not declare fails the
  test by name. The search types, the request bodies and the stand-in `awcms` of
  the browser gate are held to the same schemas, and the query parameters to the
  ones each operation accepts. Types are not compared.
- Four fields the gallery of the canonical body reads (`caption`,
  `mediaObjectId`, `mediaType`, `url`) are not specified upstream: the contract
  says only that an item is an object. The test names them as an exception.
- To move the pin: `bun run contract:pin <40-character sha>` (a commit on `main`
  of `awcms`; anything else is refused), then `bun test`. A
  red test names the field `awcms` changed. Fix the adapter, not the copy.
- `bun run contract:check` proves that the copy is what `awcms` published. It is
  not a CI step yet: run it when a pull request touches the copy.
- A change `awcms` makes after the pinned commit is not seen here until the pin
  moves. Move it when an absorbed `awcms` ADR touches one of the thirteen, and
  before adding a surface.
- A green run is gate B evidence. It never replaces gate C, a check against a
  real backend.

## Before adding a fourth surface

Apply the [ADR-0023](../../../docs/adr/0023-penahanan-dipersempit-pekerjaan-tanpa-awcms.md)
test: **would this change be rewritten if `awcms` changed?** If yes, it needs an
`awcms` instance to be proven — and **"the endpoint already exists" is not an
answer of "no"**. This template repo has no instance; that is exactly why its CI
conditions the build on `vars.AWCMS_API_URL`.

That test was **not** withdrawn when the ADR-0021 hold ended
([ADR-0027](../../../docs/adr/0027-penahanan-adr-0021-selesai.md)). Its premise
changed; its boundary did not.

## `awcms` decisions that change what is true here

Check these when `awcms` releases a new ADR — not every time, but every time an
ADR touches public content, media, or credentials.

| `awcms` | Its consequence here |
| --- | --- |
| ADR-0049/0050 — machine credentials + BFF session handover | **Already absorbed.** The tenant comes from the token, with no tenant header |
| ADR-0056 §B — a media object may be purged, its reference becoming inert | **Already absorbed.** One id missing → placeholder; ZERO out of N → the build fails |
| ADR-0071 — the URL vocabulary is split; supersedes ADR-0059 | **Already absorbed** ([ADR-0036](../../../docs/adr/0036-news-adalah-kosakata-repo-ini-dan-sebuah-tab-yang-memikulnya.md)). All four `/news/**` routes were **removed** in `awcms` on 8 August 2026 and now 301 to `/blog/{tenantCode}/**` — **except** for a tenant with `legacyTenantRouteEnabled: false`, which has already switched off its entire public content surface and is therefore still answered 404 rather than given a 301 towards a certain 404 (`awcms` ADR-0071 §4 item 3); `publicRouteMode` and `withHostResolvedBlogTenant` were withdrawn along with them. `/blog/**` is now permanent `awcms` vocabulary — **path-scoped**, not host-resolved — and `/news/**` is this repo's vocabulary, in the shape of a tab. The old sentence "both are host-resolved, so one domain can only be served by one of them" no longer describes anything and has been deleted from this row. **The SHAPE of that vocabulary moved again on 15 August 2026** — see the ADR-0098 row below; the ownership split it decided did not |
| The `published_at` public predicate on the `awcms` news routes | **Absorbed since 7 August 2026** (ADR-0033). `IS NOT NULL` is imitated exactly; `<= now()` is imitated with a 15-minute clock-skew tolerance, because the two timestamps come from two machines and the normal path is publish → webhook → build. `visibility` is deliberately kept STRICTER: static output has no "only through a direct link" state |
| ADR-0061 — host-resolved surfaces may be cached at the edge | Not applicable: this site does not go through Varnish, and has no 404 branch that distinguishes tenants |
| ADR-0062 — skills are gated against their code | **Fully absorbed since 5 August 2026.** `bun run audit:dokumen` checks the file paths named by this file AND the `ADR-NNNN` citations — one that does not resolve to `docs/adr/` and is not marked as another repo's is a violation |
| ADR-0065 — the `awcms-astro` consumer contract is frozen | **The boundary is guarded from both sides.** The marked table above is gated here (ADR-0030); the response shapes of its five paths are frozen over there (additive subset, `$ref` closure). When the fixture over there is regenerated touching a CONSUMED path, the adapter here changes too — simultaneously |
| ADR-0070 — the family roles: this repo bears public + USER admin | **Already absorbed** ([ADR-0034](../../../docs/adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md)). Not adapter work, but it is what determines that a fourth surface **may** exist one day. Its condition is recorded there: that narrowing holds as long as `owner` stays refused by a gate here |
| ADR-0073 — `suspended` is a SERVICE status | **A NEW build failure mode.** A `suspended` **or** `inactive` tenant is answered `403 TENANT_SUSPENDED` (`matchedPolicy: "tenant_suspended"`), and since that ADR the refusal reaches **machine credentials** too. It is decided before permissions are looked up, so no token scope fixes it. The build fails completely, zero files published — and it reads exactly like a revoked token |
| ADR-0084 — an entitlement REFUSES, it never grants | **New refusal vocabulary, but it CANNOT yet reach this build.** `403 ENTITLEMENT_REQUIRED` has the same shape as `TENANT_SUSPENDED` — above the grant lookup — but entitlements are decided per MODULE, and the only `awcms` module declaring one today is `tenant_domain` (`custom_domain`, in the DEFAULT package, refusing zero tenants). This build only calls `blog_content` and `media_library`. Recorded for its shape, not because it has appeared in a log. The same ADR raised the family's `moduleDescriptorContractVersion` to **3.1.0** (the optional `requiresEntitlement` field) — a pure addition, zero work here |
| ADR-0083 — the `awcms` template deploys to ONE environment | **The family vocabulary narrows.** The member `"staging"` was **removed** from the union of module deployment profiles (now `development \| production \| offline-lan`), so neither an example nor a document here may narrate "a staging token" as an environment on a par with production |
| ADR-0093 — a suspended partner STOPS reaching | **A CONDITIONAL build failure mode — the first that depends on who ISSUED the token.** `403 PARTNER_SUSPENDED` (`matchedPolicy: "partner_suspended"`) refuses every **delegated** actor whose partner is no longer `active`, at the chokepoint, per request. A machine credential inherits the `principal_kind` of its service account, and nothing in the `awcms` issuing path forbids that service account from being a **delegated** tenant user: the service-account picker lists every tenant user without filtering by kind. Whoever picks wrongly is certainly the site's tenant admin — the agency itself cannot issue anything in `identity_access` (`awcms` ADR-0090). The rule is therefore operational: issue the build token on a service account belonging to the **site's** tenant. And its diagnosis is deliberately made harder by a decision that is correct over there: suspension makes a grant **inapplicable, not absent**, so inspecting the grant list will not show anything missing |
| ADR-0094 — a data subject is answered PER TENANT | **Zero adapter work, and that is exactly what has to be recorded.** This build publishes a **static copy**, so anonymising a subject in `awcms` does not reach a single already-published file until the next build — and copies already distributed can live longer still (CDN caches, the git history of `dist/` if a site commits its output). **That obligation is now LIVE — do not read the old sentence here.** This entry used to say the template publishes *zero per-person data*; [ADR-0042](../../../docs/adr/0042-a-byline-is-the-first-per-person-data-this-template-publishes.md) retires that claim. Since `awcms` ADR-0109 an author may opt into a public byline, and it is rendered on all three surfaces that name an author: the article page, the JSON-LD `author` — a `Person` when there is one ([`src/lib/schema.ts`](../../../src/lib/schema.ts)) — and the article's Atom entry ([`src/lib/feed.ts`](../../../src/lib/feed.ts)). Both are gated now ([`tests/schema.test.mjs`](../../../tests/schema.test.mjs), [`tests/feed.test.mjs`](../../../tests/feed.test.mjs)), including the refusal to emit `@id`/`url`/`sameAs`/`<uri>`/`<email>` beside the name. **No new surface is called** — `authorByline` rides on `?view=full`, which the build already traverses. What bounds the exposure: the byline is opt-in, `NULL` (every pre-ADR row) renders no byline row at all rather than the publisher's name, and a site that publishes bylines must be able to trigger a **rebuild** — stated, not gated, because nothing here can observe an erasure in `awcms`. The same ADR raised the family's `moduleDescriptorContractVersion` to **4.0.0** (the `SubjectDataErasure` union widens, `tenantColumn` becomes `string \| null`) — zero work here, because this repo declares no module descriptor at all |
| ADR-0092 — machine credentials may WRITE | **An old premise falls, and it is a security premise.** "Machine credentials cannot write" stops being a property of the CLASS: a write class exists, with an action ceiling of `create`/`update` **in code** (not a column), mandatory CIDR binding, **REFUSED when `clientIp` is unknown** (fail-closed), a maximum age of 30 days (database CHECK 31) instead of 365, and the refusal sentinel `machine_credential_write_forbidden`. Every credential issued before its migration stays read-only, with no backfill. **This repo's build token MUST stay in the read class** — now an issuing decision that is maintained, not a property that is inherited. Absorbed in [`.env.example`](../../../.env.example) and in the [ADR-0018](../../../docs/adr/0018-kontrak-build-token-mesin-dan-traversal-konten.md) banner |
| ADR-0098 — the cache key carries the locale, and it carries it in the PATH | **The first `awcms` decision since ADR-0071 to change the SHAPE of a public URL, and the first in a long while that touches nothing in the adapter.** Since 15 August 2026 the canonical public content URL over there is `/{locale}/blog/{tenantCode}/**`; the bare path renders nothing and answers `307`, `private, no-store`. Two consequences here, and both are documentation rather than code. **First:** every sentence in this repo pointing a reader at `awcms`'s own public surface was naming a URL that now redirects, and a retired `/news/**` link is now **two hops** — `301` to the bare path, then `307` to the prefixed one — because the `Location` rewrite over there only carries a locale the reader already had. **Second, and it is the one worth holding on to:** this repo does **not** follow the prefix. Its default locale keeps the root (`/panduan/`, not `/id/panduan/`), because the failure ADR-0098 exists to prevent is structurally unavailable in a static build — `server/penyaji.mjs` reads `req.url` and nothing else, so the cache key and the body already agree. What IS imported is that ADR's decision 2: `Vary: Cookie` and `Vary: Accept-Language` are REFUSED on every response here. Recorded with its checker in [ADR-0041](../../../docs/adr/0041-locale-stays-at-the-root-and-two-vary-names-are-refused.md) |
| ADR-0097 — English is the source language, Indonesian the mirror | **Family alignment, and this repo got there first.** The same decision landed here as [ADR-0039](../../../docs/adr/0039-english-is-the-source-language.md) with the same mechanism — the marker moves to the mirror, the gate DETECTS drift and never translates, and the ledger may only shrink. The one difference is size, and it is worth knowing before reading anything over there: that repo's ledger opened at **253** outstanding documents, so **a bare `<name>.md` in `awcms` is still Indonesian far more often than not**. Do not read an `awcms` document's path as a promise about its language yet |
| ADR-0095/0096/0099 — the reader's language, the self-service account surface, and the login address | **Nothing for the adapter — and their place is not this file.** All three shape an AUTHENTICATED surface: where a language preference lives (the PRINCIPAL, global, no `tenant_id`), what someone may change about themselves with no permission at all, and what proof an address transfer needs. They matter to this repo's SECOND role and their consequences are recorded in [`permukaan-admin-user.md`](../../../docs/awcms-astro/permukaan-admin-user.md) §5. Named here only so their absence from this table reads as "examined, belongs elsewhere" rather than "not yet read" |

**The `awcms` ADR wave 0072–0099 (9–15 August 2026) has been read in full, and
what does not appear in the table above is not relevant here — not merely
unexamined.** What is not relevant, with its reason, so that the silence can be
told apart: 0072 (decision log retention), 0074/0077 (the outbox and sync pull),
0075 (SSE), 0076 (retention descriptors for infrastructure tables), 0078–0082
(grant shapes, user groups, invitations), 0085–0088 (identity, lockout, MFA,
tenant selection), 0089–0091 (partners, delegated access, attribution) — all of
them touch **authenticated** surfaces and not one touches the static build path.
**The last three clusters** (0078–0082, 0085–0088, 0089–0091) do still matter to
this repo, but their place is
[`permukaan-admin-user.md`](../../../docs/awcms-astro/permukaan-admin-user.md),
not this file: they shape the USER admin surface, not the content adapter — and
so do 0095, 0096 and 0099, which have a row above for that reason alone.

## The timeout: it exists, and it is NOT the same as a retry

`awcmsGet` installs an `AbortSignal.timeout` — 30 seconds by default, changed
through `AWCMS_API_TIMEOUT_MS`. It does not collide with the "no retries" rule
above, and the difference is worth holding on to: **no-retries decides what
happens when `awcms` answers badly; the timeout decides what happens when it
never answers at all.** Both end the same way — the build fails, zero files
published.

What it guards against is not slowness but **silence**: a connection that is
accepted and then never answered, the most common failure shape of a database
that has run out of connections. `fetch` has no default timeout, so before this
the build hung until the CI job limit killed it — with a message naming the job,
not `awcms`.

Two things not to change without reading why:

- **The limit is generous (30 seconds), and that is deliberate.** `view=full`
  carries the whole `contentJson`; a large tenant on a cold database can legitimately
  be slow. Setting it to a "healthy request path" value turns a slow build into a
  failed build — the opposite of its purpose.
- **A malformed value is REFUSED, including `0`.** `0` looks like "no limit" and
  in fact restores exactly the hang this gate exists to prevent.

## The absorption ledger — every `awcms` decision, with a verdict

The table above records CONSEQUENCES. This block records COVERAGE, and it is
the half that had no checker: `audit:dokumen` asks whether a cited ADR
resolves; nothing asked whether an `awcms` decision exists that nothing here
cites. That question's answer drifted for twelve decisions — ADR-0100 through
ADR-0116, accepted in nine days, of which this repo cited five. Two of the
misses were not small: ADR-0100 §5 names a pull request IN THIS REPO as the
condition for deleting a compatibility writer `awcms` still carries, and
ADR-0114 replayed 67 redirect rules against this repo's built server and got
404 on every one.

`bun run audit:serapan` reads the block below and refuses three things: a gap
in the numbering, a `belum` count that disagrees with its stated ceiling, and —
when the network allows — an `awcms` ADR that has no row here at all. That last
check is the only one that can catch "`awcms` shipped ADR-0117 and nobody
looked"; it is SKIPPED and says so when the index cannot be fetched, because a
gate that reddens on a dead network gets switched off and a gate that greens on
one lies in the comfortable direction.

Three verdicts, and the middle one is the point: **silence has to be
distinguishable from oversight.**

- `diserap` — its consequence is recorded in a named document here.
- `diperiksa` — read, does not touch the static build path, reason stated.
- `belum` — nobody here has read it. A shrink-only ledger, like ADR-0039's.

<!-- serapan:adr-awcms:mulai -->

    lantai: 0049
    plafon-belum: 0

`lantai` is ADR-0049 because that is where the relationship starts: machine
credentials and the BFF session handover are the first `awcms` decisions this
repo is a party to. Below it, `awcms` ADRs 0000–0048 are platform foundations
predating this consumer, and this repo has **not** examined them systematically
— that is stated here rather than implied by their absence.

An optional `unissued: NNNN` line in that header names the numbers `awcms`
skipped: no ADR file carries them, so they get no verdict. None is skipped today.
If `awcms` publishes one later, the freshness check reports it because it still
has no row, and the row then replaces the declaration, as it did for 0204.

| ADR | Verdict | Where, or why not |
| --- | --- | --- |
| 0049 | diserap | The tenant comes from the token — table above, and `src/lib/awcms/tenant.ts` refuses the retired header variables |
| 0050 | diserap | BFF session handover — table above; the BFF does not exist yet, and `/auth/session` is COMMITTED, not consumed |
| 0051 | diserap | Admin screens consolidated in `awcms` — narrowed by ADR-0070, which [ADR-0034](../../../docs/adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) absorbs |
| 0052 | diperiksa | Region dataset activation becomes a CLI job and its HTTP surface is deleted. No surface this build calls |
| 0053 | diperiksa | Platform-scoped permissions. Shapes an authenticated grant, not a build credential's read path |
| 0054 | diperiksa | Tenant provisioning. One creation path inside `awcms`; a site is provisioned before this repo exists for it |
| 0055 | diserap | Development confined to `awcms` and `awcms-astro` — the premise of [ADR-0023](../../../docs/adr/0023-penahanan-dipersempit-pekerjaan-tanpa-awcms.md)'s test |
| 0056 | diserap | A purged media object goes inert — table above; one id missing → placeholder, zero of N → the build fails |
| 0057 | diperiksa | Blog PAGE lifecycle. This template has no page route; a `page` menu item is dropped with a warning naming it |
| 0058 | diperiksa | Disposition of unenforced permissions. Authenticated surface |
| 0059 | diserap | Host-resolved public content routes — SUPERSEDED by ADR-0071, which the table above absorbs |
| 0060 | diperiksa | Business-scope hierarchy supplied by a tenant admin. Authenticated surface |
| 0061 | diserap | Host-resolved surfaces are edge-cacheable — table above; not applicable, this site does not go through Varnish |
| 0062 | diserap | Skills are gated against their code — table above; `bun run audit:dokumen` is this repo's answer |
| 0063 | diperiksa | Ownership grants run through the chokepoint. Authenticated surface |
| 0064 | diperiksa | Foreign-key columns must be index-reachable. A database rule; this repo has no database |
| 0065 | diserap | The consumer contract is frozen — table above; the boundary is guarded from both sides |
| 0066 | diperiksa | Shared rate limiting and full auth-surface coverage. The three reader-browser calls are rate-limited THERE, and this repo's debounce is a courtesy, not a control (ADR-0043) |
| 0067 | diperiksa | Core Web Vitals collection. `awcms` collects; this repo REFUSES field/RUM measurement and says so — [ADR-0032](../../../docs/adr/0032-dua-celah-terakhir-ditutup-dengan-syarat-kejujuran.md) closes the same gap in a lab |
| 0068 | diserap | Family standards posture and recorded divergences — [ADR-0028](../../../docs/adr/0028-jangkar-standar-performa-dan-keamanan.md) states this repo matches those editions |
| 0069 | diserap | Cross-origin isolation divergence — recorded over there at this repo's request; this repo sends neither COOP nor CORP |
| 0070 | diserap | The family roles: this repo bears public + USER admin — table above, and [ADR-0034](../../../docs/adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) |
| 0071 | diserap | The URL vocabulary is split — table above, and [ADR-0036](../../../docs/adr/0036-news-adalah-kosakata-repo-ini-dan-sebuah-tab-yang-memikulnya.md) |
| 0072 | diperiksa | Decision-log retention. `awcms` internals |
| 0073 | diserap | `suspended` is a SERVICE status — table above; a new build failure mode no token scope fixes |
| 0074 | diperiksa | The outbox. Authenticated/infrastructure; the publish→webhook→build path is documented in `docs/deploy-coolify.md`, not consumed as an API |
| 0075 | diperiksa | SSE. No streaming surface in a static build |
| 0076 | diperiksa | Retention descriptors for infrastructure tables. No consumer surface |
| 0077 | diperiksa | Sync pull. Authenticated surface |
| 0078–0082 | diperiksa | Grant shapes, user groups, invitations. All authenticated; their consequences for this repo's SECOND role live in [`permukaan-admin-user.md`](../../../docs/awcms-astro/permukaan-admin-user.md) |
| 0083 | diserap | The `awcms` template deploys to ONE environment — table above; `"staging"` left the deployment-profile union |
| 0084 | diserap | An entitlement REFUSES, never grants — table above; recorded for its shape, it cannot yet reach this build |
| 0085–0088 | diperiksa | Identity, lockout, MFA, tenant selection. Authenticated; see `permukaan-admin-user.md` |
| 0089–0091 | diperiksa | Partners, delegated access, attribution. Authenticated; see `permukaan-admin-user.md` |
| 0092 | diserap | Machine credentials may WRITE — table above; this build's token MUST stay read-class |
| 0093 | diserap | A suspended partner stops reaching — table above; the first failure mode that depends on who ISSUED the token |
| 0094 | diserap | A data subject is answered per tenant — table above, retired in part by [ADR-0042](../../../docs/adr/0042-a-byline-is-the-first-per-person-data-this-template-publishes.md) |
| 0095 | diserap | The reader's language lives on the PRINCIPAL — `permukaan-admin-user.md` §5 |
| 0096 | diserap | The self-service account surface — `permukaan-admin-user.md` §5 |
| 0097 | diserap | English is the source language — [ADR-0039](../../../docs/adr/0039-english-is-the-source-language.md) landed the same decision here first |
| 0098 | diserap | The cache key carries the locale in the PATH — [ADR-0041](../../../docs/adr/0041-locale-stays-at-the-root-and-two-vary-names-are-refused.md); this repo keeps its default locale at the root and refuses two `Vary` names |
| 0099 | diserap | The login address and what a transfer must prove — `permukaan-admin-user.md` §5 |
| 0100 | diserap | Portable Text is the canonical body, and since #74 this repo **reads `bodyPortableText` directly** (`src/lib/portable-text.ts`). Its §4 keeps `content_json` alive as the ENVELOPE because this repo stores a sidecar in it — that half stands. **Its §5 condition is now MET**, so `awcms` may delete its compatibility WRITER; the fallback here is a separate deletion with its own condition (every row backfilled), and the two must not be done together |
| 0101 | diserap | The client asset budget splits by audience — `READER_BUDGET_BYTES` = 24,000 there. This repo carries the family's reader surface and has no byte budget at all; that gap is now tracked, not merely true |
| 0102 | diserap | Tenant site identity is its own module — the fourth consumed surface, `src/lib/awcms/profil.ts` |
| 0103 | diserap | Newsletter is its own module — three anonymous public endpoints exist and no reader here can reach them. A fourth reader-browser call when it lands, and it must be COMMITTED there first |
| 0104 | diserap | The build reads the taxonomy — the fifth consumed surface, and since [ADR-0045](../../../docs/adr/0045-a-section-comes-from-the-cms-vocabulary-not-from-a-sidecar-only-we-write.md) it is also what decides an article's SECTION |
| 0105 | diserap | Navigation is CMS data and the localised tab bar stays — surfaces six and seven |
| 0106 | diserap | Domain verification proves control of the zone: `_awcms-verify.<host>` TXT, 32 server-minted random bytes, and supplying either half is REFUSED with a 400 naming the field. Zero adapter work — it is how a site's own domain becomes `active`, done once by a human before this repo builds anything for it |
| 0107 | diserap | A reader's browser may search, and the Origin names the tenant — surfaces eight and nine, [ADR-0043](../../../docs/adr/0043-the-readers-browser-calls-awcms-and-nothing-else-changes.md) |
| 0108 | diserap | What an export withholds and what an erasure destroys are different questions. `anonymizedColumns` is now declared separately from `redactedColumns`. Zero adapter work and it sharpens [ADR-0042](../../../docs/adr/0042-a-byline-is-the-first-per-person-data-this-template-publishes.md)'s stated-not-gated obligation: an erasure over there still reaches no already-published file here until a rebuild |
| 0109 | diserap | A byline is opted into — [ADR-0042](../../../docs/adr/0042-a-byline-is-the-first-per-person-data-this-template-publishes.md), the first per-person data this template publishes |
| 0110 | diserap | A video-embed origin is an OPERATOR's decision — `BLOG_VIDEO_EMBED_ENABLED` adds `youtube-nocookie.com` to `frame-src` there. This repo REFUSES an embed and renders `video_news` as a link; recorded as [ADR-0046](../../../docs/adr/0046-a-video-embed-is-refused-here-and-that-is-a-divergence-not-an-omission.md) |
| 0111 | diserap | A tenant's exact redirect beats the retired `/news` family rewrite. Precedence over paths whose vocabulary this repo owns — and it is resolved in a middleware that runs THERE, which is exactly the gap ADR-0114 measures |
| 0112 | diserap | `.astro` frontmatter is type-checked by extraction, because `astro check` cannot run there. The family manifest's `astro-files-not-type-checked` divergence says this repo's TypeScript 6 pin *"is the only reason its gate runs"* — cross-cited from [ADR-0037](../../../docs/adr/0037-pin-typescript-6-adalah-syarat-hidupnya-gerbang-astro-check.md) |
| 0113 | diserap | A legacy rubrik pair flattens to its rubrik, landing on `/kategori/{slug}` — a route THIS repo serves. Its shape-4 decision is retracted; its §Consequences claim that this repo needs no change is false, and ADR-0114 supersedes that half |
| 0114 | diserap | The edge owns the legacy 301s, and an article is found by its id. 67 rules replayed against this repo's real built server: 404 on every one, zero `Location` headers. This origin has no redirect capability at all |
| 0115 | diserap | The migrated archive lands on ONE origin — `/{section}/{slug}/` here — and the importer DECLARES the section into `content_json.awcmsAstro.kategori`, which is why [ADR-0045](../../../docs/adr/0045-a-section-comes-from-the-cms-vocabulary-not-from-a-sidecar-only-we-write.md) keeps the sidecar winning |
| 0116 | diserap | The legacy site is a feature reference, not a migration source. Withdraws the obligation 0113–0115 serve while leaving their mechanics standing — without this row those three read as live work orders |
| 0117 | diperiksa | `:latest` moves only after the release environment's approval signs it. Entirely `awcms`'s own release workflow — this repo builds no container from that pipeline and pulls no `:latest` — so nothing here changes. Recorded because silence and irrelevance read identically |
| 0118 | diserap | The newsletter endpoints answer a cross-origin browser and resolve that origin's tenant, the four blockers this repo measured are closed, and the three paths are frozen as COMMITTED. Absorbed by [ADR-0049](../../../docs/adr/0049-a-reader-may-subscribe-and-the-first-write-from-a-strangers-browser.md), which turns the caller on |
| 0119 | diperiksa | The GitHub Release **badge** is decided with an explicit `--latest`, not inherited from `gh`'s date-and-version default — the second "latest" in the same workflow ADR-0117 only half fixed, and it moved backwards to a four-releases-superseded version when parked runs were finally approved. Nothing here changes: `bun run release` creates a **git tag only**. This repo publishes no GitHub Release, no container image, and no `:latest` of any kind, so there is no badge to decide. Recorded because silence and irrelevance read identically — and re-read the moment this repo grows a release workflow, because the defect is invisible in final state: two events that cancel out look exactly like one that never happened |
| 0120 | diperiksa | The admin redesign splits one status hue into three token families (`-strong`, the new `-on-soft`, plus a new `--color-border-strong`) so `awcms`'s WCAG contrast promise is gated rather than asserted. Every file it touches — `tokens.css`, `admin.css`, `AdminLayout.astro`, `sidebar-menu.ts`, `admin-icons.ts`, `design-token-contrast-check.ts` — is `awcms`'s own admin shell, and this repo carries none of them: admin screens went back to `awcms` in ADR-0020, narrowed only for a USER surface a derived site may declare through `permukaanAdmin` (ADR-0034), and this template ships no such surface. This repo's own token mapping in [`ui-ux-design-system.md`](../../../docs/awcms-astro/ui-ux-design-system.md) already states its "gaps against the AWCMS vocabulary" as a staged, manual adoption path, not a sync — so a values-only redesign over there does not reach a template with no admin implementation to redesign |
| 0121 | diperiksa | `defineTenantRoute`'s `authorize` gains a third, any-of array shape so a route with no permission common to every caller it must admit — `PATCH /api/v1/media/objects/{id}` is the first — still clears the chokepoint before body validation. Zero migrations, zero permission changes, zero OpenAPI change: it is an internal fix to `awcms`'s own authorization plumbing for an authenticated admin route this build's read-only machine credential never calls, so nothing here changes |
| 0122 | diperiksa | Admission of `omes_control`, a new domain module in `awcms` for an operator-side control-plane product's fleet/deployment/backup/job infrastructure — eight tenant-scoped, RLS-forced tables and their own `/admin/*` screens, entirely SYSTEM admin under `awcms`'s own roof (ADR-0051/0055/0070, all already absorbed above). No API surface this build calls, no content or media path, no consumer contract touched — this repo's role stops at public pages and an optional USER admin surface, and operator-side infrastructure management is neither |
| 0123 | diperiksa | `age` encryption, an HMAC-authenticated manifest, an off-site copy adapter, and an unattended restore drill for `awcms`'s own Postgres backups (`deploy/backup/*.sh`), run inside `awcms`'s database container against `awcms`'s database. No API surface, no schema this repo reads, no consumer contract touched — this repo has no database of its own to back up, and holds neither the age identity nor the HMAC key this decision introduces |
| 0124 | diperiksa | Obsidian, when opened over `awcms`'s own Graphify knowledge graph, opens a dedicated `knowledge/` vault there rather than that repo's root — a filesystem/tooling boundary for `awcms`'s own contributors reading `awcms`'s own ADRs and modules through Graphify. This repo ships no `knowledge/` vault, no Graphify export, and no Obsidian workflow of its own, and this decision changes none of the three; it governs where `awcms` lets an optional editor look, not what either repo serves or builds |
| 0125 | diperiksa | Three admin v2 primitives in `awcms`'s own `AdminLayout` (confirm dialog replacing `window.confirm()`, settings save bar, reason panel replacing `window.prompt()`), including the `/admin/media` delete flow. All SYSTEM admin UI under ADR-0051; this repo carries no `AdminLayout` and declares no `permukaanAdmin` surface, so it neither receives these components nor calls an endpoint they changed. Re-read if a site ever declares a USER admin surface here: it would have to build its own accessible confirm and reason affordances rather than reach for `confirm()`/`prompt()` |
| 0126 | diperiksa | Admission of `inventory`, a generic append-only multi-location stock ledger (`sql/169`–`170`, API-first, no screens). Authenticated tenant-scoped ERP surface; no content, media, feed or public route, and nothing in the consumer contract of ADR-0065. Its named consumer is a consumer product repo, not this template |
| 0127 | diperiksa | Admission of `tax`, a jurisdiction-neutral calculation module (exact `bigint` rationals, immutable rule versions, server-authoritative snapshots). Authenticated ERP API with no screens. Its follow-up 3 lists `awcms-astro` as a possible "consumer adapter" replacing a flat tax percentage, but this template computes no price, cart, order or tax anywhere in `src/` or `server/` (`BiayaTable.astro` only renders a labelled `pajak-daerah` fee badge from the reference repo's content), so there is no flat percentage to replace; a site that adds commerce would own that adapter, behind the BFF of ADR-0014 |
| 0128 | diperiksa | Admission of `procurement` (suppliers, receiving, transfers) on top of the ADR-0126 ledger (`sql/174`–`175`). Authenticated back-office ERP; supplier tax/payment identifiers are `sensitive` rows. No content, media or public surface, and no consumer-contract path |
| 0129 | diperiksa | `Idempotency-Key` becomes ONE shared OpenAPI parameter component with a 1–255 visible-ASCII bound, replacing 93 inline declarations. Checked against the one thing that could reach this repo: the frozen consumer-contract fixture over there (ADR-0065) contains NO `Idempotency` declaration at all, and nothing in `src/`, `server/` or `scripts/` here sends the header. The two newsletter POSTs are idempotent by design (FR-NWL-005), not by key. The BFF of ADR-0014 (not built) forwards the header, and a client-generated key within the bound is already what its contract implies |
| 0130 | diperiksa | Migration prefixes become three OR four digits, ordered numerically, so a consumer product repo can grow its reserved `900`–`999` band. A database-migration runner rule inside `awcms`; this repo has no database and no `sql/` directory |
| 0131 | diperiksa | Admission of `booking` (resources, offerings, schedules, reservations; exclusion-constraint based, `BookingPort`). Authenticated tenant API. It explicitly does NOT admit public/anonymous endpoints and calls them "a downstream BFF concern", so there is no anonymous booking surface for a static page to call today. If a site ever wants public availability or a booking form, that is a BFF route under ADR-0014's declared prefixes and needs its own decision here first |
| 0132 | diperiksa | Admission of the `hr_payroll` family (workforce, commission, payroll), phased. Authenticated back-office HR data, including attendance and payroll; entirely SYSTEM/ERP under `awcms`. No content path, no public surface, no consumer contract touched |
| 0133 | diperiksa | WhatsApp delivery is promoted from a consumer product's `commerce` module to a generic upstream capability (`whatsapp_delivery`, Fonnte/Meta adapters, consent checked at enqueue and dispatch). Outbound messaging infrastructure in `awcms`; this repo sends no message and holds no provider credential. Telegram and orchestration are deferred there (see 0139, 0140) |
| 0134 | diperiksa | Domain-event consumers are declared in the owning module's descriptor instead of a central array, with a structural idempotency helper. Internal to `awcms`'s event runtime and to a consumer product repo's divergence; this repo registers no consumer. The publish → webhook → build path in `docs/deploy-coolify.md` is a webhook, not a registered domain-event consumer, and is unchanged |
| 0135 | diperiksa | Day-granularity (nightly) stays are admitted into `booking` v1 (O2 of the downstream DoR). A scheduling-semantics refinement of 0131 inside an authenticated module; same verdict, same reason |
| 0136 | diperiksa | Payroll segregation of duties becomes a per-tenant mode (`strict` by default, `relaxed` collapses prepare duties but never the approver). Authenticated payroll rules in `awcms`; no surface this build calls |
| 0137 | diperiksa | Payout-account encryption at rest, keyed hashing and an audited reveal, decided before the table exists. Payroll secrets and key rotation held entirely by `awcms`; this repo holds no payout data and no key, and a reveal is a HIGH-RISK authenticated action granted to no role by default, and 0141 refuses machine credentials for flagged permissions anyway |
| 0138 | diperiksa | Geolocation attendance evidence: verdict-only, off by default, short retention, no coordinate ever stored. HR attendance inside `awcms`; this repo collects no location and the reader's browser never reaches this endpoint |
| 0139 | diperiksa | Cross-channel notification orchestration is NOT admitted, for now (a recorded rejection with the constraints a future one must meet). Nothing was built and nothing here depends on it |
| 0140 | diperiksa | An optional, off-by-default Telegram delivery adapter for operational and staff alerts only. Its webhook is a small public route on `awcms`'s own origin, not this one, and machine credentials are refused by the routes that manage a caller's own chat. This repo sends no alert and exposes no inbound webhook for it |
| 0141 | diperiksa | A permission may DECLARE `requiresMfaEnrolment`, refusing an unenrolled caller with `403 MFA_ENROLMENT_REQUIRED` and ANY machine credential outright (`details.reason: machine_credential`). Checked what reaches this repo: no permission in `awcms` sets the flag yet (the payroll actions of 0136/0137 will), and this build's token is read-class and reads published content, so it is unaffected. When a flagged permission lands on something a USER admin surface wraps, that surface has to handle `MFA_ENROLMENT_REQUIRED` (whose message says what to do) rather than treat it as a generic 403 — see [`permukaan-admin-user.md`](../../../docs/awcms-astro/permukaan-admin-user.md) |
| 0142 | diperiksa | A subject-data descriptor may reach a person through ONE parent row (`subjectVia`, module contract 4.6.0), so `hr_workforce` terms and shifts enter a subject-access export. Only HR tables use it. It does not widen what ADR-0094/0108 already say about the published static copy here: an erasure over there still reaches no already-published file until a rebuild |
| 0143 | diperiksa | The reporting engine may sum a quantity column (`sumColumn`), never ends a page inside a millisecond, and `booking` contributes three projections. Internal reporting plumbing in `awcms`; this repo consumes no report, and its own field/RUM measurement is refused by ADR-0032 |
| 0144 | diperiksa | Workflow decisions are append-only and terminal instances immutable, enforced by database privileges and triggers. A database integrity rule for an authenticated approval engine; this repo has no database and no workflow |
| 0145 | diperiksa | Idempotency records are keyed by `(tenant, scope, ACTOR, key)` and the request hash becomes an HMAC under a new production-required `IDEMPOTENCY_HMAC_SECRET`. Checked against this repo's callers: the build feed, media, taxonomy, profile and navigation reads are GETs, and the anonymous reader-browser calls (the search GETs, the newsletter subscribe/unsubscribe POSTs) send no `Idempotency-Key` — `HEADER_LANGGANAN` in `src/lib/newsletter.ts` is `content-type` only — so the anonymous shared namespace is never exercised from here. The planned BFF (ADR-0014) exchanges a portal session for the USER's own `awcms` credential, so a forwarded key lands in that user's namespace, which is the isolation this ADR creates; if the BFF ever called as one shared service account, two users sending the same key would collide, and that design must not do so. The new secret is `awcms`'s deployment configuration, not this repo's `.env.example` |
| 0146 | diperiksa | PROPOSED (not yet Accepted): persona apps (customer, courier, driver, partner, warehouse and field) prefer Lynx in their OWN consumer repos, while every admin surface and the public web stay Astro. It names this repo directly and ratifies what is already true: `public-web` and `user-admin` stay here on Astro, and "no Lynx UI workspace is added to this repo without a separate ADR" (§2.5) — consistent with ADR-0034, ADR-0014 and Bun-only. It adds no code, OpenAPI path or dependency, so nothing changes in the static build. Re-read when it moves to Accepted, and the moment a persona app asks this repo for a BFF route |
| 0147 | diperiksa | Event-driven commission accrual enters through an `hr_commission`-owned intake queue that an `awcms_app` job posts; `awcms_worker` gets `INSERT` on that queue and nothing on payroll. A database grant and job design inside `awcms`'s HR/payroll modules: no route this repo calls changes (`POST /api/v1/hr-commission/accruals` is explicitly unchanged), and this repo has no database, no worker, and no payroll surface |
| 0148 | diperiksa | The omnichannel foundation is five separately gated capabilities (an account/credential control plane, WhatsApp sender routing, social publishing, an inbound boundary, a downstream CRM bridge), with provider capability fail-closed per account. Docs and governance only — no module, route, OpenAPI path or dependency — and none of it touches the static build. "A website's social links are not connected accounts", so this repo's ordinary share links are unaffected. Re-read when `awcms` #1153 (website lead capture, an optional embeddable contact widget) lands: putting either on a site built from this template collides with this repo's no-third-party-script and no-reader-personal-data rules and needs its own ADR here first |
| 0149 | diperiksa | The admin data page (search, filter chips, sortable headings, keyset footer) becomes a server-rendered pattern with four shared `.astro` primitives in `awcms`'s own admin component folder, first adopted by `/admin/users`; state lives in the URL and no script ships. Status is Proposed (not yet Accepted). The ADR itself states "No API, OpenAPI, migration, permission or audit change", so no route this repo calls moves, and this repo has no `/admin/*` pages and no admin component folder of its own. Re-read if a user-admin surface is ever added here: it would adopt this pattern by its own ADR here, not by inheriting `awcms`'s components |
| 0150 | diperiksa | Inbound omnichannel events enter `awcms` as verified, redacted envelopes through a shared verification library and a receipt ledger; no generic `interactions` store is admitted. Status is Proposed. Docs and governance only — no route, OpenAPI path or dependency — and inbound provider webhooks terminate on `awcms`, never on a static site. This repo receives no webhook and stores no conversation. Re-read if a site built from this template ever needs to show inbound-derived content: it would read it through an `awcms` API by its own ADR here |
| 0151 | diperiksa | Mailketing v2 and multi-account email reuse the single `email` queue, and an unauthenticated provider callback never changes customer state. Status is Proposed, and **it is in open `awcms` PR #1206, not on main** (read there at `5fe22e4`); re-read when it merges. Email delivery, provider credentials and callbacks are `awcms` module concerns — this repo sends no mail and has no callback endpoint — so nothing on the static build path moves |
| 0152 | diperiksa | Customer Telegram engagement becomes a separate admitted context (`telegram_engagement`); `telegram_delivery` stays staff-only and unchanged; many bots per tenant come through `channel_accounts`. Status is Proposed. Docs and governance only; per-bot webhook routes and bot tokens live in `awcms`. This repo has no bot, no webhook and no token, and no route it calls changes |
| 0153 | diperiksa | A reusable lead/prospect pipeline is admitted as a pre-customer `crm_leads` context that never owns the customer, identity or consent. Status is Proposed, and **it is in open `awcms` PR #1204, not on main** (read there at `0c87d94`); re-read when it merges. Its admin screens are `awcms` SSR pages (the ADR-0149 pattern), and this repo has no `/admin/*` pages and no CRM surface. Lead data is personal data, so a site here collecting it would collide with the no-reader-personal-data rule and need its own ADR here first |
| 0154 | diperiksa | Realtime progress is SSE-first on the existing Bun process and reads durable state; WebSocket is not admitted. Status is Proposed, and **it is in open `awcms` PR #1207, not on main** (read there at `94441ab`); re-read when it merges. The stream is an admin-session, cookie-authenticated `awcms` endpoint for the admin UI; this repo is a static build with no session, no admin page and no long-lived connection |
| 0155 | diperiksa | Website lead and contact capture becomes an intake-only system module, `website_engagement`, with source-token and Origin provenance (public `POST /api/v1/website-engagement/submissions`). Status is Proposed and not yet implemented. The ADR defers the embeddable widget to a separate later decision, and form rendering stays with the website. This repo ships no form and posts nothing today, so nothing moves. Re-read before adding any contact or lead form to a site built from this template: it would send reader personal data, which collides with this repo's no-reader-personal-data and no-third-party-script rules and needs its own ADR here first |
| 0156 | diserap | Adopts development flow v2 (validated UX/UI before the data model; frontend, then backend, then integration per slice). Accepted, docs and governance only, but it changes how work is ordered here: recorded in `AGENTS.md` item 6, which follows v2.1.0 since row 0195 |
| 0157 | diperiksa | `social_publishing` is admitted as an account-scoped publication-intent and per-account-job module on top of `channel_accounts`; provider adapters are plug-ins that cannot widen what an account may do. Status is Proposed, off by default and `experimental`. Docs and governance only for this repo: the module, its tables, permissions and dispatcher live in `awcms`, and the publish path is a `SocialPublishingPort` called by `awcms`'s own blog publish route. This repo is a static build with no publish route, no credential, no worker and no social account, and no route it calls changes. Re-read if a site built from this template ever needs to push an article to a social account: it would go through `awcms`, by its own ADR here |
| 0158 | diperiksa | Records the conditions on which the StarSender (unofficial WhatsApp) adapter differs from ADR-0148: operator-attested device state, held lanes, no retry of an unknown outcome, and an unapproved acknowledgement text. Status is Proposed and explicitly **not decided** by the owner; the code it covers is off by default and fail closed. A WhatsApp delivery adapter and its acknowledgement flow inside `awcms`'s `channel_accounts` and `whatsapp_delivery` modules: this repo sends no message, holds no device key, receives no webhook and calls no route that changes. Re-read when the owner accepts, changes or rejects it, since that decides whether the adapter exists at all
| 0159 | diperiksa | `crm_follow_up` is admitted as a rule-versioned STAFF task cadence keyed by `crm_leads` events: it stops on lead signals, sends nothing to the lead, and notifies staff only through the existing e-mail port. Accepted, `experimental` and off by default. Admin-side module, tables, permissions and dispatcher all live in `awcms`; this repo is a static build that renders no lead, task or staff notification and calls no route that changes. Re-read if a site built from this template ever exposes a lead or follow-up surface to visitors |
| 0160 | diperiksa | The omnichannel inbox is admitted as a rebuildable, body-free STAFF work projection over verified inbound envelopes (conversations, assignment, tags, SLA policies), `experimental` and off by default. Read from `awcms`'s `feature/1164-omnichannel-inbox` branch on 12 November 2026, before it reached `main`; the number is taken so this ledger stays contiguous. Admin-side only: this repo is a static build that receives no inbound message, renders no conversation and calls no route that changes. Re-read when it lands on `awcms` `main`, in case it changed there |
| 0161 | diserap | Capacity targets are measured NFRs and the scale path is staged; public surfaces must be cacheable at the CDN without waiting for origin pressure. Absorbed by [ADR-0054](../../../docs/adr/0054-html-gets-a-shared-cache-lifetime-and-every-deploy-purges-the-cdn.md): HTML carries `s-maxage=300` and every deploy purges the CDN by hostname, which is this repo's share of the CDN-first stage. No load target is claimed here until a measured run exists |
| 0162 | diperiksa | Schedules `email:senders:verify` hourly as the third scheduled `awcms_app` job (read-only provider `GET`s, no-op unless sender routing is enabled) and turns the app-role scheduled exceptions into a named, reasoned, two-way-tested list. Accepted, with the choice of `awcms_app` as the job's role provisional pending the owner (O1). A crontab entry and a test inside `awcms`; no migration, route or event. This repo is a static build with no database, no worker, no crontab and no e-mail sender, and calls no route that changes |
| 0163 | diperiksa | Agent-proposed control-plane operations always need a human approval: a proposal is an `omes_control` operation request with a recorded proposer kind, always routed through a workflow, with SoD covering the proposer and a non-high-risk `propose` action for machine credentials. Status is Proposed, docs only, and not decided by the owner. SYSTEM-admin and host-control surface inside `awcms`, like 0122; the machine credential this build holds stays read-only and gains no `propose` action. Re-read if it is Accepted and widens what a machine credential may do (ADR-0092 ceiling), since this repo holds one |
| 0164 | diperiksa | E-mail categories and WhatsApp templates are declared in the module descriptor (module contract 4.7.0) and the worker category allow-list becomes data instead of a function body. Status is Proposed, pending maintainer review. Extension points of `awcms`'s `email` and `whatsapp_delivery` modules and of downstream embedders that edit upstream files; this repo declares no module descriptor, renders no e-mail template, sends no message and calls no route that changes. Re-read if it is Accepted and the contract version this repo records as compatible is meant to move |
| 0165 | diperiksa | Public site search cannot use its GIN index under FORCE RLS: measured at tens of milliseconds per query at 50,000 documents per tenant, with options (keep, `SECURITY DEFINER` read function, `LEAKPROOF`) awaiting the owner (Q1). Status is Proposed, nothing implemented. This is the one entry here that touches a path this repo calls: the reader search box (`src/lib/pencarian.ts`) issues `GET /api/v1/site-search/query` and `/suggest` from the visitor's browser. The ADR changes no request, response, header or CORS behaviour; it concerns server-side latency only, so nothing here changes. Re-read when the owner decides: option 2 stays behind the same route, and a slower or faster answer must not be read as a contract change |
| 0166 | diserap | Public pages carry a native, same-origin reading-preferences panel and not a third-party accessibility overlay: preferences are display-only, stored in the visitor's `localStorage` under `awcms-a11y`, with no cookie, request, endpoint or table, OS preferences as the default, and no conformance claim. Status is Accepted. Adopted locally by this repo's own ADR-0055 (PR #175), with the same storage key and attribute contract, so a reader's choice means the same on a page rendered by `awcms` and one built here. Nothing is called on `awcms`: the panel is static assets and markup in this build under this repo's CSP |
| 0167 | diserap | Contract-derived fixtures and two-sided conformance checks with an in-repo generator and `ajv` (option C′), plus the contract policy for new operations (examples, `required`, 3.1-style null, `429` when rate-limited) and a fixtures pack published as a pinned artifact for consumers. Status is Accepted (2026-11-20). Consequence here: G-01 of [`docs/ui-contract-inventory.md`](../../../docs/ui-contract-inventory.md) is closed by #194: a pinned part of that pack is in `tests/fixtures/awcms-contract/`, and the tests compare the fields the code reads with it. The hand-written fetch fixtures stay for behaviour the pack does not describe; no build-path change |
| 0168 | diperiksa | Passkeys (WebAuthn) become a principal-owned phishing-resistant factor yielding `aal2`, with self-implemented `attestation: none` verification. Status is Proposed and not decided by the owner; document only, no code, migration or OpenAPI until it is Accepted. Authenticated identity surface inside `awcms`. It does name this repo's BFF: the ceremony runs on the `awcms` admin origin and the session still arrives by the existing handoff code (ADR-0050), so the BFF never sees or relays the assertion, and tenant custom domains are not authentication origins. This build holds no session and no credential ceremony, and calls no route that changes. Re-read when it is Accepted, and before a user-admin surface here offers any sign-in that is not the handoff |
| 0169 | diperiksa | `integration_hub` admission (ADR-0019) is recorded as unimplemented and deferred; provider boundaries stay in domain-owned ports and outboxes, and a future hub needs a tracker, two concrete consumers and a fresh admission ADR. Status is Accepted. Backend architecture inside `awcms`: no module, route, OpenAPI path or event is added or removed, so no route this repo calls changes. Static builds here consume no provider boundary and register no webhook ingress
| 0170 | diperiksa | An external-account id held by a connected account is claimed by verification where a connector can prove it (Telegram bot, Mailketing sender identity), every other kind keeps claiming at registration, and a platform-scoped, audited release action settles disputes. Status is Accepted (2026-11-22). Backend module inside `awcms` (`channel-accounts`): a new `claim_basis` column, index changes and one platform-gated endpoint, `POST /api/v1/channel-accounts/claims/release`, which a tenant owner cannot call. This repo registers no channel account and calls no `channel-accounts` route, so no request, response or build step here changes. Re-read only if a site here ever starts to register or verify connected accounts |
| 0171 | diperiksa | Native clients (persona apps) sign in through an OAuth 2.0 authorization code with PKCE over app links, rotating refresh tokens and DPoP-bound device sessions, behind `AUTH_NATIVE_ENABLED=false`. Status is Accepted (owner decision K17, 2026-11-23); document only, and implementation waits for ADR-0168 slice S1. It names this repo only to leave it alone: the web BFF handoff (ADR-0050) is unchanged, `awcms-astro` and the frozen consumer contract (ADR-0065) are untouched, and the native operations are additive. It also rejects a BFF in `awcms-astro` fronting native apps, so this repo must not grow one. This build holds no session and no native credential ceremony and calls no route that changes. Re-read when the native endpoints ship, and before anything here offers a sign-in that is not the handoff |
| 0172 | diperiksa | More than one application process per node is supervised inside the `awcms` image behind an opt-in count, with the default staying 1, and raising it is gated on the in-process state that assumes a single process (the ABAC policy cache being the hard blocker). Status is Accepted (2026-11-24, owner answers Q1 to Q7); docs and governance only, with no code, schema, API or dependency change until its implementation issues are worked. Server-side capacity inside `awcms`: this repo is a static build that pulls content at build time and runs no process of that kind, so no route, contract or build step here changes. Re-read when the count is raised anywhere, because a revocation that takes a bounded time to reach every process would change what a build can assume about a freshly changed policy |
| 0173 | diserap | `awcms` retires CodeQL and runs static analysis on OpenGrep `v2.1.0` (binary pinned by SHA-256) with a byte copy of `opengrep-rules` pinned at a commit and local rules, in a separate job `keamanan / sast-rahasia-dependensi` that also runs gitleaks over the commit range; the gate fails only on a new `ERROR` outside a baseline that can only shrink, and `.astro` files stay unscanned. Status is Accepted (2026-11-27, owner decision for every repository of the portfolio, internal cross-portfolio standard DL-098). It changes no route, table or response shape, so nothing this build calls changes. This repo applies the same leg: [ADR-0059](../../../docs/adr/0059-opengrep-replaces-codeql-with-copied-rules-and-a-shrink-only-baseline.md) (PR #209, merged together with this row) replaces `codeql.yml` with its own `.github/workflows/keamanan.yml`, job `keamanan / sast-rahasia-dependensi`, and the `main` ruleset requires that context instead of `Analyze (javascript-typescript)` since 2026-12-02 (owner decision) |
| 0174 | diperiksa | The social token ingress runs as its own NOLOGIN database role (`awcms_social_token`, name provisional) with two scheduled jobs, derives one least-privilege Page token per Facebook Page as one connection per Page, discards the user token in the same step, and keeps the app secret in those jobs only; refresh is a leased, bounded sweep with an atomic swap. Status is Accepted (2026-12-01), docs only: no code, migration, OpenAPI or dependency, and connector flags stay OFF until the implementing slices pass an independent security review. Entirely the `social_publishing` and `channel_accounts` backend inside `awcms` (it extends ADR-0157 and ADR-0148, which are `diperiksa` above). This repo is a static build with no database, no worker, no OAuth grant, no social account and no provider secret, and calls no route that changes. Re-read only if a site built from this template ever starts to connect a social account |
| 0175 | diperiksa | The payroll data boundary in `awcms`'s migration and catalog checks moves from deny-lists to allow-lists: a non-family `SECURITY DEFINER` function in payroll's reach must be a pinned entry (owner, definition digest, EXECUTE grantees; the list ships empty), SQL-standard `BEGIN ATOMIC` bodies are read and analysed, and required payroll tables are pinned by a column, trigger and foreign-key fingerprint. Status is Accepted (2026-11-24, owner decisions Q1 = A and Q2 = A); it adds no migration, API, event or role, and the checks run where they already run. Entirely the HR-payroll family inside `awcms`: this repo has no database, no migration and no payroll surface, and calls no route that changes. Nothing here changes |
| 0176 | diserap | The `awcms` CI security leg gains a per-ecosystem L1 layer inside the same required job `keamanan / sast-rahasia-dependensi` (OSV-Scanner offline for lockfiles, zizmor and actionlint for workflows, hadolint, ShellCheck, Bandit and PHPStan when such files exist), with pinned tools whose signature or provenance is verified and fails closed, a baseline that can only shrink, and dated exceptions capped at 7, 30 and 90 days for critical, high and medium. Status is Accepted (2026-12-02, owner instruction recorded in the applying pull request, wave 1 of the L1 rollout, internal cross-portfolio standard DL-122). It also edits `awcms`'s own `release.yml` to clear six zizmor `high` findings. All of it is CI inside `awcms`: no route, contract or build step this repo calls changes. This repo applies the same layer: [ADR-0060](../../../docs/adr/0060-the-security-leg-gains-the-l1-per-ecosystem-layer-and-a-betterleaks-pilot.md) (Accepted 2026-12-02; the ADR-0059 pull request #209 merged first) copies `tools/ci/l1/` into this repo and adds the L1 steps to the same required job, plus an informational Betterleaks pilot as a separate non-required job; nothing this build calls changes |
| 0177 | diperiksa | The OMES pull-worker request signature (Ed25519 over a canonical envelope) is reconciled with the Control Center envelope on `awcms`'s six session-unauthenticated `omes` worker routes, so a worker built from the producer's `main` can interoperate; the owner chose option C on 2026-12-01 and the `v1` sunset date is still open. Status is Accepted (2026-12-01). It touches only `awcms`'s `omes-control` module and the OMES worker: this repo calls none of those routes, holds no worker identity and signs nothing; its machine token and the build feed are unchanged. Nothing here changes |
| 0178 | diperiksa | Per-message delivery status streams get one realtime topic per channel (`<channel>.<noun>.progress`), each a projection of that channel's own outbox, instead of one generic per-module topic; it amends ADR-0154 and admits `push.delivery.progress` with `GET /api/v1/push/progress` and `/progress/stream` under a new `push_delivery.progress.read` permission. Status is Accepted (2026-12-01, owner decision recorded on `awcms` issue 1597). These are authenticated operator-side SSE routes inside `awcms`: this static build opens no realtime or SSE connection and calls no `push` route (a search of `src/` finds no `EventSource` or progress route), so nothing it calls changes |
| 0179 | diperiksa | Stored contact-identifier hashes (email recipient, suppression, provider-event and test-recipient tables, the comments email hashes) move to keyed hash rings (`EMAIL_RECIPIENT_HASH_KEYS`, `COMMENTS_EMAIL_HASH_KEYS`, held by `awcms_app` only); the profile and procurement hashes stay unkeyed for a written reason. Status is Accepted (2026-12-02), and the ADR itself changes no code and no data. Database storage and secret rings inside `awcms`: "no change to any API response", and the hashes are redacted columns that never leave the database. This repo has no database, holds no ring and calls no route that changes |
| 0180 | diperiksa | Telegram channel publishing runs in the `social_publishing` dispatcher role: a channel is a child account of its bot, the dispatcher verifies the bot's admin rights before scheduling and again at every delivery, and `SOCIAL_PUBLISHING_TELEGRAM_ENABLED` is OFF by default. Status is Accepted (2026-12-02), and accepting it switches nothing on. A job, a database role and a Bot API adapter inside `awcms`; this static build holds no bot token, publishes to no channel and calls no route that changes. Extends ADR-0152 and ADR-0157, both already read here as `diperiksa` |
| 0181 | diperiksa | CRM lead access is confined by the business scope of the lead's pipeline, evaluated at the authorization chokepoint with a uniform refusal (no existence oracle); a pipeline's scope becomes immutable once a lead references it. Status is Accepted (2026-12-07), and the ADR change has no code and no migration. Authenticated staff surface of `crm_leads` inside `awcms`: this repo has no CRM surface, no `/admin/*` page and calls no `crm-leads` route. Re-read with ADR-0153: a site here that collected leads would carry reader personal data and need its own ADR first |
| 0182 | diperiksa | National and tax identifiers (NIK, NPWP) on profile and supplier identifiers are stored as AES-GCM ciphertext plus a keyed hash plus a mask, migrated in four releases; the mask is the only display form, and the clear value is reachable by an audited reveal and the data-subject export only. Status is Accepted (2026-12-06). Data-at-rest design inside `awcms`'s `profile_identity` and `procurement` modules, amending ADR-0179 for the two tables it left unkeyed. This repo stores no identifier, renders no profile identifier and calls no profile-identifier or procurement route from the build |
| 0183 | diperiksa | CRM follow-up tasks, rules and stop signals inherit the business scope of their lead (ADR-0181's second owner decision), including the domain-event surface and the dispatcher re-check at send time. Status is Accepted (2026-12-07); implementation follows in later slices. Staff-side module inside `awcms`: this repo is a static build that renders no task, rule or lead and calls no `crm-follow-up` or `domain-events` route. Nothing on the static build path moves |
| 0184 | diperiksa | The 90-day account anonymisation sweep only PROPOSES; a human checker decides (maker/checker through the ADR-0094 erasure path), and an erasure writes only the rows that ARE the subject's. Status is Accepted (2026-12-07). A scheduled job, a retention policy and an executor change inside `awcms`'s `data_lifecycle` and identity modules: this repo holds no account, no database and no subject data, and calls no route that changes |
| 0185 | diperiksa | Workflow instances are purged whole 24 months after completion by one `SECURITY DEFINER` function bound to a purge role, a referencer catalogue and a clock no writer can set; this loosens the append-only invariant of the workflow tables on purpose, with a floor in the database. Status is Accepted (2026-12-07). Database retention design inside `awcms`'s workflow engine: this repo has no workflow, no database and no retention job, and calls no route that changes |
| 0186 | diperiksa | Private media objects become a `visibility` class (`public` or `private`, set once at creation, immutable) of the media registry, kept in a separate private bucket, never attachable, and served only by a bounded presigned GET minted by `POST /api/v1/media/objects/{id}/download-url` under a new high-risk permission `media_library.media.download`. Status is Accepted (2026-12-08), and the ADR change has no code and no migration. This is the one entry here that sits next to a path this repo calls: media resolution reads `GET /api/v1/media/objects` and `GET /api/v1/media/public-origin`. The ADR states that this frozen public resolution contract does not change, "because private objects never reach it", and a private object has no `public_url`, so the build can never be handed one. This repo mints no download link and its machine credential holds no `download` permission. Re-read when the slice that adds `visibility` to the admin list and detail responses lands, in case anything this repo reads for media moves |
| 0187 | diperiksa | CRM follow-up stops automatically when a linked contact replies, through a `CrmFollowUpStopPort` that `crm_follow_up` provides and the inbox projection feeds with an event; sending to the lead stays deferred (O1). Status is Accepted (2026-12-08); slices S1 to S3 are recorded as they land. Module-to-module port and event inside `awcms`, staff-side only: this repo receives no inbound message, renders no conversation or lead and calls no route that changes |
| 0188 | diperiksa | Profiles and identifiers that no account owns are anonymised autonomously 90 days after a soft delete by a definer function owned by a NOLOGIN role, with the age floor held by RESTRICTIVE policies in the database; a restore of an anonymised profile answers `409 PROFILE_ANONYMIZED`. Status is Accepted (2026-12-08), with the first live run waiting for the operator's dry run. Retention job and database privilege design inside `awcms`; the only route it touches is the authenticated `POST /api/v1/profiles/{id}/restore`, which this repo does not call. This repo has no profile store and no job |
| 0189 | diperiksa | Leads past their retention window (12 months idle when unconverted, 6 months after `lost` or `disqualified`) are anonymised autonomously by a definer function floored in the database, and a converted lead only loses its free text. Status is Accepted (2026-12-08); the tenant-facing window settings are not yet exposed. Same pattern as ADR-0188, inside `awcms`'s `crm_leads`: this repo stores no lead and calls no route that changes |
| 0190 | diperiksa | Subscription billing and payments are admitted as two reusable `experimental`, flag-off modules (`billing` and `payments`) over a provider-neutral port, with Duitku and DOKU as separate native adapters; hosted checkout only, so no card data ever touches `awcms`; `awcms` is authoritative and `awcms-astro` is named a CLIENT of a bounded BFF/API for future checkout and customer pages that never holds a provider secret, a signature or a verdict, and a redirect back is never evidence of payment. Status is Accepted (2026-12-09), but the ADR is documentation only, "does not claim that any billing or payment capability exists" and is not the gate 9 approval. It names this repo, so it was read for what it asks here: nothing yet, because no bounded API or contract exists and this repo has no checkout, no customer page and no billing route. **Follow-up needing a human decision, not done here:** a checkout or customer portal in a site built from this template would carry customer personal data and payment flow, so it needs its own ADR in this repo and the flow's gate 9 first. Re-read when the `billing` and `payments` contract is published |
| 0191 | diperiksa | A role grant is bounded by what the granter holds, and no grant reaches the granter. Accepted 2026-12-17 and implemented. This is `identity_access` administration inside `awcms`; this build grants no role and its credential is read-only. Re-read if a grant route enters the frozen consumer contract |
| 0192 | diperiksa | The minimum Bun in `awcms` is 1.4.0, because its validated-address pin needs `fetch` to check certificates against `tls.serverName`. Accepted 2026-12-15 and now on `main` under this number. This repo pins Bun 1.4.5 for its own build and pins no address |
| 0193 | diperiksa | Write and heavy routes get a default per-principal rate limit. Accepted 2026-12-17, in report-only mode. A `GET` is exempt unless it declares `heavy_read`, and none does yet, so this build is not limited. Re-read when a route it calls declares one: the client has no retry, so a `429` fails the build |
| 0194 | diperiksa | The lead funnel report is an aggregate table of `crm_leads` behind an authenticated report route, with `awcms-one` named as its consumer. Accepted 2026-12-17. This repo has no CRM screen and calls no report route |
| 0195 | diserap | `awcms` adopts development flow v2.1.0 and a mandatory AI-output-quality review. Accepted 2026-12-21, documents only. This repo follows both through its own ADR-0061, `AGENTS.md` item 6 and the skill `aw-ai-quality-review`. No route, payload or build step changes |
| 0196 | diperiksa | `awcms` is declared a High Approval Area: gate 9, gate 15 and every merge or deploy need a recorded human decision. Accepted 2026-12-21, documents only. It binds pull requests and releases in `awcms`, and no surface this build calls changes |
| 0197 | diperiksa | Policy numbers for gates, incidents and recovery in `awcms`: 7, 30 and 90 days by severity, RPO 24 hours, a provisional RTO of 4 hours. Accepted 2026-12-21, documents only. This repo holds no data to restore, and no request or response changes |
| 0198 | diperiksa | The family editor (TipTap) and row-action standards become targets for the `awcms` admin, with the gap recorded. Accepted 2026-12-22, no code. Articles still arrive as Portable Text. Re-read when the editor's own ADR lands: a new block type would have to render here |
| 0199 | diperiksa | The Varnish image in front of `awcms` moves from 7.5 to the 9.1 LTS series, because 7.5 no longer gets security fixes. Accepted 2026-12-22; its VCL is unchanged and still never stores `/api`, which is all this build reads. This site is not served through it |
| 0200 | diperiksa | Each sync node of `awcms` gets its own signing key and the shared secret ends on a date the operator sets. Accepted 2026-12-27, no code in the ADR itself. It concerns the five `/sync` routes only; this build signs nothing and calls none of them |
| 0201 | diperiksa | The project reads the applicable law itself, and payroll records are kept until ten years after the employment ends. Accepted 2026-12-27, documents only. This repo holds no payroll, lead or visitor record. It is the project's own reading, not legal advice, and changes no request or response |
| 0202 | diperiksa | Executed erasures are kept in a ledger beside the backups and repeated after a restore. Proposed 2026-12-27. It works inside the `awcms` database. What ADR-0094 above records stays true: a page already built keeps a byline until the next build, and a replayed erasure does not trigger one |
| 0203 | diperiksa | Processing of one person's data can be restricted, and the system names what does not stop. Proposed 2026-12-27, not built. Its list names no public article or byline, so nothing here can read a restriction. Re-read when it is accepted: a published byline is per-person data (ADR-0042 of this repo) |
| 0204 | diperiksa | After a database restore, `awcms` holds outbound messages until an operator releases them. Proposed 2026-12-28, code already on `awcms` `main`. No path or response this repo calls changes, but the newsletter form here depends on that mail: a confirmation queued during the hold leaves only after the release, and one that was already queued in the backup is cancelled. The form cannot see the hold and still answers `buletin.diterima`, which says the mail is being sent. No change here: the release belongs to the `awcms` operator |
| 0205 | diperiksa | A provider connection is authorized for one purpose, `publishing` or `conversation`, and the purpose decides which `awcms` job role may read its token. Proposed 2026-12-28 (four decisions are the owner's, the rest is not accepted); its migration `sql/1110` is already on `awcms` `main`. It changes the OAuth start and callback, capability recording and adds `PUT /accounts/{id}/connection`, all under `channel-accounts`. This build calls none of them and holds no provider token, so no code or configuration here changes; the social links in the site profile are not connected accounts. Re-read when it is accepted, or if a USER admin here ever connects accounts: the callback must then return on the `awcms` session that started it |
| 0206 | diperiksa | A module of the app feeds the staff inbox through four events without message bodies and a source declared in code. Proposed 2026-12-29; only the contract and the schema are built. It works inside `awcms`: this repo publishes no domain event and has no inbox screen. A site that wants its own conversation source builds it as a module there (ADR-0038 of this repo) |
| 0207 | diperiksa | A database restore ends sessions, reset links, invitations and short-lived codes. Proposed 2026-12-30, code already on `awcms` `main`. This site has no session. The newsletter confirm and unsubscribe links are not in its list, so they keep working as the backup had them; a reader who unsubscribed after the backup is subscribed again until the `awcms` operator repeats it (its restore drill runbook). Re-read when the BFF of ADR-0014 or a USER admin exists here: its sessions and handoff codes end too, so everybody signs in again |
| 0208 | diperiksa | After a database restore, `awcms` repeats four kinds of final revocation from the list kept beside its backups: role grants, business-scope assignments, machine credentials and delegated access. Proposed 2026-12-30, code already on `awcms` `main`. The build token here is a machine credential, so this protects the site: a token revoked after the backup works again after the restore, until the `awcms` operator replays the list. The replay only takes access away. A token issued after the backup is not in the restored database, so a site that rotated its token needs a new one before it can build. No request, response, code or configuration here changes |

<!-- serapan:adr-awcms:selesai -->

## References

- [`docs/adr/0018-kontrak-build-token-mesin-dan-traversal-konten.md`](../../../docs/adr/0018-kontrak-build-token-mesin-dan-traversal-konten.md)
- [`docs/adr/0025-gambar-artikel-dari-media-awcms.md`](../../../docs/adr/0025-gambar-artikel-dari-media-awcms.md)
- [`docs/adr/0027-penahanan-adr-0021-selesai.md`](../../../docs/adr/0027-penahanan-adr-0021-selesai.md)
- [`docs/awcms-astro/integrasi-awcms.md`](../../../docs/awcms-astro/integrasi-awcms.md)
- [`AGENTS.md`](../../../AGENTS.md) §Data source
