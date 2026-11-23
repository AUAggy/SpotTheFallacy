# Spot The Fallacy

**Train your eye for bad arguments.**

Read a short scenario, name the fallacy, get an instant explanation of why you were right or wrong. That's the whole game. The scenarios come from politics, advertising, group chats, and everyday life.

<p align="center">
  <img src="docs/screenshots/mobile-feedback.png" width="270" alt="Mid-session on a phone in portrait mode" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/tablet-feedback.png" width="500" alt="Instant feedback after a correct answer on a tablet" />
</p>
<p align="center">
  <sub>Left: mid-session on mobile. Right: the feedback after a correct answer: zinger, the pattern as a diagram, a fallacy-free version, and where you'll see it in real life.</sub>
</p>

## Six ways to practice

- **Training**: 10 questions, no clock, wrong answers retryable. Fallacies you've missed come back four times as often.
- **Challenge**: only fallacies you haven't mastered, 30 seconds each, one attempt, personal bests saved.
- **Today's 5**: five questions, the same set for everyone that day, one attempt.
- **Quick Round**: three questions, about a minute.
- **Category**: drill one category: Personal Attack, Faulty Logic, Emotional Manipulation, Misrepresentation, False Authority, Causal Errors.
- **Context**: practice where fallacies show up: Politics, Social Media, Advertising, Science, Relationships, Business, Entertainment, Gaming, School, Everyday life.

## After you answer

Every answer gets an explanation. Wrong answers show what you picked and why it doesn't fit. Each confusable wrong option comes with a one-line distinction, not a shrug. Right answers add the pattern as a diagram, a fallacy-free version of the argument, more examples, and the other names the fallacy goes by.

Each fallacy carries a dry one-liner. Two favorites: "The coin has no memory. It's not mad at you." and "Scary music is not evidence."

### The Feynman prompt

Every third consecutive first-try correct answer, the app asks you to explain the fallacy in your own words. There is no scoring; writing the explanation is the exercise.

### Progress

- Mastery per fallacy: mastered at 90%+, still learning below 70%, with a stamp and a small confetti burst when one crosses the line
- Day streak, session history, per-category breakdowns
- Export and import for backups; upgrades migrate saved progress automatically
- Everything stays on your device. Nothing is sent to a server.

### Keyboard play

Press 1-4 to answer, Enter to continue. The whole game is playable without a mouse.

### Install it like an app

Install from the address bar (Chrome, Edge, Android, desktop) or Share → Add to Home Screen on iPhone and iPad. Once installed it opens without a network connection; new versions arrive in the background and apply on the next launch.

## What you get

- **43 fallacies**, each with a pattern diagram, a valid version of the argument, and key terms
- **129 questions**, 3 per fallacy, written for school, work, media, and internet life
- **Wrong options that teach**: distractors are the fallacies each one is most often confused with, each with a one-line distinction
- **Expert-reviewed content**: every answer key was verified blind by a three-reviewer expert panel; the final round agreed unanimously on all 129 questions
- Installs as an app, works offline once loaded, free, no ads, no accounts

## Under the hood

React + TypeScript + Vite · Tailwind CSS + shadcn-ui · localStorage with schema migrations · `vite-plugin-pwa` · Vitest, plus three Playwright harnesses for end-to-end checks.

Design decisions worth remembering (so they don't get reinvented):

- **Client-only.** All progress lives in localStorage under one key. No accounts, no network calls, nothing to host but static files.
- **Mastery-weighted selection, not a difficulty ladder.** A missed fallacy weighs 4x, an unseen one 2x. An earlier numeric-difficulty ladder was retired: the same adjustment falls out of weights that need no persisting or explaining.
- **One daily attempt per date, enforced in the store.** The menu hides a played daily, but that's presentation; `recordDailyResult` refuses a second write for a date, so no stale tab or second window can break the "same set for everyone" promise.
- **The Feynman prompt is unscored.** It used to award points for keyword matches, which turned reflection into a guessing game.
- **Progress is versioned and migrated.** Renames and merges remap stored stats through `FALLACY_KEY_MIGRATION` on every load; transient UI state is never persisted.
- **Content is data, and the tests are the gate.** `fallacies.json` and `quiz-questions.json` are the source of truth; diagrams, valid versions, explanations, distractors, contexts, and difficulty are derived at load (options are generated, never stored per question). Tests enforce brevity limits, banned phrases, option integrity, and six content-policy gates: no hypernym distractors, no duplicate examples, no example that gives away a quiz answer, no generic valid versions, deterministic generation, and a distinguisher note on every confusable wrong option. The full corpus passed a blind expert panel with unanimous agreement (details in `docs/qa/certification.md`).
- **PWA details.** The service worker is disabled in dev and never committed; manifest icons are generated from the logo mark (`scripts/generate-pwa-assets.py`) because the wordmark is illegible at icon sizes; iOS launch images are off by default (`--ios-splash`).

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
python3 scripts/copy_harness.py <round>     # screenshots 35+ screen/viewport combos
```

Both write to `.critic/<round>/` (gitignored) and fail loudly on text overflow, wrong feedback states, or a broken timer. A third harness checks the PWA and needs a build, not the dev server, because that's the only place a service worker exists:

```bash
npm run build && npm run preview &
python3 scripts/pwa_harness.py             # manifest, icons, service worker, offline
```

## Adding a fallacy

1. Add the entry to `src/data/fallacies.json` (name, description, 2 examples)
2. Add 3 questions to `src/data/quiz-questions.json` (answer key only; options are generated)
3. Wire it through `src/data/enhancedData.ts`: category, diagram, valid version, key terms, confusion pairs, and a distinguisher note per pair
4. `npm run test` enforces the rest
5. Follow `docs/annotation-guidelines.md`; new content passes a blind panel round (`docs/qa/panel-protocol.md`) before it merges

## Feedback

Found a bug or a mislabeled question? Email **hello+spotthefallacy@miaggy.com**.
Source: [github.com/AUAggy/SpotTheFallacy](https://github.com/AUAggy/SpotTheFallacy).

## License

AGPL-3.0. Free to use, share, and modify; if you run a modified version publicly, make the modified source available under the same license.

Copyright © 2026 miaggy.com

---

**Start training at [SpotTheFallacy.com](https://spotthefallacy.com)**
