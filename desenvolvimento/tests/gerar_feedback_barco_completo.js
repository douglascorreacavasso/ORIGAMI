"use strict";
const fs=require("fs"),path=require("path");
const M=require("../js/dobra_motor.js"),RB=require("../js/receitas_basicas.js");
const B=require("../js/barco_21_mapa.js"),AQ=require("../js/auditor_quadros.js");
const OUT=path.join(__dirname,"saida","barco_21_passos"),gap=.004;
fs.mkdirSync(OUT,{recursive:true});

function esc(s){return String(s||"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function projetar(v){return [v[0]-v[1],(v[0]+v[1])*.48-v[2]*1.8];}
function svg(faces,titulo){
  let polys=[],xs=[],ys=[];
  faces.forEach((f,i)=>{let q=(f.pts||[]).map(v=>projetar(v));q.forEach(v=>{xs.push(v[0]);ys.push(v[1]);});polys.push({q,i});});
  let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),W=900,H=570,pad=42;
  let k=Math.min((W-2*pad)/Math.max(.001,x1-x0),(H-2*pad)/Math.max(.001,y1-y0));
  let P=v=>[(pad+(v[0]-x0)*k).toFixed(1),(H-pad-(v[1]-y0)*k).toFixed(1)].join(",");
  let body=polys.map(o=>`<polygon points="${o.q.map(P).join(" ")}" fill="${o.i%2?'#e9dfcc':'#f8f3e8'}" stroke="#665f56" stroke-width="1.2"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#20262d"/><g>${body}</g><text x="24" y="32" fill="#f5f2ea" font-family="Segoe UI,sans-serif" font-size="20" font-weight="700">${esc(titulo)}</text></svg>`;
}

const valid=B.validar(M,RB,gap),mapa=valid.mapa,r=mapa.receita,e=mapa.estados;
let anterior=null,linhas=[],cards=[];
mapa.passos.forEach((meta,i)=>{
  let n=i+1,quadro=M.quadro(e[i],r.passos[i],n,1,gap),aud=AQ.auditarPasso(M,r,e,n,21,gap,anterior,"barquinho");
  anterior=aud.antes;
  let a=aud.res,contratoOk=valid.passos[i].aprovado;
  let fisicaOk=a.esticar_max_pct<=8&&a.corte_max_mm<=3&&a.atravessa_max===0&&!meta.pendencia;
  let problemas=[];
  if(a.esticar_max_pct>8)problemas.push(`papel estica ${a.esticar_max_pct}% (limite 8%)`);
  if(a.corte_max_mm>3)problemas.push(`mesmo ponto da malha separa ${a.corte_max_mm} mm (limite 3 mm)`);
  if(a.atravessa_max>0)problemas.push(`${a.atravessa_max} interseções entre faces`);
  if(meta.pendencia)problemas.push(meta.pendencia);
  let arquivo=`passo_${String(n).padStart(2,"0")}.svg`;
  fs.writeFileSync(path.join(OUT,arquivo),svg(quadro,`Barquinho · passo ${n}`));
  let item={passo:n,texto:meta.texto,tipo:meta.tipoNome,contratoAprovado:contratoOk,malhaFisicaAprovada:fisicaOk,inspecao:meta.inspecao,pendencia:problemas.join("; "),
    esticar:a.esticar_max_pct,corte:a.corte_max_mm,atravessa:a.atravessa_max,salto:a.salto_max_mm,
    fundo:a.fundo_tampado_fim_pct,imagem:arquivo};
  linhas.push(item);
  let classe=fisicaOk?"ok":"pend";
  cards.push(`<article class="${classe}"><img src="${arquivo}" alt="Malha do passo ${n}"><div><h2>Passo ${n} · ${esc(meta.tipoNome)}</h2><p>${esc(meta.texto)}</p><dl><dt>Contrato geométrico</dt><dd>${contratoOk?'aprovado':'pendente'}</dd><dt>Malha física</dt><dd>${fisicaOk?'aprovada':'corrigir'}</dd><dt>Esticar máx.</dt><dd>${a.esticar_max_pct}%</dd><dt>Corte máx.</dt><dd>${a.corte_max_mm} mm</dd><dt>Atravessa</dt><dd>${a.atravessa_max}</dd><dt>Salto máx.</dt><dd>${a.salto_max_mm} mm</dd>${a.fundo_tampado_fim_pct===undefined?'':`<dt>Fundo tampado</dt><dd>${a.fundo_tampado_fim_pct}%</dd>`}</dl><p class="estado">${fisicaOk?'✅ Malha física aprovada':'🟡 Corrigir: '+esc(problemas.join('; '))}</p></div></article>`);
});
let fisicos=linhas.filter(x=>x.malhaFisicaAprovada).length;
fs.writeFileSync(path.join(OUT,"auditoria.json"),JSON.stringify({geradoEm:new Date().toISOString(),limites:{esticar_pct:8,corte_mm:3,atravessa:0},resumo:{total:21,contratoAprovado:valid.aprovados,contratoPendente:valid.pendentes,malhaFisicaAprovada:fisicos,malhaFisicaPendente:21-fisicos},passos:linhas},null,2));
let html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Barquinho — 21 passos da malha</title><style>body{margin:0;background:#1c2127;color:#f3f1eb;font:16px/1.5 Segoe UI,sans-serif}main{max-width:1180px;margin:auto;padding:24px}header{background:#29313a;border-radius:16px;padding:20px;margin-bottom:20px}article{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,.75fr);gap:18px;background:#29313a;border:2px solid #63826b;border-radius:14px;padding:14px;margin:18px 0}article.pend{border-color:#b58b49}img{width:100%;border-radius:10px;background:#20262d}h1,h2{margin:.2em 0}dl{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}dt{color:#bdc7d0}dd{margin:0;font-weight:700}.estado{padding:10px;border-radius:8px;background:#20262d}@media(max-width:760px){article{grid-template-columns:1fr}main{padding:12px}}</style></head><body><main><header><h1>Barquinho — malha de cada um dos 21 passos</h1><p>Gerado pelo mesmo motor usado pelo site. O contrato geométrico aprova ${valid.aprovados}/21; a auditoria física aprova ${fisicos}/21. Os estados são separados para não ocultar cortes, estiramento ou interseções. Cada cartão mostra a malha final e 21 quadros auditados.</p></header>${cards.join("\n")}</main></body></html>`;
fs.writeFileSync(path.join(OUT,"feedback_barco_21_passos.html"),html);
let md=["# Barquinho — auditoria dos 21 passos da malha","",`Contrato geométrico: **${valid.aprovados}/21 aprovado(s)**. Malha física: **${fisicos}/21 aprovada(s)**.`,"","Critérios físicos: estiramento ≤ 8%, separação do mesmo ponto da malha ≤ 3 mm e nenhuma interseção entre faces.","","| Passo | Tipo | Esticar | Corte | Atravessa | Contrato | Malha física |","|---:|---|---:|---:|---:|---|---|"];
linhas.forEach(x=>md.push(`| ${x.passo} | ${x.tipo} | ${x.esticar}% | ${x.corte} mm | ${x.atravessa} | ${x.contratoAprovado?'aprovado':'pendente'} | ${x.malhaFisicaAprovada?'aprovada':'corrigir'} |`));
md.push("","## Pendências físicas",...linhas.filter(x=>!x.malhaFisicaAprovada).map(x=>`- **Passo ${x.passo}:** ${x.pendencia}`));
fs.writeFileSync(path.join(OUT,"FEEDBACK_BARCO_21_PASSOS.md"),md.join("\n"));
console.log(`gerados 21 SVGs; contrato ${valid.aprovados}/21; malha física ${fisicos}/21; saída ${OUT}`);
