/* Static proximity screening for papercraft surfaces.
 * Separate authored modules may touch intentionally; never infer glue, fit, or physical approval.
 * All positions are in mesh units (cm for the historical masks).
 */
(function(root){'use strict';
const C=typeof module==='object'?require('./folha_v09'):root.folhaV09;
const A=typeof module==='object'?require('./origami_v02'):root.origamiV02;
function inspect(m,opts={}){
 const gap=opts.gap??.001,limit=opts.maxPairs??200000,exampleLimit=opts.exampleLimit??16;
 if(!Number.isFinite(gap)||gap<=0||!Number.isSafeInteger(limit)||limit<1||!Number.isSafeInteger(exampleLimit)||exampleLimit<0||exampleLimit>100)throw Error('Parâmetros de auditoria inválidos');
 const topo=A.audit(m);if(topo.bad||topo.degenerate||topo.duplicates)return {status:'invalid_mesh',topology:topo,certified:false};
 const owner=Array(m.F.length).fill(-1);
 if(m.grupos!==undefined){if(!Array.isArray(m.grupos))throw Error('Grupos inválidos');for(let i=0;i<m.grupos.length;i++){const g=m.grupos[i];if(!g||!Number.isInteger(g.de)||!Number.isInteger(g.ate)||g.de<0||g.ate>m.F.length||g.de>=g.ate)throw Error('Grupo inválido');for(let j=g.de;j<g.ate;j++){if(owner[j]!==-1)throw Error('Grupos sobrepostos');owner[j]=i;}}}
 const boxes=m.F.map((f,i)=>{const p=f.map(v=>m.V[v]);return {i,f,p,lo:[0,1,2].map(k=>Math.min(...p.map(v=>v[k]))),hi:[0,1,2].map(k=>Math.max(...p.map(v=>v[k])))};}).sort((a,b)=>a.lo[0]-b.lo[0]||a.i-b.i);
 const counts={sameGroupNonincident:0,sameGroupIncident:0,betweenGroups:0,unknownGroup:0},examples={},flaggedFaces=new Set();let tested=0,uncertain=0,budget=false;
 outer:for(let i=0;i<boxes.length;i++){const a=boxes[i];for(let j=i+1;j<boxes.length&&boxes[j].lo[0]<=a.hi[0]+gap;j++){const b=boxes[j];if([1,2].some(k=>a.lo[k]>b.hi[k]+gap||b.lo[k]>a.hi[k]+gap))continue;if(tested>=limit){budget=true;break outer;}tested++;
 const shared=a.f.filter(v=>b.f.includes(v)).length,dist=C.featureDistance(a.f,b.f,a.p,b.p);
 if(!Number.isFinite(dist)){uncertain++;continue;}if(dist>gap)continue;
 const g=owner[a.i],h=owner[b.i],kind=g<0||h<0?'unknownGroup':g!==h?'betweenGroups':shared?'sameGroupIncident':'sameGroupNonincident';
 counts[kind]++;flaggedFaces.add(a.i);flaggedFaces.add(b.i);
 if(!examples[kind])examples[kind]=[];if(examples[kind].length<exampleLimit)examples[kind].push({faces:[a.i,b.i],groups:[g,h],shared,distance:dist});
 }}
 const total=Object.values(counts).reduce((a,b)=>a+b,0);
 return {status:budget||uncertain?'inconclusive':!topo.ok?'topology_blocked':total?'contacts_to_review':'no_proximity_detected',topology:topo,tested,counts,total,flaggedFaces:flaggedFaces.size,uncertain,budget,examples,gap,certified:false,scope:'Static feature proximity; excludes physical crease thickness and does not distinguish intended glue contacts or prove absence of global collisions.'};
}
const api={inspect};if(typeof module==='object')module.exports=api;else root.maskContactV1=api;})(typeof window!=='undefined'?window:this);
