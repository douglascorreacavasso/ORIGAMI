'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas;
let frames=0;
for(const id of ['bomba','prelim','barquinho']){const r=R[id],es=M.estados(r,.004),s=r.passos[4],poses=[];
for(let i=0;i<=100;i++){const p=M.quadro(es[4],s,5,i/100,.004);poses.push(JSON.stringify(p));assert(M.auditarIntegridade(p,.004).ok);frames++;}
for(let i=100;i>=0;i--){assert.equal(JSON.stringify(M.quadro(es[4],s,5,i/100,.004)),poses[i]);frames++;}
}
for(const c of Object.values(globalThis._cacheV))if(c.refinos)assert(c.refinos.size<=128);
console.log({frames,limite:'cache de parâmetros exatos; não altera placas'});
