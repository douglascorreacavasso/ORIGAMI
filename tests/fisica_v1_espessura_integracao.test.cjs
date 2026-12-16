function run(P,F,I,D,R){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const uv=[[0,0],[.1,0],[0,.1],[0,-.1]],material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},sheet={uv,faces:[[0,1,2],[1,0,3]],positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(.3),-.1*Math.sin(.3)]],velocities:uv.map(()=>[0,0,0]),fixed:[0,1,2],material,bendingRigidity_N_m:.001},params={initialThickness_m:.0001,elasticModulus_Pa:1e7,yieldPressure_Pa:1e5,hardening_Pa:2e6,maxStrain:.25};
 const s=P.advance(P.initial(sheet,params),[2e5,0]);ck('compressed',s.accepted);
 const q=s.state.sheet,t=.00005,imp=I.step({sheet:q,dt_s:.001,thickness_m:t}),dyn=D.step({sheets:[q],dt_s:.001,proximity:{thickness_m:t,activationDistance_m:.0003,contactArea_m2:.00001,mu:0}}),rel=R.step(q,{fixed:[0,1,2],thickness_m:t});
 ck('implicit_clearance',!imp.accepted&&imp.reason==='clearance_below_local_thickness'&&imp.sheet===q);
 ck('dynamic_clearance',!dyn.accepted&&dyn.reason==='clearance_below_local_thickness');
 ck('relaxation_clearance',!rel.accepted&&rel.reason==='clearance_below_local_thickness'&&rel.positions===q.positions);
 const r=F.advance(q,{fractureEnergy_J_m:.0001,bendingStrength_Pa:1000});
 ck('fracture_field',r.accepted&&r.pieces.every(p=>p.sheet.faceThickness_m.every((v,j)=>v===q.faceThickness_m[p.originalFaces[j]])));
 ck('fracture_energy',r.accepted&&Math.abs(r.energyBefore_J-r.energyAfter_J-r.releasedEnergy_J)<1e-12);
 const z=I.step({sheet:q,dt_s:.0001,thickness_m:s.clearance_m,forceTolerance_N:1e-6});ck('valid_clearance',z.accepted&&z.sheet.faceThickness_m===q.faceThickness_m);
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_esmagamento_local_v1.js'),require('../js/fisica_fratura_v1.js'),require('../js/fisica_implicita_v1.js'),require('../js/fisica_casca_dinamica_v1.js'),require('../js/fisica_relaxamento_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
