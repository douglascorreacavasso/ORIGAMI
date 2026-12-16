function run(P,F,V){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const curve=[{amplitude_rad:.1,cyclesToFailure:10000},{amplitude_rad:1,cyclesToFailure:100}];
 for(let i=1;i<=2000;i++){
 const count=i%90+1,x=.1*10**((i%101)/100),life=100/(x*x),r=P.fatigue(curve,[{amplitude_rad:x,count}]);
 ck('loglog',close(r.damageLowerBound,count/life)&&r.uncoveredCycles===0);
 const z=P.fatigue(curve,[{amplitude_rad:x,count},{amplitude_rad:x,count}]);
 ck('damage_additive',close(z.damageLowerBound,2*r.damageLowerBound));
 const h=P.history({dissipated_J:i/100,plasticTravel_rad:i/50},{energyBudget_J:20,plasticTravelBudget_rad:40});
 ck('history_fraction',close(h.energyFraction,i/2000)&&close(h.travelFraction,i/2000));
 }
 ck('no_extrapolation',P.fatigue(curve,[{amplitude_rad:.01,count:3},{amplitude_rad:2,count:4}]).status==='incomplete_curve');
 ck('limit',P.fatigue(curve,[{amplitude_rad:1,count:100}]).status==='calibrated_model_limit_reached');
 ck('unknown',P.history({dissipated_J:1,plasticTravel_rad:2}).status==='partially_or_not_calibrated');
 const S=F.create([[0,0],[1,0],[0,1],[1,1]],[[0,1,2],[1,3,2]]),X=S.uv.map(x=>[...x,0]),p={stiffness_N_m_rad:1,yieldMoment_N_m:.1,maxAngle_rad:Math.PI},s=V.initial(p),spec={axis:[1,2],moving:[3],angle:Math.PI/2};
 const r=P.guardedFold(S,X,spec,{},p,s,{energyBudget_J:.01});
 ck('budget_rollback',!r.accepted&&r.P===X&&r.state===s&&r.reason==='history_budget');
 const a=P.guardedFold(S,X,spec,{},p,s,{energyBudget_J:10,plasticTravelBudget_rad:10});
 ck('budget_accept',a.accepted&&a.state.dissipated_J>0&&F.metric(S,a.P).ok);
 for(const bins of [[{amplitude_rad:-1,count:1}],[{amplitude_rad:.2,count:.5}],[{amplitude_rad:.2,count:Infinity}]]){let ok=false;try{P.fatigue(curve,bins)}catch{ok=true}ck('invalid',ok)}
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_fadiga_v1.js'),require('../js/folha_v08.js'),require('../js/fisica_vinco_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
