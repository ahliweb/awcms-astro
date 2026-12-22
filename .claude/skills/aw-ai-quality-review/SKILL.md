---
name: aw-ai-quality-review
description: Review an interface, public copy, a visual spec or a prototype in awcms-astro before calling it done — an agreed design direction or a "design draft" label, every state a reader can reach, tested accessibility, no invented claims, and a Delivery record in the pull request body. Mandatory at flow steps 4, 11.1 and 12 (ADR-0061); a pull request that touches none of these writes one N/A line with its reason.
---

🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](SKILL.id.md)

# awcms-astro — AI output quality review

Mandatory since [ADR-0061](../../../docs/adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md)
(development flow v2.1.0). Licences and provenance are in
[`docs/ai-quality-adoption.md`](../../../docs/ai-quality-adoption.md).

This is a procedure. It grants no permission, adds no tool and no CI check, and
changes no rule. The rules are in [`AGENTS.md`](../../../AGENTS.md) §Interface
and §Images; this is how you show they were kept.

## When it is required

When the work creates or changes one of these, whoever or whatever wrote it:

| What | Here that means |
| --- | --- |
| An interface | `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/`, and the scripts in `public/` |
| Public copy | The PO catalogues, the texts in `src/config/site.ts`, titles and descriptions, alternative text, text inside local artwork |
| A visual spec or prototype | `design/`, and anything made in a design tool |

Article content is not included: editors write and review it in `awcms`. Code
comments count only when the task is to write or tidy them. Work on the server,
the build, the gates, dependencies or documents writes **one N/A line with its
reason** in the pull request, so that nobody has to guess whether it was skipped.

## Procedure

1. **Agree on the direction (step 4).** Say who the reader is, what they came to
   do, and which acceptance criterion proves it works. Without an agreed
   direction the result is labelled **design draft**, and nobody calls it ready.
   Output of a design tool stays a draft until the built page passes the steps
   below. Reuse the tokens and components in
   [`ui-ux-design-system.md`](../../../docs/awcms-astro/ui-ux-design-system.md).
2. **Open every state a reader can reach**, in the built site, not in the code:
   - a section with no articles, an article with no image, an article shown in
     the default language because it has no translation, and the 404 page;
   - search with no query, while searching, with results, with none, and when the
     backend does not answer;
   - the newsletter form and its two token pages: sending, accepted, invalid, too
     many tries, failed, and a link without its token;
   - the same pages with JavaScript off. A control that needs JavaScript must not
     be on screen then.

   A site that declares an authenticated surface adds signed out and no
   permission. Hiding a button is not authorization: `awcms` decides.
3. **Remove what gives the reader nothing**: a card inside a card, decoration, a
   link or button that leads nowhere, a number nobody measured. Never hide a
   control the task needs to make a page look calmer.
4. **Test accessibility; a screenshot proves nothing.** Run `bun run test:a11y`,
   then do by hand what axe cannot: reach everything with the keyboard, see where
   the focus is, check that each label makes sense, and read the page at 320, 375,
   768, 1024 and 1440 px in both themes. The target is WCAG 2.2 AA.
5. **Check every claim in the copy.** A number, date, quotation, comparison or
   testimonial needs a source you opened; without one it is removed. A link says
   where it goes, and the target exists. Every locale says the same thing.
6. **Treat a reference design as a reference.** Note its licence, take
   measurements and behaviour, and draw your own from this repo's tokens. Copy no
   brand, asset or distinctive layout without permission.

## What the gates prove, and what they leave to you

| Command | Proves | Leaves to you |
| --- | --- | --- |
| `bun run test:a11y` | No violation axe can detect on the pages listed in `e2e/a11y.axe.mjs`, in both themes and every reading preference. The behaviour cases in that file pass too: JavaScript off, heading order, a section with no articles, a control used while scripts still load, a token link without its code | Focus order and whether a label makes sense. Axe does not read the 404 page or the newsletter token pages, and the stand-in cannot serve three token states: accepted, invalid, too many tries |
| `bun test tests/lebar-360.test.mjs` | No fixed width in the CSS breaks a 360 px screen | The rendered page |
| `bun test tests/katalog-po.test.mjs` | Every key exists in every catalogue | Whether the translation is right |
| `bun run audit:konten` | In a build: image ratio and format, dead links, assets that metadata promises, key names on screen | Whether the text is true |
| `bun run audit:aset` | Page weight against the budget | How the page feels |

`bun run test:a11y` builds the site against a stand-in `awcms` and leaves the
result in `dist/`. `bun run serve` then shows those pages without a real backend,
and because the stand-in has stopped by then, search shows its failed state.

## Delivery record (step 12)

Fill in the section of the pull request template, one line per item:

- **PASS** names the command, file or page that shows it.
- **FAIL** names the severity, who fixes it and how.
- **NOT RUN** and **N/A** give the reason.

```markdown
- Design direction: PASS, agreed in #123
- Real states: FAIL, a section with no articles shows an empty grid (medium, fixed in #124)
- Accessibility: PASS, `bun run test:a11y`; keyboard and 320 px by hand in Chromium, stand-in build
- Copy and claims: N/A, no text changed
```

Name the browser, the width, and whether the build read a real `awcms` or the
stand-in when it matters. A FAIL or NOT RUN on an item that applies means the
pull request is not ready.

A human reads the record. The author's own review, or a model's, is not an
approval, and no gate checks it (ADR-0061 §4).

## Provenance

Written for this repo from the internal cross-portfolio standard. The concepts
come from [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop) (MIT,
copyright 2026 Miqdad Badjuber), read at revision `823aa67efe89`. No file, rule
or script was copied.
