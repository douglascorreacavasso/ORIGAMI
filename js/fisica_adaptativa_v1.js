/* R8: bounded transactional subdivision of the existing rigid-metric step.
 * Time is advanced in full or not at all. Rejected intermediate states never escape. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,D=N?require('./fisica_dinamica_v1.js'):root.fisicaDinamicaV1;
function advance(input,{maxDepth=8,maxAttempts=512,minDt_s=1e-8}={}){
 if(!input||!Array.isArray(input.sheets)||!input.sheets.length||!Number.isFinite(input.dt_s)||input.dt_s<=0||!Number.isSafeInteger(maxDepth)||maxDepth<0||maxDepth>16||!Number.isSafeInteger(maxAttempts)||maxAttempts<1||maxAttempts>65536||!Number.isFinite(minDt_s)||minDt_s<=0)throw RangeError('invalid adaptive step');
 const trace=[],retryable=new Set(['swept_contact','metric_violation','impulse_nonconverged']);
 let attempts=0,acceptedSubsteps=0,acceptedTime=0;
 function visit(sheets,dt,depth){
  if(attempts>=maxAttempts)return {ok:false,reason:'attempt_budget'};
  attempts++;
  const r=D.advance({...input,sheets,dt_s:dt});
  trace.push({dt_s:dt,depth,accepted:r.accepted,reason:r.reason});
  if(r.accepted){acceptedSubsteps++;acceptedTime+=dt;return {ok:true,sheets:r.sheets};}
  if(!retryable.has(r.reason))return {ok:false,reason:r.reason};
  if(depth>=maxDepth||dt/2<minDt_s||dt/2===0)return {ok:false,reason:'subdivision_limit',lastReason:r.reason};
  const first=visit(sheets,dt/2,depth+1);if(!first.ok)return first;
  return visit(first.sheets,dt/2,depth+1);
 }
 const r=visit(input.sheets,input.dt_s,0);
 if(!r.ok)return {accepted:false,reason:r.reason,lastReason:r.lastReason??null,sheets:input.sheets,advancedTime_s:0,attempts,acceptedSubsteps:0,discardedSubsteps:acceptedSubsteps,trace};
 if(Math.abs(acceptedTime-input.dt_s)>1e-12*input.dt_s)return {accepted:false,reason:'time_accounting',sheets:input.sheets,advancedTime_s:0,attempts,acceptedSubsteps:0,discardedSubsteps:acceptedSubsteps,trace};
 return {accepted:true,reason:'accepted_full_interval',sheets:r.sheets,advancedTime_s:input.dt_s,attempts,acceptedSubsteps,trace,scope:'adaptive wrapper around R7; not exact time of impact, no shell forces or position repair'};
}
const api={advance};if(N)module.exports=api;else root.fisicaAdaptativaV1=api;
})(typeof window!=='undefined'?window:this);
