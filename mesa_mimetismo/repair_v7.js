"use strict";
const MesaRepairV7=(function makeRepairV7(){
 const key=(a,b)=>Math.min(a,b)+":"+Math.max(a,b);
 function summary(m,clear,geo,adj,top,o){
  const c=clear.report(m.vertices,m.triangles,o),g=geo.collisionReport(m.vertices,m.triangles),a=adj.report(m.vertices,m.triangles),t=top.meshReport(m.vertices,m.triangles);
  return {clear:c,contacts:g,adjacent:a,topology:t,complete:!c.truncated&&!c.invalid&&!c.uncertain&&!g.truncated&&!g.invalid&&!a.truncated&&!a.invalid&&!a.uncertain&&c.examples.length===c.risk&&g.examples.length===g.contacts&&a.examples.length===a.overlaps+a.duplicates}
 }
 function search(z,build,engines,{thickness=.25,margin=.1,maxMove=2,maxTrials=48,editable=null}={}){
  if(!Array.isArray(z)||!z.length||z.length>100000||!z.every(Number.isFinite)||!Number.isFinite(maxMove)||maxMove<=0||maxMove>10||!Number.isSafeInteger(maxTrials)||maxTrials<1||maxTrials>120)throw Error("Limites de correção inválidos.");
  const allowed=editable===null?new Set(z.map((_,i)=>i)):new Set(editable);if([...allowed].some(i=>!Number.isInteger(i)||i<0||i>=z.length))throw Error("Seleção inválida");
  const {clear,geo,adj,top}=engines,o={thickness,margin},m=build(z.slice()),base=summary(m,clear,geo,adj,top,o);
  const result={status:"no_improvement",trials:0,failedTrials:0,before:base.clear.risk,after:base.clear.risk,beforeContacts:base.contacts.contacts,afterContacts:base.contacts.contacts,changes:[],depths:null,scope:"Somente Z, mantendo X/Y, faces e aberturas. Nenhuma correção aplicada automaticamente."};
  if(!base.complete){result.status="incomplete_audit";return result}if(!base.clear.risk){result.status="no_risk";return result}
  const riskKeys=new Set(base.clear.examples.map(p=>key(p.a,p.b))),contactKeys=new Set(base.contacts.examples.map(p=>key(...p))),adjKeys=new Set(base.adjacent.examples.map(p=>key(p.a,p.b)+":"+p.type)),sig=JSON.stringify(m.triangles),topKeys=["invalid","degenerate","duplicates","boundary","nonManifold","orientation","components","unused","badVertices"];
  let best=base,bestZ=z.slice(),bestScore=0;
  const candidateIds=[...new Set(base.clear.examples.flatMap(p=>[...m.triangles[p.a],...m.triangles[p.b]]))].filter(i=>allowed.has(i));
  const cost=q=>q.reduce((s,v,i)=>s+Math.abs(v-z[i]),0);
  const safe=(r,v)=>r.complete&&topKeys.every(k=>r.topology[k]===base.topology[k])&&r.clear.examples.every(p=>riskKeys.has(key(p.a,p.b)))&&r.contacts.examples.every(p=>contactKeys.has(key(...p)))&&r.adjacent.examples.every(p=>adjKeys.has(key(p.a,p.b)+":"+p.type))&&v.triangles.length===m.triangles.length&&v.vertices.length===m.vertices.length&&JSON.stringify(v.triangles)===sig&&v.vertices.every((p,i)=>Math.abs(p[0]-m.vertices[i][0])<1e-8&&Math.abs(p[1]-m.vertices[i][1])<1e-8);
  function tryZ(q){if(result.trials>=maxTrials||!q.some((v,i)=>v!==z[i])||q.some((v,i)=>Math.abs(v-z[i])>maxMove+1e-9||v!==z[i]&&!allowed.has(i)))return;result.trials++;try{let v=build(q),r=summary(v,clear,geo,adj,top,o);if(!safe(r,v)||r.clear.risk>=base.clear.risk||r.contacts.contacts>base.contacts.contacts||r.adjacent.overlaps>base.adjacent.overlaps)return;let c=cost(q);if(r.clear.risk<best.clear.risk||r.clear.risk===best.clear.risk&&(r.contacts.contacts<best.contacts.contacts||r.contacts.contacts===best.contacts.contacts&&c<bestScore)){best=r;bestZ=q.slice();bestScore=c}}catch{result.failedTrials++}}
  for(let fraction of [.25,.5,1]){if(!candidateIds.length)break;let center=candidateIds.reduce((s,i)=>s+z[i],0)/candidateIds.length,range=Math.max(...candidateIds.map(i=>Math.abs(z[i]-center)));if(range>1e-9){let q=z.slice();for(let i of candidateIds)q[i]+=fraction*maxMove*(z[i]-center)/range;tryZ(q)}}
  for(let fraction of [.25,.5,1])for(let i of candidateIds){for(let sign of [-1,1]){let q=bestZ.slice();q[i]=z[i]+sign*fraction*maxMove;tryZ(q)}if(result.trials>=maxTrials)break}
  if(best!==base){result.status="improved";result.after=best.clear.risk;result.afterContacts=best.contacts.contacts;result.depths=bestZ;result.changes=bestZ.flatMap((v,i)=>v===z[i]?[]:[{node:i,before:z[i],after:v,delta:v-z[i]}])}
  return result
 }
 function solidAudit(m,engines){const {geo,adj,top}=engines,t=top.meshReport(m.vertices,m.triangles),g=geo.collisionReport(m.vertices,m.triangles),a=adj.report(m.vertices,m.triangles);let ok=!!m.triangles.length&&!t.badVertices&&!t.invalid&&!t.degenerate&&!t.duplicates&&!t.nonManifold&&!t.orientation&&!t.boundary&&!g.contacts&&!g.invalid&&!g.truncated&&!a.overlaps&&!a.duplicates&&!a.invalid&&!a.uncertain&&!a.truncated;return {ok,topology:t,contacts:g,adjacent:a,scope:"Superfície espessada fechada e auditada, sem certificação de impressão ou colisão dinâmica."}}
 return {search,solidAudit}
})();
if(typeof module!=="undefined")module.exports=MesaRepairV7;
