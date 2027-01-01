# Spot The Fallacy

**Train your eye for bad arguments.**

Read a short scenario, name the fallacy, and see why you were right or wrong. The scenarios come from politics, advertising, group chats, and everyday life.

<p align="center">
  <img src="docs/screenshots/mobile-feedback.png" width="270" alt="Mid-session on a phone in portrait mode" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/tablet-feedback.png" width="500" alt="Instant feedback after a correct answer on a tablet" />
</p>
<p align="center">
  <sub>Feedback after a correct answer, on a phone and a tablet.</sub>
</p>

## Six ways to practice

- **Practice**: 10 questions, no clock, wrong answers retryable. Fallacies you've missed come back four times as often.
- **Challenge**: only fallacies you haven't mastered, 30 seconds each, one attempt, personal bests saved.
- **Today's 5**: five questions, the same set for everyone that day, one attempt.
- **Quick round**: three questions, about a minute.
- **By type**: Personal Attack, Faulty Logic, Emotional Manipulation, Misrepresentation, False Authority, Causal Errors.
- **By setting**: Politics, Social Media, Advertising, Science, Relationships, Business, Entertainment, Gaming, School, Everyday life.

## After you answer

Every wrong option has its own one-line note on how it differs from the right answer. The feedback keeps the scenario on screen and adds the definition and a sound version of the argument. The pattern and more examples are one click further.

Each fallacy carries a dry one-liner. Two favorites: "The coin has no memory. It's not mad at you." and "Scary music is not evidence."

### The Feynman prompt

Every third consecutive first-try correct answer, the app asks you to explain the fallacy in your own words, then shows the definition to compare against. Your text is never scored or saved.

### Progress

- Mastery per fallacy: at least three right on the first try, and 90% overall
- Day streak and per-type breakdowns. Session scores count first tries only
- Backup and restore; upgrades migrate saved progress automatically
- Everything stays on your device. Nothing is sent to a server.

### Keyboard play

Press 1-4 to answer, Enter to continue. The whole game is playable without a mouse.

### Install it like an app

Install from the address bar (Chrome, Edge, Android, desktop) or Share → Add to Home Screen on iPhone and iPad. Once installed it opens without a network connection; new versions arrive in the background and apply on the next launch.

## What you get

- **43 fallacies**, each with a three-step pattern, two examples, and a sound version of the argument
- **129 questions**, 3 per fallacy, written for school, work, media, and internet life
- **A field guide** at [/fallacies/](https://spotthefallacy.com/fallacies/): one static page per fallacy, readable without JavaScript
- **Content checked with AI reviewers**: one language model, playing three reviewer roles, labeled every question without seeing the answers. This catches ambiguous questions. No human expert has reviewed the content, so [tell me](mailto:hello+spotthefallacy@miaggy.com) if an answer looks wrong
- Installs as an app, and the quiz works offline once loaded. Free, no ads, no accounts

## Under the hood

React + TypeScript + Vite · Tailwind CSS · localStorage with schema migrations · `vite-plugin-pwa` · Vitest, plus three Playwright harnesses for end-to-end checks.

Design decisions worth remembering (so they don't get reinvented):

- **Client-only.** All progress lives in localStorage under one key. No accounts, no network calls, nothing to host but static files.
- **Mastery-weighted selection, not a difficulty ladder.** A missed fallacy weighs 4x, an unseen one 2x. An earlier numeric-difficulty ladder was retired: the same adjustment falls out of weights that need no persisting or explaining.
- **One daily attempt per date, enforced in the store.** The menu disables a played daily, but that's presentation; `recordDailyResult` refuses a second write for a date. The date is UTC, so everyone gets the same set.
- **The Feynman prompt is unscored.** It used to award points for keyword matches, which turned reflection into a guessing game.
- **Progress is versioned and migrated.** Renames and merges remap stored stats through `FALLACY_KEY_MIGRATION` on every load; transient UI state is never persisted.
- **Content is data, and the tests are the gate.** `fallacies.json` and `quiz-questions.json` are the source of truth; options, explanations, and contexts are derived at load, and the field guide at build. Tests enforce brevity limits, banned phrases, option integrity, a written note for every wrong option, and examples that don't give away a quiz answer.
- **PWA details.** The service worker is disabled in dev and never committed. It precaches the quiz only; the field guide stays online. Every icon and the share image come from one mark (`scripts/generate-assets.py`).

## For developers

```bash
npm install        # install dependencies
npm run dev        # dev server on http://localhost:8080
npm run test       # unit, copy-quality, context, and content-policy tests
npm run lint       # eslint
npm run build      # production build
npx tsc --noEmit -p tsconfig.app.json   # typecheck
```

All four of `test`, `lint`, `build`, and the typecheck should be green before a change lands.

The end-to-end harnesses are local Python tools, not npm dependencies. They need a running dev server and Playwright for Python:

```bash
pip install playwright && playwright install chromium
npm run dev &
python3 scripts/critic_harness.py <round>   # plays Challenge and Training end to end
python3 scripts/copy_harness.py <round>     # every screen at four sizes; add a size (small, mobile, tablet, desktop) to run just one
```

Both write to `.critic/<round>/` (gitignored) and fail loudly on text overflow, wrong feedback states, or a broken timer. A third harness checks the PWA and needs a build, not the dev server, because that's the only place a service worker exists:

```bash
npm run build && npm run preview &
python3 scripts/pwa_harness.py             # manifest, icons, service worker, offline
```

## Adding a fallacy

1. Add the entry to `src/data/fallacies.json` (name, description, 2 examples)
2. Add 3 questions to `src/data/quiz-questions.json` (answer key only; options are generated)
3. Wire it through `src/data/enhancedData.ts`: category, pattern, valid version, zinger, confusion pairs, and a note for every wrong option served
4. `npm run test` enforces the rest
5. Follow `docs/annotation-guidelines.md`; new content passes a blind AI review round (`docs/qa/panel-protocol.md`) before it merges

## Feedback

Found a bug or a mislabeled question? Email **hello+spotthefallacy@miaggy.com**.
Source: [github.com/AUAggy/SpotTheFallacy](https://github.com/AUAggy/SpotTheFallacy).

## License

AGPL-3.0. Free to use, share, and modify; if you run a modified version publicly, make the modified source available under the same license.

Copyright © 2026 miaggy.com

---

**Start training at [SpotTheFallacy.com](https://spotthefallacy.com)**
