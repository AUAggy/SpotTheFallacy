import { describe, expect, it } from "vitest";
import fallaciesData from "@/data/fallacies.json";
import questionsData from "@/data/quiz-questions.json";
import {
  HYPONYM_OF,
  enhanceQuestions,
  enhancedFallacies,
  enhancedQuestions,
} from "@/data/enhancedData";
import type { Fallacy, QuizQuestion } from "@/data/types";

// Similarity metric: difflib.SequenceMatcher-equivalent ratio on text that is
// lowercased with punctuation stripped. Thresholds were calibrated against the
// corpus itself (see plans/qa-assessment-and-remediation.md §5 Phase 0); the
// KNOWN_* fixtures below pin the calibration: a threshold that stops flagging
// its own known-bad pair is mis-calibrated and must be re-derived, not relaxed.

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^\w\s]/g, "");
}

function longestBlock(a: string, alo: number, ahi: number, b: string, blo: number, bhi: number) {
  const width = bhi - blo;
  const prev = new Array<number>(width + 1).fill(0);
  let size = 0, bi = alo, bj = blo;
  for (let i = alo; i < ahi; i++) {
    const row = new Array<number>(width + 1).fill(0);
    for (let j = blo; j < bhi; j++) {
      if (a[i] === b[j]) {
        const len = prev[j - blo] + 1;
        row[j - blo + 1] = len;
        if (len > size) { size = len; bi = i - len + 1; bj = j - len + 1; }
      }
    }
    for (let c = 0; c <= width; c++) prev[c] = row[c];
  }
  return { size, i: bi, j: bj };
}

function matchedLength(a: string, b: string): number {
  let total = 0;
  const stack: Array<[number, number, number, number]> = [[0, a.length, 0, b.length]];
  while (stack.length) {
    const [alo, ahi, blo, bhi] = stack.pop()!;
    if (alo >= ahi || blo >= bhi) continue;
    const m = longestBlock(a, alo, ahi, b, blo, bhi);
    if (m.size === 0) continue;
    total += m.size;
    stack.push([alo, m.i, blo, m.j], [m.i + m.size, ahi, m.j + m.size, bhi]);
  }
  return total;
}

export function similarity(a: string, b: string): number {
  const na = normalize(a);
  const nb = normalize(b);
  return (2 * matchedLength(na, nb)) / (na.length + nb.length);
}

const fallacies = fallaciesData as Fallacy[];
const questions = questionsData as QuizQuestion[];

describe("content policy: hypernym distractors (T1)", () => {
  it("no question serves its own hypernym as a wrong option", () => {
    const violations = enhancedQuestions
      .filter(q => {
        const hypernym = HYPONYM_OF[q.correct_answer];
        return hypernym !== undefined && q.options.includes(hypernym);
      })
      .map(q => `${q.id} serves ${HYPONYM_OF[q.correct_answer]} as a distractor`);
    expect(violations).toEqual([]);
  });
});

describe("content policy: cross-entry example uniqueness (T2)", () => {
  const THRESHOLD = 0.66;
  // Deliberate structural inverses (parts-to-whole vs whole-to-parts), kept.
  const ALLOWED_MIRROR_PAIRS = new Set([
    "Fallacy of Composition|Fallacy of Division",
  ]);
  // Calibration canary: these two strings were a real duplicate pair in the
  // corpus (Magical Thinking ex2 vs Post Hoc ex1, measured 0.67) until the
  // Phase 1 rewrite. They pin the threshold from below so it can drift neither
  // loose enough to miss such pairs nor tight enough to flag mirror pairs.
  const CANARY_A = "I wore my lucky socks, and my team won. My socks made them win.";
  const CANARY_B = "I wore these socks and we won the game, so the socks made us win.";

  it("calibration canary: a known duplicate example pair exceeds the threshold", () => {
    expect(similarity(CANARY_A, CANARY_B)).toBeGreaterThanOrEqual(THRESHOLD);
    expect(similarity(CANARY_A, CANARY_B)).toBeLessThan(THRESHOLD + 0.05);
  });

  it("no two entries share a near-duplicate example", () => {
    const duplicates: string[] = [];
    for (let i = 0; i < fallacies.length; i++) {
      for (let j = i + 1; j < fallacies.length; j++) {
        const a = fallacies[i];
        const b = fallacies[j];
        if (ALLOWED_MIRROR_PAIRS.has(`${a.name}|${b.name}`)) continue;
        for (const ea of a.examples) {
          for (const eb of b.examples) {
            if (similarity(ea, eb) >= THRESHOLD) {
              duplicates.push(`${a.name} <-> ${b.name}: "${ea}" vs "${eb}"`);
            }
          }
        }
      }
    }
    expect(duplicates).toEqual([]);
  });
});

