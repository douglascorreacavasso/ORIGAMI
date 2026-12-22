const assert=require('node:assert/strict'),S=require('./mascara-contorno.js');
function fixture(p,w=20,h=20,base=[250,250,250,255],fg=[75,50,20,255]){
 const data=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)data.set(p(x,y)?fg:base,(x+y*w)*4);
 return {data,width:w,height:h};
}
const frame=(x,y)=>x>=3&&x<17&&y>=3&&y<17&&!(x>=7&&x<13&&y>=7&&y<13);
const sample=S.segmentar(fixture(frame));
assert.deepEqual(sample.contornos.map(c=>c.tipo),['externo','furo']);
assert.equal(sample.edges.length,8); assert.equal(sample.nodes.length,8);
assert.deepEqual(sample.contours.map(c=>c.signedAreaPx),[196,-36]);
assert.equal(sample.mask.reduce((a,b)=>a+b,0),160);
assert.equal(sample.confidence.manualReview,true);
assert.deepEqual(sample.contornos,S.segmentar(fixture(frame)).contornos);
assert.equal(S.segmentar(fixture(()=>false)).confianca,0);
assert.equal(S.segmentar(fixture(frame,20,20,[0,0,0,0])).source,'alpha');
let disconnected=S.segmentar(fixture((x,y)=>(x>=2&&x<6&&y>=2&&y<6)||(x>=6&&x<10&&y>=6&&y<10)));
assert.equal(disconnected.contornos.filter(r=>r.tipo==='externo').length,2);
assert.throws(()=>S.segmentar({width:2,height:1,data:[]}),RangeError);
assert.throws(()=>S.segmentar(fixture(frame),{foregroundMask:[1]}),RangeError);
const explicit=new Uint8Array(400).map((_,i)=>+frame(i%20,Math.floor(i/20)));
assert.equal(S.segmentar(fixture(()=>false),{foregroundMask:explicit}).contornos.length,2);
let clipped=S.segmentar(fixture((x,y)=>x<8&&y>4&&y<16));
assert(clipped.avisos.some(x=>x.includes('borda')));
console.log('13 verificações sintéticas passaram: áreas orientadas, furo, grafo, vazio, alpha, componentes diagonais, entradas inválidas, máscara fornecida, recorte e determinismo.');
