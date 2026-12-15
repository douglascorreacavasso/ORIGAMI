"use strict";
const MesaBatchV6=(function makeBatchV6(){
 function reconstruct(doc,geo,topology,adj,{maxRms=2}={}){
  if(!doc||doc.schema!=="origami-multiview-mesh/1"||!Array.isArray(doc.points)||!Array.isArray(doc.faces)||doc.points.length>1000||doc.faces.length>2000||!Number.isFinite(maxRms)||maxRms<0)throw Error("Documento de correspondências inválido.");
  const ids=new Set(),index=new Map(),V=[],F=[],results=[],omitted=[];
  for(let p of doc.points){if(!p||typeof p.id!=="string"||!p.id.trim()||p.id.length>80||ids.has(p.id)||!Array.isArray(p.views)||p.views.length>12)throw Error("Identificador ou vistas inválidos.");ids.add(p.id);let fit=p.views.length<2?{status:"insufficient_views",point:null,rms:null}:geo.solvePoint(p.views,{maxRms});if(fit.status==="estimated"&&fit.point?.every(Number.isFinite)){index.set(p.id,V.length);V.push(fit.point)}results.push({id:p.id,fit})}
  let keys=new Set();
  for(let i=0;i<doc.faces.length;i++){let f=doc.faces[i];if(!Array.isArray(f)||f.length!==3||new Set(f).size!==3||!f.every(id=>ids.has(id)))throw Error("Face inválida: "+i);let key=f.slice().sort().join("\u0000");if(keys.has(key)){omitted.push({face:i,reason:"duplicate"});continue}keys.add(key);if(!f.every(id=>index.has(id))){omitted.push({face:i,reason:"unresolved_point"});continue}let row=f.map(id=>index.get(id));let [a,b,c]=row.map(i=>V[i]),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<=1e-8){omitted.push({face:i,reason:"degenerate"});continue}F.push(row)}
  let t=topology.meshReport(V,F),c=geo.collisionReport(V,F),a=adj.report(V,F),blocked=omitted.length>0||results.some(p=>p.fit.status!=="estimated")||!F.length||t.invalid||t.degenerate||t.nonManifold||t.orientation||t.duplicates||c.contacts||c.truncated||c.invalid||a.overlaps||a.duplicates||a.uncertain||a.truncated||a.invalid;
  return {schema:"origami-multiview-result/1",vertices:V,triangles:F,results,omitted,topology:t,contacts:c,adjacent:a,exportable:!blocked,approval:"not_evaluated",scope:"Reconstrução ortográfica por correspondências fornecidas e faces explícitas; nenhuma superfície oculta inventada."}
 }
 function obj(r){if(!r.exportable)throw Error("Exportação bloqueada: revise pontos e faces.");return ["# ORIGAMI experimental; unidades da escala informada",...r.vertices.map(p=>"v "+p.join(" ")),...r.triangles.map(f=>"f "+f.map(i=>i+1).join(" "))].join("\n")+"\n"}
 return {reconstruct,obj}
})();
if(typeof module!=="undefined")module.exports=MesaBatchV6;
