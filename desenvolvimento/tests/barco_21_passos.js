"use strict";
const assert=require("assert"),M=require("../js/dobra_motor.js"),RB=require("../js/receitas_basicas.js"),B=require("../js/barco_21_mapa.js");
const v=B.validar(M,RB,.004),mapa=v.mapa;
assert.strictEqual(mapa.passos.length,21,"a sequência oficial precisa ter 21 passos");
assert.strictEqual(mapa.acoes,18,"a receita oficial tem 18 ações geométricas");
assert.deepStrictEqual(mapa.passos.filter(p=>p.inspecao).map(p=>p.numero),[6,13,15],"os três cartões 'fica assim' são inspeções sem movimento");
v.passos.forEach(p=>{
  assert.ok(p.finito,"passo "+p.passo+" gerou número inválido");
  assert.ok(p.repetivel,"passo "+p.passo+" não foi repetível");
  assert.ok(p.areaPreservada,"passo "+p.passo+" perdeu área de papel");
  assert.ok(p.regiaoMapeada,"passo "+p.passo+" ficou sem região móvel/fixa");
  assert.ok(p.eixoMapeado,"passo "+p.passo+" ficou sem eixo/pivô");
  assert.strictEqual(p.movimentoDetectado>1e-5,p.movimentoEsperado,"passo "+p.passo+" moveu/parou diferente do cartão oficial");
});
assert.ok(v.passos.slice(0,19).every(p=>p.aprovado),"passos 1–19 precisam passar individualmente");
assert.strictEqual(v.passos[19].aprovado,false,"passo 20 não pode ser declarado exato enquanto o forro salta");
assert.strictEqual(v.passos[20].aprovado,false,"passo 21 não pode ser declarado exato enquanto o fundo fica tampado");
console.log("barco_21_passos: 21 mapeados; 19 aprovados; 20–21 pendentes conhecidos");
console.log(JSON.stringify(v.passos.map(p=>({passo:p.passo,tipo:p.tipo,ok:p.aprovado,mov:p.movimentoDetectado,pendencia:p.pendencia})),null,2));
