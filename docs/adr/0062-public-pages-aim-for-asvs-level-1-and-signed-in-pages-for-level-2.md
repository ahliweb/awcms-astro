🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.id.md)

# ADR-0062 — Public pages aim for ASVS level 1, and pages that ask people to sign in aim for level 2

- **Status:** Accepted
- **Date:** 23 December 2026 (proposed and accepted)
- **Decision-makers:** the owner, who chose the levels on 23 December 2026 through the standard choice dialog; recorded in the applying pull request
- **Completes:** the first row of the table in [ADR-0061](0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md) §1, which recorded two gaps: no chosen ASVS level, and no data-flow diagram
- **Related:** [ADR-0014](0014-rendering-campuran-dan-bff-portal.md) and [ADR-0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) (the two kinds of page that would ask people to sign in), [ADR-0028](0028-jangkar-standar-performa-dan-keamanan.md) (the standards this repo measures itself against), [ADR-0029](0029-hsts-digerbangi-produksi-tanpa-includesubdomains.md) (HSTS without subdomains)

**Documents only.** No code, route, dependency, test or gate changes.

## Context

OWASP ASVS is a list of security requirements in three levels. The standards document here named edition 4.0.3 with "L1/L2", which does not say which level a site has to reach. Step 1 of the development flow asks for one target, and for a diagram of the data flows with their trust boundaries.

ASVS 4.0.3 calls level 1 "the bare minimum that all applications should strive for" and says it also suits applications that "do not store or handle sensitive data". Level 2 is "for applications that contain sensitive data, which requires protection".

A site from this template has no accounts, no sessions and no database. That changes on the day it declares a page that asks people to sign in.

## Decision

### 1. The target

| Part of a site | Target | Exists today |
| --- | --- | --- |
| Public pages, the build and the server | Level 1 | Yes |
| Pages that ask people to sign in, and the BFF behind them (ADR-0014, ADR-0034) | Level 2 | No |

The level belongs to the part, not to the whole site: a site that adds such pages keeps level 1 for its public ones. `awcms` [ADR-0045](https://github.com/ahliweb/awcms/blob/main/docs/adr/0045-jualanku-porting-awcms-system-of-record-astro-bff.md) already asks level 2 of its portal and admin screens.

### 2. The edition stays 4.0.3

`awcms` [ADR-0068](https://github.com/ahliweb/awcms/blob/main/docs/adr/0068-family-standards-posture-editions-and-recorded-divergences.md) pins the edition for both repos until the review on 4 February 2027. `awcms` ADR-0045 is older and names edition 5.0; the later pin decides. A requirement is cited with its edition, for example `v4.0.3-14.5.1`.

[`input-validation-and-sanitization.md`](../awcms-astro/input-validation-and-sanitization.md) cites edition 5.0 because it is a copy of the internal cross-portfolio standard. Its numbers are not part of this target.

### 3. A target is not a result

Nobody has checked every level 1 requirement. Two are known not to be met as written:

- `v4.0.3-14.4.5` wants HSTS on every subdomain. A template does not know which other subdomains share the domain it will run on, so it leaves them out (ADR-0029).
- `v4.0.3-14.5.1` wants the server to accept only the HTTP methods in use and to log the rest. The server here answers POST, PUT, PATCH, DELETE and OPTIONS with the page, as it does GET. It keeps no request log, because that would store readers' IP addresses.

Both are in gap 12 of the [standards document](../awcms-astro/standar-performa-dan-keamanan.md). Until the full check is done, the correct sentence is "level 1 is the target", not "meets level 1".

### 4. The diagram lives in the standards document

It is in [§Data flows and trust boundaries](../awcms-astro/standar-performa-dan-keamanan.md#data-flows-and-trust-boundaries), because it has to follow the code and an ADR records one day. A pull request that adds, removes or moves a flow between two parties changes the diagram and its table too. No gate checks this.

## Consequences

- The question "which ASVS level?" has one answer for each part of a site.
- The gap table has an open row again. It closes once level 1 has been checked requirement by requirement, and each one that is not met is fixed or accepted in writing.
- A page that asks people to sign in has more to prove before it goes live. The documents about such pages now say so.

## Alternatives considered

- **Level 2 for everything.** Not chosen: the public pages hold none of the data level 2 is meant to protect.
- **Leave it undecided.** Not chosen: the first page with a sign-in would be built without a target.
- **Move to edition 5.0 now.** Not decided here: raising an edition is a decision for both repos (`awcms` ADR-0068).
- **Draw the diagram in this ADR.** Rejected, for the reason in §4.

## Amendment (2026-12-24: methods nobody uses are refused)

The server now answers 405 to every method except GET and HEAD, so that half of the second requirement in §3 is met. The log it also asks for is still missing, for the reason given there, and gap 12 stays open.
