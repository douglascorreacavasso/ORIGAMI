// Reexecutar: node tests/catalogo_v1.test.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'js/mascaras.js'),'utf8');
const start=src.indexOf('function normalizaBuscaMascara('),end=src.indexOf('function lista(){',start);
assert(start>=0&&end>start);new Function(src);
const {normalizaBuscaMascara,selecionarMascarasCatalogo}=new Function(src.slice(start,end)+';return {normalizaBuscaMascara,selecionarMascarasCatalogo};')();
const D=JSON.parse(fs.readFileSync(path.join(root,'dados/mascaras_enciclopedia.json'),'utf8'));
const M=Object.create(null);for(const fam of D.familias){for(const v of fam.var){const id='enc'+fam.n+'_v'+v.v;assert(!M[id]);M[id]={id,n:fam.nome,grupo:'Enciclopédia · '+fam.cat,oculto:v.v!==3,fam};}}
const all=x=>Object.values(x).flat();const search=q=>all(selecionarMascarasCatalogo(M,{},null,q));
assert.equal(search('').length,D.familias.length);assert.equal(normalizaBuscaMascara('CABEÇA — Envolvente'),'cabeca envolvente');assert(search('envolvente gato').some(d=>d.id==='enc001_v3'));assert(search('gato focinho').some(d=>d.id==='enc001_v3'));assert.equal(search('zzzzzzz').length,0);assert(search('capacete').every(d=>!d.oculto));
const initial=JSON.stringify(M);let n=0;for(let i=0;i<20;i++)for(const fam of D.familias){assert(search(fam.nome).some(d=>d.id==='enc'+fam.n+'_v3'));n++;}assert.equal(JSON.stringify(M),initial);console.log(JSON.stringify({searches:n,families:D.familias.length,variants:Object.keys(M).length}));
