/* R14: bounded automatic edge-aligned brittle separation of inextensible shells.
 * Discrete hinge energy release and supplied bending tensile strength. No crack-tip or
 * strained-sheet fracture solver; no spontaneous movement of the separated pieces. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,F=N?require('./folha_v08.js'):root.folhaV08,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,T=N?require('./fisica_ruptura_v1.js'):root.fisicaRupturaV1;
const key=(a,b)=>a<b?a+':'+b:b+':'+a,pos=x=>Number.isFinite(x)&&x>0;
function advance(sheet,{fractureEnergy_J_m,bendingStrength_Pa,maxExpansions=20000,maxPathEdges=64}={}){
 if(!sheet||!pos(fractureEnergy_J_m)||!pos(bendingStrength_Pa)||!Number.isSafeInteger(maxExpansions)||maxExpansions<1||maxExpansions>100000||!Number.isSafeInteger(maxPathEdges)||maxPathEdges<1||maxPathEdges>128)throw RangeError('invalid fracture parameters');
 const reject=(reason,extra={})=>({accepted:false,reason,sheet,...extra});
 const S=F.create(sheet.uv,sheet.faces);
 if(!S.report.ok||!F.metric(S,sheet.positions).ok)return reject('requires_inextensible_sheet');
 const before=K.evaluate(sheet);if(!before.accepted)return reject(before.reason);
 const thickness=sheet.material.espessura_m,inc=new Map();
 for(let i=0;i<S.F.length;i++){const f=S.F[i];for(let j=0;j<3;j++){const k=key(f[j],f[(j+1)%3]);if(!inc.has(k))inc.set(k,[]);inc.get(k).push(i);}}
 const boundary=new Set();for(const [k,v] of inc)if(v.length===1)for(const a of k.split(':'))boundary.add(Number(a));
 const graph=Array.from({length:S.uv.length},()=>[]),edges=[];
 for(const h of before.hinges){
  const [a,b]=h.ids,L=Math.hypot(S.uv[a][0]-S.uv[b][0],S.uv[a][1]-S.uv[b][1]),cost=fractureEnergy_J_m*L;
  // Rectangular cross-section nominal surface bending stress. This is a discrete screen.
  const localThickness=sheet.faceThickness_m==null?thickness:Math.min(...inc.get(h.key).map(i=>sheet.faceThickness_m[i]));
  const stress=6*Math.abs(h.moment_N_m)/(L*localThickness*localThickness);
  if(!pos(cost)||!Number.isFinite(stress)||!Number.isFinite(h.energy_J))return reject('numeric_range');
  const e={a,b,key:h.key,length_m:L,cost_J:cost,release_J:h.energy_J,nominalBendingStress_Pa:stress,eligible:stress>=bendingStrength_Pa};
  edges.push(e);if(e.eligible){graph[a].push(e);graph[b].push(e);}
 }
 let expansions=0,limited=false;const candidates=[];
 function visit(path,used,release,cost){
  if(++expansions>maxExpansions){limited=true;return;}
  const last=path.at(-1);
  if(path.length>1&&boundary.has(last)){
   if(path[0]<last&&release>=cost)candidates.push({path:path.slice(),release,cost,surplus:release-cost});return;
  }
  if(path.length-1>=maxPathEdges){if(graph[last].some(e=>!used.has(e.a===last?e.b:e.a)))limited=true;return;}
  for(const e of graph[last]){
   const v=e.a===last?e.b:e.a;if(used.has(v))continue;
   used.add(v);path.push(v);visit(path,used,release+e.release_J,cost+e.cost_J);path.pop();used.delete(v);if(limited)return;
  }
 }
 for(const start of [...boundary].sort((a,b)=>a-b)){if(graph[start].length)visit([start],new Set([start]),0,0);if(limited)return reject('search_budget',{expansions,edges});}
 candidates.sort((a,b)=>b.surplus-a.surplus||a.path.length-b.path.length||a.path.join(',').localeCompare(b.path.join(',')));
 for(const c of candidates){
  const cut=T.tear(S,sheet.positions,{path:c.path,energyAvailable_J:c.release,fractureEnergy_J_m,grammage_g_m2:sheet.material.gramatura_g_m2});
  if(!cut.accepted)continue;
  const pieces=[];let afterEnergy=0,valid=true;
  for(const p of cut.pieces){
   const index=new Map(p.originalVertices.map((v,i)=>[v,i])),inside=new Set(p.originalFaces),rest={};
   for(const h of before.hinges){const adjacent=inc.get(h.key);if(adjacent.every(i=>inside.has(i)))rest[key(index.get(h.ids[0]),index.get(h.ids[1]))]=h.restAngle_rad;}
   const input={uv:p.sheet.uv,faces:p.sheet.F,positions:p.P,material:sheet.material,bendingModel:sheet.bendingModel,bendingRigidity_N_m:sheet.bendingRigidity_N_m,angle_rad:sheet.angle_rad,maxPrincipalStrain:sheet.maxPrincipalStrain,restAngles_rad:rest,faceAngles_rad:sheet.faceAngles_rad==null?null:p.originalFaces.map(i=>sheet.faceAngles_rad[i]),faceEigenstrains:sheet.faceEigenstrains==null?null:p.originalFaces.map(i=>sheet.faceEigenstrains[i]),faceThickness_m:sheet.faceThickness_m==null?null:p.originalFaces.map(i=>sheet.faceThickness_m[i])};
   // No dynamic state, load or plastic history is transferred implicitly.
   const r=K.evaluate(input);if(!r.accepted){valid=false;break;}
   afterEnergy+=r.totalEnergy_J;pieces.push({sheet:input,originalVertices:p.originalVertices,originalFaces:p.originalFaces,mass_kg:p.mass_kg,energy_J:r.totalEnergy_J});
  }
  const released=before.totalEnergy_J-afterEnergy,scale=Math.max(before.totalEnergy_J,c.release,c.cost,1e-30);
  if(!valid||!Number.isFinite(released)||Math.abs(released-c.release)>1e-9*scale||released<c.cost)continue;
  return {accepted:true,path:c.path,pieces,energyBefore_J:before.totalEnergy_J,energyAfter_J:afterEnergy,releasedEnergy_J:released,fractureCost_J:c.cost,unallocatedEnergy_J:released-c.cost,originalMass_kg:cut.originalMass_kg,expansions,edges,scope:'automatic complete cut along existing eligible edges; only verified stored hinge energy used; no crack-tip dynamics, no post-cut contact or velocity assignment'};
 }
 return reject('no_admissible_cut',{expansions,edges,candidateCount:candidates.length});
}
const api={advance};if(N)module.exports=api;else root.fisicaFraturaV1=api;
})(typeof window!=='undefined'?window:this);
