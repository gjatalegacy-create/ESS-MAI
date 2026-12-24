# SPDX-License-Identifier: Apache-2.0
"""POC014-3 finite eligibility oracle. Classify methods, not the bead claim.

This Python specification compares sets of labels, origins and signs directly.
It uses neither the JavaScript report fields nor the checkpoint algorithm.
"""
from collections import Counter
import itertools
import json
from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parent
CONTEXT = {
    "project": "ESS-MAI",
    "domain": "synthetic beads",
    "claim": "Sample A contains blue beads",
    "revision": "1",
    "conditions": "tray 1 / white light",
}


def scope(context):
    return json.dumps(list(context.values()), separators=(",", ":"))


LOCAL = scope(CONTEXT)
FOREIGN = scope({**CONTEXT, "revision": "2"})
METHODS = ("sum-summaries", "count-aliases", "promote-failure",
           "promote-text", "by-origin")


def observation(label, origin, outcome="support"):
    return dict(scope=LOCAL, kind="observation", id=label, origin=origin, outcome=outcome)


# ASCII fixtures follow fixtures.js, with explicit boundary cases.
POOL = (
    observation("A", "A"),
    observation("B", "B"),
    observation("A", "A", "contradict"),
    observation("B", "B", "contradict"),
    observation("copy of A", "A"),
    observation("copy of A", "A", "contradict"),
    observation("A", "B"),
    observation("A", "A", "unknown"),
    observation(" A", "A"),
    dict(scope=LOCAL, kind="observation", id="A", outcome="support"),
    dict(scope=LOCAL, kind="text", label="blue beads mentioned"),
    dict(scope=LOCAL, kind="failed-measurement", attempt="instrument-1",
         reason="sensor unavailable"),
    {**observation("A", "A", "contradict"), "scope": FOREIGN},
    dict(scope=FOREIGN, kind="observation", id={"toString": None}),
    dict(scope=LOCAL, kind="unknown"),
    None,
)


def token(value):
    return isinstance(value, str) and value != "" and value == value.strip()


def predictions(history, split):
    """Return one decision per method in METHODS order for a complete task."""
    hold = ["HOLD"] * len(METHODS)
    if any(not isinstance(r, dict) or not token(r.get("scope")) for r in history):
        return hold
    local = [(i, r) for i, r in enumerate(history) if r["scope"] == LOCAL]
    kinds = {r.get("kind") for _, r in local}
    if kinds - {"observation", "text", "failed-measurement"}:
        return hold
    obs = [(i, r) for i, r in local if r["kind"] == "observation"]
    if any(not token(r.get("id")) or not token(r.get("origin")) for _, r in obs):
        return hold
    signs = {r.get("outcome") for _, r in obs}
    if signs - {"support", "contradict"} or len(signs) > 1:
        return hold
    # A reporting label must refer to a single origin, including across a split.
    links = {(r["id"], r["origin"]) for _, r in obs}
    labels = {label for label, _ in links}
    if len(links) != len(labels):
        return hold
    left = {r["origin"] for i, r in obs if i < split}
    right = {r["origin"] for i, r in obs if i >= split}

    # On a valid single-sign history, these conditions precisely identify
    # double counting or invention. An empty observation set cannot earn K+.
    refuted = {
        "sum-summaries": bool(left & right),
        "count-aliases": len(labels) > len(left | right),
        "promote-failure": "failed-measurement" in kinds,
        "promote-text": "text" in kinds,
        "by-origin": False,
    }
    default = "K+" if obs else "HOLD"
    return ["K-" if refuted[name] else default for name in METHODS]


# Fixed local driver. The test cases arrive as JSON data, never as source.
DRIVER = r"""
"use strict";
const assert = require("node:assert/strict");
const {review} = require("./review.js");
const {task, scope} = require("./fixtures.js");
const input = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
assert.strictEqual(scope, input.scope);
const results = [];
for (const history of input.histories) {
  for (let i = 0; i <= history.length; ++i) {
    const decisions = input.methods.map(name => {
      try {
        return review(task(name, history.slice(0, i), history.slice(i))).kind;
      } catch (error) {
        console.error(JSON.stringify({history, split: i, name}));
        throw error;
      }
    });
    results.push(decisions);
  }
}
process.stdout.write(JSON.stringify(results));
"""


def main():
    if not __debug__:
        raise SystemExit("Run Python with assertions enabled (without -O or -OO).")
    histories = itertools.chain.from_iterable(
        itertools.product(POOL, repeat=n) for n in range(4)
    )
    count = splits = 0
    totals = {name: Counter() for name in METHODS}
    while True:
        batch = list(itertools.islice(histories, 512))
        if not batch:
            break
        payload = dict(scope=LOCAL, methods=METHODS, histories=batch)
        run = subprocess.run(["node", "-e", DRIVER], cwd=ROOT, check=True,
                             input=json.dumps(payload), text=True, stdout=subprocess.PIPE)
        decisions = json.loads(run.stdout)
        assert len(decisions) == sum(len(h) + 1 for h in batch)
        index = 0
        for history in batch:
            for split in range(len(history) + 1):
                expected = predictions(history, split)
                actual = decisions[index]
                assert actual == expected, (history, split, METHODS, expected, actual)
                for name, kind in zip(METHODS, actual):
                    totals[name][kind] += 1
                index += 1
        count += len(batch)
        splits += index
    assert (count, splits) == (4369, 17185)
    for name, counts in totals.items():
        assert counts["K+"] and counts["HOLD"]
        assert bool(counts["K-"]) == (name != "by-origin")
    combined = sum(totals.values(), Counter())
    checked = splits * len(METHODS)
    assert sum(combined.values()) == checked
    print(f"Python eligibility oracle: {count} histories, 16 fixtures, lengths 0..3.")
    print(f"All {checked} decisions matched across {splits} splits and 5 methods.")
    print(f"K+ {combined['K+']}, K- {combined['K-']}, HOLD {combined['HOLD']}.")
    print("Finite synthetic decisions only. No origin authentication or journal test.")


if __name__ == "__main__":
    main()
