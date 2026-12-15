/* Estúdio Livre V1 — camada transacional sobre dobra_motor.js */
(function(root){
"use strict";
const GAP=.004, MAX=32, MAXF=128, EPS=1e-7, clone=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw new Error(m);};
const point=(p)=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=20);
function clean(s){
 if(!s||!point(s.p)||!point(s.q)||!point(s.mover))fail("Coordenadas inválidas");
 const dx=s.q[0]-s.p[0],dy=s.q[1]-s.p[1],len=Math.hypot(dx,dy);
 if(len<1e-5)fail("Vinco de comprimento zero");
 if(Math.abs(dx*(s.mover[1]-s.p[1])-dy*(s.mover[0]-s.p[0]))/len<1e-5)fail("Selecione um lado fora do eixo");
 if(!["vale","montanha"].includes(s.tipo)||!["todas","cima","baixo"].includes(s.camadas)||typeof s.vinco!=="boolean")fail("Tipo ou camada inválida");
 return {p:s.p.slice(),q:s.q.slice(),mover:s.mover.slice(),tipo:s.tipo,camadas:s.camadas,vinco:s.vinco};
}
function project(p){
 if(!p||p.version!==1||typeof p.nome!=="string"||!p.nome.trim()||p.nome.length>100||!Array.isArray(p.passos)||p.passos.length>MAX)fail("Projeto inválido ou acima do limite");
 if(![p.w,p.h].every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=.1&&v<=2))fail("Dimensões inválidas");
 return {version:1,nome:p.nome,w:p.w,h:p.h,passos:p.passos.map(clean)};
}
function audit(M,faces,w,h){
 if(!faces.length||faces.length>MAXF)fail("Limite de faces");
 let area=0;
 for(const f of faces){if(!Array.isArray(f.p)||f.p.length<3||f.p.some(v=>v.some(x=>!Number.isFinite(x))))fail("Face inválida");area+=M.areaUV(f.p);}
 if(Math.abs(area-w*h)>EPS*Math.max(1,w*h))fail("Área material não conservada");
 const a=M.auditarIntegridade(M.poligonos(faces,GAP),GAP);
 if(!a.ok)fail("Auditoria geométrica do estado rejeitada");
 return {faces:faces.length,area,erroMax:a.erroMax,cruzamentos:a.cruzamentosOriginais};
}
function build(M,raw){
 const p=project(raw),states=[M.papel(p.w,p.h)],reports=[];
 audit(M,states[0],p.w,p.h);
 p.passos.forEach((orig,i)=>{
  const s=clone(orig),a=states[i],cut=M.dobrar(a,s);
  if(!cut.moveis.length||!cut.fixas.length||!cut.vincos.length)fail("Passo "+(i+1)+": eixo sem vinco útil ou camada inexistente");
  if(cut.moveis.length+cut.fixas.length>MAXF)fail("Limite preventivo de faces");
  const b=M.passo(a,s,i+1,GAP);
  if(s._semLugar)fail("Passo "+(i+1)+": sem acomodação");
  const r=audit(M,b,p.w,p.h);
  for(const u of [.25,.5,.75]){
   const v=M.auditarIntegridade(M.quadro(a,s,i+1,u,GAP),GAP);
   if(!v.ok)fail("Passo "+(i+1)+": quadro "+u+" reprovado");
  }
  reports.push({...r,quadrosIntermediarios:3});states.push(b);
 });
 return {project:p,states,reports};
}
function editor(M,p){
 let current=build(M,p),undo=[],redo=[];
 const commit=raw=>{const next=build(M,raw);undo.push(current);if(undo.length>50)undo.shift();current=next;redo=[];return current;};
 return {get:()=>current,commit,add:s=>commit({...current.project,passos:[...current.project.passos,s]}),
 edit:(i,s)=>{const a=current.project.passos.slice();if(!Number.isInteger(i)||i<0||i>=a.length)fail("Seleção inválida");a[i]=s;return commit({...current.project,passos:a});},
 remove:i=>{const a=current.project.passos.slice();if(!Number.isInteger(i)||i<0||i>=a.length)fail("Seleção inválida");a.splice(i,1);return commit({...current.project,passos:a});},
 undo:()=>{if(undo.length){redo.push(current);current=undo.pop();}return current;},
 redo:()=>{if(redo.length){undo.push(current);current=redo.pop();}return current;}};
}
function transform(s,dx,dy,degrees,mirror){
 s=clean(s);if(![dx,dy,degrees].every(Number.isFinite))fail("Transformação inválida");
 const cx=(s.p[0]+s.q[0])/2,cy=(s.p[1]+s.q[1])/2,a=degrees*Math.PI/180,c=Math.cos(a),t=Math.sin(a);
 const f=p=>{let x=(p[0]-cx)*(mirror?-1:1),y=p[1]-cy;return [cx+x*c-y*t+dx,cy+x*t+y*c+dy];};
 return clean({...s,p:f(s.p),q:f(s.q),mover:f(s.mover)});
}
const API={project,clean,build,editor,transform,GAP,MAX};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.EstudioLivre=API;
})(typeof window!=="undefined"?window:this);
