'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas,AQ=require('../desenvolvimento/js/auditor_quadros.js');
const r=R.barquinho,es=M.estados(r,.004),s=r.passos[4];let n=0,cross=0,max=0,seam=0;
for(let i=0;i<=100;i++){let p=M.quadro(es[4],s,5,i/100,.004),a=M.auditarIntegridade(p,.004);assert.equal(a.invalidos,0);assert.equal(a.cruzamentos,0);max=Math.max(max,a.erroMax);seam=Math.max(seam,AQ.medir(p).corte_mm);n++}
assert(max<1e-8);assert(seam<=5.5);console.log({n,cross,max,seam,limite:'diagnóstico amostral; emenda ainda não é contínua'});
