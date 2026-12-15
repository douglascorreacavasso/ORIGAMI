"use strict";
const MesaSolidV8=(function makeSolidV8(){
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),key=(a,b)=>Math.min(a,b)+":"+Math.max(a,b);
 function solve(M,b){let A=M.map((r,i)=>r.concat(b[i]));for(let j=0;j<3;j++){let k=j;for(let i=j+1;i<3;i++)if(Math.abs(A[i][j])>Math.abs(A[k][j]))k=i;[A[j],A[k]]=[A[k],A[j]];let p=A[j][j];if(Math.abs(p)<1e-12)throw Error("Sistema singular");for(let l=j;l<4;l++)A[j][l]/=p;for(let i=0;i<3;i++)if(i!==j){let v=A[i][j];for(let l=j;l<4;l++)A[i][l]-=v*A[j][l]}}return A.map(r=>r[3])}
 function build(m,t,{mode="planes",regularization=.0001,miterLimit=4}={}){
  if(!Number.isFinite(t)||t<=0||t>8||!["planes","average"].includes(mode)||!Number.isFinite(regularization)||regularization<=0||!Number.isFinite(miterLimit)||miterLimit<1)throw Error("Parâmetros inválidos");
  if(!Array.isArray(m.vertices)||!Array.isArray(m.triangles)||!m.triangles.length||m.triangles.length>50000)throw Error("Malha vazia ou acima do limite");
  let used=[...new Set(m.triangles.flat())],map=new Map(used.map((v,i)=>[v,i])),V=used.map(i=>{let p=m.vertices[i];if(!Number.isInteger(i)||!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error("Vértice inválido");return p.slice()}),F=m.triangles.map(f=>{if(f.length!==3||new Set(f).size!==3)throw Error("Triângulo inválido");return f.map(i=>map.get(i))});
  let incident=V.map(()=>[]),edges=new Map(),normals=[],raw=[];
  for(let i=0;i<F.length;i++){let f=F[i],[a,b,c]=f.map(k=>V[k]),n=cross(sub(b,a),sub(c,a)),l=len(n);if(l<1e-8)throw Error("Triângulo degenerado");raw.push(n);normals.push(mul(n,1/l));for(let k of f)incident[k].push(i);for(let j=0;j<3;j++){let a=f[j],b=f[(j+1)%3],k=key(a,b);if(!edges.has(k))edges.set(k,[]);edges.get(k).push({a,b,face:i})}}
  for(let e of edges.values())if(e.length>2||e.length===2&&e[0].a===e[1].a)throw Error("Aresta não manifold ou orientação inconsistente");
  // Validate vertex links: each vertex must have a single connected fan, with 0 or 2 boundary edges.
  let links=V.map(()=>new Map()),boundary=V.map(()=>0);
  for(let e of edges.values()){let {a,b}=e[0];if(e.length===1){boundary[a]++;boundary[b]++}else for(let v of [a,b]){let L=links[v],i=e[0].face,j=e[1].face;if(!L.has(i))L.set(i,[]);if(!L.has(j))L.set(j,[]);L.get(i).push(j);L.get(j).push(i)}}
  for(let v=0;v<V.length;v++){let seen=new Set([incident[v][0]]),q=[incident[v][0]];for(let j=0;j<q.length;j++)for(let k of links[v].get(q[j])||[])if(!seen.has(k)){seen.add(k);q.push(k)}if(seen.size!==incident[v].length||![0,2].includes(boundary[v]))throw Error("Junção de vértice não manifold: "+used[v])}
  let offsets=[],minNormal=Infinity,maxNormal=-Infinity,maxOffset=0,limited=0;
  for(let i=0;i<V.length;i++){let ids=incident[i],d;
   if(mode==="average"){let n=ids.reduce((s,k)=>add(s,raw[k]),[0,0,0]);if(len(n)<1e-10)throw Error("Normal média indefinida");d=mul(n,-t/len(n))}
   else{let M=Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>j===k?regularization:0)),b=[0,0,0];for(let k of ids){let n=normals[k];for(let j=0;j<3;j++){b[j]-=n[j]*t;for(let l=0;l<3;l++)M[j][l]+=n[j]*n[l]}}d=solve(M,b)}
   if(len(d)>miterLimit*t){d=mul(d,miterLimit*t/len(d));limited++}
   offsets.push(d);maxOffset=Math.max(maxOffset,len(d));for(let k of ids){let v=-dot(d,normals[k]);minNormal=Math.min(minNormal,v);maxNormal=Math.max(maxNormal,v)}
  }
  let n=V.length,T=F.concat(F.map(f=>f.slice().reverse().map(i=>i+n)));for(let e of edges.values())if(e.length===1){let {a,b}=e[0];T.push([b,a,a+n],[b,a+n,b+n])}
  return {vertices:V.concat(V.map((p,i)=>add(p,offsets[i]))),triangles:T,metrics:{mode,regularization,thickness:t,minNormal,maxNormal,maxOffset,limited,originalVertices:n,scope:"Projeção do deslocamento na normal de cada face original; não é espessura física medida."}}
 }
 function search(m,requested,minimum,engines,audit,{minRatio=.8,allowReduction=false}={}){
  if(!Number.isFinite(requested)||!Number.isFinite(minimum)||requested<.3||requested>8||minimum<.3||minimum>requested||!Number.isFinite(minRatio)||minRatio<=0||minRatio>1)throw Error("Limites de espessura inválidos");
  let levels=[requested];if(allowReduction&&minimum<requested)for(let i=1;i<=4;i++)levels.push(requested-(requested-minimum)*i/4);
  let attempts=[],candidate=null;
  for(let t of levels){for(let opts of [{mode:"planes",regularization:.0001},{mode:"planes",regularization:.01},{mode:"average"}]){try{let solid=build(m,t,opts),r=audit.solidAudit(solid,engines),adequate=solid.metrics.minNormal>=t*minRatio&&solid.metrics.maxNormal<=t*1.25,ok=r.ok&&adequate;attempts.push({t,mode:opts.mode,regularization:opts.regularization??null,ok,geometryOK:r.ok,adequate,metrics:solid.metrics,contacts:r.contacts.contacts,overlaps:r.adjacent.overlaps,uncertain:r.adjacent.uncertain});if(ok){candidate={solid,audit:r};break}}catch(e){attempts.push({t,mode:opts.mode,ok:false,error:String(e.message||e)})}}if(candidate)break}
  return {status:candidate?(candidate.solid.metrics.thickness===requested?"accepted_requested":"accepted_reduced"):"blocked",requested,minimum,attempts,candidate,scope:"Candidato experimental; não modifica malha de referência, não certifica impressão. Redução somente quando explicitamente permitida."}
 }
 return {build,search}
})();
if(typeof module!=="undefined")module.exports=MesaSolidV8;
