// SPDX-License-Identifier: Apache-2.0
// POC014-1: bounded evidence-classification model; no external actions.
"use strict";
const categories = new Set(["text", "failed-measurement", "observation"]);
const outcomes = new Set(["support", "contradict"]);
const nonempty = x => typeof x === "string" && x.trim().length > 0;
function examineV1(scope, records) {
  if (!nonempty(scope) || !Array.isArray(records)) throw new TypeError("invalid experiment input");
  const groups = new Map();
  let textEvaluations = 0, failedMeasurements = 0, invalidRecords = 0, excludedRecords = 0;
  for (const record of records) {
    if (record === null || typeof record !== "object" || Array.isArray(record) || !nonempty(record.scope)) {
      invalidRecords++; continue;
    }
    if (record.scope !== scope) { excludedRecords++; continue; }
    if (!categories.has(record.kind)) { invalidRecords++; continue; }
    if (record.kind === "text") { textEvaluations++; continue; }
    if (record.kind === "failed-measurement") { failedMeasurements++; continue; }
    if (!nonempty(record.id) || record.id !== record.id.trim() || !outcomes.has(record.outcome)) {
      invalidRecords++; continue;
    }
    // Stable observation identities are supplied by the experiment. Not authentication.
    if (!groups.has(record.id)) groups.set(record.id, new Set());
    groups.get(record.id).add(record.outcome);
  }
  let supporting = 0, contradicting = 0, conflictingRecords = 0;
  for (const group of groups.values()) {
    if (group.size !== 1) conflictingRecords++;
    else if (group.has("support")) supporting++;
    else contradicting++;
  }
  const distinctObservations = supporting + contradicting;
  const status = invalidRecords ? "HOLD_INVALID_INPUT" :
    conflictingRecords || (supporting && contradicting) ? "HOLD_CONFLICT" :
    contradicting ? "COUNTEREVIDENCE_IN_FIXTURE" :
    supporting ? "SUPPORT_IN_FIXTURE" : "HOLD_MISSING_OBSERVATION";
  return {textEvaluations,failedMeasurements,distinctObservations,supporting,contradicting,
    conflictingRecords,invalidRecords,excludedRecords,status};
}
module.exports = {examineV1};
