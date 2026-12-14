'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas;
let frames=0,faixas=0;
for(const id of ['barquinho','bomba','prelim']){const r=R[id],es=M.estados(r,.004);for(let i=0;i<=20;i++){const p=M.quadro(es[4],r.passos[4],5,i/20,.004),snapshot=JSON.stringify(p),a=M.auditarPontes(M.pontes(p));assert(a.ok,id+' '+i);assert.equal(JSON.stringify(p),snapshot);faixas+=a.faixas;frames++;}}
console.log({frames,faixas,limite:'apenas faixas auxiliares, sem garantia de continuidade física'});
