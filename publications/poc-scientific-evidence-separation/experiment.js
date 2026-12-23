// SPDX-License-Identifier: Apache-2.0
// Synthetic research evidence model. No product code, external effects or I/O.
const assert = { equal(actual, expected, label) { if (actual !== expected) throw new Error(`${label}: ${actual} !== ${expected}`); } };

function examine(claim, observations) {
  const matching = observations.filter(o => o.claim === claim);
  const experiments = new Map();
  let textEvaluations = 0, failedMeasurements = 0;
  for (const o of matching) {
    if (o.kind === "text") textEvaluations++;
    else if (o.kind === "failed-measurement") failedMeasurements++;
    else if (o.kind === "observation") {
      // The fixture declares the observation identity; it is not independently authenticated.
      if (!experiments.has(o.id)) experiments.set(o.id, new Set());
      experiments.get(o.id).add(o.outcome);
    }
  }
  const valid = [...experiments.values()].filter(s => s.size === 1);
  const supporting = valid.filter(s => s.has("support")).length;
  const contradicting = valid.filter(s => s.has("contradict")).length;
  return {textEvaluations, failedMeasurements, distinctObservations: valid.length,
    supporting, contradicting, conflictingRecords: experiments.size - valid.length,
    status: experiments.size !== valid.length || (supporting && contradicting) ? "HOLD_CONFLICT"
      : contradicting ? "COUNTEREVIDENCE_IN_FIXTURE"
      : supporting ? "SUPPORT_IN_FIXTURE" : "HOLD_MISSING_OBSERVATION"};
}
const claim = "sample A contains blue beads";
const text = {claim, kind:"text"};
const failure = {claim, kind:"failed-measurement"};
const support = {claim, kind:"observation", id:"trial-1", outcome:"support"};
const counter = {claim, kind:"observation", id:"trial-2", outcome:"contradict"};
const rows = [
  ["text-only", [text], "HOLD_MISSING_OBSERVATION", 0],
  ["repeated text", [text,text,text], "HOLD_MISSING_OBSERVATION", 0],
  ["failed measurement", [failure], "HOLD_MISSING_OBSERVATION", 0],
  ["unrelated observation", [{...support, claim:"sample B contains blue beads"}], "HOLD_MISSING_OBSERVATION", 0],
  ["declared support", [failure,support], "SUPPORT_IN_FIXTURE", 1],
  ["declared counterevidence", [failure,counter], "COUNTEREVIDENCE_IN_FIXTURE", 1],
  ["duplicate observation", [support,support], "SUPPORT_IN_FIXTURE", 1],
  ["opposing observations", [support,counter], "HOLD_CONFLICT", 2],
  ["conflicting same identity", [support,{...support,outcome:"contradict"}], "HOLD_CONFLICT", 0]
];
for (const [name, input, expected, count] of rows) {
  const result = examine(claim,input);
  assert.equal(result.status,expected,name);
  assert.equal(result.distinctObservations,count,name);
  assert.equal(result.failedMeasurements,input.filter(o=>o.claim===claim&&o.kind==="failed-measurement").length,name);
  console.log(JSON.stringify({case:name,...result}));
}
console.log("9/9 synthetic cases passed");
