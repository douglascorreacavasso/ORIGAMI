"use strict";
const MesaSolidV10=(function makeSolidV10(){
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a));
 function activeFit(normals,target=[0,0,0],{low=.8,high=1.25,cap=4,maxNormals=24}={}){
  if(!Array.isArray(normals)||!normals.length||!normals.every(n=>Array.isArray(n)&&n.length===3&&n.every(Number.isFinite)&&Math.abs(norm(n)-1)<1e-6)||!Array.isArray(target)||target.length!==3||!target.every(Number.isFinite)||!Number.isFinite(low)||!Number.isFinite(high)||!Number.isFinite(cap)||low<=0||high<low||cap<=0||!Number.isSafeInteger(maxNormals)||maxNormals<1||maxNormals>32)throw Error("Restrições inválidas");
  let N=[];for(let n of normals)if(!N.some(q=>norm(sub(q,n))<1e-9))N.push(n);
  const valid=x=>normals.every(n=>{let p=dot(n,x);return p>=low-1e-9&&p<=high+1e-9}),report=(status,x,examined)=>({status,x,examined,uniqueNormals:N.length,minNorm:x?norm(x):null,minimum:x?Math.min(...normals.map(n=>dot(n,x))):null,maximum:x?Math.max(...normals.map(n=>dot(n,x))):null});
  if(valid(target)&&norm(target)<=cap+1e-9)return report("feasible",target.slice(),0);
  // Exact opposing/too-wide pair: any feasible vector has norm at least 2*low / |n1+n2|.
  for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)if(cap*norm(add(N[i],N[j]))<2*low-1e-8)return report("pair_cap_conflict",null,0);
  if(N.length>maxNormals)return report("budget_exceeded",null,0);
  let C=N.flatMap(n=>[{n,b:low},{n,b:high}]),best=null,bestCost=Infinity,shortest=null,shortCost=Infinity,examined=0;
  // Projection onto one to three independent active planes. Closest point to origin
  // in a nonempty convex polyhedron in R^3 is represented by such an active set.
  function project(active,origin){let A=active.map(({n,b})=>[...active.map(q=>dot(n,q.n)),b-dot(n,origin)]),k=A.length;for(let j=0;j<k;j++){let p=j;for(let i=j+1;i<k;i++)if(Math.abs(A[i][j])>Math.abs(A[p][j]))p=i;[A[j],A[p]]=[A[p],A[j]];let d=A[j][j];if(Math.abs(d)<1e-12)return null;for(let l=j;l<=k;l++)A[j][l]/=d;for(let i=0;i<k;i++)if(i!==j){let d=A[i][j];for(let l=j;l<=k;l++)A[i][l]-=d*A[j][l]}}return active.reduce((x,q,i)=>add(x,mul(q.n,A[i][k])),origin.slice())}
  function consider(x){if(!x||!x.every(Number.isFinite)||!valid(x))return;let r=norm(x);if(r<shortCost){shortCost=r;shortest=x}if(r<=cap+1e-9){let c=norm(sub(x,target));if(c<bestCost){bestCost=c;best=x}}}
  function run(a){examined++;consider(project(a,[0,0,0]));if(norm(target)>1e-12)consider(project(a,target))}
  for(let i=0;i<C.length;i++){run([C[i]]);for(let j=i+1;j<C.length;j++){run([C[i],C[j]]);for(let k=j+1;k<C.length;k++)run([C[i],C[j],C[k]])}}
  if(best)return report("feasible",best,examined);
  return {...report(shortest?"cap_conflict_candidate":"no_feasible_candidate",null,examined),shortestFound:shortest?shortCost:null}
 }
 function prepare(m,V8,t){
  let base=V8.build(m,t,{mode:"planes"}),n=base.metrics.originalVertices,V=base.vertices.slice(0,n),F=base.triangles.slice(0,m.triangles.length),incident=V.map(()=>[]),used=[...new Set(m.triangles.flat())];
  for(let i=0;i<F.length;i++){let f=F[i],[a,b,c]=f.map(j=>V[j]),normal=unit(cross(sub(b,a),sub(c,a)));for(let j of f)incident[j].push({normal,face:i})}
  let fits=incident.map((v,i)=>{let N=v.map(q=>q.normal),seed=mul(sub(V[i],base.vertices[i+n]),1/t),r=activeFit(N,seed);return {r,seed,faces:v.map(q=>q.face),originalId:used[i]}});return {base,n,V,F,incident,fits}
 }
 function diagnose(m,V8,t=1.2){let p=prepare(m,V8,t),rows=p.fits.filter(f=>f.r.status!=="feasible").map(f=>({vertex:f.originalId,faces:f.faces,status:f.r.status,uniqueNormals:f.r.uniqueNormals,shortestFound:f.r.shortestFound??null,examined:f.r.examined}));return {vertices:p.n,feasible:p.n-rows.length,blocked:rows.length,rows,scope:"Teste local de restrições; ausência de candidato numérico não constitui prova geral de impossibilidade."}}
 function search(m,t,min,E,R,V8,V9,{allowReduction=false}={}){
  if(![t,min].every(Number.isFinite)||min<.3||t>8||min>t)throw Error("Limites inválidos");
  let levels=[t];if(allowReduction&&min<t)for(let i=1;i<=4;i++)levels.push(t-(t-min)*i/4);
  let attempts=[],candidate=null,diagnostic=null;
  for(let level of levels){let prev=V9.search(m,level,level,E,R,V8);attempts.push(...prev.attempts);if(prev.candidate){candidate=prev.candidate;break}
   try{let p=prepare(m,V8,level);diagnostic={vertices:p.n,blocked:p.fits.filter(f=>f.r.status!=="feasible").length,rows:p.fits.filter(f=>f.r.status!=="feasible").map(f=>({vertex:f.originalId,faces:f.faces,status:f.r.status,uniqueNormals:f.r.uniqueNormals,shortestFound:f.r.shortestFound??null,examined:f.r.examined}))};if(diagnostic.blocked){attempts.push({origin:"V10",t:level,mode:"active_planes",ok:false,reason:"local_constraints",blocked:diagnostic.blocked});break}
    let minNormal=Infinity,maxNormal=-Infinity,maxOffset=0,back=p.V.map((v,i)=>{let x=p.fits[i].r.x;for(let {normal} of p.incident[i]){let q=dot(x,normal)*level;minNormal=Math.min(minNormal,q);maxNormal=Math.max(maxNormal,q)}maxOffset=Math.max(maxOffset,norm(x)*level);return sub(v,mul(x,level))}),solid={vertices:p.V.concat(back),triangles:p.base.triangles,metrics:{mode:"active_planes",thickness:level,minNormal,maxNormal,maxOffset,originalVertices:p.n}},a=R.solidAudit(solid,E),adequate=minNormal>=.8*level-1e-9&&maxNormal<=1.25*level+1e-9&&maxOffset<=4*level+1e-9,ok=a.ok&&adequate;attempts.push({origin:"V10",t:level,mode:"active_planes",ok,geometryOK:a.ok,adequate,metrics:solid.metrics,contacts:a.contacts.contacts,overlaps:a.adjacent.overlaps,uncertain:a.adjacent.uncertain,reason:ok?"accepted":"geometry_or_projection"});if(ok){candidate={solid,audit:a};break}
   }catch(e){attempts.push({origin:"V10",t:level,mode:"active_planes",ok:false,reason:"construction",error:String(e.message||e)});}
  }
  // A local failure is not proof that legacy strategies cannot pass at a lower thickness.
  if(!candidate&&allowReduction&&min<t){let prev=V9.search(m,t,min,E,R,V8,{allowReduction:true});if(prev.candidate)candidate=prev.candidate}
  return {status:candidate?(candidate.solid.metrics.thickness===t?"accepted_requested":"accepted_reduced"):"blocked",requested:t,minimum:min,candidate,attempts,diagnostic:[...new Set(attempts.map(a=>a.reason))],localDiagnostic:diagnostic,scope:"Restrições locais e auditoria geométrica; não comprova espessura física, não altera superfície."}
 }
 return {activeFit,diagnose,search}
})();
if(typeof module!=="undefined")module.exports=MesaSolidV10;
