// Regressão do motor V18 com dependências geométricas simuladas; não é homologação de contato físico.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let calls=0,received,valid=true;
const F={metric:()=>({ok:valid})},C={staticContact:()=>({ok:true})},V={step(S,P,U,m,o){calls++;received=o.acceleration;return {accepted:true,P,velocities:U};}};
const ctx={module:{exports:{}},require:p=>p.includes('v08')?F:p.includes('v09')?C:V};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../js/barco_folha_v18.js'),'utf8'),ctx);
const {manipulate}=ctx.module.exports,S={uv:[[0,0]],report:{ok:true}},P=[[0,0,0]],U=[[0,0,0]];
assert(manipulate(S,P,U,[{vertex:0,target:[1,0,0]}]).accepted);assert.equal(received[0][0],2);
assert.throws(()=>manipulate(S,P,[[NaN,0,0]]));assert.throws(()=>manipulate(S,P,[]));assert.throws(()=>manipulate(S,[[Infinity,0,0]],U));assert.throws(()=>manipulate(S,P,U,[{vertex:0,target:[,0,0]}]));
let before=calls,r=manipulate(S,P,U,[{vertex:0,target:[Number.MAX_VALUE,0,0]}]);assert.equal(r.reason,'nonfinite_acceleration');assert.equal(calls,before);assert.notEqual(r.P[0],P[0]);assert.notEqual(r.velocities[0],U[0]);
valid=false;assert.equal(manipulate(S,P,U).reason,'initial_state_invalid');assert.equal(calls,before);valid=true;
assert(manipulate(S,[[-Number.MAX_VALUE,0,0]],U,[{vertex:0,target:[Number.MAX_VALUE,0,0]}],{stiffness:0}).accepted);
assert(manipulate(S,P,[[Number.MAX_VALUE,Number.MAX_VALUE,Number.MAX_VALUE]],[],{damping:1,maxAcceleration:2}).accepted);assert(Math.abs(Math.hypot(...received[0])-2)<1e-12);
console.log('V18 numeric regression passed (mock geometry).');
