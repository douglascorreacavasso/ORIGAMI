/* R6: pressure-controlled 1D elastoplastic compression with linear hardening.
 * Compression-positive engineering strain, parameters supplied by caller. */
(function(root){'use strict';
const pos=x=>Number.isFinite(x)&&x>0,nn=x=>Number.isFinite(x)&&x>=0;
function params(p){
 const {initialThickness_m:t,elasticModulus_Pa:E,yieldPressure_Pa:Y,hardening_Pa:H,maxStrain:l}=p;
 if(![t,E,Y,H,l].every(pos)||l>=1)throw RangeError('invalid compression parameters');
 return {t,E,Y,H,l};
}
function initial(p){params(p);return {pressure_Pa:0,plasticStrain:0,dissipated_J_m3:0};}
function advance(p,s,pressure_Pa){
 const {t,E,Y,H,l}=params(p);
 if(!s||![s.pressure_Pa,s.plasticStrain,s.dissipated_J_m3].every(nn)||s.plasticStrain+s.pressure_Pa/E>l||s.pressure_Pa>Y+H*s.plasticStrain+1e-10*Math.max(Y,s.pressure_Pa)||Math.abs(s.dissipated_J_m3-Y*s.plasticStrain)>1e-10*Math.max(1,s.dissipated_J_m3))throw RangeError('invalid compression state');
 if(!nn(pressure_Pa))return {accepted:false,reason:'invalid_pressure',state:s};
 const plasticStrain=Math.max(s.plasticStrain,(pressure_Pa-Y)/H),elasticStrain=pressure_Pa/E,strain=plasticStrain+elasticStrain,increment=Y*(plasticStrain-s.plasticStrain);
 const dissipated=s.dissipated_J_m3+increment,elasticEnergy=.5*pressure_Pa*elasticStrain,hardeningEnergy=.5*H*plasticStrain**2,thickness=t*(1-strain),unloadedThickness=t*(1-plasticStrain);
 if(![plasticStrain,elasticStrain,strain,increment,dissipated,elasticEnergy,hardeningEnergy,thickness,unloadedThickness].every(Number.isFinite))return {accepted:false,reason:'numeric_range',state:s};
 if(strain>l||thickness<=0)return {accepted:false,reason:'strain_limit',state:s};
 return {accepted:true,state:{pressure_Pa,plasticStrain,dissipated_J_m3:dissipated},strain,elasticStrain,thickness_m:thickness,unloadedThickness_m:unloadedThickness,elasticEnergy_J_m3:elasticEnergy,hardeningEnergy_J_m3:hardeningEnergy,plasticDissipation_J_m3:increment,scope:'single through-thickness volume, small-strain hardening approximation; no area change or failure prediction'};
}
const api={initial,advance};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaEsmagamentoV1=api;
})(typeof window!=='undefined'?window:this);
