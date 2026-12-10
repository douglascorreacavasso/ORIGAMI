'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),V=require('../js/folha_v08.js'),tests=[];
function test(name,fn){try{const details=fn();tests.push({name,ok:true,details});}catch(e){tests.push({name,ok:false,error:String(e)});}}
const flat=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],S=V.create(flat.map(p=>p.slice(0,2)),[[0,1,2],[0,2,3]],{expectedArea:1});
const makePoly=(points,z=0)=>({pts:points.map(([x,y])=>[x,y,z,x,y])});
test('folha quadrada unica',()=>{assert(S.report.ok);assert.equal(S.report.euler,1);return S.report;});
test('vinco subdivide sem corte e preserva area',()=>{const a=V.fromPolygons([makePoly([[0,0],[.5,0],[.5,1],[0,1]]),makePoly([[.5,0],[1,0],[1,1],[.5,1]])],{expectedArea:1});assert(a.legacy.ok);assert(a.sheet.report.ok);assert(V.metric(a.sheet,a.P).ok);return a.sheet.report;});
test('juncao T conformada no dominio material',()=>{const a=V.fromPolygons([makePoly([[0,0],[.5,0],[.5,1],[0,1]]),makePoly([[.5,0],[1,0],[1,.5],[.5,.5]]),makePoly([[.5,.5],[1,.5],[1,1],[.5,1]])],{expectedArea:1});assert(a.legacy.ok);return a.sheet.report;});
test('fresta preexistente medida e nao aprovada',()=>{const a=V.fromPolygons([makePoly([[0,0],[.5,0],[.5,1],[0,1]]),makePoly([[.5,0],[1,0],[1,1],[.5,1]],.02)],{expectedArea:1});assert(!a.legacy.ok);assert(a.legacy.seam>.019);return a.legacy;});
test('duas folhas separadas nao se fundem por coincidencia 3D',()=>{const a=V.fromPolygons([makePoly([[0,0],[1,0],[1,1],[0,1]]),{pts:[[0,0,0,2,0],[1,0,0,3,0],[1,1,0,3,1],[0,1,0,2,1]]}],{expectedArea:2});assert.equal(a.sheet.report.components,2);assert(!a.legacy.ok);return a.sheet.report;});
test('extensao rejeitada e ruptura virtual sinalizada',()=>{const m=V.metric(S,flat.map(p=>[p[0]*1.1,p[1],p[2]]));assert(!m.ok&&m.rupture);return m;});
test('rotacao rigida e translacao conservam folha',()=>{const target=flat.map(([x,y,z])=>[z+.2,y+.3,-x+.4]);const m=V.metric(S,target);assert(m.ok);return m;});
test('projecao global corrige tracao leve sem alterar topologia',()=>{const target=flat.map(([x,y,z])=>[x*1.02,y*.98,z]);const a=V.advance(S,flat,target,{iterations:300});assert(a.accepted);assert(a.metric.ok);assert.equal(a.alpha,1);return {alpha:a.alpha,metric:a.metric};});
test('pinos incompatíveis causam rollback',()=>{const a=V.advance(S,flat,flat.map(([x,y,z])=>[x*2,y,z]),{pinned:[0,1,2,3],retries:0});assert(!a.accepted);assert.deepEqual(a.P,flat);return {reason:a.reason};});
const patches=V.create([[0,0],[1,0],[0,1],[2,0],[3,0],[2,1]],[[0,1,2],[3,4,5]]),A=[[0,0,0],[1,0,0],[0,1,0]],above=[[.2,.2,.2],[.8,.2,.2],[.2,.8,.2]],below=above.map(p=>[p[0],p[1],-.2]),cop=above.map(p=>[p[0],p[1],0]);
test('contato coplanar sem identificadores compartilhados detectado',()=>{const q=V.contact(patches,A.concat(cop));assert(!q.ok&&q.blocked===1);return q;});
test('espessura positiva bloqueia folhas demasiado proximas',()=>{const q=V.contact(patches,A.concat(above.map(p=>[p[0],p[1],.00005])));assert(!q.ok);return q;});
test('trajetoria que atravessa com extremos validos bloqueada',()=>{const P=A.concat(above),Q=A.concat(below);assert(V.contact(patches,P).ok);assert(V.contact(patches,Q).ok);const c=V.contact(patches,P,Q);assert(!c.ok&&c.blocked===1);return c;});
test('trajetoria lateral paralela com folga permitida',()=>{const P=A.concat(above),Q=A.concat(above.map(p=>[p[0]+.3,p[1],p[2]]));const c=V.contact(patches,P,Q);assert(c.ok);return c;});
test('cruzamento entre instantes deslocados detectado',()=>{const P=A.concat(above),Q=A.concat(above.map(p=>[p[0],p[1],-.6]));const c=V.contact(patches,P,Q);assert(!c.ok);return c;});
test('estado incerto com limite de subdivisao nao aprovado',()=>{const P=A.concat(above),Q=A.concat(above.map(p=>[p[0]+2,p[1],-.2]));const c=V.contact(patches,P,Q,{depth:0});assert(!c.ok&&c.uncertain===1);return c;});
test('distancia aresta aresta detecta contato cruzado coplanar',()=>{assert(V.distance([[0,0,0],[2,0,0],[1,.3,0]],[[1,-1,0],[1,1,0],[1.1,1,0]])<1e-10);});
// One connected strip with four panels. The final panel aims into the first; fixed target pins force rollback or smaller step.
const uv=[],F=[];for(let i=0;i<5;i++)uv.push([i,0],[i,1]);for(let i=0;i<4;i++){let j=2*i;F.push([j,j+2,j+3],[j,j+3,j+1]);}const strip=V.create(uv,F,{expectedArea:4});const points=arr=>arr.flatMap(([x,z])=>[[x,0,z],[x,1,z]]);const P=points([[0,0],[1,0],[1,1],[0,1],[-1,1]]),Q=points([[0,0],[1,0],[1,1],[0,1],[0,0]]);
test('autocontato entre regioes de uma mesma folha conectado',()=>{assert(strip.report.ok);assert(V.contact(strip,P).ok);assert(V.metric(strip,Q).ok);const c=V.contact(strip,P,Q);assert(!c.ok);return {topology:strip.report,contact:c};});
test('transacao nao aceita fechamento que atravessa',()=>{const a=V.advance(strip,P,Q,{pinned:uv.map((_,i)=>i),retries:0});assert(!a.accepted);assert.deepEqual(a.P,P);return {reason:a.reason,attempts:a.attempts};});
test('correcao global reduz movimento e aceita somente passo seguro',()=>{const a=V.advance(strip,P,Q,{pinned:[0,1,2,3,4,5,6,7],iterations:300});assert(a.accepted&&a.alpha===.5);assert(a.metric.ok&&a.contact.ok);assert.equal(a.attempts[0].contact.ok,false);return {alpha:a.alpha,attempts:a.attempts};});
const out={tests,passed:tests.filter(x=>x.ok).length,failed:tests.filter(x=>!x.ok).length};fs.writeFileSync(__dirname+'/v08_folha.json',JSON.stringify(out,null,2));console.log(JSON.stringify({passed:out.passed,failed:out.failed,errors:tests.filter(x=>!x.ok)},null,2));if(out.failed)process.exitCode=1;
