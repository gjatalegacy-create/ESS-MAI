// SPDX-License-Identifier: Apache-2.0
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const vm = require("node:vm");
const originalPath = process.argv[2] || path.join(__dirname,"../poc-scientific-evidence-separation/experiment.js");
const source = fs.readFileSync(originalPath,"utf8");
const sha = crypto.createHash("sha256").update(source).digest("hex");
assert.equal(sha,"48cba8c5491555d96859dc012748a3d0de3594db8f66fe4ada0ab51c1663569c","POC014 source identity");
const oldLog = [];
const context = {console:{log: x=>oldLog.push(x)}};
vm.runInNewContext(source,context);
const oldResults = oldLog.join("\n")+"\n";
assert.equal(crypto.createHash("sha256").update(oldResults).digest("hex"),"f156bccc1cbdeeaab06f5950e414119fda1e0a60c9250b72216f5b911823e5d3");
const previous = vm.runInNewContext("examine",context);
const {examineV1} = require("./method");
const oldClaim = "sample A contains blue beads";
const scope = "fixture/sample-A/revision-1/blue-beads";
const text = {scope,kind:"text"};
const failed = {scope,kind:"failed-measurement"};
const yes = {scope,kind:"observation",id:"trial-1",outcome:"support"};
const no = {scope,kind:"observation",id:"trial-2",outcome:"contradict"};
const other = {...no,scope:"fixture/sample-A/revision-2/blue-beads"};
const malformed = {...yes,id:""};
const unsupported = {...no,outcome:"unknown"};
const old = records => previous(oldClaim, records.map(({scope,...o})=>({...o,claim:oldClaim})));
const counterexamples = [
  ["C01: missing ID accepted", [{...yes,id:undefined}], r=>r.status==="SUPPORT_IN_FIXTURE", "HOLD_INVALID_INPUT"],
  ["C02: empty ID accepted", [malformed], r=>r.status==="SUPPORT_IN_FIXTURE", "HOLD_INVALID_INPUT"],
  ["C03: invalid outcome counted", [unsupported], r=>r.distinctObservations===1&&r.supporting+r.contradicting===0, "HOLD_INVALID_INPUT"],
  ["C04: unsupported kind silently ignored", [{...failed,kind:"unknown"},yes], r=>r.status==="SUPPORT_IN_FIXTURE","HOLD_INVALID_INPUT"],
  ["C05: scope conflation (revision not represented)", [yes,other],r=>r.status==="HOLD_CONFLICT","SUPPORT_IN_FIXTURE"],
  ["C06: invalid outcome coexists with support", [unsupported,yes],r=>r.status==="SUPPORT_IN_FIXTURE"&&r.distinctObservations===2,"HOLD_INVALID_INPUT"]
];
console.log("POC014: 9/9; pinned result SHA-256 reproduced");
for(const [name,input,witness,status] of counterexamples) {
  const before=old(input), after=examineV1(scope,input);
  assert.ok(witness(before),name);
  assert.equal(after.status,status,name);
  assert.equal(after.distinctObservations,after.supporting+after.contradicting,name);
  console.log(JSON.stringify({name,before,after}));
}
// Limits intentionally remain: identity labels are trusted and cannot prove independence.
const reidentified=[yes,{...yes,id:"trial-9"}];
assert.equal(examineV1(scope,reidentified).distinctObservations,2);
console.log("OPEN: a copied observation with a new declared identity remains two observations in the fixture; independence not demonstrated.");
// Full expected fields, not merely status. Expectations are declared separately.
const row=(t,f,s,c,k,i,e,status)=>({textEvaluations:t,failedMeasurements:f,distinctObservations:s+c,supporting:s,contradicting:c,conflictingRecords:k,invalidRecords:i,excludedRecords:e,status});
const H="HOLD_MISSING_OBSERVATION",S="SUPPORT_IN_FIXTURE",N="COUNTEREVIDENCE_IN_FIXTURE",C="HOLD_CONFLICT",I="HOLD_INVALID_INPUT";
const checks=[
 [[],row(0,0,0,0,0,0,0,H)],
 [[text,text,text],row(3,0,0,0,0,0,0,H)],
 [[failed],row(0,1,0,0,0,0,0,H)],
 [[failed,yes],row(0,1,1,0,0,0,0,S)],
 [[failed,no],row(0,1,0,1,0,0,0,N)],
 [[yes,yes],row(0,0,1,0,0,0,0,S)],
 [[yes,no],row(0,0,1,1,0,0,0,C)],
 [[yes,{...yes,outcome:"contradict"}],row(0,0,0,0,1,0,0,C)],
 [[yes,other],row(0,0,1,0,0,0,1,S)],
 [[other],row(0,0,0,0,0,0,1,H)],
 [[malformed,yes],row(0,0,1,0,0,1,0,I)],
 [[unsupported],row(0,0,0,0,0,1,0,I)],
 [[null,text],row(1,0,0,0,0,1,0,I)],
 [[{...yes,id:" trial-1 "}],row(0,0,0,0,0,1,0,I)],
 [[{...yes,scope:undefined}],row(0,0,0,0,0,1,0,I)],
 [[{...failed,kind:"unknown"},no],row(0,0,0,1,0,1,0,I)],
 [[failed,yes,yes,no,other,unsupported,text],row(1,1,1,1,0,1,1,I)]
];
for (const [input,expected] of checks) assert.deepEqual(examineV1(scope,input),expected);
assert.throws(()=>examineV1("",[]),TypeError);
assert.throws(()=>examineV1(scope,null),TypeError);
console.log("19/19 successor checks passed (17 full-field comparisons, 2 invalid-input checks).");
// Mutation audit: falsify the initial suite with selected corruptions, not a security test.
const mutations = [
 ["text count", 'if (o.kind === "text") textEvaluations++;','if (o.kind === "text") textEvaluations += 0;'],
 ["support count", "supporting, contradicting, conflictingRecords:", "supporting: 0, contradicting, conflictingRecords:"],
 ["counter count", "supporting, contradicting, conflictingRecords:", "supporting, contradicting: 0, conflictingRecords:"],
 ["conflict count", "conflictingRecords: experiments.size - valid.length","conflictingRecords: 0"],
 ["scope", "observations.filter(o => o.claim === claim)", "observations"],
 ["failure classification",'else if (o.kind === "failed-measurement") failedMeasurements++;','else if (o.kind === "failed-measurement") { failedMeasurements++; experiments.set("failure",new Set(["contradict"])); }'],
 ["duplicate count","distinctObservations: valid.length",'distinctObservations: matching.filter(o=>o.kind==="observation").length']
];
let killed=0;
for(const [name,before,after] of mutations) {
  assert.ok(source.includes(before),name);
  let rejected=false;
  try {vm.runInNewContext(source.replace(before,after),{console:{log:()=>{}}});} catch(e) {assert.equal(e.name,"Error");rejected=true;}
  killed+=Number(rejected);
  console.log("POC014 mutation "+name+": "+(rejected?"detected":"survived"));
}
assert.equal(killed,3);
console.log("POC014 mutation score: 3/7 detected; 4 survived.");
// Regression suite for corresponding successor output/accounting mutations.
const successor=fs.readFileSync(path.join(__dirname,"method.js"),"utf8");
const changes=[
 ["text count","textEvaluations++; continue;","textEvaluations += 0; continue;"],
 ["support count","distinctObservations,supporting,contradicting,","distinctObservations,supporting: 0,contradicting,"],
 ["counter count","distinctObservations,supporting,contradicting,","distinctObservations,supporting,contradicting: 0,"],
 ["conflict count","conflictingRecords,invalidRecords,excludedRecords,status};","conflictingRecords:0,invalidRecords,excludedRecords,status};"],
 ["scope","if (record.scope !== scope)","if (false)"],
 ["failure classification","failedMeasurements++; continue;","failedMeasurements++; groups.set('failed',new Set(['contradict'])); continue;"],
 ["duplicate count","const distinctObservations = supporting + contradicting;","const distinctObservations = records.filter(r=>r?.kind==='observation').length;"],
 ["invalid ID absent","!nonempty(record.id) || record.id !== record.id.trim() ||","false ||"],
 ["invalid outcome","|| !outcomes.has(record.outcome)","|| false"],
 ["invalid priority",'const status = invalidRecords ? "HOLD_INVALID_INPUT" :','const status = false ? "HOLD_INVALID_INPUT" :']
];
let killedNew=0;
for(const [name,before,after] of changes){
  assert.ok(successor.includes(before),name);
  const mod={exports:{}};
  vm.runInNewContext(successor.replace(before,after),{module:mod});
  let caught=false;
  for(const [input,expected] of checks){
    try {assert.deepEqual(JSON.parse(JSON.stringify(mod.exports.examineV1(scope,input))),expected);}
    catch {caught=true;break;}
  }
  killedNew+=Number(caught);
  console.log("POC014-1 mutation "+name+": "+(caught?"detected":"survived"));
}
assert.equal(killedNew,changes.length);
console.log("POC014-1 mutation score: 10/10 selected mutations detected; no universal coverage claim.");
// New boundary probes target JSON scalar/shape cases left out of the finite pool.
let boundary=0;
for(const id of [null,false,0,1,[],{},""," "," a","a ","\t","\n"]) {
  assert.deepEqual(examineV1(scope,[{...yes,id}]),row(0,0,0,0,0,1,0,I)); boundary++;
}
for(const outcome of [null,false,0,[],{},"","SUPPORT","contradict "]) {
  assert.deepEqual(examineV1(scope,[{...yes,outcome}]),row(0,0,0,0,0,1,0,I)); boundary++;
}
for(const scopeValue of [null,false,0,[],{},"","  "]) {
  assert.deepEqual(examineV1(scope,[{...yes,scope:scopeValue}]),row(0,0,0,0,0,1,0,I)); boundary++;
}
for(const item of [null,1,true,"record",[]]) {
  assert.deepEqual(examineV1(scope,[item]),row(0,0,0,0,0,1,0,I)); boundary++;
}
assert.equal(boundary,32);
console.log("32/32 additional JSON boundary probes passed.");
