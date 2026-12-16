function run(P,K){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1]],faces=[[0,1,2]],make=(v)=>({uv,faces,positions:uv.map(([x,y])=>[x,y,.5]),velocities:uv.map(()=>[0,0,v]),material,bendingRigidity_N_m:.001});
 const close=(a,b,t=1e-8)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
 for(let i=1;i<=100;i++){
  const v=.1+(i%13)*.02,dt=.001+i*.0002,sheet=make(v),snapshot=JSON.stringify(sheet),g=-9.81,r=P.step({sheet,dt_s:dt,gravity_m_s2:[0,0,g],thickness_m:.0001});
  ck('backward_euler_position',r.accepted&&r.sheet.positions.every(p=>close(p[2],.5+dt*(v+g*dt))));
  ck('backward_euler_velocity',r.accepted&&r.sheet.velocities.every(p=>close(p[2],v+g*dt)&&Math.hypot(p[0],p[1])<1e-12));
  ck('residual',r.accepted&&r.peakResidual_N<=1e-7);
  ck('input_unchanged',snapshot===JSON.stringify(sheet));
  ck('dissipation',r.accepted&&r.energy.numericalDissipation_J>=-1e-10);
 }
 const t=.2,sheet={uv:[[0,0],[.1,0],[0,.1],[0,-.1]],faces:[[0,1,2],[1,0,3]],positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(t),-.1*Math.sin(t)]],velocities:Array.from({length:4},()=>[0,0,0]),fixed:[0,1,2],material,bendingRigidity_N_m:.001};
 let state=sheet,successful=0,largestResidual=0,reason=null;
 for(let i=0;i<100;i++){
  const r=P.step({sheet:state,dt_s:.001,thickness_m:.0001,forceTolerance_N:1e-6});
  ck('long_run_acceptance',r.accepted);if(!r.accepted){reason=r.reason;break;}
  successful++;largestResidual=Math.max(largestResidual,r.peakResidual_N);
  ck('long_run_energy',r.energy.after_J<=r.energy.before_J+1e-10&&r.audit.ok);
  ck('long_run_pins',r.sheet.positions.slice(0,3).every((p,j)=>JSON.stringify(p)===JSON.stringify(sheet.positions[j])));
  state=r.sheet;
 }
 const stiff=P.step({sheet,dt_s:.02,thickness_m:.0001,forceTolerance_N:1e-6});
 ck('stiff_large_step',stiff.accepted&&stiff.iterations>0&&stiff.energy.numericalDissipation_J>=0);
 const limited=P.step({sheet,dt_s:.02,thickness_m:.0001,maxIterations:1,forceTolerance_N:1e-12});
 ck('rollback',!limited.accepted&&limited.sheet===sheet&&limited.advancedTime_s===0);
 return {checked,failed,groups,diagnostics:{successful,largestResidual,reason,stiffReason:stiff.reason,stiffIterations:stiff.iterations}};
}
const r=run(require('../js/fisica_implicita_v1.js'),require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
