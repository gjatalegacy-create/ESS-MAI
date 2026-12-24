# SPDX-License-Identifier: Apache-2.0
"""Check POC014-2 against the relational specification of POC014-1.

The alphabet and set-based reference below are adapted from
../poc-014-1-scientific-evidence-separation/independent_check.py (ESS-MAI).
Only the synthetic ASCII fixtures below are in this comparison.
"""
import itertools
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
SCOPE = "fixture/sample-A/revision-1/blue-beads"


def record(kind, **fields):
    return {"scope": SCOPE, "kind": kind, **fields}


POOL = (
    record("text"),
    record("failed-measurement"),
    record("observation", id="a", outcome="support"),
    record("observation", id="b", outcome="contradict"),
    record("observation", id="a", outcome="contradict"),
    record("observation", scope="fixture/sample-A/revision-2/blue-beads",
           id="b", outcome="contradict"),
    record("observation", id="", outcome="support"),
    record("observation", id="c", outcome="unknown"),
    record("unknown"),
    None,
)


def oracle(history):
    """Recompute from the full history without using any incremental state."""
    scoped = [r for r in history if isinstance(r, dict)
              and isinstance(r.get("scope"), str) and r["scope"].strip()]
    local = [r for r in scoped if r["scope"] == SCOPE]
    excluded = len(scoped) - len(local)
    text = sum(r.get("kind") == "text" for r in local)
    failed = sum(r.get("kind") == "failed-measurement" for r in local)
    rows = [(r["id"], r["outcome"]) for r in local
            if r.get("kind") == "observation" and isinstance(r.get("id"), str)
            and r["id"] and r["id"] == r["id"].strip()
            and r.get("outcome") in ("support", "contradict")]
    invalid = len(history) - excluded - text - failed - len(rows)
    positive = {key for key, outcome in rows if outcome == "support"}
    negative = {key for key, outcome in rows if outcome == "contradict"}
    conflicts = len(positive & negative)
    supporting = len(positive - negative)
    contradicting = len(negative - positive)
    if invalid:
        status = "HOLD_INVALID_INPUT"
    elif conflicts or (supporting and contradicting):
        status = "HOLD_CONFLICT"
    elif contradicting:
        status = "COUNTEREVIDENCE_IN_FIXTURE"
    elif supporting:
        status = "SUPPORT_IN_FIXTURE"
    else:
        status = "HOLD_MISSING_OBSERVATION"
    return dict(textEvaluations=text, failedMeasurements=failed,
                distinctObservations=len(positive ^ negative),
                supporting=supporting, contradicting=contradicting,
                conflictingRecords=conflicts, invalidRecords=invalid,
                excludedRecords=excluded, status=status)


# Fixed driver. All records and expected results arrive as JSON data on stdin.
DRIVER = r"""
"use strict";
const assert = require("node:assert/strict");
const {create, append, report, snapshot, restore} = require("./method.js");
const {scope, cases} = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
let splits = 0;
for (const [history, expected] of cases) {
  for (let i = 0; i <= history.length; ++i) {
    try {
      const live = create(scope);
      append(live, history.slice(0, i));
      assert.deepStrictEqual(report(live), expected[i]);
      const checkpoint = JSON.parse(JSON.stringify(snapshot(live)));
      const resumed = restore(scope, checkpoint);
      assert.deepStrictEqual(report(resumed), expected[i]);
      for (const state of [live, resumed]) {
        append(state, history.slice(i));
        assert.deepStrictEqual(report(state), expected[history.length]);
      }
      ++splits;
    } catch (error) {
      console.error(JSON.stringify({history, split: i}));
      throw error;
    }
  }
}
process.stdout.write(JSON.stringify([cases.length, splits]));
"""


def main():
    if not __debug__:
        raise SystemExit("Run Python with assertions enabled (without -O or -OO).")
    sequences = itertools.chain.from_iterable(
        itertools.product(POOL, repeat=n) for n in range(5)
    )
    histories = splits = 0
    while True:
        batch = list(itertools.islice(sequences, 512))
        if not batch:
            break
        cases = [(h, [oracle(h[:i]) for i in range(len(h) + 1)]) for h in batch]
        run = subprocess.run(
            ["node", "-e", DRIVER], cwd=ROOT, check=True, text=True,
            input=json.dumps({"scope": SCOPE, "cases": cases}),
            stdout=subprocess.PIPE,
        )
        count, checked = json.loads(run.stdout)
        assert count == len(batch) and checked == sum(len(h) + 1 for h in batch)
        histories += count
        splits += checked
    assert (histories, splits) == (11111, 54321)
    print(f"Python oracle: {histories} ordered histories, 10 fixtures, lengths 0..4.")
    print(f"All {splits} splits matched every field before and after JSON restore "
          "and after continuation on both paths.")
    print("Finite synthetic domain only. No durable restart or provenance test.")


if __name__ == "__main__":
    main()
