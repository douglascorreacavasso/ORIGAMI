function run(P,F){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 for(let i=1;i<=2000;i++){
 const k=1+i/20,y=k*(.1+(i%17)/100),p={stiffness_N_m_rad:k,yieldMoment_N_m:y,maxAngle_rad:Math.PI},s=P.initial(p),a=y/k;
 const e=P.advance(p,s,a/2),b=P.advance(p,s,2*a),un=P.advance(p,b.state,a),rev=P.advance(p,b.state,-a);
 ck('elastic',e.accepted&&close(e.moment_N_m,y/2)&&e.state.plasticTravel_rad===0&&close(e.elasticEnergy_J,k*a*a/8));
 ck('yield_cap',b.accepted&&close(b.moment_N_m,y)&&close(b.state.plasticAngle_rad,a)&&close(b.plasticDissipation_J,y*a));
 ck('springback',un.accepted&&close(un.moment_N_m,0)&&close(un.state.plasticAngle_rad,a)&&close(un.state.dissipated_J,b.state.dissipated_J));
 ck('reverse_yield',rev.accepted&&close(rev.moment_N_m,-y)&&close(rev.state.plasticAngle_rad,0)&&close(rev.state.dissipated_J,2*y*a));
 ck('rollback',P.advance(p,b.state,4).state===b.state&&!P.advance(p,b.state,4).accepted);
 }
 const p={stiffness_N_m_rad:1,yieldMoment_N_m:.1,maxAngle_rad:Math.PI},s=P.initial(p);
 const S=F.create([[0,0],[1,0],[0,1],[1,1]],[[0,1,2],[1,3,2]]),X=S.uv.map(x=>[...x,0]),snapshot=JSON.stringify(X);
 const spec={axis:[1,2],moving:[3],angle:Math.PI};
 const fail=P.foldTransaction(S,X,spec,{retries:0},p,s);
 ck('collision_rollback',!fail.accepted&&fail.P===X&&fail.state===s&&JSON.stringify(X)===snapshot);
 const half=P.foldTransaction(S,X,spec,{retries:1},p,s);
 ck('reduced_step',half.accepted&&close(half.angle,Math.PI/2)&&close(half.state.angle_rad,half.angle)&&close(half.state.plasticAngle_rad,half.angle-.1));
 ck('geometry_preserved',F.metric(S,half.P).ok&&JSON.stringify(X)===snapshot);
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_vinco_v1.js'),require('../js/folha_v08.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
