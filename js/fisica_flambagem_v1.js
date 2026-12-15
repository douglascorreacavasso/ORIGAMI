/* R4: linear elastic buckling benchmarks, SI. Not a nonlinear collapse solver. */
(function(root){'use strict';
const O=typeof module==='object'&&module.exports?require('./fisica_ortotropica_v1.js'):root.fisicaOrtotropicaV1;
const pos=(x,name)=>{if(!Number.isFinite(x)||x<=0)throw RangeError(name);return x;};
function column(input,{length_m,width_m,angle_rad=0,endCondition='pinned-pinned',compression_N=0,compressiveStrength_Pa=null}){
 const L=pos(length_m,'length'),w=pos(width_m,'width'),r=O.response(input,{angle_rad});
 const K={'pinned-pinned':1,'fixed-free':2,'fixed-fixed':.5,'fixed-pinned':.699}[endCondition];
 if(!Number.isFinite(K)||!Number.isFinite(compression_N)||compression_N<0)throw RangeError('invalid boundary/load');
 if(compressiveStrength_Pa!==null)pos(compressiveStrength_Pa,'strength');
 const t=r.material.t,A=pos(w*t,'area'),I=pos(w*t**3/12,'inertia'),Pcr=pos(Math.PI**2*r.E_direction_Pa*I/(K*L)**2,'critical load');
 const stress=compression_N/A,utilization=compression_N/Pcr,crush=compressiveStrength_Pa===null?null:stress/compressiveStrength_Pa;
 if(![stress,utilization].every(Number.isFinite)||(crush!==null&&!Number.isFinite(crush)))throw RangeError('numeric range');
 return {criticalLoad_N:Pcr,stress_Pa:stress,bucklingUtilization:utilization,compressiveUtilization:crush,screen:utilization>=1||crush!==null&&crush>=1?'limit_reached':crush===null?'strength_unknown':'below_supplied_limits',scope:'ideal straight slender Euler strip, weak-axis bending; no imperfections or postbuckling'};
}
function plate(input,{length_MD_m,width_CD_m,compression_N_m=0}){
 const a=pos(length_MD_m,'length'),b=pos(width_CD_m,'width');
 if(!Number.isFinite(compression_N_m)||compression_N_m<0)throw RangeError('compression');
 const [D11,D12,D22,D66]=O.material(input).D,H=D12+2*D66;
 if(H<0)throw RangeError('negative coupling not supported by n=1 minimization');
 // For simply supported aligned orthotropic plate in uniform MD compression and H>=0,
 // n=1 minimizes every fixed-m branch. The continuous optimal m is rounded on both sides.
 const optimum=a/b*(D22/D11)**.25;
 if(!Number.isFinite(optimum)||optimum>1e6)throw RangeError('mode range');
 const modes=[...new Set([Math.max(1,Math.floor(optimum)),Math.max(1,Math.ceil(optimum))])];
 const candidates=modes.map(m=>({m,n:1,critical_N_m:pos(Math.PI**2*(D11*(m/a)**2+2*H/b**2+D22*(a/m)**2/b**4),'plate load')}));
 candidates.sort((x,y)=>x.critical_N_m-y.critical_N_m);
 const critical=candidates[0],utilization=compression_N_m/critical.critical_N_m;
 if(!Number.isFinite(utilization))throw RangeError('numeric range');
 return {critical_N_m:critical.critical_N_m,mode:[critical.m,1],utilization,screen:utilization>=1?'limit_reached':'below_ideal_buckling',scope:'simply supported rectangular aligned plate; uniform uniaxial compression; ideal linear bifurcation only'};
}
const api={column,plate};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaFlambagemV1=api;
})(typeof window!=='undefined'?window:this);
