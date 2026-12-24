// SPDX-License-Identifier: Apache-2.0
// POC014-3. Synthetic roles, one process. See SOURCES.md for the public lineage.
'use strict';
const {isDeepStrictEqual: equal} = require('node:util');
const {examineV1: batch} = require('../poc-014-1-scientific-evidence-separation/method');
const {create,append,report,snapshot,restore} = require('../poc-014-2-historical-state/method');
const contract='ESS-MAI/014-3/full-report/by-declared-origin/v1';
const hypotheses = Object.freeze({
  'sum-summaries':'Adding the two aggregate reports gives the exact continuation.',
  'count-aliases':'Each distinct reporting label represents a distinct observation.',
  'promote-failure':'Each failed measurement supplies a contradicting observation.',
  'promote-text':'Each text evaluation supplies a supporting observation.',
  'by-origin':'Retaining both signs per declared origin reproduces the full report.'
});
const questions = {
  'sum-summaries':'Which identities and signs cross the split? Recompute with the retained origin state.',
  'count-aliases':'Which labels refer to the same declared origin? Group those labels and retest.',
  'promote-failure':'Which measurement produced an observation? Retain failed attempts separately and retest.',
  'promote-text':'Which observation was actually made? Retain text as process evidence and retest.',
  'by-origin':'Which report field diverged? Suspend this implementation and inspect the witness.'
};
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const token = x => typeof x === 'string' && x.length > 0 && x.trim() === x;
function exact(o, keys) {
  return object(o) && Object.keys(o).length === keys.length && keys.every(k=>Object.hasOwn(o,k));
}
const contextKeys=['project','domain','claim','revision','conditions'];
function scopeOf(context) {
  if (!exact(context,contextKeys) || !contextKeys.every(k=>token(context[k])))
    throw new TypeError('unbound experiment');
  return JSON.stringify(contextKeys.map(k=>context[k]));
}
// LIGHT. Bind a closed experiment. Unknown items yield an explicit gap.
function bind(task) {
  if (!exact(task,['context','candidate','prefix','suffix']) ||
      !Array.isArray(task.prefix) || !Array.isArray(task.suffix))
    throw new TypeError('incomplete task');
  const scope=scopeOf(task.context);
  const c=task.candidate;
  if (!exact(c,['name','revision']) || !token(c.name) ||
      !Object.hasOwn(hypotheses,c.name) || !token(c.revision))
    throw new TypeError('unbound candidate');
  return scope;
}
function normalize(task,scope) {
  const origins = new Map();
  let gap=false;
  function row(r) {
    if (!object(r) || r.scope !== scope || r.kind !== 'observation') return r;
    if (!token(r.id) || !['support','contradict'].includes(r.outcome)) return null;
    if (!token(r.origin) || (origins.has(r.id) && origins.get(r.id)!==r.origin)) {
      gap=true;
      return null;
    }
    origins.set(r.id,r.origin);
    return {...r,id:r.origin};
  }
  const left=task.prefix.map(row), right=task.suffix.map(row);
  return {left,right,gap};
}
function resume(scope, left, right) {
  const start=append(create(scope),left);
  const boundary=JSON.parse(JSON.stringify(snapshot(start)));
  return {boundary, result:report(append(restore(scope,boundary),right))};
}
function sum(u,v) {
  const out={};
  for (const k of Object.keys(u)) if(k!=='status') out[k]=u[k]+v[k];
  out.status=out.invalidRecords ? 'HOLD_INVALID_INPUT' :
    out.conflictingRecords || (out.supporting && out.contradicting) ? 'HOLD_CONFLICT' :
    out.contradicting ? 'COUNTEREVIDENCE_IN_FIXTURE' :
    out.supporting ? 'SUPPORT_IN_FIXTURE' : 'HOLD_MISSING_OBSERVATION';
  return out;
}
// The candidate constructs two sets over the retained fixture. It shares
// normalization with the checkers but calls neither classification function.
function byOrigin(scope,rows) {
  const local=rows.filter(r=>r.scope===scope);
  const positive=new Set(), negative=new Set();
  for (const r of local) if(r.kind==='observation')
    (r.outcome==='support'?positive:negative).add(r.id);
  const k=[...positive].filter(id=>negative.has(id)).length;
  const s=positive.size-k, c=negative.size-k;
  return {textEvaluations:local.filter(r=>r.kind==='text').length,
    failedMeasurements:local.filter(r=>r.kind==='failed-measurement').length,
    distinctObservations:s+c,supporting:s,contradicting:c,conflictingRecords:k,
    invalidRecords:0,excludedRecords:rows.length-local.length,
    status:k || (s && c) ? 'HOLD_CONFLICT' : c ? 'COUNTEREVIDENCE_IN_FIXTURE' :
           s ? 'SUPPORT_IN_FIXTURE' : 'HOLD_MISSING_OBSERVATION'};
}
// QUANTUM. These deliberately testable alternatives never write knowledge.
function propose(task,scope,left,right) {
  const name=task.candidate.name;
  if (name==='sum-summaries') return sum(batch(scope,left),batch(scope,right));
  if (name==='count-aliases') return batch(scope,task.prefix.concat(task.suffix));
  if (name==='by-origin') return byOrigin(scope,left.concat(right));
  const failed=name==='promote-failure';
  const kind=failed ? 'failed-measurement' : 'text';
  const rows=left.concat(right);
  const invented=rows.flatMap((r,i)=>r?.scope===scope && r.kind===kind ?
    [{scope,kind:'observation',id:'invented/'+i,outcome:failed?'contradict':'support'}] : []);
  const actual=rows.map(r=>r?.scope===scope && r.kind==='observation' ? {...r,id:'actual/'+r.id} : r);
  return batch(scope,actual.concat(invented));
}
const fields=['textEvaluations','failedMeasurements','distinctObservations','supporting',
  'contradicting','conflictingRecords','invalidRecords','excludedRecords'];
