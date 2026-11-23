# Round 1 — post-fix panel

Date: 2025-11-23 · Corpus: post Phases 1–3 (git `9789643`) · seed 1 · fresh panes, same personas, same blind conditions as Round 0.

| Measure | Round 0 | Round 1 | Target |
|---|---|---|---|
| Fleiss' κ | 0.979 | **0.984** | ≥ 0.97 ✓ |
| Unanimous with key | 94.6% | **97.7%** (126/129) | ≥ 97% ✓ |
| Defects (majority vs key) | 6 | **1** | 0 ✗ |
| Ambiguities | 0 | **0** | 0 ✓ |
| Single dissents | 1 | **2** | ≤ 3 ✓ |

**The one defect:** Definist Q2 ("Anyone who doesn't like this movie just doesn't understand good cinema") read as No True Scotsman by 2 of 3 raters — the same stem family Round 0 flagged as a single dissent. The stem sat on the boundary: a definitional gate with no stipulation marker and no counterexample. Verdict: fix stem. Rewritten to announce the rigged definition up front ("By overrated I mean any movie others like more than I do..."), matching the pattern that lets its sibling Q1 pass 3–0. Commit: `1f30341`.

**The two dissents (upheld):** both on the Post Hoc ↔ Magical Thinking boundary (car-wash rain read as MT by one rater; lucky shirt read as Post Hoc by another). Majority held both; the boundary is taught in both entries' descriptions and in the served distinguisher note.

## Round 2 — confirmation

Seed 2, fresh panes, post-adjudication corpus (git `1f30341`).

| Measure | Round 2 | Target |
|---|---|---|
| Fleiss' κ | **1.000** | ≥ 0.97 ✓ |
| Unanimous with key | **100%** (129/129) | ≥ 97% ✓ |
| Defects / ambiguities / dissents | **0 / 0 / 0** | 0 / 0 / ≤ 3 ✓ |

A perfect round triggers the protocol's integrity check in lieu of transcript scrollback: 26–29 distinct runner-ups per rater, genuine confidence spread (106/23 high/med), differentiated per-item notes, and 7–13 catalog entries still rated below 4 (real critical discrimination, not rubber-stamping). Work products indicate independent labeling; the R0 → R1 → R2 trajectory (6 → 1 → 0 defects) is consistent with corpus improvement rather than anchoring.

## Disposition

All registered targets met at Round 2. The corpus is certified at κ = 1.000 with zero open adjudications. Success criteria of the remediation plan are satisfied; see `docs/qa/round-0.md` for the baseline.
