🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](openbot-hermes-reference-2026-11-25.id.md)

English (source) · [Bahasa Indonesia](openbot-hermes-reference-2026-11-25.id.md)

# OpenBot reference evaluation — Astro user-facing agent events

## Metadata
- Version: v0.2.0
- Last updated: 2026-11-29
- Changeset: completes the research and specification for #207 (MOCK event contract, test plan, synthetic UX, evidence and gap matrix, reference status); concept-only, no implementation.
- Status: research proposal; not an accepted ADR, implementation or gate approval (no Gate 9 or Gate 15 decision). Every identifier below (event types, fields, test IDs) is **proposed**.
- Tracking: [#207](https://github.com/ahliweb/awcms-astro/issues/207) (closed when this document merges, by the owner's decision of 2026-11-29: research accepted as a proposal; any implementation is a new issue after review and Gate 9).
- Location: stays under `docs/` because #207 and the draft pull request already cite this exact file name; moving it would break those references. Later research lives under `docs/research/`.

## Local fit

See [Bun realtime client boundary](bun-realtime-client-boundary.md), ADR-0034/0038/0050, #123, and AWCMS #1168/#1186. Default public output static; optional declared USER admin only, no SYSTEM admin or agent runtime. No new backend module here.

Proposed sanitized event projection: event_id, cursor, task_ref, state, timestamp, display_summary, approval_ref (optional). Tenant and authorization determined server-side; no arbitrary channel names, raw provider data or secrets. Use existing bounded polling as fallback; SSE only after accepted upstream contract, bidirectional WS only if justified. AG-UI event pattern is reference, not dependency.

Mock pending/approved/denied/expired/error/cancelled, snapshot+cursor, safe reconnect, cancellation and explicit action preview. Tests: public static invariant, undeclared route denied, cross-tenant subscription, stale auth, Origin/CSP, replay, XSS-safe rendering, accessibility and disconnected state. System admin, policy decision, outbox and provider dispatch remain AWCMS; host operations OMES. No new endpoint/runtime, dependency or deployment.

## Evidence and decision (2026-11-25)

| Primary evidence | Finding | Disposition |
|---|---|---|
| [Nightly Labs OpenBot LICENSE](https://github.com/nightly-labs/openbot/blob/main/LICENSE), [README](https://github.com/nightly-labs/openbot/blob/main/README.md) | PolyForm Noncommercial 1.0.0; dedicated agent workspaces, team coordination and provider integration including Hermes ACP | Conceptual reference only; no code, binaries, skills, assets or proprietary service |
| [PolyForm terms](https://polyformproject.org/licenses/noncommercial/1.0.0) | Personal research permission is bounded by absence of anticipated commercial application | Do not install or test restricted software for commercial product development without separate authorization |
| [CopilotKit OpenBot LICENSE](https://github.com/CopilotKit/OpenBot/blob/main/LICENSE), [configuration](https://github.com/CopilotKit/OpenBot/blob/main/docs/configuration.md), [architecture](https://github.com/CopilotKit/OpenBot/blob/main/docs/architecture.md) | MIT application template; Intelligence requires a license or project key; documented browser default is broad allow | Concept only; reject permissive default and dependency on Intelligence |
| [Hermes Agent](https://github.com/NousResearch/hermes-agent), [Kanban](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/features/kanban.md) | MIT repository, native learning, skills, persistent agent and durable board | Keep approved upstream integration; evaluate pinned version and native functionality before any duplication |

Historical license claims about older OpenBot tags are not accepted as evidence of rights; no historical version will be imported. Public descriptions establish advertised behavior, not security assurance, production readiness or performance. No product installed, benchmarked or audited here. License scope must be checked at the immutable commit, dependency, model, asset and service level before adoption.

## Independent industry references

| Reference | Role and implication |
|---|---|
| [ACP](https://agentclientprotocol.com/get-started/introduction) | Agent/client session lifecycle, capability negotiation, permission requests and cancellation; not an authorization engine |
| [AG-UI](https://docs.ag-ui.com/introduction) | Event-oriented agent/user application interaction; use typed sanitized projections, not raw privileged execution |
| [MCP security](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) | Tool/context interface; prevent token passthrough, confused deputy, SSRF and malicious tool output |
| [A2A](https://a2a-protocol.org/v1.0.0/) | Inter-agent collaboration; cross-boundary identity, audience, purpose, expiry and revocation still required |
| [Temporal workflow execution](https://docs.temporal.io/workflow-execution) | Durable workflow reference; use restart-safe state, idempotent effects and reconciliation; not a dependency decision |
| [OpenTelemetry GenAI](https://opentelemetry.io/docs/specs/semconv/gen-ai/) | Correlation and observability reference; pin stable fields; redact sensitive payloads |
| [OWASP Agentic Top 10 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/) | Goal hijack, tool misuse, identity abuse, supply chain, execution, memory poisoning, inter-agent communication, cascade failure, trust exploitation and rogue agents |
| [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | Govern, map, measure, manage; evidence-based risk review |
| [OpenChain](https://openchainproject.org/get-started), [SPDX](https://spdx.dev/), [CycloneDX](https://cyclonedx.org/) | ISO/IEC 5230 license compliance and 18974 security assurance, SPDX identifiers/SBOM; inventory and review |

References retrieved 2026-11-25. Protocol specifications and SDKs are distinct licensing surfaces; no SDK is admitted by this document. Pin protocol revision and test interoperability before proposing a dependency.

## Proposed cross-cutting controls (not implementation)

- Default deny at server/host, explicit principal + tenant/domain + capability + resource + purpose; never accept agent output as authorization.
- High-impact action preview, immutable action digest, approver independent of agent, short expiry, single-use approval bound to actor/action/target/version, reauthorize at execution, deny on revocation or mismatch.
- Isolated worker profiles, minimal read-only scopes, separate secrets, egress allowlist, bounded tool budgets, cancellation and emergency stop; treat documents, web content, tool results and generated skills as untrusted.
- Durable state belongs to the owner of the workflow: queued/running/waiting_approval/succeeded/failed/cancelled/unknown; lease/fencing, bounded retry, idempotency key, reconciliation for ambiguous external effects; never promise exactly-once external execution.
- Audit event proposal: event_id, correlation_id, actor_ref, tenant_ref, capability, resource_ref, policy_version, decision, approval_ref, outcome, timestamps; sanitized metadata only, retention/classification under applicable policy; no credentials, raw secrets or chain-of-thought.
- Memory/skills proposals require provenance, scoped review, expiry/revocation and regression tests; preserve native runtime authority.
- Before production: test cross-tenant denial, stale/replayed approval, injection in tool output, unexpected egress, crash/restart, concurrent retry, cancellation, corrupted memory, recovery and audit linkage. Evidence must distinguish docs, mocks, unit tests, real integration and production.

## Licensing and governance

Owner direction: independently implement relevant concepts, never copy OpenBot source, documentation expression, branding, screen assets or skills. Maintain original functional specification and implementation provenance, exact source/version/license, dependency tree and commercial-use review, SBOM, notices and exceptions. MIT/Apache/BSD are candidates, not automatic approval; copyleft and source-available restrictions require review. Do not infer patent or trademark rights. Indonesia UU 28/2014 (especially distinction of ideas and expression in Art. 41) and UU 27/2022 require contextual legal/privacy review; see [copyright](https://peraturan.bpk.go.id/Details/38690) and [PDP](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022). No legal certification implied.

Control mapping: ISO/IEC 42001 and 23894 (AI governance/risk), 27001/27002/27005 (ISMS/controls/risk), 27017/27018 (cloud), 27034 (application security), 27701 (privacy), 15408 (evaluation where scoped), 20000-1 (service lifecycle), ISO 22301 (continuity), 5230/18974 (supply chain). Mapping is guidance, not certification. Preserve current technology and authority, no new package/runtime/production change without reviewed ADR and applicable gates.

## MOCK event contract for a declared USER surface (proposed)

Scope: a screen that is explicitly declared as a USER admin surface (ADR-0034) showing the sanitized progress of agent work. It is a mock for review, not an endpoint. No route, runtime, ledger, dependency or deployment is created by this document; the real event source and every authorization decision stay in the backend `awcms` (ADR-0038). The shape is informed by the typed-event and snapshot patterns of the AG-UI documentation and the T3 Code architecture and environment-auth notes (see Reference status); it is reimplemented from the functional idea only.

### Envelope (all fields server-produced, display-safe)

| Field | Meaning | Rule |
|---|---|---|
| `event_id` | Opaque unique id | Client de-duplicates on it |
| `cursor` | Opaque, monotonically ordered position in one stream | Client never parses or builds it |
| `type` | One of the closed set below | Unknown type is ignored and counted, never rendered raw |
| `task_ref` | Opaque task reference | No provider or host identifiers |
| `state` | `queued`, `running`, `waiting_approval`, `succeeded`, `failed`, `cancelled`, `expired`, `unknown` | `unknown` is a first-class state |
| `occurred_at`, `observed_at` | Source time and server observation time | Staleness is computed from `observed_at` |
| `display_summary` | Short plain text | Escaped on render; never HTML; length-bounded |
| `capabilities` | Actions currently offered for this principal and resource, such as `cancel`, `approve`, `deny` | Visibility hint only; absent means not offered |
| `approval_ref`, `approval_expires_at` | Optional approval binding | Display only; the backend re-checks at execution |
| `preview` | Optional safe text, diff or artifact summary | Plain text, size-bounded, no markup, no generic editor |

Closed event types (proposed): `snapshot`, `task.state_changed`, `task.progress`, `approval.requested`, `approval.resolved`, `approval.expired`, `notice` (sanitized), `stream.reset` (client must refetch the snapshot). Events never carry raw agent output, chain-of-thought, provider payloads, credentials, tenant lists or other principals' data.

### Snapshot, cursor, replay, reconnect

1. On open or after any gap the client fetches an authorized **snapshot** carrying the current state and a `cursor`.
2. The client then consumes events strictly after that cursor. Events are applied idempotently by `event_id`; an event whose cursor is not after the last applied one is dropped as duplicate or out of order.
3. Replay is **bounded** (a server-chosen window and count). A request for a cursor outside the window gets `stream.reset`; the client refetches the snapshot instead of guessing.
4. Reconnect uses capped exponential backoff with jitter, a retry ceiling and a visible disconnected state. After the ceiling the UI stops retrying and offers a manual refresh.
5. Permission, tenant or Origin denial is terminal for the stream: no retry loop, a neutral message, no information about whether another tenant or task exists.

### Transport ladder

| Step | Transport | Condition |
|---|---|---|
| 1 | Bounded authenticated polling of the snapshot with cursor | Fallback and default for the mock; interval floor, jitter, pause while the tab is hidden |
| 2 | Server-Sent Events | Only after the backend contract is accepted. Upstream status: the issue comment on `awcms` #1168 records ADR-0154 as accepted with SSE first on the existing Bun process and WebSocket not admitted. The ADR text was not opened at takeover; treat as not verified until read |
| 3 | WebSocket | Only if a two-way need is justified in writing and accepted upstream; one-way progress does not justify it |

Common rules: a short-lived, audience-scoped ticket obtained over an authenticated request, never a long-lived token in the URL or query string; tenant derived from the session, never from a client-supplied channel name; verified `Origin`; CSP `connect-src` limited to the approved endpoint; connection and payload caps. Per-command authorization (approve, deny, cancel) is evaluated by the backend for each command; `capabilities` only hides or disables a control and is never authorization.

## Synthetic UX cases (proposed)

All cases use invented data in a mock; none touches a live system.

| ID | Case | Expected behavior |
|---|---|---|
| UX-01 | Status stale (`observed_at` older than the threshold) | Show "last updated" time and a stale badge; disable approval; offer refresh |
| UX-02 | Status `unknown` or source unreachable | Neutral text "status unknown"; never render success; no action offered |
| UX-03 | Cursor gap or `stream.reset` | Refetch the snapshot, announce the refresh politely, keep the user's place |
| UX-04 | Reconnect after drop | "Reconnecting" with attempt count, then disconnected state with manual retry |
| UX-05 | Duplicate event | Applied once, no visible change |
| UX-06 | Out-of-order event | Dropped by cursor rule; counter in diagnostics only |
| UX-07 | Action not in `capabilities` | Control absent, or disabled with a reason; no failed request is triggered by a hidden control |
| UX-08 | Unsupported action or event type | Ignored safely; generic notice that the screen cannot show it |
| UX-09 | Approval expired while open | Control disabled, state `expired`, re-request path explained; backend re-check still authoritative |
| UX-10 | Tenant or Origin denial | Terminal neutral message, no retry, no enumeration |
| UX-11 | Hostile text (`<script>`, markup, bidi characters, very long unbroken strings) in summary or preview | Rendered as inert plain text, truncated safely, no link activation |
| UX-12 | Accessibility | Status changes in a polite live region without stealing focus; state shown by text and not by color alone; full keyboard operation; visible focus; reflow and zoom; reduced-motion respected; target size adequate; labeled approval dialog with focus return |
| UX-13 | Slow or hidden tab | Polling pauses and resumes with a fresh snapshot |

## Test plan (proposed, not run)

| ID | Test | Layer |
|---|---|---|
| T-01 | Public pages stay static and contain no agent UI, script or endpoint reference | Build output check |
| T-02 | An undeclared route for this surface is refused and does not exist in the build | Route inventory |
| T-03 | Cross-tenant: a principal of tenant A cannot read or subscribe to tenant B, with identical neutral errors | Backend contract test (owner: `awcms`) |
| T-04 | Origin: wrong or missing `Origin` is rejected for stream and commands; CSP `connect-src` blocks others | Backend and browser |
| T-05 | Ticket: expired, replayed, wrong-audience and URL-leaked tokens are rejected; no long-lived token in any URL or log | Backend and static scan |
| T-06 | Reconnect: backoff cap, retry ceiling, no thundering herd, snapshot refetch after reset | Mock/unit |
| T-07 | Replay: in-window resume is gap-free; out-of-window yields `stream.reset`; duplicates and reorder are handled | Mock/unit |
| T-08 | XSS: the UX-11 corpus renders as text only; no `innerHTML`, no dangerous URL schemes | Mock/unit and browser |
| T-09 | Per-command authorization: a command with a forged or stale `capabilities` view is denied by the backend | Backend contract test |
| T-10 | Approval binding: expired, replayed, wrong-actor or changed-target approvals are denied | Backend contract test |
| T-11 | Accessibility: automated axe check with no exceptions (ADR-0056) plus manual keyboard and screen-reader pass for UX-12 | Real browser |
| T-12 | Payload hygiene: no raw agent output, provider data, secrets or chain-of-thought can appear in the schema; unknown fields are dropped | Schema test |
| T-13 | Disconnected for hours then restored: correct state without stale approvals | Mock/integration |

Evidence must say which layer produced each result (document, mock, unit, real integration, production); none exists today.

## Invariants and ownership

- Public output stays static by default; the surface exists only if declared as USER admin (ADR-0034). No SYSTEM admin screen, owner screen, generic code editor, remote shell or public-route leakage.
- This repository adds no backend, no durable event ledger, no agent runtime, no queue and no second authorization engine (ADR-0038). Event source, policy decisions, approvals, outbox and provider dispatch belong to `awcms`; host operations belong to the host owner.
- No raw agent output, no provider secrets, no long-lived token in a URL, no client-supplied tenant or channel name.
- Runtime is Bun only (ADR-0050); the browser `EventSource` or `WebSocket` API does not imply any other runtime.
- Mock approval and preview are allowed only for a declared USER surface and an admitted resource.

## Evidence and gap matrix

| Criterion (#207) | Evidence in this document | Level | Gap |
|---|---|---|---|
| Mock event contract | Envelope, event types, snapshot and cursor rules | Document | Not reviewed by `awcms` owners; no schema artifact |
| Test plan for tenant, Origin, reconnect, XSS, accessibility | T-01 to T-13 | Document | Nothing executed; backend tests belong to `awcms` |
| Synthetic UX cases | UX-01 to UX-13 | Document | No mock built; no usability or assistive-technology evidence |
| No code, asset, skill or service reuse; separate validation of any dependency | License boundary below; no dependency admitted | Document | Hermes and protocol dependencies still need pinned-version validation |
| Static and USER invariants; no duplicate runtime, ledger, system admin | Invariants section | Document | Verified by reading ADRs, not by an automated check for this surface |
| Backend event source | Upstream `awcms` #1168 (closed, per its comment SSE first) and #1186 (open, read-only workspace in SYSTEM admin, other repository) | Issue state read 2026-11-29 | Accepted contract text, and whether it fits a USER surface, not verified |

## Existing work and ownership

- [#123](bun-realtime-client-boundary.md) (closed): Bun-only realtime consumer boundary; this document extends its client-side contract and adds no route.
- `awcms` #1168 (closed): realtime transport decision; `awcms` #1186 (open): read-only AI workspace in the canonical SYSTEM admin. Both live in another repository and are linked, not duplicated; nothing here is a feature issue for them.
- ADR-0034, ADR-0038, ADR-0050 and the research notes [carikbot-conversation-reference](carikbot-conversation-reference.md) and [fastplaz-concepts](fastplaz-concepts.md) remain in force. Findings that affect Gate 9 return to the affected specification steps; this document does not change any gate status.

## Reference status (opened 2026-11-29)

"Opened" means the page returned a successful response when requested; page content was read only where noted, and a summary is not a raw copy.

| Reference | Status |
|---|---|
| Nightly Labs OpenBot repository and LICENSE | Opened; LICENSE text begins as PolyForm Noncommercial 1.0.0 |
| CopilotKit OpenBot repository and LICENSE | Opened; LICENSE is MIT, copyright CopilotKit |
| Hermes Agent repository | Opened; features and licensing claims not re-verified here |
| OWASP Top 10 for Agentic Applications 2026 | Opened; list contents not re-verified |
| OpenChain get-started | Opened; scope claims not re-verified |
| T3 Code `01_architecture.md` | Opened and read: server owns execution, typed contracts, durable events with projections; capability-based clients |
| T3 Code `04_environment-auth.md` | Opened and read: scoped sessions, short-lived socket tickets so long-lived tokens stay out of URLs, per-RPC scope checks |
| T3 Code LICENSE | Opened and read: MIT, copyright T3 Tools Inc. |
| AG-UI documentation (`docs.ag-ui.com`, events page) | Opened; protocol details and licensing of its SDKs not verified |
| OpenTelemetry | Opened; GenAI conventions not re-verified in this revision |

Not verified at takeover: Hermes native capabilities beyond the repository page, the text of ADR-0154 in `awcms`, any security, performance or production-readiness claim of any listed project, and legal conclusions of the Indonesian-law paragraph (needs counsel). Where a statement above depends on one of these, it is marked or stated as proposed.

## License and trademark boundary (addition)

The MIT license of T3 Code permits use of its code under its notice requirements; it grants no trademark rights and no right to any hosted service or relay. No T3 Code, OpenBot, AG-UI SDK, Hermes or third-party code, asset, skill, prompt or documentation text is copied or admitted. Concepts are restated in original wording and field names. Using any name for the product is not authorized by this document.

## Changelog
- v0.1.0 (2026-11-25): validated public documentation, recorded boundaries, proposed tests.
- v0.2.0 (2026-11-29): MOCK event contract, test plan, synthetic UX cases, invariants, evidence and gap matrix, existing-work links, reference status and license boundary; unverified claims marked.
