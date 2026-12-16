function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1]],proximity={thickness_m:.0001,activationDistance_m:.0003,contactArea_m2:.00001,mu:0};
 const make=(z,v)=>({uv,faces:[[0,1,2]],positions:uv.map(([x,y])=>[x,y,z]),velocities:uv.map(()=>[0,0,v]),material,bendingRigidity_N_m:.001});
 for(let i=1;i<=300;i++){
  const v=.1+i%13*.02,dt=.0001+i%17*.00002,g=-9.81,sheets=[make(0,v)],snapshot=JSON.stringify(sheets),r=P.step({sheets,dt_s:dt,gravity_m_s2:[0,0,g],proximity});
  ck('ballistic_position',r.accepted&&r.sheets[0].positions.every(p=>near(p[2],v*dt+.5*g*dt*dt)));
  ck('ballistic_velocity',r.accepted&&r.sheets[0].velocities.every(p=>near(p[2],v+g*dt)));
  ck('energy_work',r.accepted&&Math.abs(r.energy.integrationDefect_J)<1e-12);
  ck('preserve_input',JSON.stringify(sheets)===snapshot);
  const bottom={...make(0,0),fixed:[0,1,2]},top=make(.0002,-v),q=P.step({sheets:[bottom,top],dt_s:.0002/v,proximity});
  ck('contact_fixed',q.accepted&&q.contactCount===3&&q.sheets.every(s=>s.velocities.every(p=>near(p[2],0)))&&q.energy.contactDissipation_J>0);
 }
 const theta=.2,s={uv:[[0,0],[.1,0],[0,.1],[0,-.1]],faces:[[0,1,2],[1,0,3]],positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(theta),-.1*Math.sin(theta)]],velocities:Array.from({length:4},()=>[0,0,0]),fixed:[0,1,2],material,bendingRigidity_N_m:.001};
 const a=P.step({sheets:[s],dt_s:1e-6,proximity});ck('elastic_acceleration',a.accepted&&a.sheets[0].velocities[3][2]>0&&a.energy.after_J>0&&a.sheets[0].positions.slice(0,3).every((p,i)=>JSON.stringify(p)===JSON.stringify(s.positions[i])));
 const input={sheets:[s],dt_s:.001,proximity,energyRelativeTolerance:1e-7,energyAbsoluteTolerance_J:1e-16},direct=P.step(input),adaptive=P.advance(input,{maxDepth:12,maxAttempts:8192});
 ck('adaptive_elastic',!direct.accepted&&adaptive.accepted&&adaptive.acceptedSubsteps>1&&adaptive.advancedTime_s===input.dt_s);
 const rollback=P.advance(input,{maxDepth:0});ck('rollback',!rollback.accepted&&rollback.sheets===input.sheets&&rollback.advancedTime_s===0);
 const fast={sheets:[make(0,1),make(.01,-1)],dt_s:.01,proximity};const bad=P.step(fast);ck('swept_rejection',!bad.accepted&&bad.reason==='swept_contact'&&bad.sheets===fast.sheets);
 return {checked,failed,groups,diagnostics:{direct:direct.reason,adaptive:adaptive.reason,substeps:adaptive.acceptedSubsteps??0}};
}
const r=run(require('../js/fisica_casca_dinamica_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
