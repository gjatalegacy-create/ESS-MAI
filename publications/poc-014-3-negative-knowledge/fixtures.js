// SPDX-License-Identifier: Apache-2.0
'use strict';
const {scopeOf}=require('./review');
const context={project:'ESS-MAI',domain:'synthetic beads',claim:'Sample A contains blue beads',
               revision:'1',conditions:'tray 1 / white light'};
const scope=scopeOf(context);
const observation=(id, origin=id, outcome='support')=>({scope,kind:'observation',id,origin,outcome});
const a=observation('A'), b=observation('B'), na=observation('A','A','contradict');
const copy=observation('copy of A','A');
const failure={scope,kind:'failed-measurement',attempt:'instrument-1',reason:'sensor unavailable'};
const text={scope,kind:'text',label:'blue beads mentioned'};
function task(name,prefix,suffix,revision='1') {
  return {context,candidate:{name,revision},prefix,suffix};
}
function rescope(t, delta) {
  const context={...t.context,...delta};
  const next=scopeOf(context);
  const previous=scopeOf(t.context);
  const move=r=>r?.scope===previous?{...r,scope:next}:r;
  return {...t,context,prefix:t.prefix.map(move),suffix:t.suffix.map(move)};
}
module.exports={context,scope,observation,a,b,na,copy,failure,text,task,rescope};
