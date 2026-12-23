🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.id.md)

# ADR-0061 — Development flow v2.1.0, and a mandatory AI output quality review for interfaces and public copy

- **Status:** Accepted
- **Date:** 22 December 2026 (proposed and accepted)
- **Decision-makers:** the owner, who chose this direction and then accepted this text on 22 December 2026, both through the standard choice dialog; recorded in the applying pull request
- **Follows:** `awcms` [ADR-0195](https://github.com/ahliweb/awcms/blob/main/docs/adr/0195-adopt-development-flow-v2-1-security-architecture-performance-and-ai-output-quality-items-in-two-pull-requests.md), which moved the flow there from v2.0.0 (`awcms` ADR-0156) to v2.1.0
- **Related:** [ADR-0030](0030-aturan-tertulis-mendapat-pemeriksanya.md) (a written rule brings its checker), [ADR-0034](0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md) (public pages are the primary function), [ADR-0056](0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.md) (axe in a real browser), [`docs/ai-quality-adoption.md`](../ai-quality-adoption.md) (issue #240)

**Documents and one skill only.** No code, route, dependency, test, gate or required check changes.

## Context

`AGENTS.md` sends product work here through the portfolio's 18-step flow and cited v2.0.0. On 21 December 2026 `awcms` moved to v2.1.0 and made the skill `aw-ai-quality-review` mandatory for interface work and public copy. In this repo the same idea was only non-binding guidance, in a document that asks for an ADR before anything more is adopted.

Public pages are this repo's primary function, so the review is needed here at least as much as in `awcms`. The gates here read structure: a missing catalogue key, a dead link, an axe violation, a page over its byte budget. They do not judge whether a claim is true, whether a design direction was agreed, or whether anyone looked at a state a reader can reach.

Going through the review once on 22 December 2026, over a production build with the stand-in backend, found three defects that no gate reports:

- a section page with no articles shows an empty grid and no message;
- the theme button stays on screen with JavaScript off, and does nothing;
- the copy-link button does the same, although its own component and [`ui-ux-design-system.md`](../awcms-astro/ui-ux-design-system.md) both say it is hidden then.

The last two break a rule `AGENTS.md` already states. Fixing all three is code, so it belongs to another pull request.

## Decision

### 1. Product work here follows flow v2.1.0

`AGENTS.md` §The mandatory workflow item 6 cites v2.1.0. The flow is kept in one place, [`alur-pengembangan.md`](https://github.com/ahliweb/awcms/blob/main/docs/awcms/alur-pengembangan.md) in `awcms`, and this repo holds no copy. Read for this repo, v2.1.0 adds:

| Step | Added by v2.1.0 | In this repo |
| --- | --- | --- |
| 1 | Target ASVS level, data-flow diagram with trust boundaries, non-functional requirements | Performance targets and the ASVS edition are in [`standar-performa-dan-keamanan.md`](../awcms-astro/standar-performa-dan-keamanan.md). The owner has not chosen one target level, and there is no such diagram. Both are recorded gaps |
| 2 | One testable sentence per requirement, with at least one Given/When/Then scenario | Applies to the acceptance criteria of a new feature |
| 3 and gate 9 | A High threat with no control and no named risk acceptor blocks | Applies to a declared authenticated surface and to the portal BFF ([ADR-0014](0014-rendering-campuran-dan-bff-portal.md)) |
| 4, 11.1 and 12 | The AI output quality review | Mandatory, as set out in §2 to §4 |
| 9, 15 and 17 | Gate records, release evidence, the source of service-level targets, an emergency path | Not adopted. They cover a running system that holds data, and a release here deploys nothing |

`awcms` later raised its flow to v2.1.1 and v2.1.2 (`awcms` ADR-0196 and ADR-0197). Those make `awcms` a High Approval Area and set its policy numbers. They decide things about `awcms`, not about this repo.

### 2. What the review covers

The skill [`aw-ai-quality-review`](../../.claude/skills/aw-ai-quality-review/SKILL.md) is required for work that creates or changes any of these, whoever or whatever wrote it:

- **an interface:** a page, component, layout, style or interaction;
- **public copy:** text a site's reader sees. Here that is the PO catalogues, the texts in `src/config/site.ts`, titles and descriptions, alternative text, and text inside local artwork;
- **a visual spec or prototype.**

Article content is out of scope, because editors write and review it in `awcms`. So are repo documents, ADRs and commit messages.

### 3. What it asks for

- **Step 4:** the design direction is agreed, or the result is labelled **design draft** and nobody calls it ready.
- **Step 11.1:** every state a reader can reach was opened in the built site, accessibility was tested rather than judged from a screenshot, and no number, claim or testimonial is invented.
- **Step 12:** the pull request body carries a **Delivery record**: PASS, FAIL, NOT RUN or N/A per item, each with its evidence or reason. A FAIL or NOT RUN on an item that applies means the pull request is not ready. A pull request that touches none of §2 writes one N/A line with its reason.

### 4. A human reads the record, and no gate checks it

ADR-0030 asks a new rule to bring its checker. This one has none, and it says so instead of looking guarded. A test could prove that the section exists in a pull request body, not that it is true, and a section that is checked only for existing gets filled in without the work. `awcms` decided the same. What a machine can settle here already has a gate, and the skill names those gates and what each one leaves out.

### 5. Nothing is imported

The skill is written for this repo from the internal cross-portfolio standard. Its concepts come from the public project [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop) (MIT, copyright 2026 Miqdad Badjuber), read at revision `823aa67efe89`. No file, rule or script was copied, so there is no dependency to audit. The notice stays in the skill and in `docs/ai-quality-adoption.md`, and this is the ADR that document asks for.

## Consequences

- An interface pull request takes longer: someone opens the built page and writes down what they saw.
- A thin record can still get through, because only a human reads it.
- The skill and `AGENTS.md` travel to every site made from this template, so the rule binds there too. The skill names only commands and files that come with the template.
- The three defects in §Context stay open until their own pull request.

## Alternatives considered

- **Keep v2.0.0 and the non-binding guidance.** Rejected: the same kind of screen would be held to a rule in `awcms` and to good intentions here.
- **Link to the skill in `awcms` instead of keeping one here.** Rejected: its checks are that repo's. It names `design:token-contrast:check`, which does not exist here, and not `test:a11y`, which does.
- **Make CI check the record.** Rejected, for the reason in §4.
- **Adopt the release evidence and the emergency path too.** Rejected for now: this repo runs no service and holds no data. A site that does can decide it for itself.

## Amendment (2026-12-23: the level is chosen and the diagram is drawn)

The first row of the table in §1 records two gaps. [ADR-0062](0062-public-pages-aim-for-asvs-level-1-and-signed-in-pages-for-level-2.md) closes both: public pages aim for ASVS level 1, pages that ask people to sign in aim for level 2, and the diagrams are in [`standar-performa-dan-keamanan.md`](../awcms-astro/standar-performa-dan-keamanan.md) §Data flows and trust boundaries.
