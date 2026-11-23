#!/usr/bin/env python3
"""
QA panel export: builds the blind artifacts for a review round under
.critic/qa/<round>/.

Outputs:
  blind.json        [{id, stem, options[4], difficulty}]  items + options shuffled
  blind-catalog.json[{entry_id, description, examples, valid_version, category}]
  catalog.json      the 43 label names (closed label set)
  key.json          id -> {fallacy, answer, entry}; never referenced by briefs
  manifest.json     round, seed, git rev, counts (reproducibility)

Served options replicate the enhancedData.ts generator (confusedWith ->
same category -> any). --verify asserts that replication still matches the
TS source; if it stops matching, this script needs updating first.

Run from the repo root:
  python3 scripts/qa_export.py <round> [--seed N] [--verify]
"""
import argparse
import json
import random
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "data" / "enhancedData.ts"


def extract_record(name: str, valtype: str) -> dict:
    pat = "const " + name + r": Record\<string, " + valtype + r"\> = \{(.*?)\};"
    m = re.search(pat, SRC.read_text(), re.S)
    if not m:
        sys.exit(f"FAIL cannot find {name} in enhancedData.ts (generator drifted?)")
    result: dict = {}
    for mm in re.finditer(r'"([^"]+)":\s*(?:"(.*?)"|\[(.*?)\])', m.group(1), re.S):
        key = mm.group(1)
        result[key] = re.findall(r'"([^"]+)"', mm.group(3)) if mm.group(3) is not None else mm.group(2)
    return result


def served_options(fallacies: list, questions: list, cat: dict, conf: dict) -> list:
    order = [f["name"] for f in fallacies]
    out = []
    for q in questions:
        correct = q["correct_answer"]
        confused = [c for c in conf.get(correct, []) if c in order and c != correct]
        pool = confused + [n for n in order if cat.get(n) == cat.get(correct) and n != correct] + order
        chosen, distractors = {correct}, []
        for cand in pool:
            if len(chosen) > 3:
                break
            if cand in chosen:
                continue
            chosen.add(cand)
            distractors.append(cand)
        out.append(distractors)
    return out


def assess_difficulty(q: dict) -> int:
    words = q["question"].lower().split()
    people = len(re.findall(r"person [a-z]:|senator [a-z]:", q["question"], re.I)) > 1
    nuanced = len(words) > 50
    similar = len([o for o in q["options"] if "Appeal" in o or "Fallacy" in o]) > 2
    score = sum([people, nuanced, similar, len(words) > 40])
    return 3 if score >= 3 else (2 if score >= 1 else 1)


def verify(fallacies, questions, cat, conf, options) -> None:
    checks = []

    def check(name, cond, detail=""):
        checks.append(cond)
        print(("PASS " if cond else "FAIL ") + name + (" " + detail if detail else ""))

    order = [f["name"] for f in fallacies]
    check("43 fallacies", len(fallacies) == 43, str(len(fallacies)))
    check("43 categories", len(cat) == 43, str(len(cat)))
    edges = sum(len(v) for v in conf.values())
    check("67 directed confusion edges", edges == 67, str(edges))
    diff = sum(1 for q, d in zip(questions, options)
               if (set(q["options"]) - {q["correct_answer"]}) != set(d))
    check("128/129 served options differ from raw JSON", diff == 128, str(diff))
    check("129 questions", len(questions) == 129, str(len(questions)))
    dist = {}
    for q in questions:
        dist[assess_difficulty(q)] = dist.get(assess_difficulty(q), 0) + 1
    check("difficulty distribution 103x1/26x2", dist == {1: 103, 2: 26}, str(dist))
    if not all(checks):
        sys.exit("FAIL export replication no longer matches enhancedData.ts; update this script first")
    print("verify: all drift checks passed")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("round")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--verify", action="store_true")
    args = ap.parse_args()

    fallacies = json.loads((ROOT / "src/data/fallacies.json").read_text())
    questions = json.loads((ROOT / "src/data/quiz-questions.json").read_text())
    cat = extract_record("categoryMappings", "FallacyCategory")
    conf = extract_record("confusionPairs", r"string\[\]")
    templates = extract_record("validVersionTemplates", "string")
    hyponyms = extract_record("HYPONYM_OF", "string")

    options = served_options(fallacies, questions, cat, conf)
    if args.verify:
        verify(fallacies, questions, cat, conf, options)

    rng = random.Random(args.seed)
    out = ROOT / ".critic" / "qa" / args.round
    out.mkdir(parents=True, exist_ok=True)

    entry_ids = {}
    entries = []
    shuffled_entries = fallacies[:]
    rng.shuffle(shuffled_entries)
    for n, f in enumerate(shuffled_entries):
        eid = f"cat-{n:02d}"
        entry_ids[f["name"]] = eid
        fallback = (f"A valid argument would provide relevant evidence and sound reasoning "
                    f"rather than relying on {f['name'].lower()}.")
        entries.append({
            "entry_id": eid,
            "description": f["description"],
            "examples": f["examples"],
            "valid_version": templates.get(f["name"], fallback),
            "category": cat.get(f["name"], "Faulty Logic"),
        })

    items = []
    key = {}
    order = list(range(len(questions)))
    rng.shuffle(order)
    for n, qi in enumerate(order):
        q = questions[qi]
        qid = f"item-{n:03d}"
        opts = [q["correct_answer"], *options[qi]]
        rng.shuffle(opts)
        items.append({"id": qid, "stem": q["question"], "options": opts,
                      "difficulty": assess_difficulty(q)})
        key[qid] = {"fallacy": q["fallacy_name"], "answer": q["correct_answer"],
                    "entry": entry_ids[q["fallacy_name"]]}

    try:
        rev = subprocess.run(["git", "rev-parse", "--short", "HEAD"],
                             capture_output=True, text=True, cwd=ROOT).stdout.strip()
    except Exception:
        rev = "unknown"

    (out / "blind.json").write_text(json.dumps(items, indent=2))
    (out / "blind-catalog.json").write_text(json.dumps(entries, indent=2))
    (out / "catalog.json").write_text(json.dumps([f["name"] for f in fallacies], indent=2))
    (out / "key.json").write_text(json.dumps(key, indent=2))
    (out / "manifest.json").write_text(json.dumps({
        "round": args.round, "seed": args.seed, "git": rev, "date": str(date.today()),
        "items": len(items), "entries": len(entries),
        "hyponym_map_known_to_exporter": hyponyms,
    }, indent=2))
    print(f"exported {len(items)} items + {len(entries)} catalog entries -> {out} (seed {args.seed}, git {rev})")
    print("key.json and blind-catalog entry ids stay out of every reviewer brief")


if __name__ == "__main__":
    main()
