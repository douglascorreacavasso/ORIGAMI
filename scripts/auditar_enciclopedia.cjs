'use strict';
// Run: node scripts/auditar_enciclopedia.cjs --style=1 --contacts --out=report.json
// Omit --style to run the 1200-model topology regression. Contact triage is bounded per mesh.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),D=JSON.parse(fs.readFileSync(path.join(root,'dados/mascaras_enciclopedia.json'),'utf8'));
const src=Object.fromEntries([...html.matchAll(/<script\b[^>]*>\s*\/\* (?:js|dependencies)\/([^\s]+\.js) \*\/([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]));
const modern={...src};for(const n of ['origami_v02.js','mascaras_superficie_v14.js'])modern[n]=fs.readFileSync(path.join(root,'js',n),'utf8');
function boot(sources){const ctx=vm.createContext({console:{log(){},warn(){},error(){}},setInterval:()=>0,clearInterval:()=>{},setTimeout:()=>0,fetch:()=>({then(){return this;},catch(){return this;}})});ctx.window=ctx;ctx.self=ctx;for(const n of ['three.min.js','geo_calculos.js','dobra_curva.js','origami_v02.js','papel_v03.js','mascaras.js','mascaras_enciclopedia.js','mascaras_superficie_v14.js']){let s=sources[n];if(!s)throw Error('Missing script '+n);if(n==='mascaras_enciclopedia.js')s=s.replace(/var pronto=setInterval\(function\(\)\{[^\n]+\n/,'iniciar();\n');vm.runInContext(s,ctx,{filename:n});}return ctx;}
const old=boot(src),next=boot(modern),C=require('../js/mascaras_contato_v1');
const styleArg=process.argv.find(a=>a.startsWith('--style=')),style=styleArg?Number(styleArg.slice(8)):0;
if(styleArg&&(!Number.isInteger(style)||style<1||style>5))throw Error('Use --style=1..5');
const budgetArg=process.argv.find(a=>a.startsWith('--budget=')),budget=budgetArg?Number(budgetArg.slice(9)):10000;
if(!Number.isSafeInteger(budget)||budget<1)throw Error('Invalid budget');
const contacts=process.argv.includes('--contacts'),rows=[];
for(const f of D.familias)for(const v of style?[style]:[1,2,3,4,5]){let row={id:f.n+'-v'+v};try{const x=old.mascaras.gerarEnciclopediaV02(f,v,{}),y=next.mascaras.gerarEnciclopediaV02(f,v,{});row={...row,old:old.origamiV02.audit(x).ok,ok:next.origamiV02.audit(y).ok,faces:y.F.length,geometrySame:JSON.stringify([x.V,x.F,x.grupos])===JSON.stringify([y.V,y.F,y.grupos]),warnings:y.avisosGeometria?.length||0};if(contacts){const q=C.inspect(y,{gap:.001,maxPairs:budget,exampleLimit:0});row.contact={status:q.status,tested:q.tested??0,counts:q.counts??null,budget:q.budget??false,uncertain:q.uncertain??0};}}catch(e){row.error=String(e);row.ok=false;}rows.push(row);}
const states={};for(const r of rows)if(r.contact)states[r.contact.status]=(states[r.contact.status]||0)+1;
const summary={families:D.familias.length,variants:rows.length,oldPassed:rows.filter(x=>x.old).length,newPassed:rows.filter(x=>x.ok).length,geometryUnchanged:rows.filter(x=>x.geometrySame).length,warnings:rows.filter(x=>x.warnings).length,faces:rows.reduce((s,x)=>s+(x.faces||0),0),errors:rows.filter(x=>x.error).length,contactStates:states,examinedPairs:rows.reduce((s,r)=>s+(r.contact?.tested||0),0)};
const out=process.argv.find(a=>a.startsWith('--out='));if(out)fs.writeFileSync(out.slice(6),JSON.stringify({summary,rows},null,2)+'\n');console.log(JSON.stringify(summary,null,2));
if(rows.length!==D.familias.length*(style?1:5)||summary.newPassed!==rows.length||summary.geometryUnchanged!==rows.length||summary.errors)process.exitCode=1;
