/* R10: experimental elastic shell dynamics; kick/drift/kick and contact impulses.
 * Fixed nodes are stationary, not moving constraints. R7 rigid-metric mode is untouched. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,C=N?require('./folha_v09.js'):root.folhaV09,D=N?require('./fisica_dinamica_v1.js'):root.fisicaDinamicaV1,I=N?require('./fisica_contato_v1.js'):root.fisicaContatoV1;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a),vec=a=>Array.isArray(a)&&a.length===3&&Array.from(a).every(Number.isFinite),pos=x=>Number.isFinite(x)&&x>0,nn=x=>Number.isFinite(x)&&x>=0;
function step({sheets,dt_s,gravity_m_s2=[0,0,0],proximity,ccd={},solverIterations=100,energyRelativeTolerance=.001,energyAbsoluteTolerance_J=1e-12}){
 if(!Array.isArray(sheets)||!sheets.length||!pos(dt_s)||!vec(gravity_m_s2)||!nn(energyRelativeTolerance)||energyRelativeTolerance>.01||!nn(energyAbsoluteTolerance_J)||!proximity)throw RangeError('invalid elastic step options');
 const reject=(reason,extra={})=>({accepted:false,reason,sheets,...extra});
 const P=[],V=[],half=[],mass=[],force=[],uv=[],faces=[],fixed=[],parts=[];let elasticBefore=0;
 for(const s of sheets){
  const n=s.positions?.length,off=P.length,pins=s.fixed??[],loads=s.loads_N??Array.from({length:n??0},()=>[0,0,0]);
  if(!Array.isArray(s.velocities)||s.velocities.length!==n||!Array.from(s.velocities).every(vec)||!Array.isArray(pins)||!Array.from(pins).every(i=>Number.isInteger(i)&&i>=0&&i<n)||new Set(pins).size!==pins.length||pins.some(i=>s.velocities[i].some(x=>x!==0))||!Array.isArray(loads)||loads.length!==n||!Array.from(loads).every(vec))throw RangeError('invalid shell velocities, supports or loads');
  const r=K.evaluate(s);if(!r.accepted)return reject('initial_'+r.reason,{sheet:parts.length});
  if(s.faceThickness_m!=null&&s.faceThickness_m.some(t=>t>proximity.thickness_m))return reject('clearance_below_local_thickness',{sheet:parts.length});
  const locked=new Set(pins),m=r.nodalMasses_kg,external=loads.map((f,i)=>add(f,mul(gravity_m_s2,m[i])));
  parts.push({off,n,locked,external});elasticBefore+=r.totalEnergy_J;
  for(let i=0;i<n;i++){
   P.push(s.positions[i]);V.push(s.velocities[i]);mass.push(m[i]);force.push(external[i]);
   half.push(locked.has(i)?[0,0,0]:add(s.velocities[i],mul(add(r.nodalInternalForces_N[i],external[i]),dt_s/(2*m[i]))));
  }
  fixed.push(...pins.map(i=>off+i));uv.push(...s.uv);faces.push(...s.faces.map(f=>f.map(i=>i+off)));
 }
 if(!half.every(vec)||!force.every(vec)||!Number.isFinite(elasticBefore))return reject('numeric_range');
 const options={...ccd,thickness:proximity.thickness_m,numericMargin:proximity.numericMargin??1e-9,stopFirst:true};
 const detected=D.detect(P,faces,proximity);if(!detected.ok)return reject('proximity_'+detected.reason,{detected});
 const pointVelocity=w=>w.reduce((v,x)=>add(v,mul(half[x.i],x.w)),[0,0,0]);
 const active=detected.contacts.filter(c=>dot(sub(pointVelocity(c.a),pointVelocity(c.b)),c.normal)*dt_s+c.distance_m<=proximity.thickness_m+options.numericMargin);
 const solved=I.solve({velocities:half,masses_kg:mass,contacts:active,fixed,dt_s,iterations:solverIterations});
 if(!solved.accepted)return reject('impulse_'+solved.reason,{detected,solved});
 const Q=P.map((p,i)=>add(p,mul(solved.velocities[i],dt_s)));
 if(!Q.every(vec))return reject('numeric_range');
 const motion=Q.map((p,i)=>sub(p,P[i])),audit=C.auditPath({uv,F:faces},t=>P.map((p,i)=>add(p,mul(motion[i],t))),motion.map(norm),options);
 if(!audit.ok)return reject('swept_contact',{audit});
 let elasticAfter=0;const next=[],W=[];
 for(let j=0;j<parts.length;j++){
  const {off,n,locked,external}=parts[j],positions=Q.slice(off,off+n),r=K.evaluate({...sheets[j],positions});
  if(!r.accepted)return reject('candidate_'+r.reason,{sheet:j});
  elasticAfter+=r.totalEnergy_J;
  const velocities=positions.map((p,i)=>locked.has(i)?[0,0,0]:add(solved.velocities[off+i],mul(add(r.nodalInternalForces_N[i],external[i]),dt_s/(2*mass[off+i]))));
  W.push(...velocities);next.push({...sheets[j],positions,velocities});
 }
 const kinetic=v=>v.reduce((e,p,i)=>e+.5*mass[i]*dot(p,p),0),before=elasticBefore+kinetic(V),after=elasticAfter+kinetic(W),work=force.reduce((e,f,i)=>e+dot(f,motion[i]),0),loss=Math.max(0,solved.energyBefore_J-solved.energyAfter_J),defect=after-before-work+loss,budget=energyAbsoluteTolerance_J+energyRelativeTolerance*Math.max(before,after,Math.abs(work),loss);
 const energy={before_J:before,after_J:after,externalWork_J:work,contactDissipation_J:loss,integrationDefect_J:defect,budget_J:budget};
 if(!W.every(vec)||!Object.values(energy).every(Number.isFinite))return reject('numeric_range');
 if(Math.abs(defect)>budget)return reject('energy_defect',{energy});
 return {accepted:true,reason:'accepted_elastic_step',sheets:next,advancedTime_s:dt_s,energy,audit,contactCount:active.length,scope:'explicit elastic shell step, frozen-normal inelastic contact at half kick; no exact impact time, plasticity or contact position correction'};
}
function advance(input,{maxDepth=8,maxAttempts=512,minDt_s=1e-10}={}){
 if(!input||!pos(input.dt_s)||!Number.isSafeInteger(maxDepth)||maxDepth<0||maxDepth>16||!Number.isSafeInteger(maxAttempts)||maxAttempts<1||maxAttempts>65536||!pos(minDt_s))throw RangeError('invalid adaptive shell options');
 const trace=[],retry=new Set(['energy_defect','swept_contact','candidate_outside_strain_range','candidate_invalid_dihedral','candidate_angular_branch','impulse_nonconverged']);
 let attempts=0,acceptedSubsteps=0;const energies=[];
 function visit(sheets,dt,depth){
  if(attempts>=maxAttempts)return {ok:false,reason:'attempt_budget'};
  attempts++;const r=step({...input,sheets,dt_s:dt});
  trace.push({dt_s:dt,depth,accepted:r.accepted,reason:r.reason});
  if(r.accepted){acceptedSubsteps++;energies.push(r.energy);return {ok:true,sheets:r.sheets};}
  if(!retry.has(r.reason)||depth>=maxDepth||dt/2<minDt_s||dt/2===0)return {ok:false,reason:r.reason};
  const a=visit(sheets,dt/2,depth+1);return a.ok?visit(a.sheets,dt/2,depth+1):a;
 }
 const r=visit(input.sheets,input.dt_s,0);
 return r.ok?{accepted:true,reason:'accepted_full_interval',sheets:r.sheets,advancedTime_s:input.dt_s,attempts,acceptedSubsteps,energies,trace}:{accepted:false,reason:r.reason,sheets:input.sheets,advancedTime_s:0,attempts,discardedSubsteps:acceptedSubsteps,trace};
}
const api={step,advance};if(N)module.exports=api;else root.fisicaCascaDinamicaV1=api;
})(typeof window!=='undefined'?window:this);
