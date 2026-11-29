🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](bff-shared-egress-rate-limit-429-2026-11-29.id.md)

# BFF shared egress, upstream rate limits and the 429 client contract

## Document control

- **Version:** v1.0.0
- **Last updated:** 2026-11-29
- **Status:** Research, specification and test plan only. Every requirement, control and test ID below is **proposed**. This document adds no code, route, dependency, endpoint or deployment, grants no Gate 9 or Gate 15 decision, and gives no permission to implement. No test was run for it and none is claimed.
- **Tracker:** [#214](https://github.com/ahliweb/awcms-astro/issues/214) (closed when this document merges, by the owner's decision of 2026-11-29: research accepted as a proposal; any implementation is a new issue after review and Gate 9).
- **Evidence snapshot:** read-only checks of the working tree at the base commit `a25a5a4` (`main`, 2026-11-29). Repository facts are tagged with a status in the register in §9; a fact that was read from a file is tagged **verified**, one taken from the issue or from another repo and not read here is tagged **assumed**.
- **Provenance:** written by an orchestrated AI session from the issue text and the repository files named in §2. It is a draft for human review, not an approval.
- **Document Changeset:** Initial version.

## 1. Purpose and scope

[`AGENTS.md`](../../AGENTS.md) (§This repo's role, [ADR-0034](../adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md)) declares public static pages as this template's primary function and zero authenticated surfaces by default. A BFF and a USER admin surface are **declared or planned only** ([ADR-0014](../adr/0014-rendering-campuran-dan-bff-portal.md), [blueprint](../awcms-astro/portal-bff/README.md)). The issue observes that the upstream authentication and session layer limits requests by **source IP**, so a BFF that calls it from one shared egress address can cause **collateral throttling**: one user's failures or bursts slow down every other user behind the same BFF.

This document specifies, for a future declared authenticated surface:

1. how the shared-egress problem is understood and what is **assumed** about upstream;
2. what identity a BFF may present upstream, and what it may never forward;
3. the client-facing contract for `429`, `Retry-After`, retries, idempotency and `503`;
4. an accessible user experience for a refusal;
5. a synthetic test plan, to be built **only** after the relevant ADR and Gate 9;
6. what stays unchanged (static profile, no backend folder, no SSR by default).

It does not implement a BFF, does not choose limits, and does not decide upstream policy. The upstream policy is owned by `awcms` (reference repo) and is a dependency, not something this repo defines.

## 2. Evidence base and method

Read for this document: `AGENTS.md`; ADR-0014, ADR-0034, ADR-0038, [ADR-0039](../adr/0039-english-is-the-source-language.md), [ADR-0057](../adr/0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.md); [`docs/awcms-astro/portal-bff/`](../awcms-astro/portal-bff/README.md) (README, [02 contract](../awcms-astro/portal-bff/02-kontrak-bff.md), [04 readiness](../awcms-astro/portal-bff/04-kesiapan.md)); the integration skill [`.claude/skills/awcms-astro-integrasi/SKILL.md`](../../.claude/skills/awcms-astro-integrasi/SKILL.md); and the three gates `tests/kontrak-awcms.test.mjs`, `tests/peran-situs.test.mjs`, `tests/tanpa-backend.test.mjs` by name (their contents were consulted through the rules in `AGENTS.md` that describe them, not re-audited line by line). Overlap search on the issue tracker (`429 OR rate limit OR BFF`, all states, 2026-11-29) found no open issue other than #214 on this topic; #216 (experience-layer fitness and API boundary) is adjacent and open. Closed items #123, #127, #136, #168, #186 and #187 touch realtime, lead capture, admin reuse, CDN cache and contract inventory respectively, not the rate-limit contract.

Concepts are independent and original; no third-party code, dependency, text, product or vendor claim is used. Primary references are in §10 with the result of opening each page.

## 3. The shared-egress problem

### 3.1 Why a per-IP limit misfires behind a BFF

A BFF terminates the browser's connection and opens its own connection to upstream. From upstream's network view, **all users arrive from the BFF's address** (or from the small set of addresses of a NAT gateway in front of it). A limit keyed on that address cannot tell users apart. RFC 6269 states the general problem for shared addresses: blocking or challenging an address "will cause collateral damage" (§4), "penalty box solutions to service abuse simply will not work" under widespread sharing (§13.1), and address-based access control fails because the address is a shared token (§13.2). RFC 6269 is about carrier-scale address sharing, not about a BFF; the analogy is structural (many principals, one visible address) and is stated here as reasoning, not as something the RFC says about BFFs.

Concrete failure modes to design against:

| ID | Failure mode | Effect |
| --- | --- | --- |
| F-1 | One user's burst of valid requests exhausts the address budget | Everyone behind the BFF receives `429` |
| F-2 | One user's repeated failed logins (or invalid tokens) trip an upstream "failed attempt" throttle keyed on the address | Lockout of unrelated users; login becomes a denial-of-service lever |
| F-3 | BFF retries immediately and in lockstep after a `429` | Retry storm, longer outage, amplified load |
| F-4 | BFF forwards a client-supplied "client IP" header to work around F-1 | Spoofed identity; upstream limit becomes bypassable and attribution false |
| F-5 | A `429` or `503` carrying personal or session context is cached by a shared cache | Another user receives it, or a private response is stored (RFC 6585 §4: a `429` MUST NOT be stored by a cache) |
| F-6 | A refusal is rendered as an empty or "success-looking" page | Users resubmit, which feeds F-1 |

### 3.2 What is assumed about upstream

**Assumed, not verified here:** upstream's authentication and session surfaces apply a limit scoped by source IP (taken from the issue text). Whether upstream also keys on a verified service identity, a session, an account, or a combination is **unknown to this repo**. Whether upstream trusts forwarding headers, and which ones, is **unknown to this repo**. These are owner questions for `awcms` (reference repo), listed as dependencies in §8. Nothing below depends on a particular answer except §4's "preferred" option, and each option is labelled.

## 4. Identity presented upstream (specification)

### 4.1 Principles

1. **Upstream decides the limit key from identities it verifies itself.** The BFF does not choose, compute or assert the limit key.
2. **No arbitrary header forwarding.** The BFF forwards an explicit allow-list of upstream-defined headers and nothing else. There is no generic passthrough (already required by the blueprint, 02 §4). User-supplied `X-Forwarded-For`-style, `Forwarded`, identity, tenant or "real client" headers are **dropped at the BFF edge**, never relayed and never trusted.
3. **No client-claimed identifiers.** An identifier supplied by the browser (user id, tenant, session reference, device id) is untrusted input; the BFF derives identity server-side from its own session store and, upstream, from the verified credential. This matches the existing rule that the tenant comes from the host or token, never from a client header (blueprint 04 §2 item 4; integration skill rule table).
4. **Attribution must not be a bypass.** If upstream needs the end user's network origin for abuse handling, it must be conveyed in a form upstream can authenticate (see option C below), not as a bare header.

### 4.2 Options (trade-off; recommendation first)

| Option | Idea | Pros | Cons | Status |
| --- | --- | --- | --- | --- |
| **A (recommended for a first contract): service identity plus per-session subject.** The BFF authenticates to upstream as a **service** with its own verified credential. Upstream keys limits on (service, session or account subject) it can verify from that credential and the session token, with a **generous service-level ceiling** and tighter per-subject limits. | No reliance on source IP; one noisy user cannot exhaust the service ceiling for others if per-subject limits are lower; works behind NAT | Requires upstream policy support; needs a defined subject claim and a service-ceiling value | **planned**, needs `awcms` contract |
| B: dedicated egress address per tenant or per traffic class | Isolates blast radius with no upstream change | Operationally heavy; does not separate users within a tenant; still source-IP based; addresses are not identity (RFC 6269 §13.2) | **deferred** (fallback only) |
| C: BFF conveys end-user network origin in an authenticated, upstream-defined form (for example a value covered by the service credential's signature) | Lets upstream keep abuse attribution | Privacy cost (a network identifier is personal data); trust model must be designed and reviewed; easy to get wrong | **deferred**, needs privacy review |
| D: BFF applies its own per-user limits before calling upstream | Protects upstream and gives early UX | Does **not** replace upstream limits; a check that exists only here does not exist (blueprint README rule); duplicates policy | **planned** as defence in depth only, never as the authority |

Recommendation: A, with D as an early, non-authoritative guard, and C only if upstream demonstrates a need. The BFF-side limit (D) must never be tighter in a way that upstream cannot reproduce, otherwise two policies disagree silently.

### 4.3 Failed-attempt handling

A throttle on failed authentication must not be keyed on the shared egress address (F-2). NIST SP 800-63B (revision 4 of the 800-63 series, dated 26 August 2025, §3.2.2) frames limiting as applying to **consecutive failed attempts on a specific authenticator for one account**, with an upper bound of 100 unless an authenticator's own section says otherwise, and lists optional measures such as increasing waits after failures (for example 30 seconds up to an hour). The proposal here is therefore: **failure counters are scoped to the account or authenticator, never to the egress address**, and the specific numbers are upstream's to choose within that framing. This document states no limit value.

## 5. Client contract for `429` and `503` (specification)

### 5.1 Status meanings

| Status | Meaning for the BFF and its client | Retry guidance |
| --- | --- | --- |
| `429` | Upstream (or the BFF) refuses **this request now** because a limit was reached; the system is otherwise healthy | Wait at least the advertised delay; retry only under §5.3 |
| `503` | The service or a dependency is unavailable or overloaded; not a statement about this client's rate | Retry per §5.3 with backoff; a `Retry-After`, when present, is a lower bound |
| `401`/`403` | Not rate related | Never retried automatically; `401` clears the portal session (blueprint 02 §7) |

The two are **different on the wire and different in the UI**: `429` says "you, slow down"; `503` says "we are unavailable". They must not be collapsed into one generic error and must not be mapped to each other. RFC 6585 §4 defines `429` and states that a response MAY include `Retry-After` and that its representation SHOULD explain the condition; it deliberately leaves identification and counting to the server. The `Retry-After` value formats (delay-seconds or HTTP-date) and the `503` semantics come from RFC 9110; that page was opened but its section text was not read at takeover, so those details are **not verified at takeover** and the fixtures in §7 must be written from the RFC text at implementation time.

### 5.2 Response rules (BFF to browser)

1. Propagate a `429` as a `429` (not as `500` or `200`), with `Retry-After` when upstream or the BFF knows it. Clamp an upstream value into a configured `[min, max]` range; never pass an unbounded or non-numeric value through.
2. Body: a stable machine-readable code (for example `RATE_LIMITED`, distinct from `UNAVAILABLE`), a human message key for the locale catalogue, a **short correlation reference** (blueprint 02 §7), and the delay in seconds. No upstream internals, counters, keys, addresses or other users' information.
3. **`Cache-Control: no-store` on every response of an authenticated or session-bearing surface, including `429`, `503`, redirects and error pages**, plus `X-Robots-Tag: noindex` (blueprint 02 §6). RFC 6585 requires that a `429` not be stored by a cache; `no-store` makes the intent explicit for intermediaries that do not follow it. The per-surface header rule does not exist today in `server/penyaji.mjs` (blueprint 02 §6 says so) and must be built and tested through `tests/penyaji.test.mjs` before any private route ships.
4. Uniformity: a login `429` must not reveal whether an account exists (blueprint 02 §4 requires "uniform responses" for login).
5. Do not set or rotate cookies on a `429`.

### 5.3 Client retry policy

| Request class | Automatic retry | Rule |
| --- | --- | --- |
| Safe read (`GET`, `HEAD`) | **Yes, bounded** | At most N attempts (proposed N=2 after the first), delay = max(`Retry-After`, exponential backoff) plus **bounded random jitter** (for example up to 20 percent of the delay), total elapsed budget capped; stop on the first non-retryable status; one in-flight retry chain per resource per tab |
| Mutation (`POST`, `PATCH`, `DELETE`) without an idempotency key | **No** | Surface the refusal and let the user decide |
| Mutation with a valid idempotency key | **Optional, once**, only after the advertised delay | Same key, same payload; see §5.4 |
| Login and credential submission | **No** | Never auto-retry; avoids F-2 amplification |

The numbers above are hypotheses to be measured, not decisions. Jitter exists to break lockstep (F-3); a fixed delay without jitter is non-conformant to this contract. Concurrency: when a `429` arrives, other pending requests of the same session pause for the advertised delay (a shared client-side gate) instead of each retrying on its own.

### 5.4 Idempotency for mutations

- Every mutation that creates or transfers something carries an **idempotency key** generated by the BFF per user action (not per HTTP attempt) and forwarded as the upstream-defined header (blueprint 02 §4 already requires this for catalogue and payout calls; payouts are marked mandatory).
- The key is created server-side and bound to the session; a key sent by the browser is not trusted as the authority, only accepted as a client token that the BFF scopes and stores.
- After a `429`/`503` or a network failure on a mutation the outcome is **unknown**; the UI must say so and offer "check status" before "try again". Replaying with the same key must return the original outcome upstream (upstream's contract; **assumed**).
- Upstream owns idempotency and re-checks it; the BFF holds no ledger (ADR-0038: a write cache is data ownership by another name).

### 5.5 What the BFF must never do on refusal

No generic passthrough; no forwarding of arbitrary request headers; no retry of a `401`; no use of an unvalidated client "retry" instruction; no storage of the refused request body to replay later (that would be data ownership); no persistence of user identifiers to count limits beyond what upstream's own contract requires.

## 6. Accessible refusal experience (WCAG 2.2 AA)

WCAG 2.2 is a W3C Recommendation (12 December 2024; see §10). The following are proposed acceptance criteria, mapped to the success criteria they serve, not an audit result.

1. **Perceivable and understandable message.** Plain language in every locale catalogue, stating what happened ("too many requests"), what is unaffected, and **when to try again** in human units; the countdown value is text, not color or an icon alone. Distinguish "you are going too fast" (`429`) from "the service is unavailable" (`503`) in wording.
2. **Programmatic status.** Announce the refusal and any change in remaining time through a polite live region (`role="status"`), not an alert that steals focus, because a refusal is not an emergency (SC 4.1.3 Status Messages). A countdown must not announce every second; announce at start, at meaningful steps, and when retry becomes available.
3. **Focus.** Do not move focus on a non-blocking refusal; keep it where the user was. For a blocking refusal that replaces content, move focus once to the message heading and keep the invoking control reachable (SC 2.4.3 Focus Order, SC 3.2.2 On Input).
4. **Control state.** While waiting, the retry control stays in the DOM and is exposed as unavailable with a text reason (`aria-disabled` with an associated description) rather than removed; it becomes enabled when the delay ends. No timeout that removes the user's input: preserved form values survive the wait (SC 3.3.7 Redundant Entry).
5. **No time pressure.** The wait is the server's, not a user deadline; a user must not lose their work or session solely because of it (SC 2.2.1 Timing Adjustable where applicable).
6. **No JavaScript.** The page works with JavaScript off ([`AGENTS.md`](../../AGENTS.md) Definition of Done): a form-post `429` renders a full page with the message and a link or button back, using the same copy and a static "try again after" text; the live countdown is an enhancement.
7. **Reflow, zoom, contrast.** 360 px width and both themes, as for every surface in this repo; target size and visible focus per the design system.
8. **Correlation reference** is selectable text a user can quote to support; it carries no personal data.

Existing precedent, **verified**: the public newsletter form already maps a `429` to a distinct "too often" state with its own message in the locale catalogue (`src/lib/newsletter.ts`, `FormBuletin.astro`, `HalamanTokenBuletin.astro`). The present mapping does not read `Retry-After` and states no wait time; extending it is outside this document's scope and is listed as a possible follow-up in §11.

## 7. Test plan (proposed; build only after the relevant ADR and Gate 9)

Principles: synthetic data and identities only; no live upstream, customer or public target; the upstream double is **generated from the agreed contract**, never hand-written to fit the screen (ADR-0057 §2, gate B); a double does not replace gate C. No test below has been run.

### 7.1 Many-user, shared-egress simulation

| ID | Scenario | Expected |
| --- | --- | --- |
| RL-001 | M synthetic users (M above the per-address threshold, for example 50) call through one BFF egress with valid sessions at a normal per-user rate | No user is throttled by another user's behaviour; per-subject and service ceilings behave as specified; the address is not the limit key |
| RL-002 | One synthetic user bursts above the per-subject limit while the others stay normal | Only that user receives `429` with `Retry-After`; the others receive their normal responses |
| RL-003 | One synthetic user submits repeated invalid tokens or wrong credentials | Failure counting is per account or authenticator; unrelated users still authenticate; the offender sees uniform refusals |
| RL-004 | Burst reaches the **service-level ceiling** | All users get `429` with a clamped `Retry-After`; the UI shows the `429` state; recovery occurs after the delay without a retry storm |
| RL-005 | Upstream returns `429` to the BFF itself (BFF limit exceeded) | The BFF reports the condition honestly to browsers (not `500`), applies shared backoff, and does not multiply attempts |

### 7.2 Identity and header hygiene

| ID | Scenario | Expected |
| --- | --- | --- |
| RL-010 | Browser sends `X-Forwarded-For`, `Forwarded`, a fake client IP, user id, tenant or session id headers | None reaches upstream; identity and tenant are derived server-side; the limit key is unchanged |
| RL-011 | Browser sends an invalid, expired or another user's token | Uniform `401`; no limit-key change; no cookie change; no retry |
| RL-012 | Request for a path not explicitly registered | Refused; there is no generic passthrough |
| RL-013 | Request with a foreign `Origin` or without a CSRF token on a mutation | Refused before any upstream call, so it does not consume upstream budget |

### 7.3 Client retry behaviour

| ID | Scenario | Expected |
| --- | --- | --- |
| RL-020 | Safe read receives `429` with `Retry-After: 2` | Waits at least 2 s plus jitter; at most the configured attempts; stops on success or non-retryable status |
| RL-021 | N clients receive the same `Retry-After` | Retry instants are spread (jitter) and do not align; measured with a seeded random source and an injected clock |
| RL-022 | `Retry-After` missing, huge, negative, non-numeric or an HTTP-date | Clamped into `[min, max]` or defaulted; never an unbounded wait |
| RL-023 | Mutation without idempotency key receives `429` or a network failure | No automatic retry; user sees "outcome unknown, check status" |
| RL-024 | Mutation with key times out, then is replayed with the same key | Single upstream effect; the same outcome is returned |
| RL-025 | Parallel requests of one session when one gets `429` | The others pause (shared gate); no thundering retry |
| RL-026 | Login receives `429` | No automatic retry |

### 7.4 `429` / `503` fixture parity

Fixtures live with the contract and are generated from it. For each of `429` and `503` the same set of cases is asserted, so the two never drift:

| ID | Assertion |
| --- | --- |
| RL-030 | Both appear as distinct machine codes and distinct messages in every locale catalogue; neither is mapped to the other or to `500` |
| RL-031 | Both carry `Cache-Control: no-store` and `X-Robots-Tag: noindex` on every authenticated surface; neither is cacheable by the shared cache or the CDN |
| RL-032 | Both carry a clamped `Retry-After` when advertised and a documented default behaviour when absent |
| RL-033 | Both carry a correlation reference and no upstream detail |
| RL-034 | The same fixture shape exists for the `awcms`-side contract, so a drift on either side is caught on its side first (cross-repo rule, `awcms` ADR-0065 as quoted in the integration skill) |
| RL-035 | A `503` from upstream during a mutation is treated as outcome-unknown, as for `429` |

### 7.5 Accessibility checks

| ID | Check |
| --- | --- |
| RL-040 | Keyboard-only and screen-reader passes over refusal states: status announced politely, focus handling as in §6, retry control state exposed |
| RL-041 | JavaScript disabled: full page with message and way back, same copy |
| RL-042 | 360 px width, both themes, text zoom: no loss of content or function |
| RL-043 | The countdown does not announce every second |

### 7.6 Privacy and logging

| ID | Check |
| --- | --- |
| RL-050 | Logs for refusals hold the correlation reference, status, surface name and timing; no tokens, cookies, credentials, request bodies, raw network addresses of users, or limit keys |
| RL-051 | The refusal body never reveals another user's activity or account existence |
| RL-052 | If any network identifier is ever conveyed upstream (option C), a prior privacy assessment, retention bound and legal basis exist; otherwise none is conveyed |
| RL-053 | No identifier is stored in the browser to count limits |

### 7.7 Static profile unchanged

| ID | Check |
| --- | --- |
| RL-060 | The existing gates stay green with this document merged: `tests/peran-situs.test.mjs`, `tests/tanpa-backend.test.mjs`, `tests/kontrak-awcms.test.mjs`, and `bun run audit:dokumen` / `audit:translation` (these are existing commands; no result is claimed here) |
| RL-061 | The default build produces zero on-demand routes and no adapter-rendered output; `output` stays `static` |
| RL-062 | No backend folder, queue, session store, database or server framework appears in `src/`, `scripts/` or `package.json` |

## 8. Repository state, boundaries and dependencies

### 8.1 What exists today versus what is planned

| Surface | Today | Planned or declared |
| --- | --- | --- |
| On-demand routes (`export const prerender = false`) | **None.** A search of `src/` at takeover found no such declaration | Only under a declared `permukaanAdmin` prefix ([ADR-0034](../adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md)), after ADR and gates |
| `/_portal-api/**` BFF | **Does not exist.** The blueprint is marked PLANNED and states there is no adapter and no such route | Specified in the [blueprint](../awcms-astro/portal-bff/02-kontrak-bff.md) |
| Calls to `awcms` | Build-time reads by a machine credential from the build host, and a few browser-side calls from the reader (search, a beacon, newsletter) as listed in the integration skill | A BFF composing calls per [ADR-0014](../adr/0014-rendering-campuran-dan-bff-portal.md) |
| Rate-limit contract | Not specified anywhere in the blueprint except "rate-limited, uniform responses" for login and the public interactions endpoint | **This document** (proposal) |

Notes that bear on the problem today: the build client has **no retry loop by design** (`src/lib/awcms/client.ts`; a failed build that ships nothing is preferred to partial content) and the build-time caller is a single process, so the shared-egress concern is **not present at build time**. The browser-side calls come from each reader's own address, so they are per-reader and not shared-egress. The shared-egress problem is therefore **future-only** and arises with the first declared BFF. A CDN purge helper in `server/purge-cdn.mjs` already honours a capped `Retry-After` and backs off on `5xx`, which is a precedent for the clamped-delay rule, though it is a different call path.

### 8.2 Boundaries kept

- The static profile is unchanged; `output` stays `static`; no adapter is added; no `src/pages` route is added; nothing here edits `astro.config.mjs`, `site.ts`, tests, scripts or CI.
- **No new backend or SSR folder.** Per [ADR-0038](../adr/0038-kebutuhan-backend-menjadi-modul-di-awcms.md) a backend need is a module in `awcms`. The BFF here only composes calls; rate-limit policy, limit counters and idempotency ledgers are upstream's.
- **If a check exists only in this repo, it does not exist.** Any BFF-side limit (option D) is a courtesy that must degrade safely; it never replaces upstream's authority.
- Per ADR-0057, this is gate A material at most (contract needs named). Gate B needs a mock generated from the agreed contract; gate C needs a real instance. This document satisfies neither.

### 8.3 Dependencies on the upstream repo (`awcms`, reference repo)

Owner decisions needed in `awcms` before any implementation here. Each is **assumed or unknown today**:

1. Which identities upstream verifies for rate limiting (service, session, account) and the key structure.
2. The service-level ceiling and per-subject limits, and whether they are configurable per deployment.
3. Whether and how upstream accepts end-user network origin from a trusted service, if at all.
4. The shape of the `429` envelope, the `Retry-After` format it emits, and the error code set that distinguishes `429` from `503`.
5. Idempotency semantics for each mutation (header name, retention window, replay response).
6. The state of the upstream issue #1385 named by the tracker as closed: **not verified at takeover** (no read access was used for the reference repo's tracker); treat it as context, not as evidence.

Per `tests/kontrak-awcms.test.mjs` and ADR-0057, a new surface is agreed in `awcms` first and only then called from here.

## 9. Status register

| # | Item | Status | Basis |
| --- | --- | --- | --- |
| 1 | Zero `prerender = false` routes today | **verified** | Search of `src/` at the base commit; none found |
| 2 | No `/_portal-api/**` route or adapter exists; blueprint is PLANNED | **verified** | Blueprint README and 02/04 documents |
| 3 | Blueprint already forbids a generic passthrough and requires `no-store` and uniform login responses | **verified** | Blueprint 02 §4 and §6 |
| 4 | Per-surface response headers (private, no-store) are not yet implemented in the server | **verified** | Blueprint 02 §6 states it |
| 5 | Newsletter form maps `429` to a dedicated state; it does not read `Retry-After` | **verified** | `src/lib/newsletter.ts` |
| 6 | Build client has no retry loop by design | **verified** | `src/lib/awcms/client.ts` |
| 7 | A shared-egress effect exists at build time or for browser-side calls | **verified not applicable** (single build process; per-reader browser calls); future BFF only | Reasoning from the above |
| 8 | Upstream limits auth and session surfaces by source IP | **assumed** | Issue text; not read from the reference repo |
| 9 | Upstream can key limits on a verified service identity plus subject | **assumed / planned** | Needs an `awcms` contract |
| 10 | Upstream trusts or ignores forwarding headers | **unknown** | Not read |
| 11 | Option A (service identity + subject) | **planned** | §4.2 |
| 12 | Option B (egress per tenant) and C (authenticated origin hint) | **deferred** | §4.2 |
| 13 | Option D (BFF-side guard) | **planned**, non-authoritative | §4.2 |
| 14 | `429` / `Retry-After` / `503` client contract | **planned** | §5 |
| 15 | Retry numbers (attempts, jitter fraction, clamps) | **planned**, hypotheses | §5.3 |
| 16 | Accessible refusal UX | **planned** | §6 |
| 17 | Test plan RL-001 to RL-062 | **planned**; not run | §7 |
| 18 | Per-surface `no-store` in `server/penyaji.mjs` | **planned**, gated by `tests/penyaji.test.mjs` | §5.2 |
| 19 | Reading `Retry-After` in the existing newsletter form | **deferred** (optional follow-up) | §6 |
| 20 | Backend, SSR folder, session store, limit counters in this repo | **refused** | ADR-0038 |
| 21 | Gate 9, gate 15, Release decisions | **not requested; not given** | — |

## 10. Reference register

Status is the result of opening the page on 2026-11-29 with a read-only fetch. "Not verified at takeover" means the page or the needed section could not be read; it is not a finding that the reference is wrong.

| Reference | Status | What was used |
| --- | --- | --- |
| RFC 6269, Issues with IP Address Sharing, June 2011, Informational ([page](https://www.rfc-editor.org/rfc/rfc6269)) | **Checked** | §4 and Figure 1 (collateral damage), §13.1 (penalty boxes), §13.2 (access control by address). It does not mention rate limiting by name; the applicability to a BFF is reasoning, §3.1 |
| RFC 6585, Additional HTTP Status Codes, April 2012, Proposed Standard ([page](https://www.rfc-editor.org/rfc/rfc6585)) | **Checked** | §4: `429` representation SHOULD explain the condition; `Retry-After` MAY be included; identification and counting left to the server; a `429` MUST NOT be stored by a cache |
| OWASP API Security Top 10 2023, API4:2023 Unrestricted Resource Consumption ([page](https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/)) | **Checked** | Limit how often a client can call within a timeframe; throttle sensitive operations per client or user; rate limiting alone may not suffice (batching can bypass it). The page does not mention `429` or any headers, so it is not cited for them |
| NIST SP 800-63B (800-63-4 series, 26 August 2025) ([page](https://pages.nist.gov/800-63-4/sp800-63b.html)) | **Partly checked** | §3.2.2 rate limiting: a limit on consecutive failed attempts per authenticator and account (upper bound 100), optional growing waits. The page is long; only the first part was read, so session-management requirements (§5) are **not verified at takeover** and are not relied on |
| Redis `INCR` command documentation, rate limiter pattern ([page](https://redis.io/docs/latest/commands/incr/)) | **Checked** | Fixed-window counter keyed by an address with an expiry, and a documented race when the expiry is not applied atomically. Used only to illustrate that the textbook pattern keys on an address, which is exactly what fails behind shared egress; no data store is proposed |
| RFC 9110, HTTP Semantics, June 2022 ([page](https://www.rfc-editor.org/rfc/rfc9110.html)) | **Not verified at takeover** for §9.2.2 (idempotent methods), §10.2.3 (`Retry-After`) and §15.6.4 (`503`) | The page opened but the fetch stopped before those sections; the title and date only are confirmed. Fixtures must be written from the RFC text |
| WCAG 2.2 ([TR](https://www.w3.org/TR/WCAG22/)) | **Checked in the sibling research register** (W3C Recommendation, 12 December 2024) | Success-criterion numbers in §6 are cited from general knowledge of WCAG 2.2 and were **not re-opened for this document**; re-verify each before an implementation claims conformance |

The `awcms` repo is a reference repo; its ADR numbers appear here only where the integration skill already quotes them, and none of them was re-read.

## 11. Open questions and follow-ups (not decided here)

1. Owner of the service-ceiling and per-subject limit values (upstream) and how they are measured.
2. Whether option C is ever justified; it needs its own privacy assessment.
3. Whether the public newsletter form should read `Retry-After` (a small, separate change; not scoped here).
4. The per-surface header mechanism in `server/penyaji.mjs` and its test, as a prerequisite of any private route.
5. Reconciliation with #216 (experience-layer fitness and API boundary) so the two do not specify the same boundary twice.

## 12. Next gate

Only the research issue is authorised. Before any implementation: the relevant ADR in this repo and the agreed contract in `awcms` (gate A), a mock generated from that contract (gate B), a real instance and owner management screen (gate C, [ADR-0057](../adr/0057-awcms-first-orders-ownership-and-contract-not-code-and-three-gates-separate-design-mock-and-release.md)), then the internal cross-portfolio lifecycle's Gate 9 and Gate 15 for release. Rollback of this document is its removal (no runtime effect).

## Changelog

- v1.0.0 (2026-11-29): initial research, specification and test plan; Indonesian mirror.
