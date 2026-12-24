// SPDX-License-Identifier: Apache-2.0
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {tmpdir}=require('node:os');
const {execFileSync}=require('node:child_process');
const {cycle,FIRST,anchor,verify,digest}=require('./journal');
const {adjudicate}=require('./review');
const {scope,observation,a,b,na,copy,failure,text,task,rescope}=require('./fixtures');
const first=task=>cycle({pin:FIRST,journal:null,task});
const next=(last,task,followUp=null)=>cycle({pin:last.pin,journal:last.journal,task,followUp});
const clone=x=>JSON.parse(JSON.stringify(x));
const sum='sum-summaries', origin='by-origin';
const h1=task(sum,[a],[a]), h2=task(sum,[b],[a]);
const fixed=task(origin,[a],[a],'2');
const pass=first(h2);
const fail=next(pass,h1);
const replay=next(fail,h1);
const repaired=next(fail,fixed,fail.evidence);
assert.equal(pass.decision,'K+');
assert.equal(fail.decision,'K-');
assert.equal(fail.finding.reference.status,'SUPPORT_IN_FIXTURE');
assert.equal(fail.finding.reference.distinctObservations,1);
assert.equal(fail.finding.proof.prediction.distinctObservations,2);
assert.deepEqual(fail.finding.proof.differences,['distinctObservations','supporting']);
assert.deepEqual(fail.finding.proof.bits,[0,0]);
assert.deepEqual(replay.pin,fail.pin);
assert.equal(replay.score,0);
assert.equal(replay.decision,'BLOCK');
assert.equal(replay.evidence,fail.evidence);
assert.equal(first(h1).decision,'K-'); // no history means fresh evaluation
assert.equal(repaired.decision,'K+');
assert.deepEqual(repaired.finding.proof.bits,[1,1]);
assert.deepEqual(repaired.journal.entries.slice(0,2),fail.journal.entries);
assert.deepEqual(repaired.journal.entries[2].incoming,
                 {from:fail.evidence,question:fail.finding.question});
assert.equal(next(repaired,h1).decision,'BLOCK');
assert.equal(next(repaired,h2).decision,'ALREADY_CHECKED');
assert.equal(next(repaired,fixed).pin.count,3);
assert.equal(next(repaired,{...h1,candidate:{name:sum,revision:'2'}}).decision,'K-');
assert.equal(next(repaired,task(sum,[],[a,a])).decision,'K+');
assert.equal(next(repaired,task(sum,[a],[{...a,extra:true}])).decision,'K-');
assert.equal(next(repaired,task(sum,[a],[{...a,outcome:'contradict'}])).decision,'HOLD');
for(const delta of [{project:'another'},{domain:'another'},{claim:'another'},
                    {revision:'2'},{conditions:'tray 2 / white light'}]) {
  const changed=rescope(h1,delta);
  const retest=next(repaired,changed);
  assert.equal(retest.decision,'K-');
  assert.equal(retest.pin.count,4);
  assert.notEqual(retest.evidence,fail.evidence);
  assert.equal(next(retest,changed).decision,'BLOCK');
  assert.equal(next(retest,h1).decision,'BLOCK');
  assert.equal(next(repaired,changed,fail.evidence).state,'REFUSED');
}
assert.equal(first(rescope(rescope(h1,{revision:'2'}),{revision:'3'})).decision,'K-');
const permuted={suffix:h1.suffix,candidate:h1.candidate,prefix:h1.prefix,context:h1.context};
assert.equal(next(repaired,permuted).decision,'BLOCK');
console.log('Aggregate route on B+,A+ matched (K+). On A+,A+ it predicted 2 instead of 1 (K-).');
console.log('Verified repeat blocked at 0. By-origin follow-up matched (K+). Earlier K- still active.');
console.log('Changed project, domain, claim, revision, conditions, split, metadata or candidate revision triggered review.');

