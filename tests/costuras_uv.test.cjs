'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas;
const p=[{pts:[[0,0,0,0,0],[2,0,0,2,0],[2,1,0,2,1],[0,1,0,0,1]]},{virada:true,pts:[[0,0,.002,0,0],[1,0,.002,1,0],[1,0,1,1,-1],[0,0,1,0,-1]]},{virada:true,pts:[[1,0,.002,1,0],[2,0,.002,2,0],[2,0,1,2,-1],[1,0,1,1,-1]]}];
const original=JSON.stringify(p),a=M.auditarCosturas(p);
assert.equal(a.segmentos,3);assert.equal(a.abertas,2);assert(Math.abs(a.aberturaMax-.002)<1e-12);assert.equal(M.pontes(p).length,14);assert.equal(JSON.stringify(p),original);
for(const id of ['barquinho','bomba','prelim']){const r=R[id],es=M.estados(r,.004);for(let i=0;i<=20;i++){const q=M.quadro(es[4],r.passos[4],5,i/20,.004),old=JSON.stringify(q);const d=M.auditarCosturas(q);assert(Number.isFinite(d.aberturaMax));M.pontes(q);assert.equal(JSON.stringify(q),old);assert.equal(M.auditarIntegridade(q,.004).cruzamentos,0);}}
console.log('63 quadros reais e junção T: diagnóstico e ponte visual sem modificar placas');
