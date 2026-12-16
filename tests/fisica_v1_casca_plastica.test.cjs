function run(P,K){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1],[.1,.1]],faces=[[0,1,2],[1,3,2]],sheet={uv,faces,positions:uv.map(([x,y])=>[x,y,0]),material,bendingRigidity_N_m:.001},edge='1:2',opts={thickness:.0001,retries:0},k=K.evaluate(sheet).hinges[0].stiffness_N_m_rad,spec={axis:[1,2],moving:[3]};
 for(let i=1;i<=240;i++){
 const threshold=.04+i%17*.004,y=k*threshold,config={[edge]:{yieldMoment_N_m:y,maxAngle_rad:3}},state=P.initial(sheet,config),snap=JSON.stringify(state),a=P.fold(state,{...spec,angle:2*threshold},opts);
 ck('accepted_fold',a.accepted&&near(Math.abs(a.state.histories[edge].state.angle_rad),2*threshold));
 if(!a.accepted)continue;
 const h=a.state.histories[edge].state,sign=Math.sign(h.angle_rad);
 ck('plastic_angle',near(h.plasticAngle_rad,sign*threshold)&&near(Math.abs(a.shell.hinges[0].moment_N_m),y));
 ck('dissipation',near(a.plasticDissipation_J,y*threshold)&&a.plasticDissipation_J>0);
 ck('rest_angle',near(a.state.sheet.restAngles_rad[edge],h.plasticAngle_rad));
 const u=P.fold(a.state,{...spec,angle:-threshold},opts);
 ck('elastic_unload',u.accepted&&Math.abs(u.shell.hinges[0].moment_N_m)<1e-10&&near(u.state.histories[edge].state.plasticAngle_rad,h.plasticAngle_rad)&&u.plasticDissipation_J===0);
 ck('initial_unchanged',JSON.stringify(state)===snap);
 }
 const state=P.initial(sheet,{[edge]:{yieldMoment_N_m:k*.1,maxAngle_rad:3}}),r=P.fold(state,{...spec,angle:Math.PI},opts);
 ck('collision_rollback',!r.accepted&&r.state===state);
 const q=P.fold(state,{...spec,angle:Math.PI},{...opts,retries:1});ck('partial_commit',q.accepted&&near(Math.abs(q.state.histories[edge].state.angle_rad),Math.PI/2)&&near(q.alpha,.5));
 const bad=P.initial(sheet,{[edge]:{yieldMoment_N_m:k*.1,maxAngle_rad:.3}}),z=P.fold(bad,{...spec,angle:.4},opts);
 ck('material_rollback',!z.accepted&&z.state===bad&&z.reason==='angular_limit');
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_casca_plastica_v1.js'),require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