// A method may be refuted while the proposition stays open.
const processOnly=task(origin,[failure],[text]);
const gap=first(processOnly);
assert.equal(gap.decision,'HOLD');
assert.equal(gap.finding.reason,'NO_OBSERVATION');
assert.equal(next(gap,processOnly).score,null);
assert.equal(next(gap,processOnly).pin.count,1);
for(const [route,attempt] of [['promote-failure',failure],['promote-text',text]]) {
  const r=first(task(route,[attempt],[]));
  assert.equal(r.decision,'K-');
  assert.equal(r.finding.reference.status,'HOLD_MISSING_OBSERVATION');
  assert.equal(r.finding.reference.distinctObservations,0);
  assert.equal(r.finding.proof.prediction.distinctObservations,1);
  assert.equal(next(r,task(origin,[attempt],[]),r.evidence).decision,'HOLD');
}
const fresh=next(gap,task(origin,[failure,text],[na]),gap.evidence);
assert.equal(fresh.decision,'K+');
assert.equal(fresh.finding.reference.status,'COUNTEREVIDENCE_IN_FIXTURE');
assert.equal(fresh.finding.reference.failedMeasurements,1);
assert.equal(fresh.journal.entries[0].finding.kind,'HOLD');
assert.equal(fresh.journal.entries[1].incoming.from,gap.evidence);
const cases=[
  [[],[],'NO_OBSERVATION'], [[text],[text],'NO_OBSERVATION'],
  [[failure],[failure],'NO_OBSERVATION'], [[a],[na],'CONFLICT'],
  [[a],[observation('B','B','contradict')],'CONFLICT'],
  [[a],[{...copy,outcome:'contradict'}],'CONFLICT'],
  [[a],[{...a,origin:'B'}],'PROVENANCE_GAP'],
  [[a],[{...a,origin:' '}],'PROVENANCE_GAP'],
  [[a],[{scope,kind:'observation',id:'x',outcome:'support'}],'PROVENANCE_GAP'],
  [[a],[{...b,outcome:'unknown'}],'INVALID_INPUT'],
  [[a],[{scope,kind:'unknown'}],'INVALID_INPUT'],
  [[a],[null],'INVALID_INPUT'], [[a],[{...a,id:''}],'INVALID_INPUT'],
  [[{...a,scope:'other'}],[],'NO_OBSERVATION']
];
for(const [l,r,reason] of cases) {
  const result=first(task(origin,l,r));
  assert.equal(result.decision,'HOLD');
  assert.equal(result.finding.reason,reason);
  assert.equal(result.finding.proof,null);
  assert.equal(result.score,null);
}
const alias=first(task('count-aliases',[a],[copy]));
assert.equal(alias.decision,'K-');
assert.equal(alias.finding.proof.prediction.distinctObservations,2);
assert.equal(alias.finding.reference.distinctObservations,1);
assert.equal(first(task(origin,[a],[copy])).decision,'K+');
assert.equal(first(task(origin,[a],[{...copy,origin:'renamed'}])).finding.reference.distinctObservations,2);
const foreign={scope:'another',kind:'observation',id:{toString:null}};
assert.equal(first(task('promote-text',[foreign],[a])).decision,'K+');
assert.equal(first(task(origin,[foreign],[a])).finding.reference.excludedRecords,1);
console.log(cases.length+' HOLD controls. Process-only evidence stays unresolved. False promotion rules refuted.');
console.log('Declared aliases collapsed. A changed origin still passes as distinct. Physical independence remains open.');
console.log('New contradicting evidence retained the earlier failed attempt. Method K+ and claim counterevidence coexist.');

// No caller-supplied verdict can write knowledge. Probe the internal agreement checks separately.
const {reference:ref,proof:p}=fail.finding;
const judge=(proof,role='SHADOW',other=ref)=>adjudicate(role,ref,other,proof);
const refused=[
  judge(null), judge(p,'QUANTUM'), judge(p,'LIGHT'), judge(p,'SHADOW',pass.finding.reference),
  judge({...p,bits:[1,0]}),judge({...p,bits:[0,1]}),judge({...p,bits:[1,1]}),
  judge({...p,bits:[0,2]}),judge({...p,differences:[]}),judge({...p,reference:{}}),
  judge({...p,prediction:{}}),judge({...p,prediction:{...p.prediction,supporting:-1}}),
  adjudicate('SHADOW',{},{},{reference:{},prediction:{},bits:[1,1],differences:[]})
];
assert.ok(refused.every(x=>x==='HOLD'));
assert.equal(judge(p),'K-');
assert.equal(first({...h1,kind:'K+'}).state,'REFUSED');
assert.equal(first({...h1,candidate:{name:'unknown',revision:'1'}}).state,'REFUSED');
assert.equal(first({...h1,context:{...h1.context,conditions:''}}).state,'REFUSED');
assert.equal(next(fail,fixed,'missing').state,'REFUSED');
assert.equal(next(fail,task(origin,[a],[]),fail.evidence).state,'REFUSED');
assert.equal(next(fail,h1,fail.evidence).state,'REFUSED');
console.log(refused.length+' incomplete, inconsistent or unauthorized adjudications held. Unbound follow-ups refused.');

