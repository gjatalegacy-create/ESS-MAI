// SPDX-License-Identifier: Apache-2.0
// POC014-2. Incremental form of Bledar Gjata's POC014-1 evidence contract.
'use strict';
const schema = 'ESS-MAI/014-2/v1';
const counters = ['textEvaluations','failedMeasurements','invalidRecords','excludedRecords'];
const string = x => typeof x === 'string' && x.trim().length > 0;
const identity = x => string(x) && x === x.trim();
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
function ensure(ok, msg) { if (!ok) throw new TypeError(msg); }
function create(scope) {
  ensure(string(scope), 'invalid target scope');
  return {scope, masks: new Map(), textEvaluations:0, failedMeasurements:0,
          invalidRecords:0, excludedRecords:0};
}
// Stage changes so a failed count check cannot consume part of a batch.
function append(state, records) {
  ensure(Array.isArray(records), 'records must be an array');
  const change = create(state.scope);
  for (const r of records) {
    if (!object(r) || !string(r.scope)) { change.invalidRecords++; continue; }
    if (r.scope !== state.scope) { change.excludedRecords++; continue; }
    if (r.kind === 'text') { change.textEvaluations++; continue; }
    if (r.kind === 'failed-measurement') { change.failedMeasurements++; continue; }
    if (r.kind !== 'observation' || !identity(r.id) ||
        (r.outcome !== 'support' && r.outcome !== 'contradict')) {
      change.invalidRecords++; continue;
    }
    const bit = r.outcome === 'support' ? 1 : 2;
    change.masks.set(r.id, (change.masks.get(r.id) || 0) | bit);
  }
  for (const k of counters) {
    if (!Number.isSafeInteger(state[k] + change[k])) throw new RangeError('counter overflow');
  }
  for (const k of counters) state[k] += change[k];
  for (const [id, bits] of change.masks)
    state.masks.set(id, (state.masks.get(id) || 0) | bits);
  return state;
}
function report(state) {
  const {textEvaluations,failedMeasurements,invalidRecords,excludedRecords} = state;
  let supporting=0, contradicting=0, conflictingRecords=0;
  for (const m of state.masks.values()) {
    if (m === 1) supporting++;
    if (m === 2) contradicting++;
    if (m === 3) conflictingRecords++;
  }
  const distinctObservations = supporting + contradicting;
  const status = invalidRecords ? 'HOLD_INVALID_INPUT' :
    conflictingRecords || (supporting && contradicting) ? 'HOLD_CONFLICT' :
    contradicting ? 'COUNTEREVIDENCE_IN_FIXTURE' :
    supporting ? 'SUPPORT_IN_FIXTURE' : 'HOLD_MISSING_OBSERVATION';
  return {textEvaluations,failedMeasurements,distinctObservations,supporting,contradicting,
          conflictingRecords,invalidRecords,excludedRecords,status};
}
function snapshot(state) {
  const rows = [...state.masks].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
  return {schema, scope:state.scope, counts:counters.map(k=>state[k]), rows};
}
function restore(scope, data) {
  const s = create(scope);
  ensure(object(data) && Object.keys(data).length === 4 &&
         data.schema === schema && data.scope === scope, 'schema or scope mismatch');
  ensure(Array.isArray(data.counts) && data.counts.length === counters.length &&
         Array.isArray(data.rows), 'invalid checkpoint shape');
  counters.forEach((k,i)=>{
    const n = data.counts[i];
    ensure(Number.isSafeInteger(n) && n >= 0, 'invalid counter');
    s[k] = n;
  });
  let last = '';
  for (const row of data.rows) {
    ensure(Array.isArray(row) && row.length === 2 && identity(row[0]) && row[0] > last &&
           [1,2,3].includes(row[1]), 'invalid, duplicate or unordered identity row');
    last = row[0];
    s.masks.set(last, row[1]);
  }
  return s;
}
module.exports = {create, append, report, snapshot, restore};
