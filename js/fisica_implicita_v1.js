/* R11: bounded small-system backward Euler for elastic shells.
 * Solves incremental potential with finite-difference Newton and line search.
 * Stationary supports and constant loads; swept collision rejection, not implicit contact. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,C=N?require('./folha_v09.js'):root.folhaV09,F=N?require('./folha_v08.js'):root.folhaV08;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),vec=a=>Array.isArray(a)&&a.length===3&&Array.from(a).every(Number.isFinite),pos=x=>Number.isFinite(x)&&x>0;
function cholesky(A,b){
 const n=b.length,L=Array.from({length:n},()=>Array(n).fill(0));
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
  let s=A[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];
  if(i===j){if(!(s>0)||!Number.isFinite(s))return null;L[i][j]=Math.sqrt(s);}else L[i][j]=s/L[j][j];
 }
 const y=[],x=Array(n).fill(0);
 for(let i=0;i<n;i++){let s=b[i];for(let j=0;j<i;j++)s-=L[i][j]*y[j];y[i]=s/L[i][i];}
 for(let i=n-1;i>=0;i--){let s=y[i];for(let j=i+1;j<n;j++)s-=L[j][i]*x[j];x[i]=s/L[i][i];}
 return x.every(Number.isFinite)?x:null;
}
function stepWithModel({sheet,dt_s,gravity_m_s2=[0,0,0],thickness_m,forceTolerance_N=1e-7,maxIterations=32,energyTolerance_J=1e-10,ccd={}},model=K.evaluate){
 if(!sheet||!pos(dt_s)||!pos(thickness_m)||!vec(gravity_m_s2)||!pos(forceTolerance_N)||!Number.isFinite(energyTolerance_J)||energyTolerance_J<0||!Number.isSafeInteger(maxIterations)||maxIterations<1||maxIterations>64)throw RangeError('invalid implicit options');
 const P=sheet.positions,V=sheet.velocities,pins=sheet.fixed??[];
 if(!Array.isArray(P)||!Array.from(P).every(vec)||!Array.isArray(V)||V.length!==P.length||!Array.from(V).every(vec)||!Array.isArray(pins)||!Array.from(pins).every(i=>Number.isInteger(i)&&i>=0&&i<P.length)||new Set(pins).size!==pins.length||pins.some(i=>V[i].some(x=>x!==0)))throw RangeError('invalid state or pins');
 const reject=(reason,extra={})=>({accepted:false,reason,sheet,advancedTime_s:0,...extra});
 const pin=new Set(pins),dof=[];for(let i=0;i<P.length;i++)if(!pin.has(i))for(let k=0;k<3;k++)dof.push([i,k]);
 if(dof.length>48)return reject('dof_budget');
 const S=F.create(sheet.uv,sheet.faces),initial=model(sheet);if(!initial.accepted)return reject('initial_'+initial.reason);
 if((initial.incrementalDissipation_J??0)!==0)return reject('initial_history_dissipation');
 if(sheet.faceThickness_m!=null&&sheet.faceThickness_m.some(t=>t>thickness_m))return reject('clearance_below_local_thickness');
 const opts={...ccd,thickness:thickness_m,stopFirst:true};if(!C.staticContact(S,P,opts).ok)return reject('initial_contact');
 const m=initial.nodalMasses_kg,loads=sheet.loads_N??P.map(()=>[0,0,0]);
 if(!Array.isArray(loads)||loads.length!==P.length||!Array.from(loads).every(vec))throw RangeError('invalid loads');
 const external=loads.map((v,i)=>add(v,mul(gravity_m_s2,m[i]))),target=dof.map(([i,k])=>dt_s*V[i][k]+dt_s*dt_s*external[i][k]/m[i]),diag=dof.map(([i])=>m[i]/(dt_s*dt_s));
 if(!target.every(Number.isFinite)||!diag.every(pos))return reject('numeric_range');
 const scale=Math.min(...S.E.map(e=>e.rest)),h=Math.max(scale*1e-7,1e-12);
 if(!pos(h))return reject('numeric_range');
 function evaluate(d){
  const Q=P.map(p=>p.slice());for(let j=0;j<dof.length;j++){const [i,k]=dof[j];Q[i][k]+=d[j];}
  if(!Q.every(vec))return null;
  const r=model({...sheet,positions:Q});if(!r.accepted||!Number.isFinite(r.incrementalDissipation_J??0)||(r.incrementalDissipation_J??0)<0)return null;
  const g=dof.map(([i,k],j)=>diag[j]*(d[j]-target[j])-r.nodalInternalForces_N[i][k]);
  const phi=r.totalEnergy_J+(r.incrementalDissipation_J??0)+.5*d.reduce((s,x,j)=>s+diag[j]*(x-target[j])**2,0);
  return Number.isFinite(phi)&&g.every(Number.isFinite)?{Q,r,g,phi}:null;
 }
 let d=target.slice(),cur=evaluate(d);if(!cur){d=target.map(()=>0);cur=evaluate(d);}
 if(!cur)return reject('initial_objective');
 let iterations=0;const trace=[];
 const peak=g=>g.reduce((a,x)=>Math.max(a,Math.abs(x)),0);
 while(peak(cur.g)>forceTolerance_N&&iterations<maxIterations){
  const n=d.length,H=Array.from({length:n},()=>Array(n).fill(0));let full=true;
  for(let j=0;j<n;j++){
   const plus=d.slice(),minus=d.slice();plus[j]+=h;minus[j]-=h;const p=evaluate(plus),q=evaluate(minus);
   if(!p||!q){full=false;break;}
   for(let i=0;i<n;i++)H[i][j]=(p.g[i]-q.g[i])/(2*h);
  }
  let direction=null;
  if(full){
   for(let i=0;i<n;i++)for(let j=0;j<i;j++)H[i][j]=H[j][i]=(H[i][j]+H[j][i])/2;
   const ref=Math.max(1,...H.map((r,i)=>Math.abs(r[i])));
   for(const damp of [0,1e-9,1e-6,.001,.1,1,10]){
    const A=H.map((row,i)=>row.map((v,j)=>v+(i===j?damp*ref:0)));
    direction=cholesky(A,cur.g.map(x=>-x));if(direction&&dot(direction,cur.g)<0)break;direction=null;
   }
  }
  if(!direction)direction=cur.g.map((x,i)=>-x/diag[i]);
  const slope=dot(cur.g,direction);if(!Number.isFinite(slope)||slope>=0)return reject('non_descent',{iterations,trace});
  let found=false;
  for(let j=0;j<32;j++){
   const a=2**(-j),candidate=add(d,mul(direction,a)),r=evaluate(candidate);
   if(r&&(r.phi<=cur.phi+1e-4*a*slope||peak(r.g)<=forceTolerance_N&&r.phi<=cur.phi+32*Number.EPSILON*Math.max(cur.phi,r.phi,1e-30))){
    d=candidate;cur=r;found=true;trace.push({objective_J:r.phi,residual_N:peak(r.g),alpha:a});break;
   }
  }
  if(!found)return reject('line_search',{iterations,trace,peakResidual_N:peak(cur.g)});
  iterations++;
 }
 if(peak(cur.g)>forceTolerance_N)return reject('nonconverged',{iterations,trace,peakResidual_N:peak(cur.g)});
 const Q=cur.Q,W=Q.map((p,i)=>pin.has(i)?[0,0,0]:mul(sub(p,P[i]),1/dt_s)),motion=Q.map((p,i)=>sub(p,P[i]));
 // Check the actual representable displacement, not just the internal optimization variable.
 const actualResidual=dof.map(([i,k],j)=>diag[j]*(motion[i][k]-target[j])-cur.r.nodalInternalForces_N[i][k]);
 if(!W.every(vec)||peak(actualResidual)>forceTolerance_N)return reject('representable_residual',{peakResidual_N:peak(actualResidual)});
 const audit=C.auditPath(S,t=>P.map((p,i)=>add(p,mul(motion[i],t))),motion.map(norm),opts);if(!audit.ok)return reject('swept_contact',{audit});
 const kinetic=v=>v.reduce((s,p,i)=>s+.5*m[i]*dot(p,p),0),before=initial.totalEnergy_J+kinetic(V),after=cur.r.totalEnergy_J+kinetic(W),work=external.reduce((s,f,i)=>s+dot(f,motion[i]),0),plastic=cur.r.incrementalDissipation_J??0,defect=after-before-work+plastic;
 if(![before,after,work,defect].every(Number.isFinite)||defect>energyTolerance_J)return reject('energy_increase',{before,after,work,defect});
 return {accepted:true,reason:'implicit_converged',sheet:{...sheet,positions:Q,velocities:W},advancedTime_s:dt_s,iterations,peakResidual_N:peak(actualResidual),energy:{before_J:before,after_J:after,externalWork_J:work,plasticDissipation_J:plastic,numericalDissipation_J:-defect},trace,audit,modelResult:cur.r,scope:'backward Euler, one small elastic sheet, stationary pins; numerical damping; swept contact rejection only'};
}
function step(input){const r=stepWithModel(input);if(r.accepted){delete r.modelResult;delete r.energy.plasticDissipation_J;}return r;}
const api={step,stepWithModel};if(N)module.exports=api;else root.fisicaImplicitaV1=api;
})(typeof window!=='undefined'?window:this);
