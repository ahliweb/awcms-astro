🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](ui-ux-design-system.id.md)

# awcms-astro — Design System

The design tokens, components, and UI patterns of the `awcms-astro` standard, together with **their mapping onto the AWCMS design system vocabulary** (`docs/awcms/14_ui_ux_design_system.md` in the [`ahliweb/awcms`](https://github.com/ahliweb/awcms) repo).

That mapping is not a garnish. It is what makes moving to dynamic management mechanical work rather than reinterpretation: one token file is replaced, and the components are not touched.

## Principles

The AWCMS principles adapted to the context of a public static site. What differs is marked.

1. **Readable without JavaScript.** Every core function — navigation, the language switcher, the FAQ accordion, and the whole article body — works without JS. Different from the AWCMS back-office, which may rely on islands.
2. **Explicit states.** Every page has a filled, an empty, and a fallback state that are visible. A static site has no loading state, but it does have a **translation fallback state**, which must be marked for the reader. A section with no articles yet says so, on its own page and in the sitemap, instead of showing an empty grid or an empty list.
3. **Accessible.** The WCAG 2.2 AA target: sufficient contrast in both themes, visible focus, full keyboard navigation.
4. **Light.** Its readers are on connections that cannot be relied on. Image and JavaScript budgets are treated as limits, not as advice.
5. **Mobile-first.** The opposite of the desktop-first AWCMS back-office. Layouts are designed from 360px up.
6. **Not impersonating officialdom.** No state institution's emblem, logo, or attributes are used. This boundary is a **design rule**, not merely compliance.
7. **Consistent.** Every page uses the same tokens and components; there are no one-off styles.
8. **No styles inside the HTML.** No `style=""` attributes, no inserted `<style>` blocks. Cross-component styles live in `src/styles/global.css`, and a component's own styles in its scoped `<style>` — which Astro emits as a separate CSS file because `build.inlineStylesheets` is set to `"never"`. This is not taste: the CSP `style-src 'self'` blocks both, and a page loses its layout with not one build error. Guarded by `tests/keluaran-csp.test.mjs`.
9. **No scripts inside the HTML.** The same rule, a different consequence: `script-src 'self'` blocks every inline `<script>`, and what is lost is not layout but function — a copy button that stays silent, a theme that does not switch. Component scripts are written as ordinary `<script>` (bundled by Astro, emitted as a file because `vite.build.assetsInlineLimit` is set to `0`); what must run before the first paint lives in `public/tema.js`. Its policy has been sent by the server since ADR-0019, so a violation here fails in production, not only in review.

## Design tokens

Implemented as CSS custom properties on `:root` in `src/styles/global.css`, with dark theme overrides through `:root[data-theme='dark']`.

### Colours

| awcms-astro token | Light | Function | AWCMS equivalent |
| --- | --- | --- | --- |
| `--bg-primary` | `#f8fafc` | The page background | `--color-bg` |
| `--bg-surface` | `#ffffff` | Cards and panels | `--color-surface` |
| `--bg-subtle` | `#f1f5f9` | Secondary panels | `--color-surface-2` |
| `--border-color` | `#e2e8f0` | Divider lines | `--color-border` |
| `--border-focus` | `#0284c7` | The focus ring | `--color-focus` |
| `--text-primary` | `#0f172a` | Main text | `--color-text` |
| `--text-secondary` | `#334155` | Supporting text | — |
| `--text-muted` | `#64748b` | Secondary text | `--color-text-muted` |
| `--accent-primary` | `#0284c7` | Borders and fills in the accent colour, never text (§Accessibility) | `--color-primary` |
| `--accent-hover` | `#0369a1` | Text in the accent colour: links, and a control under the pointer | — |
| `--accent-subtle` | `#e0f2fe` | A soft accent background | — |
| `--emerald-primary` | `#059669` | The success marker | `--color-success` |
| `--emerald-subtle` | `#dcfce7` | A soft success background | — |

### Fixed dark surfaces

Three surfaces are dark in **both** themes: the utility strip above the masthead, the home page hero, and the footer. Their colours come from a separate `--gelap-*` group on `:root` that no theme block overrides.

| Token | Value | Used for |
| --- | --- | --- |
| `--gelap-bg` | `#090d16` | The footer ground |
| `--gelap-bg-lembut` | `#0b1220` | The utility strip |
| `--gelap-teks` | `#f8fafc` | Text on those surfaces |
| `--gelap-teks-lembut` | `#cbd5e1` | Links and secondary text there |
| `--gelap-teks-redup` | `#94a3b8` | Muted text there |
| `--gelap-garis` / `--gelap-garis-kuat` | `rgba(255,255,255,.13)` / `.32` | Dividers, and a divider on hover |
| `--gelap-aksen` | `#38bdf8` | Links on those surfaces |
| `--gelap-emerald` / `--gelap-emerald-teks` | `#10b981` / `#052e21` | The primary call to action and the text on it |

**This is not a group of tokens somebody forgot to theme.** The hero gradient in this repo has been a fixed value since the first version of `global.css`, for one reason: a masthead and a footer that change colour halfway down a page make the top and bottom of the site flicker on every navigation. The `--gelap-*` group only gives that decision a name, so the strip and the footer stop copying the value one at a time.

What comes with it is a rule with no exception: **every colour used inside those surfaces has to come from this group too.** Half a surface converted is `--text-primary` — `#0f172a` in the light theme — sitting on `#090d16`: present, passed by every gate, and literally unreadable. That is not hypothetical, it happened twice while this redesign was being built. The footer's own text and headings are set in `BaseLayout.astro`'s scoped block; components that only ever render **inside** the footer (`DisclaimerNote` in its `footer` variant, `FormBuletin`) are converted by descendant rules under `footer` in `global.css`, so "this footer is dark" stays one fact in one place.

One trap is worth naming because it survived the first pass: `.disclaimer-footer` is a wrapper around two `<p>` elements, and the element rule `p { color: var(--text-secondary) }` **targets those paragraphs directly**, so it beats any colour inherited from the wrapper. Converting the wrapper alone changes nothing on screen.

### The other scales

| Category | Token | Value | AWCMS equivalent |
| --- | --- | --- | --- |
| Font | `--font-sans`, `--font-heading` | `system-ui, -apple-system, …` — `--font-heading` is an alias of `var(--font-sans)`. **No webfonts**: zero `@font-face`, zero font origins | `--font-sans` |
| Radius | `--radius-sm/md/lg/xl` | 6 · 8 · 12 · 16 px | `--radius-sm/md/lg` |
| Shadow | `--shadow-sm/md/lg` | card elevation | `--shadow-sm/md/lg` |
| Width | `--max-width` | 1200px | — (the container) |
| Breakpoints | 400 · 480 · 640 · 768 · 900 px | media queries | `sm/md/lg` |

### The hover shine

| Token | Light theme value | Dark theme value | Function |
| --- | --- | --- | --- |
| `--kilau-warna` | `rgba(2,132,199,.16)` | `rgba(255,255,255,.10)` | The body of the light band |
| `--kilau-puncak` | `rgba(2,132,199,.34)` | `rgba(255,255,255,.26)` | The band's peak, at the centre of the gradient |
| `--kilau-durasi` | `.85s` | the same | The length of one sweep |

In the light theme the surface is white, so a white shine would not be visible — an accent tint is used instead. Components whose hover background is **already** dark override both tokens with white: `.share-btn` and `.chip` inside the hero. The hero gradient is a fixed value rather than a token, so it is dark in either theme.

> Until 4 August 2026 that sentence named `.wilayah-filter-btn` as the third — a reference repo surface that **never existed in this template**. The `bun run audit:dokumen` gate compares the table in §The hover shine with the markers in `src/styles/global.css` and had already removed it from there; it does **not** read prose, so this one copy survived a day longer. That is the gate's boundary, and it is named so it is not assumed to be wider than what it checks.

### Gaps against the AWCMS vocabulary

The following tokens **do not exist** in this repo. Not an oversight — a static information site has no state that needs them. They must be added **before** dynamic integration, because a management interface will certainly need them:

| AWCMS token | What for | When it is needed |
| --- | --- | --- |
| `--color-warning`, `--color-danger`, `--color-info` | Warning, error, and information states | When there are forms, actions, or system messages |
| `--color-*-strong` | A solid fill with white text on it | When there are buttons filled with a semantic colour |
| `--font-mono` | Numbers, code, reference numbers | When displaying a payment code or a file number |
| `--fs-*`, `--sp-*` | Tokenised typography and spacing scales | When components are shared across repos |
| `--z-*` | Dialog, drawer, and toast layers | When there are overlays |
| `--motion-*`, `--ease-*` | Durations and easings | When there are tokenised transitions |

> **A contrast warning.** AWCMS records that plain colour tokens with white text on them reach only 3.19–3.76∶1 in some combinations — below AA. That is why the family provides `-strong` variants. The accent here is no better: white text on `--accent-primary` reaches 4.10∶1 in the light theme and 2.14∶1 in the dark one. A solid fill that carries text takes `--accent-hover`, with `--bg-primary` for the text: 5.67∶1 in the light theme, 11.65∶1 in the dark one. The reading-preferences button, the skip link, the highlighted call to action and the copy-link button are built that way. A sharing button takes the brand colour of its channel, and the text that can be read on it (`--share-text`): dark on the WhatsApp green (9.00∶1) and the Telegram blue (6.45∶1), white on the Facebook blue (4.82∶1) and on the black of X. Text on a surface is in §Accessibility.

### Theming

```mermaid
flowchart LR
  Sys["prefers-color-scheme"] --> Resolve["public/tema.js — an external file, before paint"]
  Pref["localStorage 'theme'"] --> Resolve
  Resolve --> Attr["data-theme on <html>"]
  Attr --> Tokens["The active CSS variables"]
  Tokens --> UI["Every component"]
```

A user's choice in `localStorage` always wins; without one it follows the system preference. `data-theme` is set **before the first paint** to prevent a flash. Without JavaScript, the theme follows `prefers-color-scheme` through a media query in CSS — it is not locked to light.

**The button answers from the first paint.** The same file handles its click with one listener on `document`, set in `<head>`. A listener attached at `DOMContentLoaded` would wait for every module script, and on a slow connection that leaves a visible button that does nothing.

**It is NOT an inline script, and that difference decides whether the page is alive.** Since [ADR-0019](../adr/0019-csp-ketat-dikirim-penyaji.md) the server sends `script-src 'self'` without `'unsafe-inline'`, so a `<script is:inline>` contains code that is dead in a reader's browser. This script lives in `public/tema.js` and is loaded by a **classic** `<script src>` — not an Astro bundle, because an Astro bundle is always `type="module"` and modules are always deferred, so it could not run before the first paint.

The pattern is the same as AWCMS's, with one difference: AWCMS adds a fallback to the tenant's preference from the database. There is no tenant here, so the chain stops at the system preference.

## Components

The last column shows the equivalent to aim for at integration, so a component is not built twice under two names.

| Component | Role | Note | AWCMS equivalent |
| --- | --- | --- | --- |
| `BaseLayout` | The page skeleton: the SEO head, hreflang, JSON-LD, the skip link, header, footer | Installs the skip link, structured data, and share buttons for **every** page | The admin/public layout |
| `TabNav` | The main navigation, marking the active item with `aria-current` | Its order from `siteConfig.tabs`. **A pill, not an underlined tab**: a 3px bottom border only reads as "this one is open" while the bar has a row to itself, and it now shares the masthead row — where the same line reads as a divider. A pill carries its state inside itself, so it is right in both positions, and `aria-current` is still what states it for a screen reader | Nav |
| `Breadcrumb` | The navigation trail + `BreadcrumbList` JSON-LD | — | Breadcrumb |
| `LangSwitcher` | A `<details>`-based locale switcher | **Works without JavaScript** | The i18n switcher |
| `TranslationNotice` | A marker for content that fell back to the default locale | Carries the correct `lang` for screen readers | — (specific to awcms-astro) |
| `SyaratList` / `ProcedureSteps` | Render structured lists from the `awcmsAstro` blocks in `contentJson` | Never accept raw markup | — (domain-specific) |
| `BiayaTable` | A data table + its source | Scrolls horizontally without making `body` scroll too | `Table` / `DataGrid` |
| `FaqAccordion` | A `<details>` accordion + `FAQPage` JSON-LD | Without JavaScript | Accordion |
| `DisclaimerNote` | Three variants: footer, general, warning | The official-channel warning is mandatory on an enforcement page | `ActionBanner` |
| `ShareButtons` | Share to social channels + copy link | **No SDK/widget/pixel** | — (specific to awcms-astro) |
| `PanelAksesibilitas` | The reading-preferences panel: a floating button and a non-modal dialog (text size, contrast, monochrome, dyslexia-friendly text, link emphasis, reduced motion) | Rendered by `BaseLayout`, so every page has it; **display preferences kept on the reader's device, never an overlay** ([ADR-0055](../adr/0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.md)). See §Reading preferences | — (specific to awcms-astro) |
| `Ilustrasi` | A tokenised image frame | `src: undefined` is a SUPPORTED state — it renders `.visual-placeholder`, not a zero-height frame | — (specific to awcms-astro) |
| `LangFlag`, `TabNav`, `Breadcrumb`, `TranslationNotice` | See their own rows above | — | — |

**`UnitLayananTable` and `WilayahFilter` were deleted from this table, not marked "not built yet".** Both are reference repo components that never came to this template, and `WilayahFilter` even had a row of its own in the "Without JavaScript" table below promising the behaviour of a component that does not exist. A component table listing a component that does not exist is the same defect class as `.wilayah-filter-btn` in §The hover shine — and both came from the same repo.

### The page frame

Every page is framed by three bands, plus an announcement row when the tenant has one. Which band a control belongs in is decided by what it does, not by how much room is left.

| Band | Holds | Why there |
| --- | --- | --- |
| The utility strip | The site tagline, the language switcher, the theme toggle | None of the three is content navigation. It is deliberately **outside** the `<header>`, which sticks on a wide screen: a status strip that stuck too would eat 38px of screen for the whole scroll |
| The masthead (sticky on a wide screen) | The site name, the section bar, the search link | One row, not two. A second row carrying only the section bar means every page opens with two rows of chrome before a single word of content — a third of the first fold at 360px |
| The announcement row, only when `awcms` has a widget in the `header` position | The title and text of each widget | Under the masthead and outside the `<header>`, so it scrolls away with the page |
| The footer | Identity, sections, site links, contact, the newsletter form, the disclaimer, the closing bar | Unchanged in structure; it is now a fixed dark surface (see §Fixed dark surfaces) |

**The masthead sticks only from 721px wide and 481px tall.** On a phone, and in a window that page zoom has made small, it scrolls away with the page. Until 23 December 2026 it stuck on every screen, together with the announcement row. The two took 28% of a 375×667 screen and 72% of a 1280×1024 window at 400% zoom, and they covered whatever the browser scrolled to the very top: 233 of 2,148 keyboard stops were entirely hidden (WCAG 2.4.11), and so was the page title behind the skip link on a phone.

Where the masthead sticks, `scroll-padding-top` on `html` keeps `--masthead-clearance` free. The token is in `rem`, so it grows with the text-size preference, and it covers the tallest masthead measured: 129px, with a 63-character site name that takes two lines and pushes the section bar onto a row of its own.

The section bar shares the masthead row down to 20rem of remaining space and drops to a row of its own below that. Below 720px it also takes `order: 1`, so the row reads **site name · search** and the section bar sits under it, rather than the section bar taking the whole second row and pushing search onto a third.

That `order` is the one place in this repo where visual order and DOM order differ, and the trade is stated rather than left to be discovered: keyboard focus still runs name → sections → search while the eye reads name → search → sections. One element moves, and it moves to directly below the other two — not across the page — which is what keeps it inside WCAG 2.4.3. A fourth element on that row is not a free addition; it is a decision to re-read this paragraph.

The search control is a **link shaped like a search box** — the magnifier, the recessed field, the fixed width — and not an `<input>`. The shape is what a reader's eye looks for at the top of a page; the behaviour is refused for the reason in §Without JavaScript, because a box that swallows typing and then does nothing is worse than no box.

### Home page surfaces

The redesigned home page carries two surfaces that show the site's actual content, which the previous version did not: a reader landing on it could not see a single article title without first guessing which section to open.

| Surface | What it shows | Where it stops |
| --- | --- | --- |
| The latest panel, inside the hero | The three most recent articles across every section — section name, date, title | Renders only when there are articles to list. The hero collapses to one column otherwise |
| The trust strip | Section count, article count, the most recent `updatedDate` on the site | Renders only when the site has at least one article. The date cell is dropped when there is no date |
| The highlight | The single newest article, with its own image, description, and the "updated" line only when it was really edited after publication ([ADR-0033](../adr/0033-seksi-berita-urutan-dari-tanggal-dan-dua-tanggal-yang-terpisah.md)) | Renders only when there is an article |

Both read one list and never show the same article twice: the highlight takes the first, the panel takes the next three. Their order has a **tiebreak on slug**, because two articles published in the same second would otherwise swap places between builds — a different static output with nothing changed.

**The strip carries only numbers this build can count.** The design this was worked from had a fourth: "Lighthouse score 100". It is not here. Nothing in the build measures it, so it would be a claim printed on every page and checked by nobody — the same defect class as the `og:image` pointing at a card no generator ever produced, which this repo already refused once.

The home page hero is the one frame in the repo that renders **no placeholder** when its artwork is missing. Everywhere else an empty frame holds up a layout that would otherwise collapse; here the panel beneath it already carries the latest articles, so what an empty frame holds is not the layout but the reader's attention — a striped rectangle the width of the panel, in the first fold, directly above the only real content the home page has. The `hero` naming convention under `src/assets/` still works, and the artwork is still shown when a site ships it.

### Where a component's styles live, and what enforces it

`src/styles/global.css` is for what more than one component uses; a component's own styles go in its scoped `<style>`. That was already the rule in §Principles, and `bun run audit:aset` is what turned it into something with teeth.

The hero was in `global.css` while `Home.astro` was its only user. Every reader of every article page, section page, and the search page therefore downloaded hero styles their page never rendered — and adding the redesign's grid and glow layers pushed `/cari/` past the 36,000 B page ceiling on the strength of an element that is not on it. Moving the block returned 1,853 B to **every** page, not only to the one that went red.

The same gate then recorded what is still wrong and was not fixed here: `BaseLayout.css` is 22,577 B and still carries article-body styles (`.content-body`, `.galeri`, `.video-berita`), the fee table, and the accordion to every page that has none of them. That is work of its own, with its own risk to article bodies, and it is named in `scripts/audit-aset.mjs` so it does not quietly become the status quo.

### Components that do not exist yet and will be needed

`Button`, `Input`, `FormField`, `Dialog`, `Toast`, `Pagination`, `EmptyState`, `ErrorState`. All of them only become relevant once there is a management interface — build them following the AWCMS doc 14 contract, do not redesign them.

## Binding patterns

### Without JavaScript

| Element | Without JS |
| --- | --- |
| Navigation, links, breadcrumbs | Fully functional |
| The language switcher | Opens through `<details>` |
| The FAQ accordion | Opens through `<details>` |
| The whole article body — requirements, steps, fees, legal basis | Fully rendered; it is static HTML, not the result of client rendering |
| The theme | Follows `prefers-color-scheme` |
| The copy-link button | **Hidden** — a button that stays silent when clicked is worse than a button that is not there. `public/tema.js` marks `<html>` with `has-js` before the first paint and `global.css` hides the button without that mark, so with JavaScript the share box does not grow when its own script arrives |
| The theme button | **Hidden** for the same reason, by the same `has-js` rule |
| The reading-preferences button | **Hidden** for the same reason; the OS media queries `prefers-contrast: more` and `prefers-reduced-motion: reduce` still apply through CSS |
| The newsletter form and its two token pages | The form and the button are **hidden**, and a sentence says what needs JavaScript: subscribing on the form and on the confirmation page, unsubscribing on the unsubscribe page |

### Accessibility

- The skip link to `#main-content` is the first element inside `<body>`; its text comes from the PO catalogue so it changes language too.
- A touch target meets the WCAG 2.2 AA floor (2.5.8): at least 24 by 24 CSS px, or enough empty space around a smaller one. Measured on 22 December 2026 in Chromium, in a build against the stand-in `awcms`, on 17 pages from 320 to 1440 px wide: the smallest button is the theme button, 37 by 28 px. The smallest targets of all are the footer links, 16 px high, which pass through the space around them. The section navigation, the share buttons and the reading-preferences button are 44 px or more in both directions, the size of the AAA criterion (2.5.5). That is a choice for those controls, not a rule for every one. `bun run test:a11y` checks the AA floor through axe's `target-size` rule.
- `aria-current` on the navigation and the language switcher.
- A changed status is announced through `role="status"` + `aria-live="polite"`.
- Tables use `th` with a correct `scope`.
- `prefers-reduced-motion: reduce` is honoured, and the reader can also switch motion off (or back on) in the reading-preferences panel.
- Content that falls back to the default locale carries the correct `lang` attribute, so a screen reader pronounces it by the right rules. The 404 page is one file for the whole site, so it says the same in every other language of the site, each with its own `lang` and a link to that home page.
- No heading sits more than one level below the one before it. A section title on the sitemap, and a card title on a section index, a taxonomy archive and the 404 page, is an `h2` right under the page's `h1`; on the home page a card title is an `h3` under its section's `h2`. The parts an article carries after its text (requirements, steps, costs, questions) are `h2` as well: as an `h3` they would be filed under the last heading the editor wrote. The class sets the look and the tag sets the level, so a card title looks the same at either level. `bun run test:a11y` checks the order on every kind of page it lists and on the 404 page. On the search page each filter group has an `h2`, so the results have one of their own ("Results"), which is on screen only while there is a result. Without it no level would be skipped, and the results would still read as part of the last filter group.

The target is **WCAG 2.2 AA** for public surfaces and for any AUTHENTICATED surface if one ever exists (public pages were 2.1 AA until 19 November 2026, issue #179) — not only the marketplace portal ([ADR-0014](../adr/0014-rendering-campuran-dan-bff-portal.md)), but also a USER admin surface a site declares through `permukaanAdmin` ([ADR-0034](../adr/0034-publik-secara-bawaan-admin-hanya-bila-dinyatakan.md)). Both bring controls, forms, and moving focus, which is why the 2.2 criteria below matter most there. The two 2.2 criteria most likely to bite first in any interface carrying controls are **2.4.11 Focus Not Obscured** and **2.5.8 Target Size (Minimum)**. Both are met on the public pages. The second is measured above. The first is tested in a browser: `bun run test:a11y` moves through four kinds of page with the keyboard, forwards and backwards, on a wide screen and on a phone, and fails when a focused control is entirely hidden. Two things could hide one: the masthead (§The page frame) and the reading-preferences button, which is fixed at the bottom inline-start of every page (§Reading preferences). The criterion allows a control to be partly covered, and near that button it still can be.

**Text contrast (1.4.3) was measured on 23 December 2026**, from the token values, in both themes. Normal text needs 4.5∶1. The surfaces are `--bg-primary`, `--bg-surface`, `--bg-subtle`, `--accent-subtle` and `--emerald-subtle`.

| Text token | Where it reaches 4.5∶1 | Lowest ratio there |
| --- | --- | --- |
| `--text-primary`, `--text-secondary` | Every surface | 6.37∶1 |
| `--accent-hover` | Every surface | 5.17∶1 |
| `--text-muted` | `--bg-primary` and `--bg-surface`, and `--bg-subtle` in the dark theme only | 4.55∶1 |
| `--accent-primary`, `--emerald-primary` | The dark theme only, on the three `--bg-*` surfaces | 5.77∶1 |

Until that date seven rules drew text in `--accent-primary`, and the browser gate was green. Some of that text sat under a card's moving sheen, where axe cannot judge contrast. The rest appeared in states the gate never opened, such as a control under the pointer or the open language menu. Now a unit test refuses `--accent-primary` as a text colour, and `bun run test:a11y` reads each of its pages a second time without motion.

**Text is also read while the page is used**, because a control changes colour with keyboard focus and under the pointer. In both themes, `bun run test:a11y` does both to every kind of control on the home page, a section index, an article and the search results, and in the open language menu and reading-preferences panel. It also reads a row of the fee table under the pointer, and the message after a link is copied.

**Text on the home page banner is read from pixels.** It stands on a gradient, a grid and a glow, and axe calls such text undecided, which is not a violation. The gate takes the letters away and compares the colour of the text with the least favourable pixel they stood on, at four window widths, at rest and in use. The "latest" panel stands on the brightest part of the glow, so it has a dark veil: under the light veil it had until 23 December 2026, a date could fall to 2.88∶1. A unit test works out the lowest contrast from the CSS, whatever the width, the number of articles or the length of a section name.

Outside the banner, axe also leaves a lone arrow and a one-character number undecided, and nothing else in the gate reads those.

### Reading preferences

A floating button at the bottom inline-start opens a small non-modal dialog where a reader sets display preferences that are kept **on their own device** and sent nowhere ([ADR-0055](../adr/0055-reading-preferences-are-a-native-same-origin-panel-not-an-overlay-widget.md)). It is not an accessibility overlay: it never rewrites content, injects ARIA, claims the page meets any standard, or loads third-party code. The page has to meet WCAG in its own markup; this panel is supplementary.

```mermaid
flowchart LR
  Store["localStorage 'awcms-a11y'"] --> Early["public/aksesibilitas.js — classic file, before paint"]
  OS["prefers-contrast / prefers-reduced-motion"] --> Early
  Early --> Attr["data-a11y-* on <html>"]
  Panel["PanelAksesibilitas — bundled module"] --> Attr
  Panel --> Store
  Attr --> CSS["src/styles/aksesibilitas.css"]
  CSS --> UI["Every component"]
```

| Preference | Attribute on `<html>` | Effect |
| --- | --- | --- |
| Text size | `data-a11y-text="large"` or `"x-large"` | Root font size 120 % or 140 %; every `rem` follows |
| High contrast | `data-a11y-contrast` | Colour tokens swapped for a palette with text at 7:1 or better, in both themes; solid borders; a solid backing on the hero. **Not applied under `forced-colors: active`** |
| Monochrome | `data-a11y-mono` | `filter: grayscale(1)` on `<html>` only — a filter on any other element would make it the containing block of `position: fixed` descendants and the button would scroll away |
| Dyslexia-friendly text | `data-a11y-dyslexia` | Plain system sans, WCAG 1.4.12 text spacing, no justified text. No bundled "dyslexia font": a controlled study found no reading benefit from one |
| Underline all links / Highlight links | `data-a11y-underline` / `data-a11y-highlight` | Every `a[href]` underlined / on a yellow background with near-black text |
| Reduce motion | `data-a11y-motion="reduce"` | Animations and transitions switched off, not sped up |

- **OS preferences are the default.** With nothing stored, contrast and motion follow `prefers-contrast: more` and `prefers-reduced-motion: reduce`; a stored choice wins, including an "off".
- **Without JavaScript** the button stays hidden. `data-a11y-ready` on `<html>` marks that the early script ran; the media queries apply by themselves only while it is absent.
- **A new motion feature must obey the panel.** Anything that animates, scrolls on its own, or autoplays has to stop under `data-a11y-motion="reduce"` and to listen for the `awcms-a11y-change` event on `document` (`detail` is the effective preferences). This template has no such feature today.
- **What is not proven.** The panel's focus handling (Esc, outside click, return to the button) and its contrast with the panel open are designed to WCAG 2.2 AA and were exercised **once by hand** in Chromium with axe-core (no violation on any panel node, no horizontal overflow at 360 px with extra-large text), but its **focus movement and persistence after a reload are still not automated**; usability with real readers is not run in this upstream repo (owner decision 2026-11-19, ADR-0055 amendment) but in the UAT of each derived site. The automation gap is a follow-up in ADR-0055. What **is** automated since 19 November 2026 ([ADR-0056](../adr/0056-accessibility-is-gated-by-axe-in-a-real-browser-with-no-exceptions.md)): axe-core in a real Chromium (`bun run test:a11y`, in `Check`) runs the WCAG 2.2 AA tags over every kind of public page, both themes, each mode above alone and all together, the open panel, and 360 px with everything on — any violation fails, with no exclusions. That finds only what axe can see; it is not a claim of compliance.
- **Where it lives.** Pure logic `src/lib/aksesibilitas.ts` (unit tested), the early copy `public/aksesibilitas.js` (parity tested against it), the stylesheet `src/styles/aksesibilitas.css` (loaded after `global.css`), the component `src/components/PanelAksesibilitas.astro`, and `tests/aksesibilitas.test.mjs`.

### The hover shine — an interaction standard

Every button and every link wrapped in a card or a special area gets one sweep of light moving **from the top-left corner to the bottom-right** on hover and on keyboard focus. The sweep runs once per interaction; it neither repeats nor pulses.

The list of surfaces is a contract, not a collection of coincidences. It is written once in `src/styles/global.css` between the `kilau:permukaan:mulai` and `kilau:permukaan:selesai` markers. **`bun run audit:dokumen` now compares it with the table below, in both directions.**

Before that gate existed, this paragraph read "that checker does not exist yet, so its correspondence is guarded by a code reader's eye — and that means it will drift". It had indeed already drifted: this table listed `.wilayah-filter-btn`, a region filter button belonging to the reference repo that **never existed in this template** — not in the CSS, not in a single component. A row promising a shining surface on a button that does not exist would never look wrong to anyone reading only the document.

<!-- kilau:permukaan:mulai -->
| Surface | Used for |
| --- | --- |
| `.kilau` | The general class; a new component need only add it |
| `.card` | Article cards and region cards, all of them `<a>` elements |
| `.chip` | The hero CTA, filters, the theme switcher, the language switcher trigger |
| `.share-btn` | The share buttons and the copy-link button |
| `.lang-switcher-menu a` | Language links inside the menu |
<!-- kilau:permukaan:selesai -->

Three things make it safe, and all three must come along when a new surface is added:

| Rule | If it is broken |
| --- | --- |
| `overflow: hidden` on the host | The light band protrudes past the rounded corners |
| `pointer-events: none` on the sweep layer | The layer covers the whole host and swallows clicks — fatal on a card that is entirely an `<a>` |
| Switched off entirely under `prefers-reduced-motion` | An animation merely sped up to 0.01 ms still flickers, and a flicker is more disturbing than the movement |

The last deliberately does not ride on the global `*` rule in the `prefers-reduced-motion` block — that rule trims durations, it does not abolish animations. The sweep is switched off through `content: none`, so its pseudo-element is never created at all.

This sweep is pure CSS. It adds not one byte of JavaScript and has no effect on a page without JS.

### Responsive

Mobile-first from 360px. `.container`'s own `padding: 0 1.25rem` leaves an inner width of exactly 320px at that floor. Cards use `grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr))` — the `min(320px, 100%)`, not a bare `320px`, because a track fixed to the same figure as the space it sits in has zero margin: `box-sizing: border-box` covers it today, but sub-pixel rounding or a border added to `.card` later would not. How the masthead reflows at that width is in §The page frame. `tests/lebar-360.test.mjs` reads this same arithmetic from the CSS and refuses any other fixed-px/rem track or width that reaches this floor without the same escape — in `global.css` or in any component/layout/page `<style>` block, which is how it also caught `Home.astro`'s `.sorotan` doing the identical thing in `minmax(20rem, 1fr)`. It is a static gate over CSS text, not proof of real rendering; that needs a headless-browser check on a built page.

**A `padding` shorthand on an element that also carries `.container` silently deletes the container's side padding**, and the failure is invisible on a desktop screen. `.header-top` wrote `padding: 0.85rem 0` for months: at any width above `--max-width` the container is already inset by its own auto margins, so nothing looked wrong; at 360px, where the container is the full screen, the site name sat **flush against the left edge of the glass** — measured at `x=0`, not guessed from a screenshot. It is `padding-block` now. Check any other element that carries `.container` together with a class of its own.

**A table in an article body scrolls itself, not through a wrapper.** An earlier version of this paragraph named a `.table-responsive` "inserted by a rehype plugin"; that markdown pipeline no longer exists in this repo, and what was left of that recipe was a `min-width: 34rem` table with no scrolling wrapper — exactly the cause of horizontal scrolling at 360px. `src/styles/global.css` therefore uses `display: block` + `overflow-x: auto` directly on `.content-body table`, with no `min-width`. (`renderContentBlocks()` itself does not emit a table at all yet — `awcms` has no table block type — so that rule waits for that type to exist.)

### Images

**In `awcms-astro` these are plain `<img>`, not `<Image>` from `astro:assets`** — and that is a decision, not an oversight ([ADR-0024](../adr/0024-seni-lokal-di-src-assets.md)). Local artwork is resolved by `import.meta.glob` with `query: "?url"` into URL strings; `astro:assets` returns `ImageMetadata`, which changes the shape of `ArticleVisual` and all four frames at once, and treats SVG differently from raster — while SVG is exactly the format this repo's gates were written to read. The accepted consequence: rasters are not re-encoded and there is no `srcset`.

Cropping does not disappear because of that. Frames crop through `object-fit: cover` in CSS, and `bun run audit:konten` refuses a source that is not `--ratio-visual` before it can be published — so what would be cropped is prevented, not merely not downloaded. A large above-the-fold image is loaded `eager`, the rest `lazy`; both are set once in [`Ilustrasi.astro`](../../src/components/Ilustrasi.astro), not at every call site.

**One ratio for the whole site, used by frames and sources alike.** In this repo, 16∶9. Frames use `object-fit: cover`, so a source at another ratio is not scaled down — it is cropped, silently, at every screen size. A 1∶1 source in a 16∶9 frame loses its top 22%, and an image's title is almost always there.

Text inside an image shrinks along with its image. On a card 320px wide — a 360px viewport — an 800px canvas appears at a scale of 0.40: 12px text becomes 4.8px. Set your typography threshold from the narrowest card width, not from how it looks on a desktop screen.

An image's contents are subject to the reference repo's ADR-0013: no institutional emblems, no mock data, text only as a topic label.

## The token adoption path at integration

```mermaid
flowchart TD
  Now["awcms-astro tokens<br/>--bg-surface, --text-primary, …"] --> Alias["Stage 1: alias<br/>--color-surface: var(--bg-surface)"]
  Alias --> Add["Stage 2: fill the gaps<br/>warning/danger/info, -strong, mono, fs, sp, z"]
  Add --> Audit["Stage 3: a measured contrast audit<br/>every fill + text combination"]
  Audit --> Swap["Stage 4: components use the AWCMS names<br/>the aliases are deleted"]
```

The order matters: **aliases first, renaming last.** Renaming tokens before their gaps are filled leaves components referring to tokens that do not exist, and CSS fails silently — no error message, only the wrong colours.
