'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.join(__dirname,'..');
const h=fs.readFileSync(path.join(root,'index.html'),'utf8'),ctx=vm.createContext({console});ctx.window=ctx;
const src={};for(const m of h.matchAll(/<script\b[^>]*>\s*\/\* js\/([^\s]+\.js) \*\/([\s\S]*?)<\/script>/g))src[m[1]]=m[2];
for(const n of ['regras_cola.js','popup180.js','popup_motores.js','popup_auditoria_v1.js'])vm.runInContext(src[n],ctx,{filename:n});
assert.equal(src['popup_auditoria_v1.js'].trim(),fs.readFileSync(path.join(root,'js/popup_auditoria_v1.js'),'utf8').trim());
const A=ctx.popupAuditoriaV1;
const book={largura:25,altura:100}, make=(id,y,a=45)=>({id,nome:'V'+id,pai:null,y0:y,a,phi:80,dir:1,forma:[[0,-1],[0,1],[2,1],[2,-1]],cor:0xff00ff});
const fixtures=[];
for(const n of [2,4,8,16]){
 const pieces=Array.from({length:n},(_,i)=>make(i+1,4*i-30));
 fixtures.push(['separados-'+n,pieces]);
}
fixtures.push(['cruzamento',[make(1,0,45),make(2,-.3,70)]]);
fixtures.push(['articulacao-inviavel',[{...make(1,0),phiE:25,phiD:90}]]);
fixtures.push(['pai-ausente',[{...make(1,0),pai:9}]]);
fixtures.push(['duplicado',[make(1,0),make(1,5)]]);
const result=[];
for(const [name,pieces] of fixtures){
 const before=JSON.stringify(pieces);const r=A.auditar(pieces,book,{passo:2});
 assert.equal(JSON.stringify(pieces),before,'auditoria não deve alterar a cena');
 result.push({name,...r});
 if(name.startsWith('separados')){assert.equal(r.amostras,r.esperadas);assert(!r.achados.some(a=>['atravessamento','retorno_divergente','comprimento_variou'].includes(a.tipo)),name);}
 if(name==='cruzamento')assert(r.achados.some(a=>a.tipo==='atravessamento'),JSON.stringify(r));
 if(name==='articulacao-inviavel')assert(r.achados.some(a=>a.tipo==='articulacao_inviavel'||a.tipo==='angulo_de_cola_incompativel'),JSON.stringify(r));
 if(name==='pai-ausente')assert(r.achados.some(a=>a.tipo==='hierarquia'));
 if(name==='duplicado')assert(r.achados.some(a=>a.tipo==='identificador_invalido'));
}
const b=A.auditar([make(1,0),make(2,5)],book,{passo:2,maxComparacoes:1});assert.equal(b.status,'inconclusivo');
assert.throws(()=>A.auditar([],book,{passo:0}));
for(const p of [{...make(1,0),forma:[]},{...make(1,0),forma:null},{...make(1,0),forma:[[0,0],[1,1],[2,2]]},{...make(1,0),phi:NaN}]){
 assert.equal(ctx.popup180.poligonos3D([p],90).polis.length,0);
 assert(ctx.popup180.conferir([p],book,{semCruzamento:true}).some(a=>a.grave));
}
assert.throws(()=>ctx.popup180.poligonos3D([make(1,0)],NaN));
assert.throws(()=>ctx.popup180.poligonos3D([make(1,0)],181));
console.log(JSON.stringify(result,null,2));
