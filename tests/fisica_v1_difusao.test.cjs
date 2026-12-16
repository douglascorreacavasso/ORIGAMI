function run(P){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b,t=1e-10)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
for(let i=1;i<=500;i++){
 const p={nx:2,ny:1,dx_m:.01,dy_m:.02,diffusivity_MD_m2_s:1e-6*(1+i%11),diffusivity_CD_m2_s:1e-6,dryMassArea_kg_m2:.08},s=P.initial(p,[.02,.2]),dt=.1+i%7*.02,r=P.diffuse(p,s,{dt_s:dt}),rx=p.diffusivity_MD_m2_s/p.dx_m**2;
 ck('two_cell_reference',r.accepted&&r.substeps===1&&near(r.state.moisture[0],.02+dt*rx*.18)&&near(r.state.moisture[1],.2-dt*rx*.18));
 ck('sealed_mass',r.accepted&&Math.abs(r.massDefect_kg)<1e-15&&near(r.waterBefore_kg,r.waterAfter_kg));
 const b={...p,nx:1},u=P.initial(b,.04),rate=.001,env=.15,q=P.diffuse(b,u,{dt_s:dt,boundaries:{left:{exchange_m_s:rate,equilibriumMoisture:env}}});
 ck('robin_reference',q.accepted&&near(q.state.moisture[0],.04+dt*rate/b.dx_m*(env-.04))&&q.boundaryWater_kg>0&&Math.abs(q.massDefect_kg)<1e-15);
 const v=P.diffuse(p,s,{dt_s:500});ck('adaptive_maximum_principle',v.accepted&&v.substeps>1&&v.state.moisture.every(x=>x>=.02&&x<=.2)&&Math.abs(v.state.moisture[0]-v.state.moisture[1])<.001);
 const uniform=P.diffuse({...p,nx:3,ny:3},P.initial({...p,nx:3,ny:3},.1),{dt_s:10});ck('uniform_invariant',uniform.accepted&&uniform.state.moisture.every(x=>x===.1));
 const c={yieldStress_Pa:[1e5,2e5],viscosity_Pa_s:[1e9,2e9],referenceMoisture:.05,moistureSensitivity:5,maxAbsStrain:.2},z=P.creepInitial(),arg={dt_s:dt,stress_Pa:[3e5,-4e5],moisture:.05},a=P.creep(c,z,arg);
 ck('creep_reference',a.accepted&&near(a.state.permanentStrain[0],dt*2e-4)&&near(a.state.permanentStrain[1],-dt*1e-4)&&a.dissipation_J_m3>0);
 const unload=P.creep(c,a.state,{...arg,stress_Pa:[0,0]});ck('permanent_after_unload',unload.accepted&&JSON.stringify(unload.state.permanentStrain)===JSON.stringify(a.state.permanentStrain)&&unload.state.dissipated_J_m3===a.state.dissipated_J_m3);
 const humid=P.creep(c,z,{...arg,moisture:.15});ck('moisture_acceleration',humid.accepted&&near(humid.increments[0]/a.increments[0],Math.exp(.5)));
 const reverse=P.creep(c,a.state,{...arg,stress_Pa:[-3e5,4e5]});ck('reverse_positive_dissipation',reverse.accepted&&reverse.state.permanentStrain.every(x=>Math.abs(x)<1e-15)&&reverse.state.dissipated_J_m3>a.state.dissipated_J_m3);
 const bad=P.creep(c,z,{...arg,dt_s:1e8});ck('creep_rollback',!bad.accepted&&bad.state===z);
}
const p={nx:2,ny:2,dx_m:.01,dy_m:.01,diffusivity_MD_m2_s:1e-6,diffusivity_CD_m2_s:0,dryMassArea_kg_m2:.08},s=P.initial(p,[.02,.2,.1,.1]),r=P.diffuse(p,s,{dt_s:1});
ck('no_cross_fiber_diffusion',r.accepted&&r.state.moisture[2]===.1&&r.state.moisture[3]===.1);
const q=P.diffuse(p,s,{dt_s:10000,maxSubsteps:1});ck('budget_rollback',!q.accepted&&q.state===s);
return {checked,failed,groups};}
const r=run(require('../js/fisica_difusao_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