// Anchored history. Recompute a forged entry ID and outer receipt in the
// consistency tests so that semantic replay, not just digest comparison, is exercised.
function inactive(r,state) {
  assert.equal(r.state,state);
  assert.equal(r.score,null);
  assert.equal(r.decision,'HOLD');
  assert.equal(r.active,false);
  assert.equal(r.journal,undefined);
}
inactive(cycle({pin:fail.pin,journal:null,task:h1}),'DEGRADED');
for(const [pin,journal] of [[undefined,null],[undefined,fail.journal],[FIRST,fail.journal],
    [fail.pin,pass.journal],[pass.pin,fail.journal],[fail.pin,{}],[{...fail.pin,count:1},fail.journal],
    [{...fail.pin,schema:'old'},fail.journal],[fail.pin,{...fail.journal,schema:'old'}],
    [{...fail.pin,sha256:{toString:null}},fail.journal]])
  inactive(cycle({pin,journal,task:h1}),'NOT_READY');
let corrupt=0;
for(const change of [
  e=>e.finding.kind='K-', e=>e.finding.proof.bits=[0,0],
  e=>e.finding.proof.differences=['supporting'], e=>e.finding.boundary.rows=[],
  e=>e.finding.reference.supporting=100, e=>e.parent=null,
  e=>e.incoming.question='unrelated', e=>e.incoming.from='missing',
  e=>e.sequence=8, e=>e.task.context.revision='other', e=>e.key='bad'
]) {
  const journal=clone(repaired.journal);
  const entry=journal.entries.at(-1);
  change(entry);
  const {id,...body}=entry;
  entry.id=digest(body);
  inactive(cycle({journal,pin:repaired.pin,task:h1}),'NOT_READY');
  const r=cycle({journal,pin:anchor(journal),task:h1});
  inactive(r,'NOT_READY');
  assert.equal(r.reason,'REPLAY_FAILED');
  corrupt++;
}
assert.equal(verify(repaired.journal,repaired.pin).entries.length,3);
console.log(corrupt+' inconsistent histories rejected under original receipt and after recomputing entry and journal digests.');

// Fresh processes import from disk. Pin arrives separately on stdin.
const folder=fs.mkdtempSync(path.join(tmpdir(),'ess014-3-'));
const file=path.join(folder,'journal.json');
function restart(raw=JSON.stringify({task:h1,pin:fail.pin})) {
  return JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'restart.js'),file],
                                 {input:raw,encoding:'utf8'}));
}
try {
  inactive(restart(),'DEGRADED');
  fs.writeFileSync(file,'{');
  inactive(restart(),'NOT_READY');
  fs.writeFileSync(file,JSON.stringify(pass.journal));
  inactive(restart(),'NOT_READY');
  fs.writeFileSync(file,JSON.stringify({...fail.journal,schema:'old'}));
  inactive(restart(),'NOT_READY');
  fs.writeFileSync(file,JSON.stringify(fail.journal));
  inactive(restart('{'),'NOT_READY');
  assert.deepEqual(restart(),{decision:'BLOCK',state:'READY',active:true,score:0,evidence:fail.evidence});
  assert.equal(restart(JSON.stringify({pin:fail.pin,task:fixed})).decision,'K+');
} finally {
  if(fs.existsSync(file)) fs.unlinkSync(file);
  fs.rmdirSync(folder);
}
console.log('7 fresh-process checks. Missing, unreadable, stale, downgraded or unpinned history held without score.');
console.log('Restoration blocked the exact failed task at 0. Revised route admitted for review.');
// Keep a reproducible, readable evidence trail available without running the code.
if(process.argv.includes('--trace')) {
  const traces={continuation:{pin:repaired.pin,journal:repaired.journal,
                              replay:{decision:replay.decision,score:replay.score,evidence:replay.evidence}},
                measurement:{pin:fresh.pin,journal:fresh.journal}};
  for(const t of Object.values(traces)) assert.ok(verify(clone(t.journal),clone(t.pin)).entries);
  console.log(JSON.stringify(traces,null,2));
}
