"use strict";
const MesaGeoV3=(function makeGeoV3(){
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a);
 const edges=t=>[sub(t[1],t[0]),sub(t[2],t[1]),sub(t[0],t[2])];
 function intersects(a,b,eps=1e-7){
  const e=edges(a),f=edges(b),n=cross(e[0],e[1]),m=cross(f[0],f[1]);
  const axes=[n,m,...e.flatMap(x=>f.map(y=>cross(x,y))),...e.map(x=>cross(n,x)),...f.map(x=>cross(m,x))];
  const origin=a[0],A=a.map(p=>sub(p,origin)),B=b.map(p=>sub(p,origin));
  for(let axis of axes){const l=norm(axis);if(l<1e-15)continue;let u=axis.map(x=>x/l),p=A.map(x=>dot(x,u)),q=B.map(x=>dot(x,u));if(Math.max(...p)<Math.min(...q)-eps||Math.max(...q)<Math.min(...p)-eps)return false}
  return true
 }
 function collisionReport(V,F,{epsilon=1e-7,maxPairs=250000,maxExamples=100}={}){
  if(!Array.isArray(V)||!Array.isArray(F)||!Number.isFinite(epsilon)||epsilon<=0||!Number.isSafeInteger(maxPairs)||maxPairs<1||!Number.isSafeInteger(maxExamples)||maxExamples<0||maxExamples>1000||F.length>200000)throw Error("Parâmetros de auditoria inválidos");
  const boxes=[];let invalid=0;
  for(let i=0;i<F.length;i++){let f=F[i];if(!Array.isArray(f)||f.length!==3||new Set(f).size!==3||!f.every(k=>Number.isInteger(k)&&k>=0&&k<V.length&&Array.isArray(V[k])&&V[k].length===3&&V[k].every(Number.isFinite))){invalid++;continue}let t=f.map(k=>V[k]),e=edges(t);if(norm(cross(e[0],e[1]))<=epsilon*epsilon){invalid++;continue}boxes.push({i,f,t,min:[0,1,2].map(k=>Math.min(...t.map(p=>p[k]))),max:[0,1,2].map(k=>Math.max(...t.map(p=>p[k])))})}
  boxes.sort((a,b)=>a.min[0]-b.min[0]);let scanned=0,tested=0,shared=0,hits=0,truncated=false,examples=[];
  outer:for(let i=0;i<boxes.length;i++){let a=boxes[i];for(let j=i+1;j<boxes.length;j++){let b=boxes[j];if(b.min[0]>a.max[0]+epsilon)break;if(scanned>=maxPairs){truncated=true;break outer}scanned++;if([1,2].some(k=>b.min[k]>a.max[k]+epsilon||a.min[k]>b.max[k]+epsilon))continue;if(a.f.some(k=>b.f.includes(k))){shared++;continue}tested++;if(intersects(a.t,b.t,epsilon)){hits++;if(examples.length<maxExamples)examples.push([Math.min(a.i,b.i),Math.max(a.i,b.i)])}}}
  return {triangles:F.length,valid:boxes.length,invalid,scanned,tested,sharedSkipped:shared,contacts:hits,examples,truncated,status:hits?"contacts_found":truncated||invalid||shared?"partial_no_contact":"no_contact_in_tested_scope",scope:"Triângulos sem vértice compartilhado; contato inclusive, sem espessura. Não certifica ausência de colisão."}
 }
 function traceReport(paths){
  if(!Array.isArray(paths)||paths.length>10000)throw Error("Traçados inválidos");
  let segments=[],zero=0,outside=0;
  for(let p of paths){if(!Array.isArray(p)||!p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)))throw Error("Ponto inválido");outside+=p.filter(q=>q.some(v=>v<0||v>1)).length;for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i];if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-10)zero++;else segments.push([a,b])}}
  if(segments.length>2000)throw Error("Traçado acima do limite");
  let seen=new Set(),duplicates=0,properCrossings=0,examples=[];let key=p=>p.join(","),orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let i=0;i<segments.length;i++){let [a,b]=segments[i],k=[key(a),key(b)].sort().join("|");if(seen.has(k))duplicates++;seen.add(k);for(let j=0;j<i;j++){let [c,d]=segments[j],p=orient(a,b,c),q=orient(a,b,d),r=orient(c,d,a),s=orient(c,d,b);if(((p>1e-10&&q< -1e-10)||(q>1e-10&&p< -1e-10))&&((r>1e-10&&s< -1e-10)||(s>1e-10&&r< -1e-10))){properCrossings++;if(examples.length<20)examples.push([j,i])}}}
  return {segments:segments.length,zero,duplicates,outside,properCrossings,examples,scope:"Cruzamentos internos de segmentos, não defeitos confirmados; podem ser junções válidas."}
 }
 function solvePoint(views,{maxRms=2,minPivotRatio=1e-5}={}){
  if(!Array.isArray(views)||views.length<2||views.length>30||!Number.isFinite(maxRms)||maxRms<0||!Number.isFinite(minPivotRatio)||minPivotRatio<=0||minPivotRatio>=1)throw Error("São necessárias duas ou mais vistas e limites válidos.");
  let rows=[],values=[];
  for(let v of views){let {yaw,pitch,scale,cx,cy,u,w}=v;if(![yaw,pitch,scale,cx,cy,u,w].every(Number.isFinite)||scale<=0)throw Error("Vista inválida");let a=yaw*Math.PI/180,b=pitch*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);rows.push([scale*ca,0,scale*sa],[ -scale*sb*sa,-scale*cb,scale*sb*ca]);values.push(u-cx,w-cy)}
  let M=Array.from({length:3},(_,i)=>[...Array.from({length:3},(_,j)=>rows.reduce((s,r)=>s+r[i]*r[j],0)),rows.reduce((s,r,j)=>s+r[i]*values[j],0)]),pivots=[];
  const matrixScale=Math.max(...M.flatMap(r=>r.slice(0,3).map(Math.abs)));
  for(let j=0;j<3;j++){let k=j;for(let i=j+1;i<3;i++)if(Math.abs(M[i][j])>Math.abs(M[k][j]))k=i;[M[j],M[k]]=[M[k],M[j]];let p=M[j][j];if(Math.abs(p)<=matrixScale*minPivotRatio)return {status:"insufficient_geometry",point:null,rms:null};pivots.push(Math.abs(p));for(let l=j;l<4;l++)M[j][l]/=p;for(let i=0;i<3;i++)if(i!==j){let v=M[i][j];for(let l=j;l<4;l++)M[i][l]-=v*M[j][l]}}
  let point=M.map(r=>r[3]),residuals=views.map((_,i)=>Math.hypot(dot(rows[2*i],point)-values[2*i],dot(rows[2*i+1],point)-values[2*i+1])),rms=Math.sqrt(residuals.reduce((s,r)=>s+r*r,0)/views.length);
  return {status:rms<=maxRms?"estimated":"inconsistent",point:rms<=maxRms?point:null,rms,residuals,pivotRatio:Math.min(...pivots)/Math.max(...pivots),method:"Ajuste ortográfico por mínimos quadrados; unidades da escala fornecida; não é calibração física."}
 }
 return {collisionReport,traceReport,solvePoint}
})();
if(typeof module!=="undefined")module.exports=MesaGeoV3;
