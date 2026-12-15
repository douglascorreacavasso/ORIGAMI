const fs=require('node:fs'),assert=require('node:assert/strict');
const c=fs.readFileSync(process.argv[2]||'index.html','utf8'),a=c.indexOf('var O=window.oficina',c.indexOf('/* js/popup3d.js */')),b=c.indexOf('function ligarDegrau(',a);
assert(a>=0&&b>a);
const m=new Function('window',c.slice(a,b)+';return {st,MODELOS,px,quadro,F,colisoes};')({oficina:{}});
let frames=0,maxError=0;function check(){for(let g=0;g<=180;g++)for(const th of [g,180-g]){const t=th*Math.PI/180;for(let i=0;i<m.st.pecas.length;i++){const p=m.st.pecas[i],fn=m.F(i,t),a=fn(0,0,p.x),b=fn(p.d,0,p.x),d=fn(0,p.h,p.x),dist=(u,v)=>Math.hypot(...u.map((q,j)=>q-v[j]));let e=Math.max(Math.abs(dist(a,b)-p.d),Math.abs(dist(a,d)-p.h));assert(Number.isFinite(e)&&e<1e-8);maxError=Math.max(maxError,e);}frames++;}}
for(const v of Object.values(m.MODELOS)){m.st.pecas=v.p();check();}
for(const n of [8,32,128]){
m.st.pecas=Array.from({length:n},(_,i)=>m.px('P'+i,'caixa',i*12,10,10+i%7,5+i%3,0));check();assert.equal(m.colisoes().length,0);
m.st.pecas=Array.from({length:n},(_,i)=>m.px('P'+i,'caixa',0,10,i%2?10:30,i%2?30:10,0));check();const r=m.colisoes();assert.equal(r.length,n*(n-1)/2);assert.equal(r.filter(q=>q.tipo==='superficies_coincidentes').length,n*(n-1)/2-(n/2)**2);}
console.log(JSON.stringify({frames,maxError}));
