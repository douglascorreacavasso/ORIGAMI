function run(P,D){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const uv=[[0,0],[.1,0],[0,.1]],material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},sheet={uv,faces:[[0,1,2]],positions:uv.map(p=>[...p,0]),velocities:uv.map(()=>[0,0,0]),fixed:[0,1],material,bendingRigidity_N_m:.001},grid={nx:1,ny:1,dx_m:.1,dy_m:.1,diffusivity_MD_m2_s:0,diffusivity_CD_m2_s:0,dryMassArea_kg_m2:.08},swelling={referenceMoisture:.05,alpha_MD:.02,alpha_CD:.06},creepParameters={yieldStress_Pa:[0,0],viscosity_Pa_s:[1e12,1e12],referenceMoisture:.05,moistureSensitivity:0,maxAbsStrain:.03},options={substeps:2,mechanics:{thickness_m:.0001,forceTolerance_N:1e-6}};
 for(let i=1;i<=60;i++){
 const field=D.initial(grid,.05),histories=[D.creepInitial()],input={sheet,grid,field,histories,swelling,creepParameters,dt_s:.002+i*.00002,diffusionOptions:{boundaries:{left:{exchange_m_s:.02,equilibriumMoisture:.12}}}},snap=JSON.stringify(input),r=P.advance(input,options);
 ck('coupled_interval',r.accepted&&r.trace.length===2&&r.advancedTime_s===input.dt_s);
 ck('moisture_and_motion',r.accepted&&r.field.moisture[0]>.05&&r.sheet.positions[2][1]>.1);
 ck('fixed_nodes',r.accepted&&r.sheet.positions.slice(0,2).every((p,j)=>JSON.stringify(p)===JSON.stringify(sheet.positions[j])));
 ck('time_and_residual',r.accepted&&Math.abs(r.histories[0].time_s-r.field.time_s)<1e-12&&r.trace.every(t=>t.peakResidual_N<=1e-6&&Math.abs(t.waterMassDefect_kg)<1e-12));
 ck('unchanged_input',JSON.stringify(input)===snap);
 if(r.accepted){const next=P.advance({...input,sheet:r.sheet,field:r.field,histories:r.histories},options);ck('continued_history',next.accepted&&next.field.time_s>r.field.time_s&&next.histories[0].time_s===next.field.time_s);}
 else ck('continued_history',false);
 const bad=P.advance(input,{...options,mechanics:{...options.mechanics,maxIterations:1,forceTolerance_N:1e-15}});ck('mechanical_rollback',!bad.accepted&&bad.sheet===sheet&&bad.field===field&&bad.histories===histories&&bad.advancedTime_s===0);
 }
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_higro_dinamica_v1.js'),require('../js/fisica_difusao_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
