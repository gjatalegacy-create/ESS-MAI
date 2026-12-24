// SPDX-License-Identifier: Apache-2.0
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {tmpdir} = require('node:os');
const {examineV1} = require('../poc-014-1-scientific-evidence-separation/method');
const {create,append,report,snapshot,restore} = require('./method');
const scope = 'fixture/sample-A/revision-1/blue-beads';
const obs = (id, outcome='support') => ({scope,kind:'observation',id,outcome});
const a=obs('A'), b=obs('B'), na=obs('A','contradict'), nb=obs('B','contradict');
const text={scope,kind:'text'}, fail={scope,kind:'failed-measurement'};
const excluded={scope:'revision-2',kind:'unknown'};
const state = h => append(create(scope),h);
const ref = h => examineV1(scope,h);
const checkpoint = h => JSON.parse(JSON.stringify(snapshot(state(h))));
const after = (h,suffix) => report(append(restore(scope,checkpoint(h)),suffix));
const short = r => [r.supporting,r.contradicting,r.conflictingRecords];
const same = (x,y) => JSON.stringify(x) === JSON.stringify(y);
assert.deepEqual(ref([a]),ref([b]));
assert.deepEqual([after([a],[a]).distinctObservations,after([b],[a]).distinctObservations],[1,2]);
assert.deepEqual([short(after([a],[na])),short(after([b],[na]))],[[0,0,1],[1,1,0]]);
console.log('H1=[A+], H2=[B+]. All nine initial fields agree.');
console.log('Append A+ -> distinct 1 vs 2. Append A- instead -> (s,c,k) (0,0,1) vs (1,1,0).');

// Enumerate all assignments of signs to FOUR identities. Compare every pair,
// including the case where HOLD_INVALID_INPUT masks every status change.
const ids=['A','B','__proto__','constructor'];
function history(n) {
  const h=[];
  for (const id of ids) {
    if (n & 1) h.push(obs(id));
    if (n & 2) h.push(obs(id,'contradict'));
    n >>= 2;
  }
  return h;
}
const probes=ids.flatMap(id=>[obs(id),obs(id,'contradict')]);
let pairs=0, empty=0, one=0, transitions=0;
for (const prefix of [[],[null]]) {
  const histories=Array.from({length:256},(_,n)=>prefix.concat(history(n)));
  const outputs=histories.map(h=>{
    assert.deepEqual(report(state(h)),ref(h));
    assert.deepEqual(checkpoint(h),checkpoint(h.slice().reverse().concat(h.filter(x=>x!==null))));
    return [ref(h),...probes.map(r=>{
      const next=after(h,[r]);
      assert.deepEqual(next,ref(h.concat(r)));
      transitions++;
      return next;
    })];
  });
  for (let i=0;i<256;i++) for (let j=i+1;j<256;j++) {
    pairs++;
    if (!same(outputs[i][0],outputs[j][0])) { empty++; continue; }
    assert.ok(probes.some((_,k)=>!same(outputs[i][k+1],outputs[j][k+1])));
    one++;
  }
}
assert.equal(pairs,empty+one);
console.log(pairs+' assignment pairs in two strata. Empty suffix separated '+empty+
            ', one observation separated the remaining '+one+'.');
console.log(transitions+' one-step transitions matched the full POC014-1 report.');

// Lossy representations are actively challenged, even when status stays the same.
let lossy=0;
function refute(name,left,right,projection,suffix) {
  assert.deepEqual(projection(left),projection(right),name);
  assert.notDeepEqual(ref(left.concat(suffix)),ref(right.concat(suffix)),name);
  assert.deepEqual(after(left,suffix),ref(left.concat(suffix)));
  assert.deepEqual(after(right,suffix),ref(right.concat(suffix)));
  lossy++;
}
refute('report only',[a],[b],ref,[a]);
refute('IDs without signs',[a,nb],[na,b],h=>[ref(h),checkpoint(h).rows.map(r=>r[0])],[a]);
refute('drop conflicted IDs',[a,na],[b,nb],h=>[ref(h),checkpoint(h).rows.filter(r=>r[1]!==3)],[a]);
refute('status only',[a],[a,b],h=>ref(h).status,[]);
for (const [i,r] of [text,fail,null,excluded].entries())
  refute('drop counter '+i,[],[r],h=>{const x=checkpoint(h); x.counts.splice(i,1);return x;},[]);
console.log(lossy+' lossy projections refuted by explicit witnesses.');
for (const h of [
  [null,excluded,text,fail,a,b,na,na], [a,na,a,na,b,nb],
  [text,text,fail,fail,excluded,excluded,null,null],
  [obs('A'),obs('a'),obs('é'),obs('e\u0301'),obs('试验'),obs('😀'),obs(' A')],
  [undefined,{},[],5,'',true,{scope:'  '},{scope,kind:'unknown'},obs('','no')],
  [{...a,scope:' '+scope}, {...na,scope:scope+' '}, {scope,kind:'observation',id:'x',outcome:'?'}]
]) for(let i=0;i<=h.length;i++) assert.deepEqual(after(h.slice(0,i),h.slice(i)),ref(h));
const padded=' '+scope;
assert.deepEqual(report(append(create(padded),[a,{...a,scope:padded}])),
                 examineV1(padded,[a,{...a,scope:padded}]));
for(const v of [null,undefined,'',' ',[],{},true,0]) assert.throws(()=>create(v),TypeError);
for(const v of [null,undefined,'',{},true,0]) assert.throws(()=>append(create(scope),v),TypeError);
const base=checkpoint([a,b,text]);
const malformed=[null,[],{}, {...base,schema:'old'}, {...base,scope:'elsewhere'}, {...base,extra:1},
  ...[null,[],[0,0,0],[0,-1,0,0],[0,1.5,0,0],[0,'1',0,0],[0,2**53,0,0]].map(counts=>({...base,counts})),
  ...[null,[null],[['',1]],[['A ',1]],[['A',0]],[['A','1']],[['A',4]],[['A',1,2]],
      [['A',1],['A',2]],[['B',1],['A',1]]].map(rows=>({...base,rows}))];
for(const x of malformed) assert.throws(()=>restore(scope,x),TypeError);
const full=restore(scope,{...base,counts:[Number.MAX_SAFE_INTEGER,0,0,0]});
const before=snapshot(full);
assert.throws(()=>append(full,[na,fail,text]),RangeError);
assert.deepEqual(snapshot(full),before);
console.log(malformed.length+' malformed or mismatched checkpoints rejected. Counter overflow left state unchanged.');

// Actual file hand-off to a new Node process per example. No user files touched.
const dir=fs.mkdtempSync(path.join(tmpdir(),'ess014-2-'));
const file=path.join(dir,'checkpoint.json');
let restarts=0;
try {
  for (const [h,suffix] of [[[a],[a]],[[b],[a]],[[a],[na]],[[b],[na]],
                            [[a,na],[a]],[[null,fail,excluded,text],[b]]]) {
    fs.writeFileSync(file,JSON.stringify(checkpoint(h)));
    const raw=execFileSync(process.execPath,[path.join(__dirname,'resume.js'),file],
                          {input:JSON.stringify({scope,suffix}),encoding:'utf8'});
    assert.deepEqual(JSON.parse(raw),ref(h.concat(suffix)));
    restarts++;
  }
} finally {
  if (fs.existsSync(file)) fs.unlinkSync(file);
  fs.rmdirSync(dir);
}
console.log(restarts+' file hand-offs to fresh Node processes matched full replay.');
