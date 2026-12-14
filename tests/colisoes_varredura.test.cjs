'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas;
let frames=0,total=0;
for(const id of ['barquinho','bomba','prelim','tsuru','pipa','comecome','sanfona']){const r=R[id],es=M.estados(r,.004);for(let j=0;j<Math.min(r.passos.length,8);j++)for(const u of [0,.25,.5,.75,1]){const p=M.quadro(es[j],r.passos[j],j+1,u,.004);const n=M.auditarAtravessamentos(p,.004);assert(n>=0);total+=n;frames++;}}
assert.equal(frames,225);assert.equal(total,4,'regressão em relação ao gabarito anterior; quatro cruzamentos ainda pendentes');
const p=Array.from({length:600},(_,i)=>({pts:[[i*2,0,0,i*2,0],[i*2+1,0,0,i*2+1,0],[i*2,1,0,i*2,1]]}));assert.equal(M.auditarAtravessamentos(p,.004),0);
console.log({frames,total});
