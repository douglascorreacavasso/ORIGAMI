"use strict";
const MesaSolidV9=(function makeSolidV9(){
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a));
 // A bounded feasibility solver for .8 <= n*d <= 1.25 in dimensionless units.
 // Slack is intentional; all original face constraints are rechecked after construction.
 function fit(normals,initial,{low=.805,high=1.245,cap=4,iterations=160}={}){
  let x=initial.slice();for(let i=0;i<iterations;i++){let worst=0;for(let n of normals){let p=dot(x,n),d=p<low?low-p:p>high?high-p:0;worst=Math.max(worst,Math.abs(d));if(d)x=add(x,mul(n,d))}let l=norm(x);if(l>cap){worst=Math.max(worst,l-cap);x=mul(x,cap/l)}if(worst<1e-9)break}
  let values=normals.map(n=>dot(x,n));return {x,minimum:Math.min(...values),maximum:Math.max(...values),feasible:values.every(v=>v>=.8-1e-9&&v<=1.25+1e-9)&&norm(x)<=cap+1e-9}
 }
 function build(m,t,V8,mode){
  if(!["bounded_mean","bounded_planes","bounded_axis"].includes(mode))throw Error("Estratégia inválida");
  let solid=V8.build(m,t,{mode:mode==="bounded_planes"?"planes":"average"}),n=solid.metrics.originalVertices,V=solid.vertices.slice(0,n),F=solid.triangles.slice(0,m.triangles.length),incident=V.map(()=>[]),all=[];
  for(let f of F){let [a,b,c]=f.map(i=>V[i]),normal=unit(cross(sub(b,a),sub(c,a)));all.push(normal);for(let i of f)incident[i].push(normal)}
  let axis=all.reduce(add,[0,0,0]);axis=norm(axis)>1e-8?unit(axis):[0,0,1];
  let minNormal=Infinity,maxNormal=-Infinity,maxOffset=0,failed=0;
  let back=V.map((p,i)=>{let initial=mode==="bounded_axis"?axis:mul(sub(p,solid.vertices[i+n]),1/t),r=fit(incident[i],initial);if(!r.feasible)failed++;minNormal=Math.min(minNormal,r.minimum*t);maxNormal=Math.max(maxNormal,r.maximum*t);maxOffset=Math.max(maxOffset,norm(r.x)*t);return sub(p,mul(r.x,t))});
  return {vertices:V.concat(back),triangles:solid.triangles,metrics:{mode,thickness:t,minNormal,maxNormal,maxOffset,failedConstraints:failed,originalVertices:n,scope:"Projeções locais nas normais das faces; não é espessura física medida."}}
 }
 function reason(a){if(a.error)return /vértice não manifold/i.test(a.error)?"vertex_link":/não manifold|orientação/i.test(a.error)?"edge_topology":/degenerad/i.test(a.error)?"degenerate":"construction";if(a.ok)return "accepted";if(!a.adequate&&!a.geometryOK)return "projection_and_geometry";if(!a.adequate)return "projection";return "geometry"}
 function search(m,t,min,E,R,V8,{allowReduction=false}={}){
  if(![t,min].every(Number.isFinite)||min<.3||t>8||min>t)throw Error("Limites inválidos");
  let levels=[t];if(allowReduction&&min<t)for(let i=1;i<=4;i++)levels.push(t-(t-min)*i/4);
  let attempts=[],candidate=null;
  for(let level of levels){
   let prev=V8.search(m,level,level,E,R);attempts.push(...prev.attempts.map(a=>({...a,origin:"V8",reason:reason(a)})));
   if(prev.candidate){candidate=prev.candidate;break}
   for(let mode of ["bounded_mean","bounded_planes","bounded_axis"]){let a={t:level,mode,origin:"V9",ok:false};try{let solid=build(m,level,V8,mode),q=R.solidAudit(solid,E);a.metrics=solid.metrics;a.adequate=!solid.metrics.failedConstraints&&solid.metrics.minNormal>=.8*level-1e-9&&solid.metrics.maxNormal<=1.25*level+1e-9;a.geometryOK=q.ok;a.contacts=q.contacts.contacts;a.overlaps=q.adjacent.overlaps;a.uncertain=q.adjacent.uncertain;a.ok=a.adequate&&q.ok;if(a.ok)candidate={solid,audit:q}}catch(e){a.error=String(e.message||e)}a.reason=reason(a);attempts.push(a);if(candidate)break}
   if(candidate)break
  }
  return {status:candidate?(candidate.solid.metrics.thickness===t?"accepted_requested":"accepted_reduced"):"blocked",requested:t,minimum:min,candidate,attempts,diagnostic:[...new Set(attempts.map(a=>a.reason))],scope:"V8 preservada como primeira opção; nenhum critério relaxado, sem aprovação física."}
 }
 return {fit,build,search}
})();
if(typeof module!=="undefined")module.exports=MesaSolidV9;