function validReport(r) {
  if (!exact(r,fields.concat('status')) ||
      !fields.every(k=>Number.isSafeInteger(r[k]) && r[k]>=0) ||
      r.distinctObservations!==r.supporting+r.contradicting) return false;
  const status=r.invalidRecords?'HOLD_INVALID_INPUT':
    r.conflictingRecords || (r.supporting && r.contradicting) ? 'HOLD_CONFLICT' :
    r.contradicting?'COUNTEREVIDENCE_IN_FIXTURE':
    r.supporting?'SUPPORT_IN_FIXTURE':'HOLD_MISSING_OBSERVATION';
  return status===r.status;
}
// Closed decision table, tested separately for disagreement and missing proof.
// The two bits compare algorithms on shared fixtures. They are not new observations.
function adjudicate(role, a, b, proof) {
  if (role!=='SHADOW' || !validReport(a) || !equal(a,b) ||
      !exact(proof,['prediction','reference','bits','differences']) || !validReport(proof.prediction) ||
      a.invalidRecords || a.status==='HOLD_CONFLICT' ||
      (!a.distinctObservations && (!a.textEvaluations && !a.failedMeasurements ||
                                  !proof.prediction.distinctObservations)))
    return 'HOLD';
  if (!equal(a,proof.reference) || !equal(proof.bits,
      [Number(equal(proof.prediction,a)),Number(equal(proof.prediction,b))])) return 'HOLD';
  const errors=Object.keys(a).filter(k=>a[k]!==proof.prediction[k]).sort();
  if (!equal(errors,proof.differences)) return 'HOLD';
  if (proof.bits[0]===0 && proof.bits[1]===0 && errors.length>0) return 'K-';
  if (proof.bits[0]===1 && proof.bits[1]===1 && errors.length===0) return 'K+';
  return 'HOLD';
}
const missing='Which in-scope observation with a declared origin would answer the question?';
// SHADOW. Only this end-to-end review is used by the journal. Proof is derived
// locally, never imported as an instruction to write or as a supplied verdict.
function review(task) {
  const scope=bind(task);
  const {left,right,gap}=normalize(task,scope);
  const reference=batch(scope,left.concat(right));
  const {boundary,result}=resume(scope,left,right);
  const name=task.candidate.name;
  const base={contract,scope,hypothesis:hypotheses[name],boundary,reference};
  function hold(reason,next) {return {...base,kind:'HOLD',reason,question:next,proof:null};}
  if (!equal(reference,result)) return hold('CHECKERS_DISAGREE','Which field differs between batch and resumed review?');
  if (gap) return hold('PROVENANCE_GAP','Supply a consistent reporting label to origin mapping.');
  if (reference.invalidRecords) return hold('INVALID_INPUT','Which input needs a documented correction in a new case?');
  if (reference.status==='HOLD_CONFLICT')
    return hold('CONFLICT','Investigate conflicting origins or signs. Preserve the conflicting history.');
  const promotion = (name==='promote-failure' && reference.failedMeasurements>0) ||
                    (name==='promote-text' && reference.textEvaluations>0);
  // With no observations, only an explicit type violation can refute a method.
  if (!reference.distinctObservations && !promotion) return hold('NO_OBSERVATION',missing);
  const prediction=propose(task,scope,left,right);
  const proof={prediction,reference,bits:[Number(equal(prediction,reference)),Number(equal(prediction,result))],
               differences:Object.keys(reference).filter(k=>reference[k]!==prediction[k]).sort()};
  const kind=adjudicate('SHADOW',reference,result,proof);
  if (kind==='HOLD') return hold('INSUFFICIENT_PROOF','Reproduce both checks with the same contract.');
  const question=kind==='K-' ? questions[name] : 'Which distinct boundary case should challenge this route next?';
  return {...base,kind,reason:kind==='K-'?'COUNTEREXAMPLE':'FIXTURE_MATCH',question,proof};
}
module.exports={contract,scopeOf,bind,review,adjudicate};
