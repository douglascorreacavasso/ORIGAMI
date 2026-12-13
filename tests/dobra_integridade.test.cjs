'use strict';
const assert=require('node:assert/strict'),M=require('../js/dobra_motor.js'),R=require('../js/receitas_basicas.js').receitas;
const out=[];
for(const id of ["barquinho","comecome","sanfona","bomba","prelim","pipa","v04_livro","v04_portas","v04_carteira"]){const r=R[id],es=M.estados(r,.004);let frames=0,invalidos=0,erroMax=0,cruzamentos=0,naoAuditados=0,aprovados=0;
for(let j=0;j<Math.min(r.passos.length,5);j++)for(const u of [0,.125,.25,.5,.75,.875,1]){const m=M.auditarIntegridade(M.quadro(es[j],r.passos[j],j+1,u,.004),.004);frames++;invalidos+=m.invalidos;erroMax=Math.max(erroMax,m.erroMax);if(m.cruzamentos<0)naoAuditados++;else cruzamentos+=m.cruzamentos;if(m.ok)aprovados++;}
assert.equal(invalidos,0,id);out.push({id,frames,erroMax,cruzamentos,naoAuditados,aprovados});}
console.log(JSON.stringify(out,null,2));
