/* R15: incremental variational return mapping of ideal plastic creases.
 * History is frozen during Newton trials; commit only after residual, energy and CCD gates. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,V=N?require('./fisica_vinco_v1.js'):root.fisicaVincoV1,I=N?require('./fisica_implicita_v1.js'):root.fisicaImplicitaV1,P=N?require('./fisica_casca_plastica_v1.js'):root.fisicaCascaPlasticaV1;
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-11*Math.max(1e-9,Math.abs(a),Math.abs(b));
function step(state,options){
 if(!state||!state.sheet||!state.histories||!Object.keys(state.histories).length)throw RangeError('invalid plastic state');
 const {sheet,histories}=state,reject=(reason,extra={})=>({accepted:false,reason,state,advancedTime_s:0,...extra});
 const before=K.evaluate(sheet);if(!before.accepted)return reject(before.reason);
 for(const [key,hist] of Object.entries(histories)){
  const h=before.hinges.find(h=>h.key===key);
  if(!h||h.ids.some((i,j)=>i!==hist.ids[j])||!near(h.stiffness_N_m_rad,hist.parameters.stiffness_N_m_rad)||!near(h.restAngle_rad,hist.baseAngle_rad+hist.state.plasticAngle_rad)||!near(h.angle_rad-hist.baseAngle_rad,hist.state.angle_rad)||!near(hist.state.dissipated_J,hist.parameters.yieldMoment_N_m*hist.state.plasticTravel_rad))return reject('history_geometry_mismatch',{edge:key});
 }
 function model(candidate){
  const geometric=K.evaluate({...candidate,restAngles_rad:{}});if(!geometric.accepted)return geometric;
  const rest={...(sheet.restAngles_rad??{})},next={},updates=[];let diss=0;
  for(const [key,hist] of Object.entries(histories)){
   const h=geometric.hinges.find(h=>h.key===key),target=h.angle_rad-hist.baseAngle_rad;
   // At the old pose use the exact stored angle; avoid a spurious yield at roundoff.
   const angle=near(target,hist.state.angle_rad)?hist.state.angle_rad:target;
   const r=V.advance(hist.parameters,hist.state,angle);if(!r.accepted)return r;
   rest[key]=hist.baseAngle_rad+r.state.plasticAngle_rad;
   if(Math.abs(rest[key])>=Math.PI-1e-7)return {accepted:false,reason:'rest_angle_branch'};
   next[key]={...hist,state:r.state};diss+=r.plasticDissipation_J;updates.push({edge:key,...r});
  }
  const result=K.evaluate({...candidate,restAngles_rad:rest});if(!result.accepted)return result;
  if(!Number.isFinite(diss))return {accepted:false,reason:'numeric_range'};
  return {...result,incrementalDissipation_J:diss,restAngles_rad:rest,histories:next,updates};
 }
 const r=I.stepWithModel({...options,sheet},model);if(!r.accepted)return reject(r.reason,{solver:r});
 const {modelResult:m,...solver}=r;
 const nextSheet={...r.sheet,restAngles_rad:m.restAngles_rad};
 return {...solver,sheet:nextSheet,state:{sheet:nextSheet,histories:m.histories},updates:m.updates,scope:'implicit incremental plastic crease return mapping, monotone trial increment, small system, no plastic membrane or persistent contact'};
}
const api={initial:P.initial,step};if(N)module.exports=api;else root.fisicaPlasticaDinamicaV1=api;
})(typeof window!=='undefined'?window:this);
