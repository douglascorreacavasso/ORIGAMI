/* R4: fatigue screening from explicitly supplied laboratory curves.
 * No extrapolation, no invented cycle counts or automatic tearing. */
(function(root){'use strict';
const V=typeof module==='object'&&module.exports?require('./fisica_vinco_v1.js'):root.fisicaVincoV1;
const pos=(x,n)=>{if(!Number.isFinite(x)||x<=0)throw RangeError(n);return x;};
const nn=(x,n)=>{if(!Number.isFinite(x)||x<0)throw RangeError(n);return x;};
function curve(points){
 if(!Array.isArray(points)||points.length<2)throw RangeError('at least two measured curve points');
 const a=Array.from(points,p=>({amplitude_rad:pos(p.amplitude_rad,'amplitude'),cyclesToFailure:pos(p.cyclesToFailure,'cycles')}));
 for(let i=1;i<a.length;i++)if(a[i].amplitude_rad<=a[i-1].amplitude_rad||a[i].cyclesToFailure>a[i-1].cyclesToFailure)throw RangeError('curve must increase in amplitude and not increase in life');
 return a;
}
function fatigue(points,bins){
 const a=curve(points);if(!Array.isArray(bins))throw RangeError('cycle bins required');
 let damage=0,uncoveredCycles=0,totalCycles=0;const details=[];
 for(const b of bins){
  const x=nn(b.amplitude_rad,'amplitude'),count=nn(b.count,'count');
  if(!Number.isSafeInteger(count)||!Number.isSafeInteger(totalCycles+count))throw RangeError('cycle count');
  totalCycles+=count;if(count===0||x===0)continue;
  if(x<a[0].amplitude_rad||x>a.at(-1).amplitude_rad){uncoveredCycles+=count;details.push({amplitude_rad:x,count,life:null});continue;}
  const j=a.findIndex(p=>p.amplitude_rad>=x);let life;
  if(a[j].amplitude_rad===x)life=a[j].cyclesToFailure;
  else {const p=a[j-1],q=a[j],t=(Math.log(x)-Math.log(p.amplitude_rad))/(Math.log(q.amplitude_rad)-Math.log(p.amplitude_rad));life=Math.exp((1-t)*Math.log(p.cyclesToFailure)+t*Math.log(q.cyclesToFailure));}
  const increment=count/pos(life,'interpolated life');damage+=increment;
  if(!Number.isFinite(damage))throw RangeError('damage overflow');
  details.push({amplitude_rad:x,count,life,increment});
 }
 return {damageLowerBound:damage,totalCycles,uncoveredCycles,status:damage>=1?'calibrated_model_limit_reached':uncoveredCycles?'incomplete_curve':'below_model_limit',details,scope:'Miner linear damage, caller-supplied closed cycles and matching test conditions; no rainflow, no fracture prediction'};
}
function history(state,{energyBudget_J=null,plasticTravelBudget_rad=null}={}){
 const energy=nn(state.dissipated_J,'energy'),travel=nn(state.plasticTravel_rad,'travel');
 const e=energyBudget_J===null?null:energy/pos(energyBudget_J,'energy budget'),t=plasticTravelBudget_rad===null?null:travel/pos(plasticTravelBudget_rad,'travel budget');
 if((e!==null&&!Number.isFinite(e))||(t!==null&&!Number.isFinite(t)))throw RangeError('history overflow');
 const status=(e!==null&&e>=1)||(t!==null&&t>=1)?'supplied_budget_reached':e===null||t===null?'partially_or_not_calibrated':'below_supplied_budgets';
 return {energyFraction:e,travelFraction:t,status,scope:'empirical history budget screening; not a fatigue life calculation'};
}
// A rejected fold preserves both mesh and per-crease material history. The optional budget gate
// rejects the candidate rather than fabricating a torn mesh.
function guardedFold(S,P,spec,opts,p,s,budgets){
 const previous=history(s,budgets);
 if(previous.status==='supplied_budget_reached')return {accepted:false,reason:'history_budget',P,state:s,history:previous};
 const r=V.foldTransaction(S,P,spec,opts,p,s);
 if(!r.accepted)return {...r,history:previous};
 const next=history(r.state,budgets);
 if(next.status==='supplied_budget_reached')return {accepted:false,reason:'history_budget',P,state:s,history:previous,rejectedHistory:next};
 return {...r,history:next};
}
const api={fatigue,history,guardedFold};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaFadigaV1=api;
})(typeof window!=='undefined'?window:this);
