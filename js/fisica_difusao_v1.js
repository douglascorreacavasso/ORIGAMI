/* R12: cell-centred finite volume moisture diffusion and irreversible viscoplastic creep.
 * Uniform rectangular material grid, calibrated constant MD/CD diffusivity and Robin exchange.
 * Moisture is water mass per reference dry mass; no conversion from RH without calibration. */
(function(root){'use strict';
const pos=x=>Number.isFinite(x)&&x>0,nn=x=>Number.isFinite(x)&&x>=0,frac=x=>nn(x)&&x<1;
function grid(p){
 const {nx,ny,dx_m,dy_m,diffusivity_MD_m2_s,diffusivity_CD_m2_s,dryMassArea_kg_m2}=p;
 if(!Number.isSafeInteger(nx)||!Number.isSafeInteger(ny)||nx<1||ny<1||nx*ny>10000||![dx_m,dy_m,dryMassArea_kg_m2].every(pos)||![diffusivity_MD_m2_s,diffusivity_CD_m2_s].every(nn))throw RangeError('invalid grid');
 const rx=diffusivity_MD_m2_s/dx_m**2,ry=diffusivity_CD_m2_s/dy_m**2,cellMass=dx_m*dy_m*dryMassArea_kg_m2;
 if(!nn(rx)||!nn(ry)||!pos(cellMass))throw RangeError('numeric grid range');
 return {nx,ny,rx,ry,cellMass,dx_m,dy_m};
}
function initial(p,moisture){
 const {nx,ny}=grid(p);const values=Array.isArray(moisture)?Array.from(moisture):Array(nx*ny).fill(moisture);
 if(values.length!==nx*ny||!values.every(frac))throw RangeError('invalid moisture field');
 return {time_s:0,moisture:values};
}
function diffuse(p,s,{dt_s,boundaries={},maxSubsteps=10000}={}){
 const {nx,ny,rx,ry,cellMass,dx_m,dy_m}=grid(p),n=nx*ny;
 if(!s||!nn(s.time_s)||!Array.isArray(s.moisture)||s.moisture.length!==n||!Array.from(s.moisture).every(frac)||!pos(dt_s)||!Number.isSafeInteger(maxSubsteps)||maxSubsteps<1||maxSubsteps>100000||!boundaries||typeof boundaries!=='object'||Array.isArray(boundaries))throw RangeError('invalid diffusion step');
 const reject=(reason,extra={})=>({accepted:false,reason,state:s,...extra});
 const sides=['left','right','bottom','top'];if(Object.keys(boundaries).some(k=>!sides.includes(k)))throw RangeError('unknown boundary');
 const rates={},eq={};
 for(const k of sides){const b=boundaries[k];if(b===undefined){rates[k]=0;eq[k]=0;continue;}if(!b||!nn(b.exchange_m_s)||!frac(b.equilibriumMoisture))throw RangeError('invalid boundary');rates[k]=b.exchange_m_s/(k==='left'||k==='right'?dx_m:dy_m);eq[k]=b.equilibriumMoisture;}
 const maxRate=2*rx+2*ry+Object.values(rates).reduce((a,b)=>a+b,0),needed=Math.max(1,Math.ceil(dt_s*maxRate/.9));
 if(!Number.isSafeInteger(needed)||needed>maxSubsteps||needed*n>2e7)return reject('substep_budget',{requiredSubsteps:needed});
 const h=dt_s/needed;let u=s.moisture.slice(),boundaryWater_kg=0;
 const sum=a=>a.reduce((x,y)=>x+y,0),before=cellMass*sum(u);
 for(let t=0;t<needed;t++){
  const v=new Array(n);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const k=j*nx+i,a=u[k];let delta=0,out=0;
   if(i>0)delta+=rx*(u[k-1]-a);else out+=rates.left*(eq.left-a);
   if(i<nx-1)delta+=rx*(u[k+1]-a);else out+=rates.right*(eq.right-a);
   if(j>0)delta+=ry*(u[k-nx]-a);else out+=rates.bottom*(eq.bottom-a);
   if(j<ny-1)delta+=ry*(u[k+nx]-a);else out+=rates.top*(eq.top-a);
   v[k]=a+h*(delta+out);boundaryWater_kg+=h*out*cellMass;
  }
  if(!v.every(frac))return reject('numeric_range');
  u=v;
 }
 const after=cellMass*sum(u),defect=after-before-boundaryWater_kg,time_s=s.time_s+dt_s;
 if(![after,boundaryWater_kg,defect,time_s].every(Number.isFinite)||time_s<=s.time_s||Math.abs(defect)>1e-9*Math.max(before,after,Math.abs(boundaryWater_kg),cellMass))return reject('mass_balance');
 return {accepted:true,state:{time_s,moisture:u},substeps:needed,waterBefore_kg:before,waterAfter_kg:after,boundaryWater_kg,massDefect_kg:defect,scope:'orthotropic in-plane diffusion on rectangular dry reference grid; constant coefficients; no deformation coupling or through-thickness field'};
}
function creepInitial(){return {time_s:0,permanentStrain:[0,0],dissipated_J_m3:0};}
function creep(p,s,{dt_s,stress_Pa,moisture}){
 const {yieldStress_Pa,viscosity_Pa_s,referenceMoisture,moistureSensitivity,maxAbsStrain}=p;
 if(!Array.isArray(yieldStress_Pa)||yieldStress_Pa.length!==2||!Array.from(yieldStress_Pa).every(nn)||!Array.isArray(viscosity_Pa_s)||viscosity_Pa_s.length!==2||!Array.from(viscosity_Pa_s).every(pos)||!frac(referenceMoisture)||!nn(moistureSensitivity)||!pos(maxAbsStrain)||maxAbsStrain>=1)throw RangeError('invalid creep parameters');
 if(!s||!nn(s.time_s)||!nn(s.dissipated_J_m3)||!Array.isArray(s.permanentStrain)||s.permanentStrain.length!==2||!Array.from(s.permanentStrain).every(x=>Number.isFinite(x)&&Math.abs(x)<=maxAbsStrain))throw RangeError('invalid creep history');
 const reject=reason=>({accepted:false,reason,state:s});
 if(!pos(dt_s)||!frac(moisture)||!Array.isArray(stress_Pa)||stress_Pa.length!==2||!Array.from(stress_Pa).every(Number.isFinite))return reject('invalid_step');
 const factor=Math.exp(-moistureSensitivity*(moisture-referenceMoisture)),eta=viscosity_Pa_s.map(x=>x*factor);
 if(!eta.every(pos))return reject('numeric_range');
 const increments=stress_Pa.map((x,i)=>Math.sign(x)*Math.max(0,Math.abs(x)-yieldStress_Pa[i])/eta[i]*dt_s),permanentStrain=s.permanentStrain.map((x,i)=>x+increments[i]),dissipation=stress_Pa.reduce((a,x,i)=>a+x*increments[i],0),dissipated_J_m3=s.dissipated_J_m3+dissipation,time_s=s.time_s+dt_s;
 if(!permanentStrain.every(Number.isFinite)||!nn(dissipation)||!nn(dissipated_J_m3)||!Number.isFinite(time_s)||time_s<=s.time_s)return reject('numeric_range');
 if(permanentStrain.some(x=>Math.abs(x)>maxAbsStrain))return reject('strain_limit');
 return {accepted:true,state:{time_s,permanentStrain,dissipated_J_m3},increments,dissipation_J_m3:dissipation,scope:'independent directional Bingham dashpots under prescribed constant stress and moisture; reverse stress can reverse strain, dissipation never decreases; no shell coupling'};
}
const api={initial,diffuse,creepInitial,creep};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaDifusaoV1=api;
})(typeof window!=='undefined'?window:this);
