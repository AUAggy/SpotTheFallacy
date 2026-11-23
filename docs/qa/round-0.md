# Round 0 — blind panel baseline

Date: 2025-11-23 · Corpus: 43 fallacies / 129 questions at git `7d71512` (post Phase 0, pre Phase 1)
Panel: three sub-agents (`deepseek/deepseek-v4-flash:high`), key-stripped workspace, personas per `plans/ExpertType.md` tiers (R1 informal-logic academic, R2 debate coach/textbook author, R3 psychometrician). Items shuffled, options shuffled, key withheld; entry review block run blind on name-stripped entries.
Artifacts: `.critic/qa/round-0/` (labels, catalog reviews, agreement.md, briefs). Transcripts are partial pane scrollback only; the label files are the durable record.

## Headline numbers

| Measure | Value |
|---|---|
| Unanimous panel-with-key | 122/129 (94.6%) |
| Rater-vs-key top-label | R1 95.3% · R2 95.3% · R3 96.9% |
| Pairwise rater agreement | 98.4% / 98.4% / 96.9% |
| Fleiss' κ | **0.979** |
| Triage | 6 defects · 0 ambiguities · 1 single dissent |

## Item-level defects (majority against key)

All six map onto defects already registered in the remediation plan — independent confirmation by a different model family:

| Item | Key says | Panel majority (2–3 raters) | Plan register |
|---|---|---|---|
| Post Hoc Q1 (orange laces) | Post Hoc | Magical Thinking | C5 |
| Appeal to Probability Q3 (lottery "bound to come up") | Appeal to Probability | Gambler's Fallacy (3–0) | C12 |
| Ad Hominem Q2 (angry rival fan) | Ad Hominem | Argument from Motive (3–0) | C8 |
| Definist Q1 ("true patriot") | Definist Fallacy | No True Scotsman (3–0) | C3 |
| Argument to Moderation Q2 ("ends both ways") | Argument to Moderation | False Dilemma (2–1) | tight-stem note |
| Nirvana Q2 (gym membership) | Nirvana Fallacy | False Dilemma (2–1) | C12 |

Single dissent: Definist Q2 (NTS vs Definist split) — the same NTS↔Definist boundary.

## Entry-level findings (blind catalog review)

- **The 10 generic valid versions averaged 1.7/5** with "boilerplate/generic filler" flags from all three raters — confirms M2/T3 verbatim.
- **Lowest example scores:** Begging the Question 2.3 ("tax-cheating example is a loaded question, not circularity" — the user's original report, C1), Appeal to Novelty 2.3 ("loaded, off-mechanism"), Moving the Goalposts 2.3 ("asserts a higher bar rather than shifting one"), Appeal to Probability 2.3 ("star-count example is a defensible inference, not a fallacy" — new, worse than assessed).
- **Lowest definition scores:** Appeal to Ignorance 2.7 ("one-directional; quiz uses both", C6), Texas Sharpshooter 2.7 ("omits target drawn after the shots; blurs into Cherry Picking", C4), Continuum 3.3, Moving the Goalposts 3.7, Ad Hominem 4.0 ("definition absorbs Tu Quoque and Argument from Motive", C2).
- **New example↔quiz echoes spotted blind by R2** (beyond the T2b fixture list, to add to Phase 3 decoupling): Appeal to Fear, Fallacy of Division, Loaded Question, Motte-and-Bailey, Fallacy Fallacy, Fallacy of Composition.
- **Post Hoc socks duplicate flagged by two raters independently** (C5).
- New minor flags for adjudication: Scapegoat immigration example "politically charged for a classroom"; Tu Quoque "closest to motive-based attack rather than hypocrisy"; Non Sequitur "catch-all with no boundary".

## Registered targets for Round 1 / Round 2 (pre-registered before Round 1 runs)

- Triage defects: **0** (majority-against-key items eliminated by rewrites)
- Ambiguities (3-way splits): **0**
- Single dissents: **≤ 3**, none on rewritten items
- Fleiss' κ: **≥ 0.97** sustained
- Unanimous-with-key: **≥ 97%**

## Disposition

Baseline recorded; Phase 1 proceeds with the six defect items in its fix set (Post Hoc Q1 disambiguation, AtP Q3 rewrite, AH Q2 rewrite, Definist Q1 rewrite, AtM Q2 rewrite, Nirvana Q2 rewrite), and Phase 3 gains the newly found echo decouplings and the Appeal to Probability example fix.
