/* R9: elastic shell relaxation with fixed nodes and conservative swept contact.
 * A single accepted energy-descent iteration, not a time integrator or equilibrium guarantee. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,C=N?require('./folha_v09.js'):root.folhaV09,F=N?require('./folha_v08.js'):root.folhaV08;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),norm=a=>Math.hypot(...a),sub=(a,b)=>a.map((x,i)=>x-b[i]),vec=p=>Array.isArray(p)&&p.length===3&&Array.from(p).every(Number.isFinite),pos=x=>Number.isFinite(x)&&x>0;
function step(input,{fixed=[],loads_N=null,thickness_m,maxDisplacement_m=1e-4,forceTolerance_N=1e-8,maxBacktracks=24,ccd={}}={}){
 if(!input||!Array.isArray(input.positions)||!Array.from(input.positions).every(vec)||!Array.isArray(fixed)||!Array.from(fixed).every(i=>Number.isInteger(i)&&i>=0&&i<input.positions.length)||new Set(fixed).size!==fixed.length||!pos(thickness_m)||!pos(maxDisplacement_m)||!pos(forceTolerance_N)||!Number.isSafeInteger(maxBacktracks)||maxBacktracks<0||maxBacktracks>40)throw RangeError('invalid relaxation options');
 const P=input.positions,locked=new Set(fixed),loads=loads_N??P.map(()=>[0,0,0]);
 if(!Array.isArray(loads)||loads.length!==P.length||!Array.from(loads).every(vec))throw RangeError('invalid loads');
 const reject=(reason,extra={})=>({accepted:false,reason,positions:P,...extra});
 const initial=K.evaluate(input);if(!initial.accepted)return reject(initial.reason,{initial});
 if(input.faceThickness_m!=null&&input.faceThickness_m.some(t=>t>thickness_m))return reject('clearance_below_local_thickness');
 const S=F.create(input.uv,input.faces),options={...ccd,thickness:thickness_m,stopFirst:true};
 const contact=C.staticContact(S,P,options);if(!contact.ok)return reject('initial_contact',{contact});
 const residual=initial.nodalInternalForces_N.map((f,i)=>locked.has(i)?[0,0,0]:add(f,loads[i])),peak=Math.max(...residual.map(norm)),reactions=initial.nodalInternalForces_N.map((f,i)=>locked.has(i)?mul(add(f,loads[i]),-1):[0,0,0]);
 if(!Number.isFinite(peak))return reject('numeric_range');
 if(peak<=forceTolerance_N)return {accepted:true,reason:'free_force_tolerance',positions:P,converged:true,peakResidual_N:peak,reactions_N:reactions,energy_J:initial.totalEnergy_J,attempts:[]};
 const direction=residual.map(f=>mul(f,1/peak)),slope=residual.reduce((a,f,i)=>a+dot(f,direction[i]),0),attempts=[];
 if(!pos(slope))return reject('numeric_range');
 for(let j=0;j<=maxBacktracks;j++){
  const step_m=maxDisplacement_m*2**(-j),Q=P.map((p,i)=>locked.has(i)?p.slice():add(p,mul(direction[i],step_m)));
  const r=K.evaluate({...input,positions:Q});
  if(!r.accepted){attempts.push({step_m,reason:r.reason});continue;}
  const work=loads.reduce((s,f,i)=>s+dot(f,sub(Q[i],P[i])),0),delta=r.totalEnergy_J-initial.totalEnergy_J-work;
  if(!Number.isFinite(delta)||delta>=0||delta>-.0001*step_m*slope){attempts.push({step_m,reason:'no_energy_descent'});continue;}
  const motion=Q.map((p,i)=>sub(p,P[i])),audit=C.auditPath(S,t=>P.map((p,i)=>add(p,mul(motion[i],t))),motion.map(norm),options);
  if(!audit.ok){attempts.push({step_m,reason:'swept_contact'});continue;}
  attempts.push({step_m,reason:'accepted'});
  const nextPeak=Math.max(...r.nodalInternalForces_N.map((f,i)=>locked.has(i)?0:norm(add(f,loads[i]))));
  return {accepted:true,reason:'energy_descent',positions:Q,converged:nextPeak<=forceTolerance_N,peakResidual_N:nextPeak,reactions_N:r.nodalInternalForces_N.map((f,i)=>locked.has(i)?mul(add(f,loads[i]),-1):[0,0,0]),energy_J:r.totalEnergy_J,potentialChange_J:delta,externalWork_J:work,attempts,audit,scope:'one quasistatic descent iteration in elastic mode; no time advancement'};
 }
 return reject('line_search_exhausted',{attempts,peakResidual_N:peak});
}
const api={step};if(N)module.exports=api;else root.fisicaRelaxamentoV1=api;
})(typeof window!=='undefined'?window:this);
