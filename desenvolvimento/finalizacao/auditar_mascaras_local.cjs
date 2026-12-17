'use strict';
// Use a trusted checkout only. No source modification; checkpoint outside repository.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {create,hash}=require('./contato_incremental.cjs');
const {plan}=require('./fila_mascaras.cjs');
const opt=(n,d)=>process.argv.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d;
const integer=(n,d,min=1)=>{const x=Number(opt(n,d));if(!Number.isSafeInteger(x)||x<min)throw Error('invalid '+n);return x;};
const root=fs.realpathSync(path.resolve(opt('repo','.'))), stateFile=path.resolve(opt('state','origami-contatos-checkpoint.json'));
const chunk=integer('chunk',25000),batches=integer('batches',20), style=integer('style',0,0);if(style>5)throw Error('style must be 0..5');
const selected=opt('only','inconclusive');if(!['all','queue','inconclusive'].includes(selected))throw Error('invalid only');
function outside(p){const rel=path.relative(root,p);if(rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)))throw Error('checkpoint must be outside repository');}
outside(stateFile);
const stateDir=path.dirname(stateFile);fs.mkdirSync(stateDir,{recursive:true});outside(path.join(fs.realpathSync(stateDir),path.basename(stateFile)));
for(const p of [stateFile,stateFile+'.tmp',stateFile+'.lock'])if(fs.existsSync(p)&&fs.lstatSync(p).isSymbolicLink())throw Error('symbolic link not allowed for checkpoint');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'), data=read('dados/mascaras_enciclopedia.json'), D=JSON.parse(data);
const src=Object.fromEntries([...html.matchAll(/<script\b[^>]*>\s*\/\* (?:js|dependencies)\/([^\s]+\.js) \*\/([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]));
for(const n of ['origami_v02.js','mascaras_superficie_v14.js'])src[n]=read('js/'+n);
const names=['three.min.js','geo_calculos.js','dobra_curva.js','origami_v02.js','papel_v03.js','mascaras.js','mascaras_enciclopedia.js','mascaras_superficie_v14.js'];
const ctx=vm.createContext({console:{log(){},warn(){},error(){}},setInterval:()=>0,clearInterval:()=>{},setTimeout:()=>0,fetch:()=>({then(){return this;},catch(){return this;}})});ctx.window=ctx;ctx.self=ctx;
for(const n of names){let s=src[n];if(!s)throw Error('Missing script '+n);if(n==='mascaras_enciclopedia.js')s=s.replace(/var pronto=setInterval\(function\(\)\{[^\n]+\n/,'iniciar();\n');vm.runInContext(s,ctx,{filename:n});}
const A=require(path.join(root,'js/origami_v02.js')), C=require(path.join(root,'js/folha_v09.js'));
const engineId=hash([names.map(n=>src[n]),read('js/folha_v09.js'),read('js/folha_v08.js'),data,fs.readFileSync(__filename,'utf8'),fs.readFileSync(require.resolve('./contato_incremental.cjs'),'utf8'),fs.readFileSync(require.resolve('./fila_mascaras.cjs'),'utf8')]);
const all=D.familias.flatMap(f=>(style?[style]:[1,2,3,4,5]).map(v=>({id:f.n+'-v'+v,f,v})));let items=all;
if(selected!=='all'){const q=plan(JSON.parse(read('auditoria/enciclopedia_contatos_consolidado_20261216.json')));const ids=selected==='queue'?[...q.incomplete,...q.review]:q.incomplete;const map=new Map(all.map(x=>[x.id,x]));items=ids.filter(id=>!style||id.endsWith('-v'+style)).map(id=>{if(!map.has(id))throw Error('Missing variant '+id);return map.get(id);});}
const fingerprint=hash([engineId,style,selected,items.map(x=>x.id)]);
let state={version:1,fingerprint,index:0,rows:[],active:null};
function load(){if(fs.existsSync(stateFile)){const {checksum,...body}=JSON.parse(fs.readFileSync(stateFile,'utf8'));if(checksum!==hash(body)||body.fingerprint!==fingerprint||body.version!==1||body.index!==body.rows.length||body.index>items.length)throw Error('checkpoint integrity/source mismatch; choose new state file');state=body;}}
function save(){const body=JSON.stringify({...state,checksum:hash(state)},null,2)+'\n';const fd=fs.openSync(stateFile+'.tmp','wx');try{fs.writeFileSync(fd,body);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}fs.renameSync(stateFile+'.tmp',stateFile);}
function summary(){const statuses={};for(const r of state.rows)statuses[r.status]=(statuses[r.status]||0)+1;return {selected:items.length,completed:state.index,remaining:items.length-state.index,states:statuses,examinedPairs:state.rows.reduce((s,r)=>s+(r.tested||0),0),active:state.active?{id:items[state.index]?.id,tested:state.active.tested}:null,physicalCertification:false};}
const lock=stateFile+'.lock';const lockFd=fs.openSync(lock,'wx');try{fs.writeFileSync(lockFd,String(process.pid));fs.closeSync(lockFd);
load();let session=null;for(let i=0;i<batches&&state.index<items.length;i++){const x=items[state.index];if(!session){const mesh=ctx.mascaras.gerarEnciclopediaV02(x.f,x.v,{});session=create(mesh,{audit:A.audit,featureDistance:C.featureDistance},{engineId,gap:.001,exampleLimit:8},state.active);}const r=session.step(chunk);if(r.complete){state.rows.push({id:x.id,...r});state.index++;state.active=null;session=null;}else state.active=session.snapshot();save();}
console.log(JSON.stringify(summary(),null,2));
}finally{fs.unlinkSync(lock);}
