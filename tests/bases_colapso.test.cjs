'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas,AQ=require('../desenvolvimento/js/auditor_quadros.js');
const out=[];
for(const id of ['bomba','balao','prelim','passaro','tsuru']){const r=R[id],es=M.estados(r,.004);let erro=0,costura=0,cruzamentos=0,foraTolerancia=0;
for(let i=0;i<=100;i++){const p=M.quadro(es[4],r.passos[4],5,i/100,.004),a=M.auditarIntegridade(p,.004);assert.equal(a.invalidos,0);assert.equal(a.cruzamentos,0);cruzamentos+=a.cruzamentos;foraTolerancia+=+(!a.ok);erro=Math.max(erro,a.erroMax);costura=Math.max(costura,AQ.medir(p).corte_mm);}
assert.equal(foraTolerancia,0,id);assert(erro<=0.00001);assert(costura<=3.6);out.push({id,quadros:101,cruzamentos,erro,costura,foraTolerancia});}
console.log(JSON.stringify(out,null,2));
