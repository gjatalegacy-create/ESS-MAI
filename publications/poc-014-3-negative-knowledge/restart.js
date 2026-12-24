// SPDX-License-Identifier: Apache-2.0
'use strict';
// Re-entry in a fresh process. Caller supplies the pin independently via stdin.
const fs=require('node:fs');
const {cycle}=require('./journal');
let input;
try {input=JSON.parse(fs.readFileSync(0,'utf8'));}
catch {input=null;}
const {pin,task}=input || {};
let journal;
try {
  journal=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
} catch (e) {
  if (e.code==='ENOENT') journal=null;
  else journal={unreadable:true};
}
const {decision,state,active,score,evidence}=cycle({journal,pin,task});
process.stdout.write(JSON.stringify({decision,state,active,score,evidence}));
