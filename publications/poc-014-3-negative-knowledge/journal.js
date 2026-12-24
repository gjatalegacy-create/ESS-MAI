// SPDX-License-Identifier: Apache-2.0
// A deterministic append-only research journal. No hidden persistence.
'use strict';
const {createHash} = require('node:crypto');
const {isDeepStrictEqual:equal} = require('node:util');
const {contract,bind,review} = require('./review');
const schema='ESS-MAI/014-3/journal/v1';
const FIRST='EXPLICIT_FIRST_RUN';
function stable(x) {
  if (Array.isArray(x)) return x.map(stable);
  if (x && typeof x==='object')
    return Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])]));
  return x;
}
const encode=x=>JSON.stringify(stable(x));
const digest=x=>createHash('sha256').update(encode(x)).digest('hex');
function anchor(journal) {
  return {schema,count:journal.entries.length,sha256:digest(journal)};
}
const halted=(state,reason)=>({state,decision:'HOLD',reason,score:null,active:false});
function assemble(entries,task,followUp) {
  const parent=entries.at(-1)?.id ?? null;
  const key=digest({contract,task});
  const old=entries.find(e=>e.key===key);
  if (old) {
    if (!equal(old.task,task)) throw new Error('ambiguous key');
    return {old};
  }
  let incoming=null;
  if (followUp!==null) {
    const prior=entries.find(e=>e.id===followUp);
    if (!prior || !equal(prior.task.context,task.context)) throw new Error('unbound question');
    const before=prior.task.prefix.concat(prior.task.suffix);
    const now=task.prefix.concat(task.suffix);
    if (!equal(before,now.slice(0,before.length))) throw new Error('lost evidence');
    incoming={from:prior.id,question:prior.finding.question};
  }
  const finding=review(task);
  const body={sequence:entries.length+1,parent,key,incoming,task,finding};
  return {entry:{...body,id:digest(body)}};
}
function verify(journal,pin) {
  if (pin===FIRST && journal===null) return {entries:[]};
  if (pin===FIRST || !pin || typeof pin!=='object' || pin.schema!==schema ||
      !Number.isSafeInteger(pin.count) || pin.count<1 ||
      typeof pin.sha256!=='string' || !/^[a-f0-9]{64}$/.test(pin.sha256))
    return halted('NOT_READY','PIN_REQUIRED_OR_INCONSISTENT');
  if (journal===null) return halted('DEGRADED','REQUIRED_HISTORY_MISSING');
  try {
    if (!Array.isArray(journal.entries) || journal.schema!==schema ||
        !equal(journal,{schema,entries:journal.entries}) || !equal(pin,anchor(journal)))
      return halted('NOT_READY','RECEIPT_MISMATCH');
    // Recompute every proof and link from retained inputs, even when hashes agree.
    const rebuilt=[];
    for (const item of journal.entries) {
      const {entry}=assemble(rebuilt,item.task,item.incoming?.from ?? null);
      if (!entry || !equal(entry,item)) throw new Error('replay mismatch');
      rebuilt.push(entry);
    }
    return {entries:rebuilt};
  } catch {return halted('NOT_READY','REPLAY_FAILED');}
}
// Each call imports the independently retained receipt before considering a new task.
// Only an explicit FIRST with null history can create a new journal.
function cycle({journal,pin,task,followUp=null}) {
  const checked=verify(journal,pin);
  if (!checked.entries) return checked;
  try {
    const clean=JSON.parse(encode(task));
    if (!equal(task,clean)) throw new Error('plain JSON required');
    bind(clean);
    const entries=checked.entries;
    const {old,entry}=assemble(entries,clean,followUp);
    if (old) {
      if (followUp!==null) throw new Error('duplicate cannot create a new link');
      const blocked=old.finding.kind==='K-';
      return {state:'READY',active:true,decision:blocked?'BLOCK':
              old.finding.kind==='K+'?'ALREADY_CHECKED':'HOLD',
              score:blocked?0:null,reason:'EXACT_REPLAY',evidence:old.id,
              finding:old.finding,journal,pin};
    }
    const next={schema,entries:entries.concat(entry)};
    return {state:entries.length?'READY':'FIRST',active:true,decision:entry.finding.kind,
            score:null,reason:entry.finding.reason,evidence:entry.id,
            finding:entry.finding,journal:next,pin:anchor(next)};
  } catch {return halted('REFUSED','UNBOUND_TASK_OR_FOLLOW_UP');}
}
module.exports={FIRST,anchor,cycle,verify,digest};
