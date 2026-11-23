#!/usr/bin/env python3
"""
QA panel scorer: validates reviewer label files, then reports agreement.

Validation is loud by design: a truncated or malformed labels file exits
non-zero with the offending detail. Agreement is reported three ways:
panel-vs-key top-label %, pairwise rater-vs-rater %, and Fleiss' kappa.

Triage (pre-registered):
  majority label != key              -> defect
  no strict majority (3-way split)   -> ambiguity, fix stem
  majority == key with one dissent   -> note only

Run from the repo root:
  python3 scripts/qa_score.py <round>
  python3 scripts/qa_score.py --selftest
"""
import json
import sys
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIDENCES = {"high", "med", "low"}


def fail(msg: str) -> None:
    print(f"FAIL {msg}")
    sys.exit(1)


def load_round(round_name: str):
    base = ROOT / ".critic" / "qa" / round_name
    key = json.loads((base / "key.json").read_text())
    catalog = set(json.loads((base / "catalog.json").read_text()))
    raters = {}
    for p in sorted(base.glob("labels-*.json")):
        raters[p.stem] = json.loads(p.read_text())
    return base, key, catalog, raters


def validate(labels: list, name: str, key: dict, catalog: set) -> None:
    if not isinstance(labels, list):
        fail(f"{name}: not a JSON array")
    seen = set()
    for row in labels:
        for field in ("id", "top_label", "runner_up", "confidence"):
            if field not in row:
                fail(f"{name}: row missing {field}: {row}")
        if row["id"] in seen:
            fail(f"{name}: duplicate id {row['id']}")
        seen.add(row["id"])
        if row["top_label"] not in catalog:
            fail(f"{name}: {row['id']} top_label not in catalog: {row['top_label']}")
        if row["runner_up"] not in catalog:
            fail(f"{name}: {row['id']} runner_up not in catalog: {row['runner_up']}")
        if row["runner_up"] == row["top_label"]:
            fail(f"{name}: {row['id']} runner_up equals top_label")
        if row["confidence"] not in CONFIDENCES:
            fail(f"{name}: {row['id']} confidence not in {sorted(CONFIDENCES)}: {row['confidence']}")
    expected = set(key)
    missing = expected - seen
    extra = seen - expected
    if missing:
        fail(f"{name}: missing {len(missing)} ids (truncated file?), first: {sorted(missing)[:3]}")
    if extra:
        fail(f"{name}: unknown ids, first: {sorted(extra)[:3]}")


def fleiss_kappa(table: list, n_raters: int) -> float:
    cats = sorted({c for row in table for c in row})
    idx = {c: i for i, c in enumerate(cats)}
    n_items = len(table)
    counts = [[0] * len(cats) for _ in range(n_items)]
    for r, row in enumerate(table):
        for c in row:
            counts[r][idx[c]] += 1
    p_j = [sum(counts[i][j] for i in range(n_items)) / (n_items * n_raters) for j in range(len(cats))]
    p_bar = sum(
        (sum(x * x for x in counts[i]) - n_raters) / (n_raters * (n_raters - 1))
        for i in range(n_items)
    ) / n_items
    p_e = sum(p * p for p in p_j)
    if p_e == 1:
        return 1.0
    return (p_bar - p_e) / (1 - p_e)


def score(round_name: str) -> None:
    base, key, catalog, raters = load_round(round_name)
    if not raters:
        fail(f"no labels-*.json files under {base}")
    for name, labels in raters.items():
        validate(labels, name, key, catalog)
    ids = sorted(key)
    tops = {name: {r["id"]: r["top_label"] for r in labels} for name, labels in raters.items()}
    notes = {name: {r["id"]: r.get("note", "") for r in labels} for name, labels in raters.items()}

    matches = sum(1 for i in ids if all(tops[n][i] == key[i]["answer"] for n in tops))
    key_hits = {n: sum(1 for i in ids if tops[n][i] == key[i]["answer"]) / len(ids) for n in tops}
    pairwise = {}
    for a, b in combinations(sorted(tops), 2):
        pairwise[f"{a}/{b}"] = sum(1 for i in ids if tops[a][i] == tops[b][i]) / len(ids)

    table = [[tops[n][i] for n in tops] for i in ids]
    kappa = fleiss_kappa(table, len(tops))

    defects, ambiguities, dissents = [], [], []
    for i in ids:
        labels = [tops[n][i] for n in tops]
        key_answer = key[i]["answer"]
        counts = {l: labels.count(l) for l in set(labels)}
        majority, size = max(counts.items(), key=lambda kv: kv[1])
        if size >= 2 and majority != key_answer:
            defects.append((i, majority, key_answer, {n: tops[n][i] for n in tops}))
        elif size == 1:
            ambiguities.append((i, {n: tops[n][i] for n in tops}))
        elif any(l != key_answer for l in labels):
            dissents.append((i, {n: tops[n][i] for n in tops}))

    lines = [
        f"# Agreement report: {round_name}",
        f"- raters: {', '.join(sorted(tops))} ({len(ids)} items each)",
        f"- unanimous-with-key: {matches}/{len(ids)} ({matches / len(ids):.1%})",
    ]
    lines += [f"- {n} vs key: {v:.1%}" for n, v in key_hits.items()]
    lines += [f"- pairwise {k}: {v:.1%}" for k, v in pairwise.items()]
    lines += [f"- Fleiss' kappa: {kappa:.3f}"]
    lines += [f"- triage: {len(defects)} defects, {len(ambiguities)} ambiguities, {len(dissents)} single dissents"]
    for i, majority, key_answer, detail in defects:
        lines.append(f"- DEFECT {i}: panel says {majority}, key says {key_answer} ({detail})")
    for i, detail in ambiguities:
        lines.append(f"- AMBIGUITY {i}: three-way split ({detail})")
    for i, detail in dissents:
        lines.append(f"- NOTE {i}: single dissent ({detail})")
    report = "\n".join(lines) + "\n"
    (base / "agreement.md").write_text(report)
    print(report)
    print(f"wrote {base / 'agreement.md'}")


def selftest() -> None:
    # A truncated labels file must fail loudly, not deflate agreement.
    key = {f"item-{i:03d}": {"answer": "Ad Hominem"} for i in range(5)}
    catalog = {"Ad Hominem", "Straw Man"}
    full = [{"id": f"item-{i:03d}", "top_label": "Ad Hominem", "runner_up": "Straw Man",
             "confidence": "high"} for i in range(5)]
    truncated = full[:4]
    for name, labels, want_fail in [("full", full, False), ("truncated", truncated, True),
                                    ("bad-label", full[:1] + [{**full[1], "top_label": "Appeal to Fear"}], True)]:
        try:
            validate(labels, name, key, catalog)
            outcome = "pass"
        except SystemExit:
            outcome = "fail"
        ok = outcome == ("fail" if want_fail else "pass")
        print(("PASS " if ok else "FAIL ") + f"selftest {name}: {outcome}")
        if not ok:
            sys.exit(1)
    print("selftest: all validation cases behaved")


if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "--selftest":
        selftest()
    elif len(sys.argv) == 2:
        score(sys.argv[1])
    else:
        sys.exit("usage: qa_score.py <round> | --selftest")
