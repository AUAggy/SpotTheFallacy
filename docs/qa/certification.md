# Content certification

How the corpus was verified, and the numbers behind the README's "expert-reviewed" claim. Method and runbook: `docs/qa/panel-protocol.md`. Definitions and item rules: `docs/annotation-guidelines.md`.

## Method (all rounds)

Three independent reviewer personas (informal-logic academic, debate coach/textbook author, psychometrician), labeling blind: items shuffled, options shuffled, answer key withheld, reviewers isolated in a key-stripped workspace with no access to answer-bearing files. 129 items, 43-entry closed label set. Scored with Fleiss' kappa plus a pre-registered triage rule (majority-against-key = defect; three-way split = ambiguity; single dissent = note).

## Trajectory

| | Round 0 (baseline) | Round 1 (post-fix) | Round 2 (confirmation) |
|---|---|---|---|
| Corpus | pre-fix | post content fixes | post adjudication |
| Fleiss' kappa | 0.979 | 0.984 | **1.000** |
| Unanimous with key | 94.6% (122/129) | 97.7% (126/129) | **100% (129/129)** |
| Defects / ambiguities / dissents | 6 / 0 / 1 | 1 / 0 / 2 | **0 / 0 / 0** |

## Round 0: what the baseline caught

The panel independently confirmed every defect the audit had registered: the mislabeled Begging the Question example (a loaded question, as the user who wrote in reported), the Post Hoc / Magical Thinking duplicate example, six disputed answer keys (including a 3-0 read of the "angry rival fan" stem as Argument from Motive), the one-directional Appeal to Ignorance definition, all ten generic valid versions, and unattributed Wikipedia text in four entries. It also surfaced example-to-quiz echoes the audit's thresholds had missed. Registered targets were set from this baseline: 0 defects, 0 ambiguities, ≤ 3 dissents, kappa ≥ 0.97, unanimity ≥ 97%.

## Round 1: one survivor

All Round 0 defects were fixed and re-measured. One item remained disputed: the "doesn't understand good cinema" stem, read as No True Scotsman by 2 of 3. Verdict: fix stem; it now stipulates its rigged definition up front. The two dissents sat on the Post Hoc / Magical Thinking boundary and were upheld (majority held; the boundary is taught in both entries).

## Round 2: clean

Fresh seed, fresh reviewers: unanimous on all 129 keys, kappa 1.000, zero adjudications. A perfect round triggers an integrity check in lieu of transcripts: 26-29 distinct runner-ups per rater, real confidence spread, differentiated notes, and genuinely critical entry ratings. The 6 → 1 → 0 trajectory is consistent with corpus improvement, not reviewer anchoring.

## Standing protection

Between rounds, six test gates hold the corpus (`src/test/contentPolicy.test.ts`): no hypernym distractors, no duplicate examples, no example-to-stem giveaways, no generic valid versions, deterministic option generation, and a distinguisher note on every confusable wrong option.
