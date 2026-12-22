🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](ai-quality-adoption.id.md)

# AI output quality and external concept adoption

## Document control

- **Version:** v0.2.0
- **Date:** 2026-12-22
- **Status:** Binding for the skill `aw-ai-quality-review` ([ADR-0061](adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md)). The rest is non-binding guidance.
- **Owning issue:** [#240](https://github.com/ahliweb/awcms-astro/issues/240)

## Scope and status

Scope: the AWCMS family template for static public sites on Astro (`output: 'static'`) with `ahliweb/awcms` as content backend; the USER admin surface only where a site declares it. Any `prerender = false` route is out of scope here and needs an ADR.

Binding rules in this repository come only from its ADRs and `AGENTS.md`. Since [ADR-0061](adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md) one procedure is binding: the skill [`aw-ai-quality-review`](../.claude/skills/aw-ai-quality-review/SKILL.md) is mandatory at flow steps 4, 11.1 and 12 for work that creates or changes an interface, public copy or a visual spec. Everything else here is non-binding guidance: it changes no other rule, adds no required check and imports no code, dependency, script or runtime behavior. Skills under `.claude/skills/` are procedures, not permission grants; this document is a local applicability profile and neither a skill registry nor a permission grant.

## Applicable checks

Review static Astro pages, island interactions, forms and content structure; test empty, error and loading states, keyboard use, mobile layout and real actions. For content, verify claims and rich-text XSS defenses.

- Before work: identify the task, the evidence, the existing design and architecture. For UI without an approved direction, label the result as a draft; do not impose generic visual rules or introduce an alternate stack. Keep existing design tokens.
- For applicable UI and copy: verify actual behavior, truthful content, meaningful visual hierarchy, keyboard use and accessibility, and responsive layouts. For code comments, preserve rationale, invariants, legal notices and safety constraints; do not edit executable code in comment-only reviews.
- For reference analysis, use abstract patterns and original assets; do not clone protected expression. No unapproved external data, paid compute or vendor installers.
- Performance and security expectations already have a home: see [standar-performa-dan-keamanan.md](awcms-astro/standar-performa-dan-keamanan.md) and [AI-assisted design and specification evidence](research-ai-assisted-design-evidence-2026-11-28.md). This note does not restate them.

## Evidence report

For interface, public copy and prototype work the report is required, and it is the Delivery record of the skill. For the other checks here it stays suggested: report PASS, FAIL, NOT RUN or N/A per applicable check, with the requirement, the command or artifact, the environment, the severity and the remediation. N/A comes with a rationale. Run the repository's own checks and the relevant visual, accessibility or security tests; do not weaken existing checks. This document does not change any required check, gate or ADR. This docs change has not run product tests. Future implementation remains subject to the 18-step flow in `AGENTS.md` (gate 9 and gate 15 where applicable) and the repository ruleset.

## Public references and licensing

Adoption is concept-only: no code, skill file, rule or asset was imported or copied. The skill `aw-ai-quality-review` was written for this repo from the internal cross-portfolio standard, and its concepts were read from Anti-Slop at revision `823aa67efe89`.

- [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop): MIT, Copyright (c) 2026 Miqdad Badjuber; seven skills read for concepts only.
- The author's [public repositories](https://github.com/davidalfasunarna?tab=repositories) were reviewed as concepts only. `3d-engineering-video-claude-skills` is GPL-3.0 and was not imported. `azure-node-js-hands-on`, `big-data-ibm-watson`, `trail-backend`, `trail-backend-mvc` and `universalcoco` carry no licence file and grant no copy rights, so nothing was reused. `social-media` (MIT) is cited only as a concept reference. `http-deep-linking` is empty.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) where applicable.
- Any further import needs its own ADR and issue, a pinned revision, a licence and dependency audit, retained notices and recorded provenance. For the skill, ADR-0061 meets those conditions: the revision is pinned, the MIT notice is kept, and there is no code to audit.
