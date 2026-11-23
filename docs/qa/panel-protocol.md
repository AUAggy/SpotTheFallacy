# QA panel protocol

How to run a blind review round. A round measures the corpus against independent expert-persona reviewers; it never blesses changes without the gates.

## Steps

1. **Export.** From the repo root: `python3 scripts/qa_export.py <round> --seed <n> --verify`. The drift checks must all pass; if they fail, the Python replication no longer matches `enhancedData.ts` and must be fixed first. Outputs land in `.critic/qa/<round>/`: `blind.json` (shuffled items, shuffled options, key stripped to `key.json`), `blind-catalog.json` (name-stripped entries), `catalog.json` (the 43-name closed label set).
2. **Workspace.** Build a key-stripped copy: a fresh directory containing only the round artifacts and briefs (never the repo itself; `pi` auto-loads `AGENTS.md`, which names answer-bearing files). `herdr workspace create --cwd <copy> --label qa-<round> --no-focus`.
3. **Briefs.** One per reviewer, in the round directory. Personas (from the standing plan): R1 informal-logic academic, R2 debate coach / textbook author, R3 psychometrician (Haladyna-style). Labeling rules are identical for all three; output schema `{id, top_label, runner_up, confidence, note}` written in batches of ~43 with a completeness self-check; block B reviews the catalog entries blind. Blinding rule stated as validity condition: label from brief materials only; consulting answer-bearing sources voids the round.
4. **Panes.** One pane per reviewer on `deepseek/deepseek-v4-flash:high`: `pi -p --model deepseek/deepseek-v4-flash:high 'Read .critic/qa/<round>/brief-<R>.md and follow it exactly'`. Wait on the `ROUND-COMPLETE` marker via `herdr pane wait-output`. Copy only `labels-<r>.json` and `catalog-<r>.json` back (not batch intermediates: they match the scorer glob).
5. **Score.** `python3 scripts/qa_score.py <round>`. Validation is loud (truncated or malformed files abort); the report gives panel-vs-key, pairwise, Fleiss' kappa, and the pre-registered triage: majority-against-key = defect; three-way split = ambiguity; single dissent = note.
6. **Adjudicate.** Defects and ambiguities get verdicts: fix stem / swap distractors / quarantine / uphold key / uphold key + distinguisher note. Fixes land as data changes with the full gate suite; then a confirmation round runs with a fresh seed.
7. **Record.** Commit a one-page report to `docs/qa/round-<N>.md` (kappa trajectory, triage counts, disposition). Raw artifacts stay in `.critic/qa/` (local).

## Registered targets (from Round 0, 2025-11-23)

0 defects · 0 ambiguities · ≤ 3 single dissents · Fleiss' κ ≥ 0.97 · unanimous-with-key ≥ 97%. A 100% round triggers a work-product integrity check (distinct runner-ups, confidence spread, differentiated notes) rather than celebration.

## Invariants the panel protects (test-enforced between rounds)

No hypernym distractors (T1) · no cross-entry duplicate examples (T2) · no example-to-stem giveaways (T2b) · no generic valid versions (T3) · set-deterministic generator (T5) · every served confusion pair carries a distinguisher note (T6).
