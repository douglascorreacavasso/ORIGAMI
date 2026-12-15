"use strict";
const MesaAdjV5=(function makeAdjV5(){
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),mul=(a,k)=>a.map(x=>x*k),add=(a,b)=>a.map((x,i)=>x+b[i]);
 const unit=a=>mul(a,1/norm(a));
 function clip2(subject,clip,eps){
  const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),sgn=Math.sign(side(clip[0],clip[1],clip[2]));
  let out=subject;
  for(let j=0;j<3;j++){let a=clip[j],b=clip[(j+1)%3],old=out;out=[];let len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!len)return [];const d=p=>sgn*side(a,b,p)/len;for(let i=0;i<old.length;i++){let p=old[i],q=old[(i+1)%old.length],dp=d(p),dq=d(q),ip=dp>=-eps,iq=dq>=-eps;if(ip)out.push(p);if(ip!==iq){let t=(dp+eps)/(dp-dq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}}}
  return out
 }
 function interval(T,O,N,dir,eps){let d=T.map(p=>dot(sub(p,O),N)),values=[];for(let i=0;i<3;i++){let j=(i+1)%3;if(Math.abs(d[i])<=eps)values.push(dot(sub(T[i],O),dir));if(d[i]*d[j]<0&&Math.abs(d[i]-d[j])>eps){let t=d[i]/(d[i]-d[j]);values.push(dot(sub(add(T[i],mul(sub(T[j],T[i]),t)),O),dir))}}return values.length?[Math.min(...values),Math.max(...values)]:null}
 function pair(V,a,b,eps=1e-7){
  const common=a.filter(i=>b.includes(i));if(!common.length)return "not_adjacent";if(common.length===3)return "duplicate";
  let A=a.map(i=>V[i]),B=b.map(i=>V[i]),O=V[common[0]],n=unit(cross(sub(A[1],A[0]),sub(A[2],A[0]))),m=unit(cross(sub(B[1],B[0]),sub(B[2],B[0]))),axis=cross(n,m),s=norm(axis),size=Math.max(...A.concat(B).map(p=>norm(sub(p,O))),eps);
  const coplanar=A.every(p=>Math.abs(dot(sub(p,O),m))<=eps)&&B.every(p=>Math.abs(dot(sub(p,O),n))<=eps);
  if(coplanar){let u=unit(sub(A.find(p=>norm(sub(p,O))>eps)||A[1],O)),v=cross(n,u),proj=p=>[dot(sub(p,O),u),dot(sub(p,O),v)],C=clip2(A.map(proj),B.map(proj),eps*.1);
   if(common.length===1){let r=Math.max(0,...C.map(p=>Math.hypot(...p)));return r>eps*10?"overlap_beyond_shared":r>eps*2?"uncertain":"shared_only"}
   let E=proj(V[common[1]]),l=Math.hypot(...E),distance=p=>Math.abs(E[0]*p[1]-E[1]*p[0])/l,r=Math.max(0,...C.map(distance));return r>eps*10?"overlap_beyond_shared":r>eps*2?"uncertain":"shared_only"
  }
  if(s<Math.max(1e-12,eps/size))return "uncertain";
  if(common.length===2)return "shared_only"; // distinct planes meet on the common edge's line
  let dir=mul(axis,1/s),I=interval(A,O,m,dir,eps),J=interval(B,O,n,dir,eps);
  if(!I||!J)return "uncertain";let lo=Math.max(I[0],J[0]),hi=Math.min(I[1],J[1]),extent=Math.max(0,-lo,hi);
  return hi>=lo-eps&&extent>eps*10?"overlap_beyond_shared":extent>eps*2?"uncertain":"shared_only"
 }
 function report(V,F,{epsilon=1e-7,maxPairs=250000}={}){
  if(!Array.isArray(V)||!Array.isArray(F)||!Number.isFinite(epsilon)||epsilon<=0||!Number.isSafeInteger(maxPairs)||maxPairs<1||F.length>200000)throw Error("Entrada inválida");
  let by=new Map(),valid=0,invalid=0,seen=new Set(),tested=0,sharedOnly=0,overlaps=0,duplicates=0,uncertain=0,truncated=false,examples=[];
  for(let i=0;i<F.length;i++){let f=F[i];if(!Array.isArray(f)||f.length!==3||new Set(f).size!==3||!f.every(k=>Number.isInteger(k)&&k>=0&&k<V.length&&Array.isArray(V[k])&&V[k].length===3&&V[k].every(Number.isFinite))){invalid++;continue}let [a,b,c]=f.map(k=>V[k]);if(norm(cross(sub(b,a),sub(c,a)))<=epsilon*epsilon){invalid++;continue}valid++;for(let v of f){if(!by.has(v))by.set(v,[]);by.get(v).push(i)}}
  outer:for(let list of by.values())for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){let a=list[i],b=list[j],k=a+":"+b;if(seen.has(k))continue;if(tested>=maxPairs){truncated=true;break outer}seen.add(k);tested++;let type=pair(V,F[a],F[b],epsilon);if(type==="shared_only")sharedOnly++;else{if(type==="overlap_beyond_shared")overlaps++;else if(type==="duplicate")duplicates++;else uncertain++;if(examples.length<100)examples.push({a,b,type})}}
  return {valid,invalid,tested,sharedOnly,overlaps,duplicates,uncertain,truncated,examples,scope:"Pares de triângulos com índices compartilhados, superfície sem espessura; proximidade numérica pode ser indeterminada."}
 }
 return {report,pair}
})();
if(typeof module!=="undefined")module.exports=MesaAdjV5;
