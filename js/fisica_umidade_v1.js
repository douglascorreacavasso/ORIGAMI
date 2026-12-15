/* R7: calibrated moisture relaxation and recoverable Kelvin creep along MD/CD.
 * Constant prescribed environment/stress per interval; no diffusion field or geometry update. */
(function(root){'use strict';
const pos=x=>Number.isFinite(x)&&x>0,nn=x=>Number.isFinite(x)&&x>=0,frac=x=>Number.isFinite(x)&&x>=0&&x<1;
function parameters(p){
 const {referenceMoisture,moistureTime_s,alpha_MD,alpha_CD,creepCompliance_MD_Pa_inv,creepCompliance_CD_Pa_inv,creepTime_MD_s,creepTime_CD_s,instantCompliance_MD_Pa_inv,instantCompliance_CD_Pa_inv,maxAbsStrain}=p;
 if(!frac(referenceMoisture)||![moistureTime_s,creepTime_MD_s,creepTime_CD_s,maxAbsStrain,instantCompliance_MD_Pa_inv,instantCompliance_CD_Pa_inv].every(pos)||maxAbsStrain>=1||![alpha_MD,alpha_CD,creepCompliance_MD_Pa_inv,creepCompliance_CD_Pa_inv].every(nn))throw RangeError('invalid calibrated parameters');
 return p;
}
function initial(p){parameters(p);return {time_s:0,moisture:p.referenceMoisture,creep_MD:0,creep_CD:0};}
function advance(p,s,{dt_s,equilibriumMoisture,stress_MD_Pa=0,stress_CD_Pa=0}){
 parameters(p);
 if(!s||!nn(s.time_s)||!frac(s.moisture)||![s.creep_MD,s.creep_CD].every(Number.isFinite)||Math.max(Math.abs(s.creep_MD),Math.abs(s.creep_CD))>p.maxAbsStrain)throw RangeError('invalid history');
 const reject=reason=>({accepted:false,reason,state:s});
 if(!pos(dt_s)||!frac(equilibriumMoisture)||![stress_MD_Pa,stress_CD_Pa].every(Number.isFinite))return reject('invalid_step');
 const relax=(old,target,tau)=>old+(target-old)*(-Math.expm1(-dt_s/tau));
 const moisture=relax(s.moisture,equilibriumMoisture,p.moistureTime_s),time_s=s.time_s+dt_s;
 const creep_MD=relax(s.creep_MD,p.creepCompliance_MD_Pa_inv*stress_MD_Pa,p.creepTime_MD_s),creep_CD=relax(s.creep_CD,p.creepCompliance_CD_Pa_inv*stress_CD_Pa,p.creepTime_CD_s);
 const moistureStrain_MD=p.alpha_MD*(moisture-p.referenceMoisture),moistureStrain_CD=p.alpha_CD*(moisture-p.referenceMoisture);
 const elastic_MD=p.instantCompliance_MD_Pa_inv*stress_MD_Pa,elastic_CD=p.instantCompliance_CD_Pa_inv*stress_CD_Pa;
 const total_MD=moistureStrain_MD+elastic_MD+creep_MD,total_CD=moistureStrain_CD+elastic_CD+creep_CD;
 const values=[moisture,time_s,creep_MD,creep_CD,moistureStrain_MD,moistureStrain_CD,elastic_MD,elastic_CD,total_MD,total_CD];
 if(!values.every(Number.isFinite)||!frac(moisture)||time_s<=s.time_s)return reject('numeric_range');
 if(Math.max(...values.slice(2).map(Math.abs))>p.maxAbsStrain)return reject('strain_limit');
 return {accepted:true,state:{time_s,moisture,creep_MD,creep_CD},hygroscopicStrain:[moistureStrain_MD,moistureStrain_CD],instantElasticStrain:[elastic_MD,elastic_CD],totalStrain:[total_MD,total_CD],freeLengthFactors:[1+total_MD,1+total_CD],scope:'calibrated lumped moisture and independent linear Kelvin retardation, prescribed stresses; no diffusion, restrained swelling forces or permanent creep'};
}
const api={initial,advance};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaUmidadeV1=api;
})(typeof window!=='undefined'?window:this);
