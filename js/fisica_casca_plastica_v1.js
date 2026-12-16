/* R12: per-edge plastic history coupled to shell bending for prescribed folds.
 * Only commits accepted V09 rigid angular motion; not a dynamic plastic shell solver. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,F=N?require('./folha_v08.js'):root.folhaV08,C=N?require('./folha_v09.js'):root.folhaV09,V=N?require('./fisica_vinco_v1.js'):root.fisicaVincoV1;
const clone=x=>JSON.parse(JSON.stringify(x)),pos=x=>Number.isFinite(x)&&x>0,near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
function initial(sheet,creases){
 if(!creases||typeof creases!=='object'||Array.isArray(creases)||!Object.keys(creases).length)throw RangeError('invalid crease map');
 const r=K.evaluate(sheet);if(!r.accepted)throw RangeError('invalid initial shell: '+r.reason);
 const histories={};
 for(const [key,conf] of Object.entries(creases)){
  const h=r.hinges.find(h=>h.key===key);if(!h||!conf||!pos(conf.yieldMoment_N_m)||!pos(conf.maxAngle_rad)||conf.maxAngle_rad>=Math.PI)throw RangeError('invalid crease definition');
  const parameters={stiffness_N_m_rad:h.stiffness_N_m_rad,yieldMoment_N_m:conf.yieldMoment_N_m,maxAngle_rad:conf.maxAngle_rad},s=V.advance(parameters,V.initial(parameters),h.angle_rad-h.restAngle_rad);
  if(!s.accepted||s.yielded)throw RangeError('initial angle outside elastic range; explicit history required');
  histories[key]={parameters,ids:h.ids.slice(),baseAngle_rad:h.restAngle_rad,state:s.state};
 }
 return {sheet:clone(sheet),histories};
}
function fold(state,spec,opts={}){
 if(!state||!state.sheet||!state.histories||!spec||!Number.isFinite(spec.angle)||!pos(opts.thickness)||!Number.isFinite(opts.tolerance??1e-5)||(opts.tolerance??1e-5)<0||(opts.tolerance??1e-5)>1e-5||!Number.isSafeInteger(opts.retries??10)||(opts.retries??10)<0||(opts.retries??10)>16)throw RangeError('invalid fold options');
 const reject=(reason,extra={})=>({accepted:false,reason,state,...extra}),sheet=state.sheet,S=F.create(sheet.uv,sheet.faces),before=K.evaluate(sheet);
 if(!before.accepted)return reject('invalid_shell');
 for(const [key,hist] of Object.entries(state.histories)){
  const h=before.hinges.find(h=>h.key===key);
  if(!h||h.ids.some((i,j)=>i!==hist.ids[j])||!near(h.stiffness_N_m_rad,hist.parameters.stiffness_N_m_rad)||!near(h.restAngle_rad,hist.baseAngle_rad+hist.state.plasticAngle_rad)||!near(h.angle_rad-hist.baseAngle_rad,hist.state.angle_rad))return reject('history_geometry_mismatch',{edge:key});
 }
 const move=C.fold(S,sheet.positions,spec,opts);if(!move.accepted)return reject(move.reason,{move});
 // Obtain geometric angles independently of old plastic rest angles; the constitutive law decides new rest angles.
 const geometric=K.evaluate({...sheet,positions:move.P,restAngles_rad:{}});
 if(!geometric.accepted)return reject(geometric.reason,{move});
 const nextHistories={},rest={...(sheet.restAngles_rad??{})},updates=[];
 let plasticDissipation_J=0;
 for(const [key,hist] of Object.entries(state.histories)){
  const h=geometric.hinges.find(h=>h.key===key),r=V.advance(hist.parameters,hist.state,h.angle_rad-hist.baseAngle_rad);
  if(!r.accepted)return reject(r.reason,{edge:key,move});
  rest[key]=hist.baseAngle_rad+r.state.plasticAngle_rad;
  if(Math.abs(rest[key])>=Math.PI-1e-7)return reject('rest_angle_branch',{edge:key});
  nextHistories[key]={...hist,state:r.state};plasticDissipation_J+=r.plasticDissipation_J;updates.push({edge:key,...r});
 }
 const nextSheet={...sheet,positions:move.P,restAngles_rad:rest},after=K.evaluate(nextSheet);
 if(!after.accepted||!Number.isFinite(plasticDissipation_J))return reject('constitutive_rejection',{move});
 for(const u of updates){const h=after.hinges.find(h=>h.key===u.edge);if(!near(h.moment_N_m,u.moment_N_m)||!near(h.energy_J,u.elasticEnergy_J))return reject('constitutive_mismatch',{edge:u.edge});}
 return {accepted:true,state:{sheet:nextSheet,histories:nextHistories},angle_rad:move.angle,alpha:move.alpha,plasticDissipation_J,updates,shell:after,move,scope:'prescribed rigid angular folds, plastic rest angles committed only after geometric and constitutive acceptance; no temporal coupled plasticity'};
}
const api={initial,fold};if(N)module.exports=api;else root.fisicaCascaPlasticaV1=api;
})(typeof window!=='undefined'?window:this);
