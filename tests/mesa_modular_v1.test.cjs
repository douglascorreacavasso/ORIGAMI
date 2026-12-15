"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../js/oficina.js"),"utf8");
function trecho(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);}
const factory=trecho("var SOL=","var modDados=null")+trecho("function modLimitarPasso","function modMontar")+trecho("function ordenarSonobe","function modProgresso");
const {SOL,ordenarSonobe,modLimitarPasso}=new Function(factory+";return {SOL,ordenarSonobe,modLimitarPasso};")();
let total=0,conexoes=0,pequenos=0,medios=0,grandes=0,rows=[];
for(const [name,fn] of Object.entries(SOL)){
 const s=fn(),edges=new Map();assert(s.v.every(v=>v.length===3&&v.every(Number.isFinite)),name);
 s.f.forEach((f,i)=>{assert(new Set(f).size===f.length&&f.length>=3,name);f.forEach((a,k)=>{let b=f[(k+1)%f.length];assert(s.v[a]&&s.v[b]&&a!==b,name);let key=[a,b].sort((a,b)=>a-b).join("-");if(!edges.has(key))edges.set(key,{a,b,fs:[]});edges.get(key).fs.push(i);});});
 const d={s,mods:[...edges.values()]};ordenarSonobe(d);assert.equal(d.mods.length,edges.size,name);
 const seen=new Set(),faces=new Set();for(const m of d.mods){assert.equal(m.fs.length,2,name);assert(!seen.size||m.fs.some(f=>faces.has(f)),name+" prefixo desconectado");seen.add(m);m.fs.forEach(f=>faces.add(f));}
 if(d.con){assert.equal(d.con.length,2*d.mods.length,name);assert.equal(new Set(d.con.map(c=>[c.f,c.de,c.para].join(":"))).size,d.con.length,name);for(const c of d.con)assert(c.de!==c.para&&d.mods[c.de].fs.includes(c.f)&&d.mods[c.para].fs.includes(c.f),name);conexoes+=d.con.length;}
 total+=d.mods.length;if(d.mods.length<=30)pequenos++;else if(d.mods.length<=120)medios++;else grandes++;
 rows.push({modelo:name,modulos:d.mods.length,conexoes:d.con?d.con.length:null});
 for(const n of [-Infinity,Infinity,NaN,-1,0,1,1.9,d.mods.length,d.mods.length+1]){const actual=modLimitarPasso(n,d.mods.length);assert(Number.isInteger(actual)&&actual>=0&&actual<=d.mods.length);}
}
assert.equal(modLimitarPasso(1.9,5),1);assert.equal(modLimitarPasso(-1,5),0);assert.equal(modLimitarPasso(9,5),5);
console.log(JSON.stringify({modelos:rows.length,modulos:total,conexoes,pequenos,medios,grandes,rows,escopo:"topologia e limites; sem validação física ou visual"},null,2));
