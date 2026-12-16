function run(A,D){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const uv=[[0,0],[.1,0],[0,.1]],make=(z,v)=>({uv,faces:[[0,1,2]],positions:uv.map(([x,y])=>[x,y,z]),velocities:uv.map(()=>[0,0,v]),masses_kg:[1,1,1]}),proximity={thickness_m:.001,activationDistance_m:.003,contactArea_m2:.0001,mu:0};
 for(let i=1;i<=500;i++){
 const v=.1+i%31*.04,z=.01+i%17*.001,dt=(z+.005)/(2*v),sheets=[make(0,v),make(z,-v)],input={sheets,dt_s:dt,proximity},snapshot=JSON.stringify(sheets);
 const direct=D.advance(input),r=A.advance(input,{maxDepth:12,maxAttempts:2048});
 ck('direct_tunnel_rejected',!direct.accepted&&direct.reason==='swept_contact');
 ck('adaptive_full_time',r.accepted&&near(r.advancedTime_s,dt)&&r.acceptedSubsteps>1);
 ck('clearance',r.accepted&&r.sheets[1].positions.every((p,j)=>p[2]-r.sheets[0].positions[j][2]>.001));
 ck('input_unchanged',JSON.stringify(sheets)===snapshot);
 const q=A.advance(input,{maxDepth:0});ck('budget_rollback',!q.accepted&&q.sheets===sheets&&q.advancedTime_s===0);
 }
 const sheets=[make(0,0)];sheets[0].velocities[1]=[1,0,0];const r=A.advance({sheets,dt_s:.001,proximity},{maxDepth:10,maxAttempts:2048});
 ck('partial_rollback',!r.accepted&&r.sheets===sheets&&r.advancedTime_s===0&&r.discardedSubsteps>0);
 const invalid=[make(0,0),make(.0005,0)];const q=A.advance({sheets:invalid,dt_s:.001,proximity});ck('initial_invalid_no_retry',!q.accepted&&q.attempts===1&&q.sheets===invalid);
 const simple=A.advance({sheets:[make(0,1)],dt_s:.01,proximity});ck('direct_accepted',simple.accepted&&simple.attempts===1&&near(simple.sheets[0].positions[0][2],.01));
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_adaptativa_v1.js'),require('../js/fisica_dinamica_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
