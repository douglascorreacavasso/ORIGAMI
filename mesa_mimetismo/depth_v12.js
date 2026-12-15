"use strict";
const MesaDepthV12=(function makeDepthV12(){
 const key=(a,b)=>Math.min(a,b)+":"+Math.max(a,b),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function search(z,build,E,R,V8,V9,V10,V11,{thickness=1.2,maxMove=2,maxTrials=60,editable=null,paperThickness=.25,margin=.1}={}){
  if(!Array.isArray(z)||!z.length||!z.every(Number.isFinite)||!Number.isFinite(maxMove)||maxMove<=0||maxMove>10||!Number.isSafeInteger(maxTrials)||maxTrials<1||maxTrials>60||!Number.isFinite(thickness)||thickness<.3||thickness>8)throw Error("Parâmetros de correção inválidos");
  let allowed=new Set(editable===null?z.map((_,i)=>i):editable);if([...allowed].some(i=>!Number.isInteger(i)||i<0||i>=z.length))throw Error("Seleção inválida");
  const prior=V11.search(z,build,E,R,V8,V9,V10,{thickness,maxMove,maxTrials:30,editable,paperThickness,margin});
  if(prior.status==="solid_candidate"||prior.status==="no_local_constraints"||prior.status==="incomplete_audit")return {...prior,baselineV11:{status:prior.status,after:prior.after,trials:prior.trials},extraTrials:0};
  const o={thickness:paperThickness,margin},m=build(z.slice()),d=V10.diagnose(m,V8,thickness),sig=JSON.stringify(m.triangles),t=E.top.meshReport(m.vertices,m.triangles);
  function audit(v){let c=E.clear.report(v.vertices,v.triangles,o),g=E.geo.collisionReport(v.vertices,v.triangles),a=E.adj.report(v.vertices,v.triangles);return {c,g,a,complete:!c.truncated&&!c.invalid&&!c.uncertain&&!g.truncated&&!g.invalid&&!a.truncated&&!a.invalid&&!a.uncertain&&c.examples.length===c.risk&&g.examples.length===g.contacts&&a.examples.length===a.overlaps+a.duplicates}}
  const base=audit(m),result={status:"no_improvement",before:d.blocked,after:d.blocked,trials:0,failedTrials:0,changes:[],depths:null,solidStatus:"not_tested",beforeRows:d.rows,afterRows:d.rows,baselineV11:{status:prior.status,after:prior.after,trials:prior.trials},extraTrials:0,scope:"Busca complementar a V11, mesmo limite total em Z; sem homologação visual."};
  if(!base.complete){result.status="incomplete_audit";return result}if(!d.blocked){result.status="no_local_constraints";return result}
  const keys=new Set(base.c.examples.map(p=>key(p.a,p.b))),gkeys=new Set(base.g.examples.map(p=>key(...p))),akeys=new Set(base.a.examples.map(p=>key(p.a,p.b)+":"+p.type)),tk=["badVertices","invalid","degenerate","duplicates","boundary","nonManifold","orientation","components","unused"];
  let adj=Array.from({length:z.length},()=>new Set());for(let f of m.triangles)for(let i=0;i<3;i++){let a=f[i],b=f[(i+1)%3];if(a<z.length&&b<z.length){adj[a].add(b);adj[b].add(a)}}
  const critical=new Set(d.rows.map(p=>p.vertex));
  const seed=new Set(d.rows.flatMap(p=>[p.vertex,...p.faces.flatMap(i=>m.triangles[i]||[])]).filter(i=>i<z.length)),ring=new Set([...seed,...[...seed].flatMap(i=>[...adj[i]])]),cost=q=>q.reduce((s,v,i)=>s+Math.abs(v-z[i]),0);
  let best=z.slice(),bestD=d,bestCost=0,bestMesh=m,seen=new Set();
  function trial(q){
   if(result.trials>=maxTrials||!q.some((v,i)=>Math.abs(v-z[i])>1e-9))return false;
   const k=q.map(v=>v.toFixed(8)).join(",");if(seen.has(k))return false;seen.add(k);result.trials++;
   if(q.some((v,i)=>!Number.isFinite(v)||Math.abs(v-z[i])>maxMove+1e-9||v!==z[i]&&!allowed.has(i)))return false;
   try{let v=build(q.slice());if(JSON.stringify(v.triangles)!==sig||v.vertices.length!==m.vertices.length||!v.vertices.every((p,i)=>Math.abs(p[0]-m.vertices[i][0])<1e-8&&Math.abs(p[1]-m.vertices[i][1])<1e-8))return false;
    let dd=V10.diagnose(v,V8,thickness),c=cost(q);if(dd.rows.some(p=>!critical.has(p.vertex))||dd.blocked>=d.blocked||dd.blocked>bestD.blocked||dd.blocked===bestD.blocked&&c>=bestCost)return false;
    let a=audit(v),tt=E.top.meshReport(v.vertices,v.triangles);if(!a.complete||!tk.every(k=>tt[k]===t[k])||!a.c.examples.every(p=>keys.has(key(p.a,p.b)))||!a.g.examples.every(p=>gkeys.has(key(...p)))||!a.a.examples.every(p=>akeys.has(key(p.a,p.b)+":"+p.type)))return false;
    best=q.slice();bestD=dd;bestCost=c;bestMesh=v;return true
   }catch(e){result.failedTrials++;return false}
  }
  function smooth(start,ids,fraction,rounds,weighted){let q=start.slice();for(let r=0;r<rounds;r++){let old=q.slice();for(let i of ids){if(!allowed.has(i)||!adj[i].size)continue;let sum=0,w=0;for(let j of adj[i]){let p=m.vertices[i],b=m.vertices[j],k=weighted?1/Math.max(.05,Math.hypot(p[0]-b[0],p[1]-b[1])):1;sum+=old[j]*k;w+=k}q[i]=clamp(old[i]+fraction*(sum/w-old[i]),z[i]-maxMove,z[i]+maxMove)}}return q}
  if(prior.depths)trial(prior.depths);
  // Explore individual critical regions instead of repeatedly flattening the whole mask.
  // All targets are clamped relative to the ORIGINAL depths, never the last proposal.
  for(let pass=0;pass<3&&bestD.blocked&&result.trials<maxTrials;pass++){
   let startCount=bestD.blocked,rows=bestD.rows.slice();
   for(let row of rows){
    if(!bestD.rows.some(p=>p.vertex===row.vertex))continue;
    let ids=[...new Set([row.vertex,...row.faces.flatMap(i=>m.triangles[i]||[])])].filter(i=>allowed.has(i)&&i<z.length);
    let local=new Set(ids);
    for(let f of [.4,.8,1]){trial(smooth(best,local,f,3,true));if(!bestD.blocked||result.trials>=maxTrials)break}
    for(let i of ids){if(!bestD.blocked||result.trials>=maxTrials)break;for(let delta of [-1,1,-.5,.5]){let q=best.slice();q[i]=clamp(q[i]+delta*maxMove,z[i]-maxMove,z[i]+maxMove);trial(q);if(!bestD.blocked||result.trials>=maxTrials)break}}
    if(!bestD.blocked||result.trials>=maxTrials)break
   }
   if(bestD.blocked===startCount)break
  }
  result.extraTrials=result.trials;result.trials+=prior.trials;
  if(bestD.blocked<d.blocked){result.status="improved";result.after=bestD.blocked;result.afterRows=bestD.rows;result.depths=best;result.changes=best.flatMap((v,i)=>v===z[i]?[]:[{node:i,before:z[i],after:v,delta:v-z[i]}]);if(!bestD.blocked){let q=V10.search(bestMesh,thickness,thickness,E,R,V8,V9);result.solidStatus=q.status;if(q.candidate)result.status="solid_candidate"}}
  return result
 }
 return {search}
})();
if(typeof module!=="undefined")module.exports=MesaDepthV12;
