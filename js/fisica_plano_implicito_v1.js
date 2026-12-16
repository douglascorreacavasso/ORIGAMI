/* R16: implicit dynamics with frictionless unilateral fixed horizontal plane.
 * Active-set constraints are exact nodal bounds; convexity not assumed for shell.
 * No self-contact response; continuous self-collision gate remains mandatory. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,C=N?require('./folha_v09.js'):root.folhaV09,F=N?require('./folha_v08.js'):root.folhaV08;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),vec=a=>Array.isArray(a)&&a.length===3&&Array.from(a).every(Number.isFinite),pos=x=>Number.isFinite(x)&&x>0;
function step({sheet,dt_s,planeZ_m=0,thickness_m,gravity_m_s2=[0,0,-9.81],forceTolerance_N=1e-7,maxIterations=80,energyTolerance_J=1e-12,ccd={}}){
 if(!sheet||!pos(dt_s)||!pos(thickness_m)||!Number.isFinite(planeZ_m)||!vec(gravity_m_s2)||!pos(forceTolerance_N)||!Number.isFinite(energyTolerance_J)||energyTolerance_J<0||!Number.isSafeInteger(maxIterations)||maxIterations<1||maxIterations>256)throw RangeError('invalid plane contact options');
 const P=sheet.positions,V=sheet.velocities,pins=sheet.fixed??[],loads=sheet.loads_N??P.map(()=>[0,0,0]);
 if(!Array.isArray(P)||!Array.from(P).every(vec)||!Array.isArray(V)||V.length!==P.length||!Array.from(V).every(vec)||!Array.isArray(loads)||loads.length!==P.length||!Array.from(loads).every(vec)||!Array.isArray(pins)||!Array.from(pins).every(i=>Number.isInteger(i)&&i>=0&&i<P.length)||new Set(pins).size!==pins.length||pins.some(i=>V[i].some(x=>x!==0)))throw RangeError('invalid state');
 const reject=(reason,extra={})=>({accepted:false,reason,sheet,advancedTime_s:0,...extra});
 const locked=new Set(pins),dof=[];for(let i=0;i<P.length;i++)if(!locked.has(i))for(let k=0;k<3;k++)dof.push([i,k]);
 if(dof.length>384)return reject('dof_budget');
 const initial=K.evaluate(sheet);if(!initial.accepted)return reject(initial.reason);
 if(sheet.faceThickness_m!=null&&sheet.faceThickness_m.some(t=>t>thickness_m))return reject('clearance_below_local_thickness');
 const floor=planeZ_m+thickness_m/2;
 if(!Number.isFinite(floor)||P.some(p=>p[2]<floor))return reject('initial_plane_penetration');
 const S=F.create(sheet.uv,sheet.faces),opts={...ccd,thickness:thickness_m,stopFirst:true};
 if(!C.staticContact(S,P,opts).ok)return reject('initial_self_contact');
 const mass=initial.nodalMasses_kg,external=loads.map((f,i)=>add(f,mul(gravity_m_s2,mass[i]))),diag=dof.map(([i])=>mass[i]/dt_s**2),target=dof.map(([i,k])=>dt_s*V[i][k]+dt_s**2*external[i][k]/mass[i]),lower=dof.map(([i,k])=>k===2?floor-P[i][k]:-Infinity);
 if(!diag.every(pos)||!target.every(Number.isFinite))return reject('numeric_range');
 const project=d=>d.map((x,j)=>Math.max(x,lower[j]));
 function evaluate(d){
  const Q=P.map(p=>p.slice());for(let j=0;j<dof.length;j++){const [i,k]=dof[j];Q[i][k]=k===2&&d[j]===lower[j]?floor:P[i][k]+d[j];}
  const r=K.evaluate({...sheet,positions:Q});if(!r.accepted)return null;
  const g=dof.map(([i,k],j)=>diag[j]*(d[j]-target[j])-r.nodalInternalForces_N[i][k]),phi=r.totalEnergy_J+.5*d.reduce((s,x,j)=>s+diag[j]*(x-target[j])**2,0);
  return g.every(Number.isFinite)&&Number.isFinite(phi)?{Q,r,g,phi}:null;
 }
 const residual=(d,g)=>g.map((x,j)=>d[j]===lower[j]?Math.min(0,x):x),peak=g=>g.reduce((a,x)=>Math.max(a,Math.abs(x)),0);
 let d=project(target),cur=evaluate(d);if(!cur){d=project(target.map(()=>0));cur=evaluate(d);}if(!cur)return reject('initial_objective');
 // Projected limited-memory BFGS. O(memory * DOF) storage, no dense Hessian.
 const memory=[],trace=[];let iterations=0;
 while(peak(residual(d,cur.g))>forceTolerance_N&&iterations<maxIterations){
  const pg=residual(d,cur.g);let q=pg.slice(),alpha=[];
  for(let i=memory.length-1;i>=0;i--){const a=memory[i].rho*dot(memory[i].s,q);alpha[i]=a;q=sub(q,mul(memory[i].y,a));}
  let direction;
  if(memory.length){const last=memory.at(-1),scale=dot(last.s,last.y)/dot(last.y,last.y);direction=mul(q,scale);}else direction=q.map((v,j)=>v/diag[j]);
  for(let i=0;i<memory.length;i++){const b=memory[i].rho*dot(memory[i].y,direction);direction=add(direction,mul(memory[i].s,alpha[i]-b));}
  direction=mul(direction,-1);
  let found=null;
  for(const dir of [direction,pg.map((v,j)=>-v/diag[j])]){
   for(let j=0;j<48;j++){const a=2**(-j),candidate=project(add(d,mul(dir,a))),move=sub(candidate,d),slope=dot(cur.g,move);if(!(slope<0))continue;
    const r=evaluate(candidate);if(r&&(r.phi<=cur.phi+1e-4*slope||peak(residual(candidate,r.g))<=forceTolerance_N&&r.phi<=cur.phi+32*Number.EPSILON*Math.max(cur.phi,r.phi,1e-30))){found={candidate,r,move};break;}
   }if(found)break;
  }
  if(!found)return reject('line_search',{iterations,trace});
  const y=sub(found.r.g,cur.g),sy=dot(found.move,y);
  if(sy>1e-12*norm(found.move)*norm(y)&&Number.isFinite(1/sy)){memory.push({s:found.move,y,rho:1/sy});if(memory.length>12)memory.shift();}
  d=found.candidate;cur=found.r;iterations++;trace.push({objective_J:cur.phi,residual_N:peak(residual(d,cur.g))});
 }
 const Q=cur.Q,motion=Q.map((p,i)=>sub(p,P[i])),W=motion.map((v,i)=>locked.has(i)?[0,0,0]:mul(v,1/dt_s)),g=dof.map(([i,k],j)=>diag[j]*(motion[i][k]-target[j])-cur.r.nodalInternalForces_N[i][k]);
 const actual=dof.map(([i,k],j)=>k===2&&Q[i][2]===floor?lower[j]:motion[i][k]),err=peak(residual(actual,g));
 if(!W.every(vec)||!Number.isFinite(err)||err>forceTolerance_N||Q.some(p=>p[2]<floor))return reject('nonconverged',{iterations,peakResidual_N:err,trace});
 const audit=C.auditPath(S,t=>P.map((p,i)=>add(p,mul(motion[i],t))),motion.map(norm),opts);if(!audit.ok)return reject('swept_self_contact',{audit});
 const reactions=P.map(()=>0);for(let j=0;j<dof.length;j++){const [i,k]=dof[j];if(k===2&&Q[i][2]===floor)reactions[i]=Math.max(0,g[j]);}
 const kinetic=v=>v.reduce((s,p,i)=>s+.5*mass[i]*dot(p,p),0),before=initial.totalEnergy_J+kinetic(V),after=cur.r.totalEnergy_J+kinetic(W),work=external.reduce((s,f,i)=>s+dot(f,motion[i]),0),defect=after-before-work;
 if(![before,after,work,defect].every(Number.isFinite)||defect>energyTolerance_J)return reject('energy_increase',{before,after,work,defect});
 return {accepted:true,sheet:{...sheet,positions:Q,velocities:W},advancedTime_s:dt_s,iterations,peakResidual_N:err,reactions_N:reactions,activeNodes:Q.map((p,i)=>p[2]===floor&&!locked.has(i)?i:-1).filter(i=>i>=0),energy:{before_J:before,after_J:after,externalWork_J:work,discreteDissipation_J:-defect},trace,audit,scope:'implicit frictionless stationary plane, unilateral nodal bounds, projected L-BFGS, no arbitrary surface contact'};
}
const api={step};if(N)module.exports=api;else root.fisicaPlanoImplicitoV1=api;
})(typeof window!=='undefined'?window:this);
