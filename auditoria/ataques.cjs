'use strict';
// Executes the same embedded JS shipped in index.html; no third-party dependencies.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sources={};for(const m of html.matchAll(/<script\b[^>]*>\s*\/\* js\/([^\s]+\.js) \*\/([\s\S]*?)<\/script>/g))sources[m[1]]=m[2];
const cache={};function load(name){if(cache[name])return cache[name].exports; if(!(name in sources))throw Error('Missing '+name);const mod={exports:{}};cache[name]=mod;const fn=vm.runInThisContext('(function(module,exports,require){'+sources[name]+'\n})',{filename:name});fn(mod,mod.exports,x=>load(x.replace(/^\.\//,'')));return mod.exports;}
const M=load('dobra_motor.js'),R=load('receitas_basicas.js'),P=load('popup180.js'),Q=load('popup_motores.js'),G=load('geo_calculos.js'),H=load('axiomas_huzita.js'),C=load('regras_cola.js');
const limit=Number(process.argv[2]||1000),outfile=process.argv[3]||path.join(__dirname,'resultado.json'),seed=Number(process.argv[4]||20261209)>>>0;let rng=seed;
function rnd(){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)/4294967296;}
const near=(a,b,t=1e-7)=>Number.isFinite(a)&&Math.abs(a-b)<=t,dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),finite=p=>p.every(Number.isFinite),sum=(f)=>f.reduce((s,x)=>s+M.areaUV(x.p),0),norm=p=>Math.hypot(...p);
const validFaces=f=>f.length>0&&f.every(x=>x.p.length>=3&&x.p.every(finite));
function rejects(f){try{f();return false;}catch(e){return e instanceof RangeError||e.name==='RangeError';}}
const recipes=[],recipeErrors=[];for(const [id,r] of Object.entries(R.receitas)){try{for(const x of M.conferir(r,.004))recipes.push({...x,id,text:x.passo?r.passos[x.passo-1].t:'folha'});}catch(e){recipeErrors.push({id,error:String(e)});}}
const popups=[],popupErrors=[];for(const [id,m] of Object.entries(P.MODELOS)){try{const pieces=m.p();for(const a of [0.6,15,45,90,135,180]){const g=P.poligonos3D(pieces,a);popups.push({id,a,finite:g.polis.length>0&&g.polis.every(x=>x.pts.every(finite)),bad:Object.values(g.cena.V).filter(x=>!x.ok).length});}}catch(e){popupErrors.push({id,error:String(e)});}}
const paper=M.papel(1,1),sq=paper[0].p,tri={V:[[0,0,0],[1,0,0],[0,1,0]],F:[[0,1,2]]},tet={V:[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],F:[[0,2,1],[0,1,3],[0,3,2],[1,2,3]]};
const agents=[];function agent(name,f){agents.push({name,f,executed:0,passed:0,failed:0,examples:[]});}
const fold=x=>({p:[x,0],q:[x,1],mover:[1,.5],tipo:'vale'});const v=(id,pai,y0=0)=>({id,pai,nome:'V'+id,y0,a:45,phi:80,forma:[[0,0],[2,2],[3,0],[2,-2]]});
agent('Reflexão: eixo nulo rejeitado',x=>rejects(()=>M.refletir([x,1],[0,0],[0,0])));
agent('Corte: eixo nulo não duplica folha',x=>rejects(()=>M.cortar(sq,[x,0],[0,0])));
agent('Reflexão dupla conserva ponto',x=>dist(M.refletir(M.refletir([x,.7],[.2,.3],[.4,1]),[.2,.3],[.4,1]),[x,.7])<1e-8);
agent('Corte invariável à escala do eixo',x=>{const c=M.cortar(sq,[x,0],[0,1e-12]);return c.every(Boolean)&&near(M.area(c[0]),1-x)&&near(M.area(c[1]),x);});
agent('Corte conserva área UV',x=>near(M.cortar(sq,[x,0],[0,1]).reduce((a,p)=>a+(p?M.areaUV(p):0),0),1));
agent('Dobra simples conserva área material',x=>near(sum(M.passo(paper,fold(x),1)),1));
agent('Dobra simples vira apenas a aba',x=>{const f=M.passo(paper,fold(x),1);return f.length===2&&f.filter(q=>q.virada).length===1&&near(sum(f.filter(q=>q.virada)),1-x);});
agent('Vinco não altera estado final',x=>{const f=M.passo(paper,{...fold(x),vinco:true},1);return f.length===1&&!f[0].virada&&near(sum(f),1);});
agent('Virar duas vezes conserva papel',x=>{const f=M.virar(M.virar(paper,1),2);return !f[0].virada&&near(sum(f),1)&&f[0].p.every((p,i)=>dist(p,sq[i])<1e-8);});
agent('Camadas: folha plana',x=>M.camadasReais(paper)===1);
agent('Animação: pontos finitos em dobra simples',x=>{const q=M.quadro(paper,fold(.5),1,x,.004);return q.length>0&&q.every(p=>p.pts.every(finite));});
agent('Papel: espessuras e retorno de estado',x=>{const a=Object.keys(M.PAPEIS),before=M.tipoDePapel().id,n=a[Math.floor(x*a.length)];const s=M.tipoDePapel(n);M.tipoDePapel(before);return s.esp>0&&s.rigidez>0&&M.tipoDePapel().id===before;});
agent('Receitas: coordenadas finitas',x=>{const q=recipes[Math.floor(x*recipes.length)];return q&&!q.nan;});
agent('Receitas: conservação área UV',x=>{const q=recipes[Math.floor(x*recipes.length)];return q&&near(q.areaPapel,q.area,1e-6);});
agent('Receitas: isometria (tolerância 1% folha)',x=>{const q=recipes[Math.floor(x*recipes.length)];return q&&q.erroIso<=.01;});
agent('Receitas: instrução textual presente',x=>{const q=recipes[Math.floor(x*recipes.length)];return q&&typeof q.text==='string'&&q.text.trim().length>0;});
agent('Receitas: continuidade plana (1 mm/folha 20 cm)',x=>{const q=recipes[Math.floor(x*recipes.length)];return q&&(q.rasgo===null||q.rasgo<=.005);});
agent('Receitas: ordenação das camadas planas',x=>{const q=recipes[Math.floor(x*recipes.length)];return q&&q.camadasOk!==false;});
agent('Huzita 2: ponto sobre ponto',x=>{const a=[x,.2],b=[.8,.9],l=H.a2(a,b)[0];return dist(H.refletir(a,l),b)<1e-8;});
agent('Huzita 4: perpendicular pelo ponto',x=>{const p=[x,.4],l=H.linhaPor([0,0],[1,.7]),k=H.a4(p,l)[0];return near(dot(l.d,k.d),0)&&near(H.distLinha(p,k),0);});
agent('Pop-up: página com vetores unitários',x=>{const p=P.paginas(180*x);return near(norm(p.E.u),1)&&near(norm(p.D.u),1)&&near(dot(p.E.u,p.E.v),0);});
agent('Pop-up V: vínculo e ângulo da cola',x=>{const z=P.resolverV(P.paginas(180*x),v(1,null));return z.ok&&near(norm(z.R),1)&&near(dot(z.R,z.gE),Math.cos(80*Math.PI/180));});
agent('Pop-up hierarquia: ordem filho/pai não muda geometria',x=>{const a=v(1,null,x),b=v(2,1,1);return dist(P.resolverCena([a,b],90).V[2].O,P.resolverCena([b,a],90).V[2].O)<1e-8;});
agent('Pop-up hierarquia: pai ausente detectado',x=>P.conferir([v(1,99,x)],{largura:30,altura:30},{semCruzamento:true}).some(q=>q.corrige==='hierarquia'));
agent('Pop-up hierarquia: ciclo detectado',x=>P.conferir([v(1,2,x),v(2,1,1)],{largura:30,altura:30},{semCruzamento:true}).some(q=>q.corrige==='hierarquia'));
agent('Pop-up tenda: comprimento painel constante',x=>{const q=Q.tenda({id:1,d:2,L:5,y0:0,w:3},180*x);return q&&near(dist(q[0].pts[0],q[0].pts[3]),5)&&near(dist(q[1].pts[0],q[1].pts[1]),5);});
agent('Pop-up plataforma: seis painéis e altura pernas',x=>{const q=Q.flutuante({id:1,d:1,h:2,w:3,y0:0,larg:4,perna:.5},180*x);return q.length===6&&near(dist(q[1].pts[0],q[1].pts[3]),2);});
agent('Colagem: instruções incluem secagem e folga',x=>C.conferir(C.aplicarTextos(['Cole a aba '+Math.floor(x*10)+'.','Dobre a peça.'])).length===0);
agent('Topologia: tetraedro fechado / triângulo aberto',x=>{const t=G.topologia(x>.5?tet:tri);return x>.5?t.fechada&&t.euler===2:!t.fechada&&t.euler===1;});
agent('Catálogo pop-up: geometria finita e solução angular',x=>{const q=popups[Math.floor(x*popups.length)];return q&&q.finite&&!q.bad;});
const start=Date.now();let completed=0;
// Each cycle executes all 30 probes. Heavy catalog geometry is computed once per run and sampled; no claim of 30M full simulations.
for(let i=0;i<limit;i++){const x=.02+.96*rnd();for(let j=0;j<agents.length;j++){const a=agents[j];a.executed++;let ok=false,err;try{ok=!!a.f(x);}catch(e){err=String(e);}if(ok)a.passed++;else{a.failed++;if(a.examples.length<5)a.examples.push({cycle:i+1,x,error:err||'invariante violado',detail:j>=12&&j<=17?recipes[Math.floor(x*recipes.length)]:j===29?popups[Math.floor(x*popups.length)]:undefined});}}completed++;}
const report={seed,requested:limit,completed,attacks:agents.reduce((s,a)=>s+a.executed,0),durationSeconds:(Date.now()-start)/1000,sourceSha256:crypto.createHash('sha256').update(html).digest('hex'),recipeCount:Object.keys(R.receitas).length,recipeStates:recipes.length,recipeErrors,popupCount:Object.keys(P.MODELOS).length,popupFrames:popups.length,popupErrors,recipeFindings:recipes.filter(q=>q.nan||!near(q.areaPapel,q.area,1e-6)||q.erroIso>.01||q.rasgo>.005||q.camadasOk===false),popupFindings:popups.filter(q=>!q.finite||q.bad),agents:agents.map(({f,...a})=>a)};fs.writeFileSync(outfile,JSON.stringify(report,null,2));console.log(JSON.stringify({completed,attacks:report.attacks,seconds:report.durationSeconds,failed:agents.reduce((s,a)=>s+a.failed,0),agents:report.agents.map(a=>[a.name,a.failed]),recipeErrors,popupErrors}));
