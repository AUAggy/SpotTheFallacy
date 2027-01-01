# Annotation guidelines (codebook)

The construct this app teaches, and the rules every quiz item must satisfy. Future content batches pass this codebook through the blind panel (`docs/qa/panel-protocol.md`) before merge. Source basis: standard reference taxonomies (Internet Encyclopedia of Philosophy fallacy entries, Dowden; *The Fallacy Files*, Curtis; Walton's *Informal Fallacies*), with the app's deliberate deviations flagged below.

## Standing taxonomy decision

The catalog is a **flat list of 43 entries mixing logical fallacies, rhetorical moves, and cognitive biases**, chosen for pedagogical consistency over taxonomic rigor. Entries that are biases or rhetoric rather than fallacies: Scapegoat (attribution move), Sunk-Cost Fallacy, Magical Thinking, Gambler's Fallacy, Overgeneralization (biases), Motte-and-Bailey (discussion strategy), Manufactured Consensus and Appeal to AI Authority (modern species of popularity and authority appeals, kept as distinct entries because they are the forms a 16-18 year old actually meets). Reviewers label against this codebook, not against a purist taxonomy.

## Per-fallacy definitions (one line each)

- **Ad Hominem**: attacks the arguer (character or conduct) instead of the argument.
- **Straw Man**: replaces the argument with a distortion and attacks the distortion.
- **Scapegoat**: assigns blame for a problem to a person or group without cause.
- **No True Scotsman**: rescues a generalization by redefining membership *after* a counterexample.
- **Tu Quoque**: dismisses a criticism by charging the critic with hypocrisy (a type of ad hominem).
- **Argument from Motive**: dismisses a claim by impugning the proposer's motives (a type of ad hominem).
- **Red Herring**: diverts to an unrelated topic to escape the original issue.
- **Appeal to Nature**: treats naturalness as proof of goodness.
- **Appeal to Authority**: treats an authority's say-so as proof; fails when the field is off-topic or expertise replaces evidence.
- **Appeal to AI Authority**: treats a tool's output as proof (deviation: modern species of the above, kept distinct).
- **Appeal to Probability**: treats a possibility or probability as a certainty.
- **Appeal to Tradition**: treats age or custom as proof of merit.
- **Appeal to Popularity**: treats popularity as proof of truth.
- **Manufactured Consensus**: fakes the crowd, then treats the fake popularity as proof (deviation: kept distinct from the above).
- **Appeal to Novelty**: treats newness as proof of merit.
- **Cherry Picking**: shows only the evidence that fits and hides the rest.
- **Gambler's Fallacy**: treats past independent events as changing future odds.
- **Texas Sharpshooter**: draws the pattern boundary after seeing where the hits landed.
- **Non Sequitur**: conclusion with no logical connection to its premise (family label; items must have no more specific fit).
- **Magical Thinking**: credits a wish, thought, or ritual with causal power, no mechanism.
- **Moving the Goalposts**: raises the demands after the previous demand was met.
- **Overgeneralization**: jumps from a small sample to a sweeping claim (alias: hasty generalization).
- **Appeal to Emotion**: treats a feeling as evidence (deviation: persuasion-by-fear is carved out to Appeal to Fear).
- **False Dilemma**: presents two options as the only options.
- **Appeal to Ignorance**: treats absence of proof as proof, in either direction.
- **Sunk-Cost Fallacy**: lets past unrecoverable investment dictate the future decision.
- **Nirvana Fallacy**: rejects an option because it falls short of perfect.
- **Begging the Question**: assumes the conclusion in the premises (circular support).
- **Denying the Antecedent**: if P then Q; not P; therefore not Q (formal).
- **Affirming the Consequent**: if P then Q; Q; therefore P (formal).
- **Fallacy Fallacy**: concludes a claim is false because one argument for it was fallacious.
- **Equivocation**: shifts between two meanings of one word inside an argument.
- **Continuum Fallacy**: rejects a distinction because its boundary is vague.
- **Fallacy of Composition**: transfers part-properties to the whole.
- **Fallacy of Division**: transfers whole-properties to each part.
- **Slippery Slope**: asserts a chain of consequences without proving any link.
- **Appeal to Fear**: presses a threat instead of a reason: agree or suffer.
- **Argument to Moderation**: crowns the midpoint of two positions without independent evidence.
- **Post Hoc**: reads cause into sequence alone: after it, therefore because of it.
- **Loaded Question**: smuggles an unproven assumption into a question.
- **Guilt by Association**: rejects a person or idea through its connections (a type of ad hominem).
- **Motte-and-Bailey**: retreats from a bold claim to a safe one under pressure, then re-expands.
- **Fallacy of Division / Composition**: see above; the two are mirror directions and items must make the direction visible.

## Distinguishers (authoritative set)

The single source of truth is `confusionNotes` in `src/data/enhancedData.ts` (one directed note for every wrong option the generator serves). The note must name the partner fallacy verbatim, stay plain, and teach the boundary in one sentence. Do not duplicate them here; edit them there, and the T6 test enforces coverage.

## Item-writing rules

1. **One mechanism per stem.** No stacked moves; the secondary move, if any, goes in the distinguisher note, not the stem.
2. **Hypernym policy.** A key's hypernym (see `HYPONYM_OF`) is never served as a distractor: picking the general term for a specific mechanism is defensible, not wrong. The hyponym may serve when the key is the hypernym, but then the stem must be genuinely generic.
3. **Boundary visibility.** When a confusion pair is served (all `confusedWith` entries are always served before category fallback), the stem must contain the pair's distinguishing mark (e.g. stipulated definition up front for Definist vs redefinition after counterexample for No True Scotsman).
4. **Examples must not give away stems.** Entry examples and quiz stems are checked by normalized-similarity gates (cross-entry 0.66; example-to-stem 0.52 same fallacy, 0.55 cross-label), with calibration canaries in `src/test/contentPolicy.test.ts`.
5. **Every fallacy ships a specific valid version** (never the generic fallback), a specific three-step pattern, and a zinger; copy limits per `src/test/copyQuality.test.ts`.
6. **Bare scenarios.** The stem is only the scenario. The page asks "Which fallacy is this?"; never end a stem with "This is an...", which can leak or contradict the answer.
7. **Originality.** No verbatim reference text; retained canonical material is recorded in `docs/qa/sources.md`.
