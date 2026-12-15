// Node.js, sem dependências externas: node testes/popup_v1_regressao.js
"use strict";
const P=require("../js/popup180.js");
function assert(ok,msg){if(!ok)throw new Error(msg);}
const angles=Array.from({length:37},(_,i)=>i*5),book={largura:30,altura:50};
const result={modelos:0,quadros:0,poligonos:0,vertices:0,pares_colisao:0,modelos_abaixo:0,estresse:0,negativos_rejeitados:0,positivos_preservados:0};
for(const [name,model] of Object.entries(P.MODELOS)){
  const pcs=model.p();result.modelos++;
  for(const angle of angles){
    const g=P.poligonos3D(pcs,angle);result.quadros++;
    assert(!g.cena.erros.length,name+" "+angle+" articulação inválida");
    result.poligonos+=g.polis.length;
    for(const f of g.polis)for(const q of f.pts){result.vertices++;assert(q.every(Number.isFinite),name+" vértice inválido");}
  }
  const sample=angles.slice(1);
  if(pcs.length>1)result.pares_colisao+=P.cruzamentos(pcs,{angulos:sample}).length;
  if(P.abaixoDaPagina(pcs,{angulos:sample}).length)result.modelos_abaixo++;
}
const p=Object.values(P.MODELOS)[0].p()[0];
const bad=[q=>({...q,a:NaN}),q=>({...q,phi:Infinity}),q=>({...q,forma:[]}),q=>({...q,forma:[[0,0],[0,0],[0,0]]}),q=>({...q,forma:[[0,0],[1,1],[2,NaN]]}),q=>({...q,y0:NaN}),()=>null,q=>({...q,a:80,phi:10}),q=>({...q,pai:987654}),q=>({...q,pai:q.id})];
let seed=20261215;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
for(let i=0;i<1000;i++){
  const angle=rand()*180;
  if(i%2===0){
    const q=bad[(i/2)%bad.length](p);
    assert(P.conferir([q],book,{semCruzamento:true}).some(x=>x.grave),"falha não denunciada "+i);
    assert(P.poligonos3D([q],180).polis.length===0,"geometria inválida emitida "+i);
    result.negativos_rejeitados++;
  }else{
    const q={...p,y0:p.y0+(rand()-.5)*.2};
    const g=P.poligonos3D([q],angle);
    assert(!g.cena.erros.length&&g.polis.length>0,"falso positivo "+i);
    result.positivos_preservados++;
  }
  result.estresse++;
}
// Controle positivo: dois retângulos perpendiculares que realmente se atravessam.
const control=[{id:1,nome:"A"},{id:2,nome:"B"}];
const hit=P.cruzamentos(control,{angulos:[90],zonaCola:0,poligonos:()=>({polis:[{id:1,pts:[[2,-2,0],[6,-2,0],[6,2,0],[2,2,0]]},{id:2,pts:[[4,-1,-1],[4,1,-1],[4,1,1],[4,-1,1]]}]})});
assert(hit.length===1,"controle positivo de cruzamento não detectado");
result.controle_colisao=hit.length;
console.log(JSON.stringify(result,null,2));
