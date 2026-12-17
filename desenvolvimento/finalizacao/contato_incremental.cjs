'use strict';
// Independent, read-only diagnostic. Uses the existing ORIGAMI topology and distance engines.
const crypto=require('node:crypto');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const kinds=['sameGroupNonincident','sameGroupIncident','betweenGroups','unknownGroup'];
function create(mesh, {audit,featureDistance}, options={}, previous=null){
 const gap=options.gap??.001, exampleLimit=options.exampleLimit??16;
 if(!Number.isFinite(gap)||gap<=0||!Number.isSafeInteger(exampleLimit)||exampleLimit<0||exampleLimit>100)throw Error('invalid audit options');
 const topology=audit(mesh); if(topology.bad||topology.degenerate||topology.duplicates){if(previous)throw Error('invalid mesh cannot resume');return {step(){return {status:'invalid_mesh',topology,certified:false,complete:true};},snapshot(){return null;}};}
 const key=hash([mesh.V,mesh.F,mesh.grupos??null,gap,exampleLimit,options.engineId??null]);
 const owner=Array(mesh.F.length).fill(-1);
 if(mesh.grupos!==undefined){if(!Array.isArray(mesh.grupos))throw Error('invalid groups');for(let i=0;i<mesh.grupos.length;i++){const g=mesh.grupos[i];if(!g||!Number.isInteger(g.de)||!Number.isInteger(g.ate)||g.de<0||g.ate>mesh.F.length||g.de>=g.ate)throw Error('invalid group');for(let j=g.de;j<g.ate;j++){if(owner[j]!==-1)throw Error('overlapping groups');owner[j]=i;}}}
 const boxes=mesh.F.map((f,i)=>{const p=f.map(v=>mesh.V[v]);return {i,f,p,lo:[0,1,2].map(k=>Math.min(...p.map(v=>v[k]))),hi:[0,1,2].map(k=>Math.max(...p.map(v=>v[k])))};}).sort((a,b)=>a.lo[0]-b.lo[0]||a.i-b.i);
 let s={version:1,key,i:0,j:1,tested:0,uncertain:0,counts:Object.fromEntries(kinds.map(k=>[k,0])),examples:{},flagged:[],complete:false};
 if(previous){const {checksum,...data}=previous;if(checksum!==hash(data)||data.version!==1||data.key!==key)throw Error('checkpoint invalid or geometry/engine changed');s=structuredClone(data);if(!Number.isInteger(s.i)||!Number.isInteger(s.j)||s.i<0||s.i>boxes.length||s.j<s.i+1||s.j>Math.max(boxes.length,s.i+1)||!Number.isSafeInteger(s.tested)||s.tested<0||!Number.isSafeInteger(s.uncertain)||s.uncertain<0||kinds.some(k=>!Number.isSafeInteger(s.counts[k])||s.counts[k]<0))throw Error('invalid checkpoint cursor');}
 const flagged=new Set(s.flagged);
 function snapshot(){let data={...s,flagged:[...flagged].sort((a,b)=>a-b)};return structuredClone({...data,checksum:hash(data)});}
 function report(){const total=kinds.reduce((a,k)=>a+s.counts[k],0);return {status:!s.complete||s.uncertain?'inconclusive':!topology.ok?'topology_blocked':total?'contacts_to_review':'no_proximity_detected',topology,tested:s.tested,counts:{...s.counts},total,flaggedFaces:flagged.size,uncertain:s.uncertain,budget:!s.complete,examples:structuredClone(s.examples),gap,complete:s.complete,certified:false,scope:'Static proximity only; does not prove absence of collision, intended glue, fit, or physical assembly.'};}
 function step(maxPairs=10000,maxScans=1000000){
  if(!Number.isSafeInteger(maxPairs)||maxPairs<1||!Number.isSafeInteger(maxScans)||maxScans<1)throw Error('invalid batch');
  let work=0,scans=0;
  while(!s.complete&&work<maxPairs&&scans<maxScans){scans++;if(s.i>=boxes.length-1){s.complete=true;s.i=boxes.length;s.j=s.i+1;break;}
   const a=boxes[s.i];if(s.j>=boxes.length||boxes[s.j].lo[0]>a.hi[0]+gap){s.i++;s.j=s.i+1;continue;}
   const b=boxes[s.j];if([1,2].some(k=>a.lo[k]>b.hi[k]+gap||b.lo[k]>a.hi[k]+gap)){s.j++;continue;}
   const shared=a.f.filter(v=>b.f.includes(v)).length,dist=featureDistance(a.f,b.f,a.p,b.p);s.j++;work++;s.tested++;
   if(!Number.isFinite(dist)){s.uncertain++;continue;}if(dist>gap)continue;
   const g=owner[a.i],h=owner[b.i],kind=g<0||h<0?'unknownGroup':g!==h?'betweenGroups':shared?'sameGroupIncident':'sameGroupNonincident';
   s.counts[kind]++;flagged.add(a.i);flagged.add(b.i);s.examples[kind]??=[];if(s.examples[kind].length<exampleLimit)s.examples[kind].push({faces:[a.i,b.i],groups:[g,h],shared,distance:dist});
  }
  return report();
 }
 return {step,snapshot,report};
}
module.exports={create,hash};
