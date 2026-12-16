/* R14: staggered temporal hygro-mechanical advance, single small elastic shell.
 * Material update then backward Euler; an entire requested interval commits or rolls back. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,H=N?require('./fisica_higromecanica_v1.js'):root.fisicaHigromecanicaV1,I=N?require('./fisica_implicita_v1.js'):root.fisicaImplicitaV1;
const pos=x=>Number.isFinite(x)&&x>0;
function advance(input,{substeps=1,mechanics={}}={}){
 if(!input||!input.sheet||!input.field||!Array.isArray(input.histories)||!pos(input.dt_s)||!Number.isSafeInteger(substeps)||substeps<1||substeps>256||!pos(mechanics.thickness_m))throw RangeError('invalid coupled interval');
 const {sheet,field,histories,dt_s}=input,h=dt_s/substeps;
 const reject=(reason,extra={})=>({accepted:false,reason,sheet,field,histories,advancedTime_s:0,...extra});
 if(!Number.isFinite(field.time_s)||field.time_s<0||!histories.every(s=>Number.isFinite(s.time_s)&&Math.abs(s.time_s-field.time_s)<=1e-10*Math.max(1,field.time_s)))return reject('history_time_mismatch');
 let current={sheet,field,histories};const trace=[];
 for(let j=0;j<substeps;j++){
  const m=H.advance({...input,...current,dt_s:h});
  if(!m.accepted)return reject('material_'+m.reason,{discardedSubsteps:j,trace});
  const q=I.step({...mechanics,sheet:m.sheet,dt_s:h});
  if(!q.accepted)return reject('mechanics_'+q.reason,{discardedSubsteps:j,trace});
  current={sheet:q.sheet,field:m.field,histories:m.histories};
  trace.push({time_s:m.field.time_s,waterMassDefect_kg:m.diffusion.massDefect_kg,creepTrialDissipation_J:m.trialDissipation_J,mechanicalEnergy:q.energy,peakResidual_N:q.peakResidual_N,iterations:q.iterations});
 }
 if(Math.abs(current.field.time_s-field.time_s-dt_s)>1e-10*Math.max(1,dt_s,field.time_s))return reject('time_accounting');
 return {accepted:true,...current,advancedTime_s:dt_s,substeps,trace,scope:'operator-split diffusion, creep and implicit mechanics; material energy exchange not a closed thermodynamic balance; no persistent contact; up to 48 free mechanical DOF'};
}
const api={advance};if(N)module.exports=api;else root.fisicaHigroDinamicaV1=api;
})(typeof window!=='undefined'?window:this);
