'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const P=require('../js/popup180.js'),book={largura:20,altura:28};
const piece=(bad)=>({id:1,nome:'V',pai:null,y0:0,a:45,phi:80,aE:45,aD:45,phiE:bad?30:80,phiD:80,forma:[[0,-1],[4,-1],[4,1],[0,1]],cor:1});
assert(P.conferir([piece(true)],book,{semCruzamento:true}).some(a=>a.corrige==='cinematica'&&a.angulo===0));
assert(!P.conferir([piece(false)],book,{semCruzamento:true}).some(a=>a.corrige==='cinematica'));
let poses=0,polygons=0;
for(const [id,model] of Object.entries(P.MODELOS)){
 const ps=model.p();
 assert(!P.conferir(ps,book,{semCruzamento:true}).some(a=>a.corrige==='cinematica'),id);
 for(const th of [...Array.from({length:61},(_,i)=>3*i),...Array.from({length:60},(_,i)=>177-3*i)]){
  const c=P.resolverCena(ps,th);poses++;
  assert.equal(c.erros.length,0,id);assert(Object.values(c.V).every(v=>v.ok),id);
  if([0,90,180].includes(th))for(const q of P.poligonos3D(ps,th).polis){polygons++;assert(q.pts.every(v=>v.every(Number.isFinite)),id);}
 }
 assert(!/NaN|Infinity/.test(P.moldeSVG180(ps,book)),id);
 const opts={angulos:[0,30,60,90,120,150,180]};
 assert.equal(P.cruzamentos(ps,opts).length,0,id);
 assert.equal(P.abaixoDaPagina(ps,opts).length,0,id);
}
console.log(JSON.stringify({models:Object.keys(P.MODELOS).length,poses,polygons}));
