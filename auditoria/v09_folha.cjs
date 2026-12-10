'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),B=require('../js/folha_v08.js'),V=require('../js/folha_v09.js'),tests=[];function test(name,fn){try{tests.push({name,ok:true,details:fn()});}catch(e){tests.push({name,ok:false,error:String(e)});}}
const uv=[[0,0],[1,0],[1,1],[0,1],[2,0],[2,1]],P=uv.map(p=>[...p,0]),S=B.create(uv,[[0,1,2],[0,2,3],[1,4,5],[1,5,2]],{expectedArea:2});const spec={axis:[1,2],moving:[4,5],angle:Math.PI};
test('contato material compartilhado em folha plana permitido',()=>{const c=V.staticContact(S,P);assert(c.ok&&c.adjacent>0);return c;});
test('rotacao pelo vinco conserva a metrica em toda a amostragem',()=>{const h=V.hinge(S,P,spec);let max=0;for(let i=0;i<=360;i++){const m=B.metric(S,h.at(i/360));assert(m.ok);max=Math.max(max,m.max);}return {states:361,max};});
test('vinco atravessando aresta material rejeitado',()=>assert.throws(()=>V.hinge(S,P,{...spec,moving:[3,4,5]}),/material edge/));
test('dobrar 180 graus provoca sobreposicao e nao e aceito diretamente',()=>{const h=V.hinge(S,P,spec);const c=V.staticContact(S,h.at(1));assert(!c.ok);return c;});
test('transacao angular reduz movimento proibido sem distorcer papel',()=>{const a=V.fold(S,P,spec);assert(a.accepted&&a.alpha===.5);assert(B.metric(S,a.P).ok);return {alpha:a.alpha,angle:a.angle,attempts:a.attempts};});
test('rollback quando nenhuma tentativa e permitida',()=>{const a=V.fold(S,P,spec,{retries:0});assert(!a.accepted);assert.deepEqual(a.P,P);return a.reason;});
const f=[0,1,2],g=[1,0,3],A=[[0,0,0],[1,0,0],[0,1,0]],flatAdjacent=[[1,0,0],[0,0,0],[0,-1,0]],overlap=[[1,0,0],[0,0,0],[.2,.3,0]];
test('faces com aresta compartilhada: sobreposicao coplanar detectada',()=>{assert(V.featureDistance(f,g,A,flatAdjacent)>.01);assert(V.featureDistance(f,g,A,overlap)<1e-10);return {flat:V.featureDistance(f,g,A,flatAdjacent),overlap:V.featureDistance(f,g,A,overlap)};});
test('faces com apenas vertice comum: intersecao transversal detectada',()=>{const g=[0,3,4],D=[[0,0,0],[.4,.2,1],[.4,.2,-1]];assert(V.featureDistance(f,g,A,D)<1e-10);});
test('faces nao incidentes: cruzamento entre extremos validos',()=>{const T=B.create([[0,0],[1,0],[0,1],[2,0],[3,0],[2,1]],[[0,1,2],[3,4,5]]),X=A.concat([[.2,.2,.4],[.5,.2,.4],[.2,.5,.4]]);const at=t=>X.map((p,i)=>i<3?p:[p[0],p[1],p[2]-.8*t]);assert(V.staticContact(T,at(0)).ok&&V.staticContact(T,at(1)).ok);const c=V.auditPath(T,at,[0,0,0,.8,.8,.8]);assert(!c.ok&&c.blocked);return c;});
test('orcamento excedido falha de modo seguro',()=>{const c=V.staticContact(S,P,{maxEvaluations:1});assert(!c.ok&&c.budgetExceeded);return c;});
test('atrito local: aderencia abaixo do limite',()=>{const r=V.frictionImpulse(2,[.2,0,0],.3);assert.equal(r.mode,'stick');assert.equal(r.impulse[0],.2);return r;});
test('atrito local: deslizamento limitado por Coulomb',()=>{const r=V.frictionImpulse(2,[3,4,0],.3);assert.equal(r.mode,'slide');assert(Math.abs(Math.hypot(...r.impulse)-.6)<1e-12);return r;});
test('atrito nulo sem pressao normal',()=>{assert.deepEqual(V.frictionImpulse(0,[1,0,0],.3).impulse,[0,0,0]);});
test('dobras variadas rigidas em folha inteira',()=>{let n=0,accepted=0,max=0;for(let i=0;i<120;i++){let angle=(i%2?-1:1)*Math.PI*(.05+.9*i/119),h=V.hinge(S,P,{...spec,angle});for(let j=0;j<=8;j++){const m=B.metric(S,h.at(j/8));assert(m.ok);max=Math.max(max,m.max);n++;}let a=V.fold(S,P,{...spec,angle});if(a.accepted)accepted++;assert(a.accepted);}return {angles:120,metricStates:n,accepted,max};});
const out={passed:tests.filter(x=>x.ok).length,failed:tests.filter(x=>!x.ok).length,tests};fs.writeFileSync(__dirname+'/v09_folha.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));if(out.failed)process.exitCode=1;
