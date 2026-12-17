'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const A=require('../../js/origami_v02'), C=require('../../js/folha_v09'), O=require('../../js/mascaras_contato_v1'), I=require('./contato_incremental.cjs');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'dados/mascaras_fixadas_v15.js'),'utf8'),ctx);
const models=ctx.window.MASCARAS_FIXADAS_V15;assert.equal(models.length,36);
let pairs=0,checkpoints=0;
for(const {id,mesh} of models){const before=JSON.stringify(mesh),old=O.inspect(mesh,{maxPairs:10000000});let s=I.create(mesh,{audit:A.audit,featureDistance:C.featureDistance},{engineId:'historical-real'}),q;
do{q=s.step(137,5000);if(!q.complete){s=I.create(mesh,{audit:A.audit,featureDistance:C.featureDistance},{engineId:'historical-real'},JSON.parse(JSON.stringify(s.snapshot())));checkpoints++;}}while(!q.complete);
for(const k of ['status','tested','counts','total','flaggedFaces','uncertain'])assert.equal(JSON.stringify(q[k]),JSON.stringify(old[k]),id+' '+k);
assert.equal(JSON.stringify(mesh),before,id+' modified');pairs+=q.tested??0;}
assert.equal(pairs,39124);assert.equal(checkpoints,272);
console.log(JSON.stringify({models:36,pairs,checkpoints,scope:'real historical masks; parity with existing static proximity auditor; no physical certification'},null,2));
