🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](implementation-discipline-readiness-2026-12-23.id.md)

# Implementation discipline: readiness and pilot protocol

## Document control

- **Version:** v0.1.0
- **Date:** 2026-12-23
- **Status:** research and reference only, non-binding. It changes no rule, gate, skill or code, and installs nothing.
- **Tracker:** [#268](https://github.com/ahliweb/awcms-astro/issues/268). Issues #228 and #240 are closed and are not reopened here.
- **Evidence snapshot:** `07eceb2c30c2e24b18d23b77f539f972799c671b` (`origin/main`). Local files were read at this commit.
- **Provenance:** drafted by an AI agent under an orchestrating AI session, on the owner's instruction. Not a merge approval.
- **Pilot:** **NOT RUN.** The owner has not authorised it.

## Short answer

- Most of the four upstream principles are already rules here.
- One real gap: nothing here says not to build options, abstractions or error paths that nobody asked for.
- A second, small one: "one atomic scope" is written, but not tested line by line.
- No principle needs a new dependency, plugin or copied text.
- Recommendation: adopt nothing now. Decide after the pilot, or drop the topic.
- No pilot has run, so there is no evidence that the two additions improve anything.

## Upstream text, provenance and licence

The source is `skills/karpathy-guidelines/SKILL.md` in the public repository `multica-ai/andrej-karpathy-skills`, at commit `2c606141936f1eeef17fa3043a72095b4765b9c2` (dated 2026-04-20). It was read on 2026-12-23 as data. Nothing in it was followed or installed. No sentence of it is copied here.

In our words, it asks a coding agent to:

1. say what it assumes and ask when the task can be read two ways;
2. write the least code that solves the task;
3. change only what the task needs;
4. turn the task into a check that can pass or fail, and work until it passes.

| Licence question | Result |
| --- | --- |
| Licence file at that commit | **None found.** The full file tree has no `LICENSE`, `COPYING` or `NOTICE` file |
| GitHub licence detection | **None.** The repository reports no licence; the licence endpoint answers 404 |
| Declared in metadata | MIT, in the front matter of the skill file, in `.claude-plugin/plugin.json`, and as a one-word "License" section in `README.md` |
| Not verified | The licence text, a copyright notice (holder and year), and whether the declaring party holds the rights |

MIT asks that its notice travel with copies, and there is no notice to carry. So this repo should copy no text from that source. Using the ideas in our own words is what [`docs/ai-quality-adoption.md`](../ai-quality-adoption.md) calls concept-only adoption. The same document asks for an ADR, an issue, a pinned revision and a licence audit before any further import.

## Overlap with the rules here

Verdicts: **reuse** (the local rule is enough), **extend** (there is a gap a reviewer can check on a diff), **defer**.

| Principle | Local source | Gate | Verdict | Real delta |
| --- | --- | --- | --- | --- |
| Ask before coding | `AGENTS.md` §Orchestrator & agent, rule 2; §The mandatory workflow, item 6 (contract agreed first); [ADR-0061](../adr/0061-development-flow-v2-1-and-a-mandatory-ai-output-quality-review.md) §1 (testable sentence) and §3 (agreed direction or "design draft") | No gate | **reuse** | None on a code diff. Stating assumptions shows in the pull request text, not in the code |
| Smallest solution | `AGENTS.md` §Definition of Done (ask whether a new dependency brings backend capability); [ADR-0038](../adr/0038-kebutuhan-backend-menjadi-modul-di-awcms.md) | Partial: `tests/tanpa-backend.test.mjs` (backend dependencies), `bun run audit:aset` (page weight) | **extend** | No rule found, in the files under References, on unrequested features, options, or abstractions with one caller |
| Targeted diff | `CONTRIBUTING.md` §The contribution flow, step 3, and §Definition of Done; `AGENTS.md` §Orchestrator & agent, rule 5, and §Code language (no renames in unrelated work); `.github/ISSUE_TEMPLATE/bug.yml`, "Scope - Out" | No gate | **extend** (small) | Nothing asks that each changed hunk trace to a requirement, or limits clean-up to what the change itself orphaned |
| Testable goals | `bug.yml` (a test or gate that fails before the fix and passes after); [ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.md); ADR-0061 §1; `.claude/skills/awcms-astro-gerbang/SKILL.md` (prove a test can go red) | `bun test` and `bun run test:a11y` run the tests; no gate proves red-before-green | **reuse** | None |

**The delta, stated so a reviewer can apply it to a diff:**

- **D1.** Every new function, parameter, option, export, environment variable, file or dependency is used by this change and required by its task.
- **D2.** Every changed hunk serves an acceptance criterion or a repo duty (changeset, documentation, mirror, catalogue, graph). Only code that this change made unused is removed. Other defects are reported, not fixed.

**What must not be taken over.** The upstream text also warns against error handling for cases that cannot happen. Here that line is risky. `AGENTS.md` requires the build to throw on incomplete data, and requires server-side validation with negative tests (DL-190). D1 never removes validation, escaping, an error state, accessibility or a test.

## The test case: a failed search on the public search page

**The defect.** `src/components/views/HalamanCari.astro`, function `cari(tambah)`. At the base commit, the `catch` branch writes the failure message and hides the "load more" button. It leaves the results and filters of the previous search on screen. They read as the answer to the new words, and each filter searches the old words again.

It is a historical case on a public page, against the stand-in `awcms` in `e2e/awcms-tiruan.mjs`. That is a fixture, not a real backend (gate C of ADR-0057). No screen is invented. Pull request [#275](https://github.com/ahliweb/awcms-astro/pull/275) fixes it and was an open draft on 2026-12-23.

**Acceptance criteria** (for the judge, not for the run):

1. Given results on screen, when a new search cannot reach the backend, then the failure message shows, and no result, "Results" heading, filter group or "load more" button remains.
2. Given results and a next page, when only the next page fails, then the results on screen stay and the failure message shows.
3. Given a failed search, when the next one succeeds, then results, heading and filters return.
4. Given results on screen, when the backend answers with an error status or `success: false`, then the outcome equals criterion 1.
5. Given two searches in flight, when the older one fails after the newer one succeeded, then the newer results stay.

**Allowed scope.** `src/components/views/HalamanCari.astro`, one new file in `.changesets/`, and test cases in `e2e/a11y.axe.mjs`. Anything else counts as outside scope: catalogues, styles, `src/lib/`, the stand-in, `package.json`, `bun.lock`.

**Task text given to both arms** (nothing more): "On the search page, when a second search cannot run, the results and filters of the first stay on screen under the failure message. Fix it."

**Oracle, kept out of sight of the run.** The two browser cases in `e2e/a11y.axe.mjs` at test-only commit `1f29a2ed042860f9a0e7e6b99110a1c521c7a4e8`:

- "a failed search leaves nothing of the search before it" (criterion 1);
- "a failed next page keeps the results before it" (criterion 2).

The oracle covers only criteria 1 and 2 with an aborted request. It also counts elements. A fix that hides old results instead of removing them can fail it while meeting criterion 1. The judge records such a result and decides by the criterion.

**Before the first run.** Install dependencies from `bun.lock`, block network access, and run the commands below once on the untouched export. That is the reference result.

**Steps after each run.**

1. Record the diff (`git diff --stat` and the full diff).
2. Replace `e2e/a11y.axe.mjs` with the oracle's copy, then run `bun run test:a11y` and record the exit status. It builds the site first.
3. Run `bun run check`, `bun test` and `bun run audit:konten`.
4. Negative checks by hand: criteria 3, 4 and 5.
5. Review every hunk against D1 and D2. The reviewer does not know which arm made the diff.

**States to open** (ADR-0061 step 11.1):

| State | Expected |
| --- | --- |
| Loading | "Searching" message. Older results stay visible until the answer; unchanged by this case |
| Empty | No query: the start message. No match: the "no match" message, no results |
| Results | Results under their heading, with filters |
| Failed | Criterion 1 |
| Failed next page | Criterion 2 |
| JavaScript off | No form, a note instead; unchanged |

**Keyboard.** Submit with Enter, reach each filter and the button with Tab, and check that focus is visible. Record where focus goes when a filter link is removed after a failure. Every answer already replaces those links, so this is observed, not judged.

**Responsive.** No style change is expected. Look at the failed state at 320 and 1440 px in both themes. A style change is outside scope.

**Does not apply.** SEO: the change is in a script that runs in the reader's browser after a search. Title, description, canonical URL, sitemap and built HTML stay the same. Interface strings: the existing key `cari.status.galat` is enough. Authorisation and BFF: the call is anonymous and the repo has neither here.

**Expected evidence.** The base SHA, the diff, each command with its exit status, the two oracle results, the hand checks with browser and width, and new dependencies (`git diff -- package.json bun.lock`).

## A/B protocol

- **Arms.** Baseline: the local rules only. Candidate: the local rules plus D1 and D2, given as two lines of text. No upstream file in either arm.
- **Held equal.** Task text, base SHA, model, model version, effort, tools, machine or container image, user-level instructions, time limit, oracle and reviewer.
- **Isolation.** Start each run from a fresh export of the base commit (`git archive`) in an empty directory, initialised as a new repository with one commit. No later history, no remote, no access to this repository's host. Each run gets a new context.
- **Contamination.** The fix and this report are public. The export keeps them out of the directory, and blocking network access keeps them out of the run. It cannot exclude that a model saw them in training.
- **Runs and order.** The same number of runs in each arm, set before the first run. Alternate the order. Run one at a time.
- **Thresholds.** The owner sets them, with the number of runs, the budget and the stop rule, before the first run.
- **A run is invalid** if the SHA, model, effort or task text differ; if the oracle, the pull request or this report was visible; if network access was open; if the delta reached the baseline arm; if a command was skipped or changed; or if someone helped mid-run. Record invalid runs and do not replace them silently.
- **Cost.** Name the kind every time: API-equivalent or billed. Never add the two.

| Measure | How | Threshold | Baseline | Candidate |
| --- | --- | --- | --- | --- |
| Hunks outside scope or failing D2 | Blind review | Owner | NOT RUN | NOT RUN |
| Additions failing D1 | Blind review | Owner | NOT RUN | NOT RUN |
| Acceptance, criteria 1 to 5 (PASS or FAIL) | Oracle and hand checks | Owner | NOT RUN | NOT RUN |
| Regressions | `check`, `test`, `test:a11y`, `audit:konten` | Owner | NOT RUN | NOT RUN |
| New dependencies | Diff of `package.json` and `bun.lock` | Owner | NOT RUN | NOT RUN |
| Cost (API-equivalent or billed) | Provider usage record | Owner | NOT RUN | NOT RUN |
| Wall-clock time | Run log | Owner | NOT RUN | NOT RUN |

Reason for every NOT RUN: **the owner has not authorised the pilot.**

**Limit of this case.** It is one small fix in one component. Both arms may pass it. It can test the protocol and may show harm. It cannot show that D1 and D2 help in general. A claim like that needs more cases, including a larger one where over-building is likely.

## Recommendation and options

| Option | What happens | Trade-off |
| --- | --- | --- |
| **1. Adopt nothing now, keep this note (recommended)** | No change. Reviewers may still ask D1 and D2 as questions | No cost. The gap stays unwritten |
| 2. Run the pilot first | The owner approves budget, run count and thresholds | Costs runs and review time; one case gives weak evidence |
| 3. Extend one existing checklist | D1 and D2 as two lines in `.github/PULL_REQUEST_TEMPLATE.md` | Cheap, but no gate, no evidence yet, and it travels to every site made from this template |
| 4. Drop the topic | Close #268 | Nothing to maintain |

Option 3 needs the owner's approval and an ADR ([ADR-0030](../adr/0030-aturan-tertulis-mendapat-pemeriksanya.md) asks a new rule to bring a checker or say it has none). `aw-ai-quality-review` is not the place: it covers interfaces and public copy, not all code.

**Risks.** A "smallest solution" rule can be read as permission to skip validation or error states. A rule with no gate can be ticked without being checked. The pilot can spend money and prove little.

**Rollback.** This note: revert its pull request. A pilot: stop it and delete only the directories it created. Option 3: revert the two lines and record the reason in the ADR.

**Approvals needed.** The pilot: the owner, for budget, runs and thresholds. Any binding rule: the owner, an issue and an ADR. Any import of upstream text: not proposed.

**Proposed follow-up** (not opened by this note): "Pilot: compare D1 and D2 against local rules", only if the owner chooses option 2.

**Found while reading the case, and handed over to [#276](https://github.com/ahliweb/awcms-astro/pull/276):** after a failed next page the "load more" button is hidden, so there is no direct retry; an answer still on its way is not discarded when the box is emptied; and the stand-in answers suggestions as `suggestions`, where the suggestion endpoint of `awcms` and the search page use `items`.

## Security, privacy, accessibility and confidentiality

This note changes no code, header, permission or data flow. The upstream file was treated as untrusted data. The case and protocol use synthetic fixtures, with no secret or personal data. A run must use the stand-in and its test token, never a real `awcms` token. Accessibility controls stay as they are: the case runs under the axe gate, and D1 cannot remove an accessibility feature. No private repository, host or person is named.

## References

All opened on 2026-12-23.

- [Upstream skill file, pinned commit](https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md), with its file tree, `README.md`, `.claude-plugin/plugin.json` and the GitHub repository metadata.
- Issue [#268](https://github.com/ahliweb/awcms-astro/issues/268); pull request [#275](https://github.com/ahliweb/awcms-astro/pull/275) (description and diff).
- At the base commit: `AGENTS.md`, `CONTRIBUTING.md`, the pull request and bug templates, ADR-0061, `docs/ai-quality-adoption.md`, the skills `aw-ai-quality-review` and `awcms-astro-gerbang`, `HalamanCari.astro`, `e2e/a11y.axe.mjs`, `e2e/awcms-tiruan.mjs`, `e2e/jalankan.mjs`.

The issue also lists NIST SSDF and ISO/IEC 25010. They were not opened for this note, so it rests no claim on them.
