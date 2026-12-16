function run(P,K){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1],[0,-.1]],faces=[[0,1,2],[1,0,3]],make=t=>({uv,faces,positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(t),-.1*Math.sin(t)]],material,bendingRigidity_N_m:.001});
 for(let i=1;i<=250;i++){
 const t=.1+i*.004,input=make(t),snap=JSON.stringify(input),old=K.evaluate(input),r=P.step(input,{fixed:[0,1,2],thickness_m:.0001,maxDisplacement_m:.001});
 ck('energy_descent',r.accepted&&r.energy_J<old.totalEnergy_J&&r.potentialChange_J<0);
 ck('fixed_nodes',r.accepted&&[0,1,2].every(j=>JSON.stringify(r.positions[j])===JSON.stringify(input.positions[j])));
 ck('swept_gate',r.accepted&&r.audit.ok);
 ck('input_unchanged',JSON.stringify(input)===snap);
 const q=P.step(input,{fixed:[0,1,2],thickness_m:.0001,maxDisplacement_m:1,maxBacktracks:0});
 ck('rollback',!q.accepted&&q.positions===input.positions);
 }
 const flat=make(0),r=P.step(flat,{fixed:[0,1,2],thickness_m:.0001});ck('equilibrium',r.accepted&&r.converged&&r.reason==='free_force_tolerance');
 const load=P.step(flat,{fixed:[0,1,2],thickness_m:.0001,loads_N:[[0,0,0],[0,0,0],[0,0,0],[0,0,.001]],maxDisplacement_m:.0001});
 ck('external_work',load.accepted&&load.externalWork_J>0&&load.potentialChange_J<0);
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_relaxamento_v1.js'),require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
