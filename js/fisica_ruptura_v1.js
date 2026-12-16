/* R6: prescribed complete edge-aligned tear; independent disk components.
 * Energy per cut length supplied by caller; no spontaneous crack initiation or propagation solver. */
(function(root){'use strict';
const F=typeof module==='object'&&module.exports?require('./folha_v08.js'):root.folhaV08;
const key=(a,b)=>a<b?a+':'+b:b+':'+a,positive=x=>Number.isFinite(x)&&x>0;
function tear(S,P,{path,energyAvailable_J,fractureEnergy_J_m,grammage_g_m2}){
 const reject=(reason,extra={})=>({accepted:false,reason,S,P,...extra});
 if(!S||!Array.isArray(S.uv)||!Array.isArray(S.F)||!Array.isArray(path)||path.length<2||!Array.from(path).every(i=>Number.isInteger(i)&&i>=0&&i<S.uv.length)||new Set(path).size!==path.length||!Number.isFinite(energyAvailable_J)||energyAvailable_J<0||!positive(fractureEnergy_J_m)||!positive(grammage_g_m2))return reject('invalid_input');
 const original=F.create(S.uv,S.F);
 if(!original.report.ok||!F.metric(original,P).ok)return reject('invalid_sheet');
 const incidence=new Map();
 for(let i=0;i<S.F.length;i++)for(let j=0;j<3;j++){const f=S.F[i],k=key(f[j],f[(j+1)%3]);if(!incidence.has(k))incidence.set(k,[]);incidence.get(k).push(i);}
 const boundary=new Set();for(const [k,v] of incidence)if(v.length===1)for(const x of k.split(':'))boundary.add(Number(x));
 if(!boundary.has(path[0])||!boundary.has(path.at(-1))||path.slice(1,-1).some(i=>boundary.has(i)))return reject('not_boundary_to_boundary');
 const cut=new Set();let length=0;
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],k=key(a,b);if(incidence.get(k)?.length!==2)return reject('not_internal_edge');cut.add(k);length+=Math.hypot(S.uv[a][0]-S.uv[b][0],S.uv[a][1]-S.uv[b][1]);}
 const cost=length*fractureEnergy_J_m;
 if(!positive(cost))return reject('numeric_range');
 if(energyAvailable_J<cost)return reject('insufficient_energy',{requiredEnergy_J:cost,cutLength_m:length});
 const adj=S.F.map(()=>[]);
 for(const [k,v] of incidence)if(v.length===2&&!cut.has(k)){adj[v[0]].push(v[1]);adj[v[1]].push(v[0]);}
 const groups=[],owner=Array(S.F.length).fill(-1);
 for(let i=0;i<owner.length;i++)if(owner[i]<0){const g=[i],id=groups.length;owner[i]=id;for(let j=0;j<g.length;j++)for(const x of adj[g[j]])if(owner[x]<0){owner[x]=id;g.push(x);}groups.push(g);}
 if(groups.length!==2||[...cut].some(k=>{const [a,b]=incidence.get(k);return owner[a]===owner[b];}))return reject('not_two_separate_pieces');
 const pieces=groups.map(g=>{
  const originalVertices=[...new Set(g.flatMap(i=>S.F[i]))].sort((a,b)=>a-b),index=new Map(originalVertices.map((v,i)=>[v,i]));
  const sheet=F.create(originalVertices.map(v=>S.uv[v]),g.map(i=>S.F[i].map(v=>index.get(v))));
  const pose=originalVertices.map(v=>P[v].slice()),mass_kg=sheet.report.area*grammage_g_m2/1000;
  return {sheet,P:pose,originalVertices,originalFaces:g,mass_kg};
 });
 const area=pieces.reduce((s,p)=>s+p.sheet.report.area,0),mass=original.report.area*grammage_g_m2/1000;
 if(!positive(mass)||pieces.some(p=>!positive(p.mass_kg)||!p.sheet.report.ok||!F.metric(p.sheet,p.P).ok)||Math.abs(area-original.report.area)>1e-10*Math.max(area,original.report.area))return reject('conservation_or_topology');
 return {accepted:true,pieces,cutLength_m:length,requiredEnergy_J:cost,remainingEnergy_J:energyAvailable_J-cost,originalMass_kg:mass,scope:'prescribed complete tear along existing interior edges; no crack-tip dynamics or post-cut collision'};
}
const api={tear};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaRupturaV1=api;
})(typeof window!=='undefined'?window:this);
