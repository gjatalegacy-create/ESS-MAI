# SPDX-License-Identifier: Apache-2.0
"""Independent finite-domain oracle for a synthetic research classification.
No private code, network, external actions, or truth inference.
"""
import itertools
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SCOPE = "fixture/sample-A/revision-1/blue-beads"
def record(kind, **args):
    return {"scope": SCOPE, "kind": kind, **args}

# Deliberately includes invalid, duplicate, conflicting, and other-scope inputs.
pool = [
    record("text"),
    record("failed-measurement"),
    record("observation", id="a", outcome="support"),
    record("observation", id="b", outcome="contradict"),
    record("observation", id="a", outcome="contradict"),
    {"scope": "fixture/sample-A/revision-2/blue-beads", "kind": "observation", "id": "b", "outcome": "contradict"},
    record("observation", id="", outcome="support"),
    record("observation", id="c", outcome="unknown"),
    record("unknown"),
    None,
]

def oracle(seq):
    """Relational specification: classify rows first, then compare distinct sets."""
    text = sum(isinstance(r, dict) and r.get("scope") == SCOPE and r.get("kind") == "text" for r in seq)
    failure = sum(isinstance(r, dict) and r.get("scope") == SCOPE and r.get("kind") == "failed-measurement" for r in seq)
    excluded = sum(isinstance(r, dict) and isinstance(r.get("scope"), str) and bool(r["scope"].strip()) and r["scope"] != SCOPE for r in seq)
    relation = [
        (r["id"], r["outcome"]) for r in seq
        if isinstance(r, dict) and r.get("scope") == SCOPE and r.get("kind") == "observation"
        and isinstance(r.get("id"), str) and bool(r["id"].strip()) and r["id"] == r["id"].strip()
        and r.get("outcome") in ("support", "contradict")
    ]
    invalid = len(seq) - text - failure - excluded - len(relation)
    positive = {identity for identity, outcome in relation if outcome == "support"}
    negative = {identity for identity, outcome in relation if outcome == "contradict"}
    conflict = positive & negative
    supporting = len(positive - negative)
    contradicting = len(negative - positive)
    if invalid:
        status = "HOLD_INVALID_INPUT"
    elif conflict or (supporting and contradicting):
        status = "HOLD_CONFLICT"
    elif contradicting:
        status = "COUNTEREVIDENCE_IN_FIXTURE"
    elif supporting:
        status = "SUPPORT_IN_FIXTURE"
    else:
        status = "HOLD_MISSING_OBSERVATION"
    return dict(textEvaluations=text, failedMeasurements=failure,
                distinctObservations=supporting+contradicting, supporting=supporting,
                contradicting=contradicting, conflictingRecords=len(conflict),
                invalidRecords=invalid, excludedRecords=excluded,status=status)

# 1+10+100+1000+10000 = 11111 ordered sequences, lengths 0..4.
cases = [list(seq) for size in range(5) for seq in itertools.product(pool, repeat=size)]
script = """
const fs=require('node:fs');
const {examineV1}=require('./method.js');
const {scope,cases}=JSON.parse(fs.readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify(cases.map(xs=>examineV1(scope,xs))));
"""
run = subprocess.run(["node", "-e", script], cwd=ROOT, input=json.dumps({"scope":SCOPE,"cases":cases}), text=True, capture_output=True, check=True)
observed = json.loads(run.stdout)
assert len(observed) == len(cases)
results_by_key = {}
for inputs, result in zip(cases, observed):
    expected = oracle(inputs)
    assert result == expected, (inputs, result, expected)
    results_by_key[json.dumps(inputs,sort_keys=True)] = result
for inputs, result in zip(cases, observed):
    assert results_by_key[json.dumps(list(reversed(inputs)),sort_keys=True)] == result
print(f"Independent Python oracle: {len(cases)}/{len(cases)} full-field matches.")
print(f"Order reversal: {len(cases)}/{len(cases)} matching outcomes.")
print("Finite synthetic domain only; not a proof over arbitrary data or native AIG-C.")
