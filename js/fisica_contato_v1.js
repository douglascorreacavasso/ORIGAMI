/* R5: supplied barycentric contact patches, lumped masses, inelastic velocity PGS.
 * No contact discovery, positional correction, shell stiffness or automatic tearing. */
(function(root){'use strict';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),norm=a=>Math.hypot(...a);
const vec=a=>Array.isArray(a)&&a.length===3&&Array.from(a).every(Number.isFinite);
const positive=x=>Number.isFinite(x)&&x>0;
function solve({velocities,masses_kg,contacts,dt_s,iterations=100,tolerance_m_s=1e-8,fixed=[]}){
 if(!Array.isArray(velocities)||!velocities.length||!Array.from(velocities).every(vec)||!Array.isArray(masses_kg)||masses_kg.length!==velocities.length||!Array.from(masses_kg).every(positive)||!Array.isArray(contacts)||contacts.length>10000||!positive(dt_s)||!positive(tolerance_m_s)||!Number.isSafeInteger(iterations)||iterations<1||iterations>1000)throw RangeError('invalid contact input');
 if(!Array.isArray(fixed)||!Array.from(fixed).every(i=>Number.isInteger(i)&&i>=0&&i<velocities.length)||new Set(fixed).size!==fixed.length)throw RangeError('invalid fixed nodes');
 const pins=new Set(fixed);
 if(fixed.some(i=>velocities[i].some(x=>x!==0)))throw RangeError('fixed nodes require zero velocity');
 const v=velocities.map(x=>x.slice()),inv=masses_kg.map((x,i)=>pins.has(i)?0:1/x);
 if(!inv.every((x,i)=>pins.has(i)?x===0:positive(x)))throw RangeError('invalid inverse mass');
 const patches=Array.from(contacts,c=>{
  if(!c||!vec(c.normal)||!positive(norm(c.normal))||!positive(c.area_m2)||!Number.isFinite(c.mu)||c.mu<0||(c.crushLimit_Pa!=null&&!positive(c.crushLimit_Pa)))throw RangeError('invalid patch');
  const weights=new Map();
  for(const [side,sign] of [[c.a,1],[c.b,-1]]){
   if(!Array.isArray(side)||side.length<1||side.length>3)throw RangeError('invalid patch support');
   let sum=0;const seen=new Set();
   for(const x of side){if(!x||!Number.isInteger(x.i)||x.i<0||x.i>=v.length||seen.has(x.i)||!positive(x.w))throw RangeError('invalid support');seen.add(x.i);sum+=x.w;weights.set(x.i,(weights.get(x.i)||0)+sign*x.w);}
   if(Math.abs(sum-1)>1e-10)throw RangeError('weights must sum to one');
  }
  const w=[...weights].filter(([,x])=>x!==0),eff=w.reduce((s,[i,x])=>s+x*x*inv[i],0);
  if(!positive(eff))throw RangeError('identical or invalid supports');
  return {w,eff,n:mul(c.normal,1/norm(c.normal)),mu:c.mu,area:c.area_m2,crush:c.crushLimit_Pa??null,jn:0,jt:[0,0,0]};
 });
 const relative=p=>p.w.reduce((s,[i,w])=>add(s,mul(v[i],w)),[0,0,0]);
 const apply=(p,J)=>{for(const [i,w] of p.w)v[i]=add(v[i],mul(J,w*inv[i]));};
 const tangent=(p,r)=>sub(r,mul(p.n,dot(r,p.n)));
 const project=(j,cap)=>{const n=norm(j);return n>cap&&n>0?mul(j,cap/n):j;};
 const kinetic=vs=>vs.reduce((s,x,i)=>s+.5*masses_kg[i]*dot(x,x),0),before=kinetic(v);
 let residual=Infinity,used=0;
 for(let k=0;k<iterations;k++){
  for(const p of patches){
   const next=Math.max(0,p.jn-dot(relative(p),p.n)/p.eff);
   apply(p,mul(p.n,next-p.jn));p.jn=next;
   const jt=project(sub(p.jt,mul(tangent(p,relative(p)),1/p.eff)),p.mu*p.jn);
   apply(p,sub(jt,p.jt));p.jt=jt;
  }
  used=k+1;residual=0;
  for(const p of patches){
   const r=relative(p),vn=dot(r,p.n);
   const dn=Math.abs(Math.max(0,p.jn-vn/p.eff)-p.jn)*p.eff;
   const dt=norm(sub(project(sub(p.jt,mul(tangent(p,r),1/p.eff)),p.mu*p.jn),p.jt))*p.eff;
   residual=Math.max(residual,dn,dt,Math.max(0,-vn));
  }
  if(!Number.isFinite(residual)||!v.every(vec))break;
  if(residual<=tolerance_m_s)break;
 }
 const after=kinetic(v),results=patches.map(p=>{
  const pressure_Pa=p.jn/dt_s/p.area;
  return {normalImpulse_N_s:p.jn,tangentImpulse_N_s:p.jt,averagePressure_Pa:pressure_Pa,crushScreen:p.crush===null?'unknown':pressure_Pa>=p.crush?'limit_reached':'below_supplied_limit'};
 });
 const finite=[before,after,residual,...results.flatMap(p=>[p.normalImpulse_N_s,p.averagePressure_Pa,...p.tangentImpulse_N_s])].every(Number.isFinite);
 const energyOK=finite&&after<=before+1e-10*Math.max(before,1e-20);
 const accepted=finite&&residual<=tolerance_m_s&&energyOK;
 return {accepted,reason:accepted?'converged':!finite?'numeric_range':!energyOK?'energy_increase':'nonconverged',velocities:accepted?v:velocities,iterations:used,residual_m_s:Number.isFinite(residual)?residual:null,energyBefore_J:Number.isFinite(before)?before:null,energyAfter_J:Number.isFinite(after)?after:null,patches:accepted?results:[],scope:'given contact patches, lumped masses with optional stationary pins, inelastic velocity solve; no geometric or crush deformation guarantee'};
}
const api={solve};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaContatoV1=api;
})(typeof window!=='undefined'?window:this);