describe("content policy: entry examples must not give away quiz stems (T2b)", () => {
  const SAME_FALLACY_THRESHOLD = 0.52;
  const CROSS_LABEL_THRESHOLD = 0.55;
  // (fallacy whose example, quiz stem index) pairs that must stay flagged.
  const KNOWN_GIVEAWAYS: Array<{ fallacy: string; stem: number; cross: boolean }> = [
    { fallacy: "Fallacy of Division", stem: 126, cross: false },
    { fallacy: "Fallacy of Division", stem: 128, cross: false },
    { fallacy: "Denying the Antecedent", stem: 78, cross: false },
    { fallacy: "Affirming the Consequent", stem: 85, cross: false },
    { fallacy: "Fallacy of Composition", stem: 97, cross: false },
    { fallacy: "Appeal to Ignorance", stem: 66, cross: false },
    { fallacy: "Motte-and-Bailey", stem: 117, cross: false },
    { fallacy: "Equivocation", stem: 90, cross: false },
    { fallacy: "Denying the Antecedent", stem: 84, cross: true },
    { fallacy: "Denying the Antecedent", stem: 85, cross: true },
    { fallacy: "Appeal to Authority", stem: 38, cross: true },
  ];

  const bestExampleMatch = (fallacyName: string, stemIndex: number) =>
    Math.max(
      ...fallacies.find(f => f.name === fallacyName)!.examples.map(ex =>
        similarity(ex, questions[stemIndex].question),
      ),
    );

  it("calibration fixture: known example-to-stem giveaways exceed the threshold", () => {
    for (const k of KNOWN_GIVEAWAYS) {
      const r = bestExampleMatch(k.fallacy, k.stem);
      const threshold = k.cross ? CROSS_LABEL_THRESHOLD : SAME_FALLACY_THRESHOLD;
      expect(r, `${k.fallacy} ex <-> stem ${k.stem}`).toBeGreaterThanOrEqual(threshold);
    }
  });

  it.fails("no entry example near-duplicates a quiz stem [fix: phase-3]", () => {
    const giveaways: string[] = [];
    for (const f of fallacies) {
      for (const ex of f.examples) {
        questions.forEach((q, qi) => {
          const r = similarity(ex, q.question);
          const sameFallacy = q.fallacy_name === f.name;
          const threshold = sameFallacy ? SAME_FALLACY_THRESHOLD : CROSS_LABEL_THRESHOLD;
          if (r >= threshold) {
            giveaways.push(`${f.name} ex -> ${q.fallacy_name} stem ${qi} (${r.toFixed(2)})`);
          }
        });
      }
    }
    expect(giveaways).toEqual([]);
  });
});

describe("content policy: valid versions (T3)", () => {
  it.fails("no fallacy ships the generic valid-version fallback [fix: phase-3]", () => {
    const fallbackFor = (name: string) =>
      `A valid argument would provide relevant evidence and sound reasoning rather than relying on ${name.toLowerCase()}.`;
    const generic = enhancedFallacies
      .filter(f =>
        enhancedQuestions
          .filter(q => q.correct_answer === f.name)
          .every(q => q.validVersion === fallbackFor(f.name)),
      )
      .map(f => f.name);
    expect(generic).toEqual([]);
  });
});

describe("content policy: generator determinism (T5)", () => {
  it("option sets are stable across generator runs (order is random by design)", () => {
    const runA = enhanceQuestions(questions, enhancedFallacies);
    const runB = enhanceQuestions(questions, enhancedFallacies);
    expect(runA.length).toBe(129);
    const byId = new Map(runB.map(q => [q.id, [...q.options].sort()]));
    for (const q of runA) {
      expect([...q.options].sort(), q.id).toEqual(byId.get(q.id));
    }
  });
});

describe("content policy: distinguisher note coverage (T6)", () => {
  it("every served confusion-pair distractor gets a note, not boilerplate", () => {
    const byName = new Map(enhancedFallacies.map(f => [f.name, f]));
    const missing: string[] = [];
    for (const q of enhancedQuestions) {
      const confused = byName.get(q.correct_answer)?.confusedWith ?? [];
      for (const opt of q.options) {
        if (opt === q.correct_answer || !confused.includes(opt)) continue;
        const exp = q.optionExplanations[opt];
        const boilerplate = `${opt} works differently:`;
        if (!exp || exp.startsWith(boilerplate)) {
          missing.push(`${q.id}: ${opt} explanation is boilerplate`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
