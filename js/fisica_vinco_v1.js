/* R3: local elastic-perfectly plastic crease with transactional geometry gate.
 * Angular yield and travel limits are supplied by the caller; no fracture/fatigue prediction. */
(function(root){'use strict';
const C=typeof module==='object'&&module.exports?require('./folha_v09.js'):root.folhaV09;
function parameters(p){
 const {stiffness_N_m_rad:k,yieldMoment_N_m:y,maxAngle_rad:l}=p;
 if(![k,y,l].every(Number.isFinite)||k<=0||y<=0||l<=0||l>Math.PI||!Number.isFinite(y/k)||y/k<=0)throw RangeError('invalid crease parameters');
 return {k,y,l};
}
function initial(p){parameters(p);return {angle_rad:0,plasticAngle_rad:0,dissipated_J:0,plasticTravel_rad:0};}
function validate(p,s){
 const {k,y,l}=parameters(p);
 if(!s||![s.angle_rad,s.plasticAngle_rad,s.dissipated_J,s.plasticTravel_rad].every(Number.isFinite)||Math.abs(s.angle_rad)>l||Math.abs(s.plasticAngle_rad)>l||s.dissipated_J<0||s.plasticTravel_rad<0||Math.abs(k*(s.angle_rad-s.plasticAngle_rad))>y*(1+1e-10))throw RangeError('invalid crease state');
 return {k,y,l};
}
function advance(p,s,target){
 const {k,y,l}=validate(p,s);
 if(!Number.isFinite(target)||Math.abs(target)>l)return {accepted:false,reason:'angular_limit',state:s};
 const trial=k*(target-s.plasticAngle_rad);
 if(!Number.isFinite(trial))return {accepted:false,reason:'numeric_range',state:s};
 const plastic=Math.abs(trial)>y?target-Math.sign(trial)*y/k:s.plasticAngle_rad,dp=Math.abs(plastic-s.plasticAngle_rad);
 const moment=k*(target-plastic),elasticEnergy_J=.5*moment*(target-plastic),increment=y*dp,dissipated=s.dissipated_J+increment,travel=s.plasticTravel_rad+dp;
 if(![plastic,moment,elasticEnergy_J,increment,dissipated,travel].every(Number.isFinite))return {accepted:false,reason:'numeric_range',state:s};
 return {accepted:true,state:{angle_rad:target,plasticAngle_rad:plastic,dissipated_J:dissipated,plasticTravel_rad:travel},moment_N_m:moment,elasticEnergy_J,plasticDissipation_J:increment,yielded:dp>0,scope:'single ideal elastoplastic hinge'};
}
// State angle represents the crease with the same axis/sign convention as the supplied geometry.
// Geometry owns the accepted angular increment; never commit plastic history after rejected contact.
function foldTransaction(S,P,spec,opts,p,s){
 validate(p,s);
 const requested=advance(p,s,s.angle_rad+spec.angle);
 if(!requested.accepted)return {accepted:false,reason:requested.reason,P,state:s};
 const r=C.fold(S,P,spec,opts);
 if(!r.accepted)return {...r,state:s};
 const material=advance(p,s,s.angle_rad+r.angle);
 if(!material.accepted)return {accepted:false,reason:material.reason,P,state:s};
 return {...r,state:material.state,material};
}
const api={initial,advance,foldTransaction};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaVincoV1=api;
})(typeof window!=='undefined'?window:this);
