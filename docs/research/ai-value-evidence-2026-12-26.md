🇬🇧 English (source) · 🇮🇩 [Bahasa Indonesia](ai-value-evidence-2026-12-26.id.md)

# AI value evidence for static delivery and UX

## Metadata

Version: v0.1.0  
Last updated: 2026-12-26  
Status: PROPOSED — F0/REF research; no runtime execution  
Changeset: initial evidence protocol and case  
Repository/base: ahliweb/awcms-astro@16d4e868d3c694f59b86cea7698c6aaf246878d2  
Issue: #291; related: #228, #164; ADR-0034, ADR-0038

## Purpose

Research shows highly contextual AI outcomes (Peng 2023 and METR 2025 differ across tasks and populations; DORA 2025 is observational). Occupational exposure does not equate to job losses (ILO 2025/ASEAN 2026). Do not adopt 10x speed, 90% savings or layoff claims as targets. This proposal refines the existing work with repository-specific acceptance evidence, rather than creating a parallel standard.

## Static delivery exercise

Compare accepted SSG/UX changes on a synthetic public site, preserving read-only build-time access and declared USER scope. Distinguish real-browser evidence from static build evidence.

Use an accessible article/listing with fictional content and consistent layout/contract. Build baseline and candidate against identical synthetic read-only API fixtures; validate route output, absence of secrets/client tokens in generated assets, no unexpected SSR dependency, no write capability and no SYSTEM admin. Review responsive widths, keyboard focus/reading order, contrast, labels and unintended overflow. Record browser checks separately as actual browser, simulation or NOT RUN. Review performance with reproducible workload/browser settings, not arbitrary targets or Lighthouse guarantees.

Evidence: build output SHA | documented route/contract | token leakage negative check | accessibility/visual evidence | browser mode | reviewer | human effort | cost basis | acceptance. An attractive page that is inaccessible or exposes a secret is rejected. Use existing accessibility, anti-slop and CI requirements; no redesign or runtime change proposed.

## Acceptance criteria

Acceptance requires contract, build, accessibility and visual evidence; no SSR drift. Record UNKNOWN or NOT RUN for untested real browsers.

## Proposed evidence protocol (not a new gate)

Capture run ID, task class, acceptance criteria, base/head SHA, fixture and contract version, provider/model/version and effort if available, human active time (planning/review/rework), elapsed time, CI/queue, estimated model cost and actual billed cost separately, retries/failures, review findings and evidence links. Do not collect raw prompts, secrets, personal/customer data or employee rankings. Unknown is not zero; distinguish NOT RUN, FAIL, PASS and SKIPPED.

Cost per accepted slice = comparable total cost of all attempts (including failed attempts, retries and review) / count of accepted slices. Calculate only for a positive denominator and known coverage. Keep estimated and actual bases separate, reconcile charges and date FX conversion where applicable; avoid double counting. Use task cycle time; deployment lead time only for real deployments.

Match complexity, criteria and fixtures; pre-approve window, model, sampling, budget, acceptance criteria and attempt limits. Use independent blinded review when practical; record selection bias and learning effects. Security, isolation, contracts and required gates are hard rejects, never compensated by speed. Stop on high-risk findings or incidents. No production testing. Use a two-month baseline where available or UNKNOWN. No savings target has been validated. Reuse existing pilot work whenever it covers the question.

Trace Goal → AC → Threat/control → Contract/Data/Auth → Issue → Evidence → Review → Decision. ISO/IEC 27001, 27002, 27005, 27034, 27701 and 42001 and NIST SSDF/AI RMF are control references, not certification claims. Minimize data and apply access control, retention and human review under UU PDP, PP 71 and repository policy. No governance, release or readiness status change.

Current evidence: source/repository inspection only; pilot NOT RUN, no measured savings, CI/review pending. Adoption, gate changes and production require separate approval. Rollback for this docs-only proposal is a revert if merged; no migration or production impact.

## References (checked 2026-12-26)


- Peng et al. (2023), controlled HTTP-server task: https://arxiv.org/abs/2302.06590
- METR (2025), experienced open-source developers: https://arxiv.org/abs/2507.09089 ; 2026 methodological update: https://metr.org/blog/2026-02-24-uplift-update/
- DORA (2025), AI as organizational amplifier: https://dora.dev/research/2025/dora-report/
- ILO (2025), occupational exposure: https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure
- ILO (2026), ASEAN exposure brief: https://www.ilo.org/sites/default/files/2026-07/ILO%20Brief%20ASEAN%20AI%20v11%20clean.pdf
- NIST SSDF: https://csrc.nist.gov/projects/ssdf ; AI RMF GenAI profile: https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence
- ISO/IEC 42001:2023: https://www.iso.org/standard/42001 ; UU 27/2022: https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022 ; PP 71/2019: https://peraturan.bpk.go.id/Details/122030/pp-no-71-tahun-2019


## Changelog

- v0.1.0 (2026-12-26): initial research draft, no runtime change.
