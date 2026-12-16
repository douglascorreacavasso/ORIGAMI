'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{sync,targets}=require('../scripts/sincronizar_inline.cjs');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sources=Object.fromEntries(targets.map(n=>[n,fs.readFileSync(path.join(root,'js',n),'utf8')]));
const next=sync(html,sources);assert.equal(sync(next,sources),next);
const extract=s=>[...s.matchAll(/<script\b[^>]*>\s*\/\* (?:js|dependencies)\/([^\s]+\.js) \*\/([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]);
const original=extract(html),updated=extract(next);assert.equal(original.length,updated.length);
for(let i=0;i<original.length;i++){const [n,body]=original[i];assert.equal(updated[i][0],n);assert.equal(targets.includes(n)?updated[i][1].trim():updated[i][1],targets.includes(n)?sources[n].trim():body);}
assert.throws(()=>sync('',sources));assert.throws(()=>sync(html,{...sources,[targets[0]]:'</script>'}));assert.throws(()=>sync(html+html,sources));
console.log('PASS: sincronização idempotente, blocos restantes intactos, três entradas inválidas rejeitadas');
