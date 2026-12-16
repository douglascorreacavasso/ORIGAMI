function run(H,D,M,R){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
const mat={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1]],faces=[[0,1,2]],grid={nx:1,ny:1,dx_m:.1,dy_m:.1,diffusivity_MD_m2_s:0,diffusivity_CD_m2_s:0,dryMassArea_kg_m2:.08},swelling={referenceMoisture:.05,alpha_MD:.02,alpha_CD:.06},cp={yieldStress_Pa:[0,0],viscosity_Pa_s:[1e12,1e12],referenceMoisture:.05,moistureSensitivity:0,maxAbsStrain:.03};
for(let i=1;i<=300;i++){
 const u=.06+i%21*.003,theta=i*.037,c=Math.cos(theta),s=Math.sin(theta),a=swelling.alpha_MD*(u-.05),b=swelling.alpha_CD*(u-.05),histories=[D.creepInitial()],sheet={uv,faces,positions:uv.map(([x,y])=>[x,y,0]),material:mat,bendingRigidity_N_m:.001,angle_rad:theta},field=D.initial(grid,u);
 const flat=H.evaluate(sheet,[u],histories,swelling);
 ck('restrained_swelling',flat.accepted&&flat.totalEnergy_J>0&&flat.elements[0].principalSecondPiolaStress_Pa.every(x=>x<0));
 const P=uv.map(([x,y])=>{const X=c*x+s*y,Y=-s*x+c*y;return [c*(1+a)*X-s*(1+b)*Y,s*(1+a)*X+c*(1+b)*Y,0]});
 const free=H.evaluate({...sheet,positions:P},[u],histories,swelling);
 ck('free_swelling',free.accepted&&free.totalEnergy_J<1e-20&&free.nodalInternalForces_N.every(v=>Math.hypot(...v)<1e-8));
 const args={sheet,grid,field,histories,swelling,creepParameters:cp,dt_s:1},snap=JSON.stringify(args),r=H.advance(args);
 ck('creep_relaxes_stress',r.accepted&&r.elasticAfterCreep_J<r.elasticBeforeCreep_J&&r.histories[0].permanentStrain.every(x=>x<0));
 ck('coupled_history',r.accepted&&r.sheet.faceEigenstrains.length===1&&r.histories[0].dissipated_J_m3>0&&r.shell.accepted);
 ck('no_mutation',JSON.stringify(args)===snap);
 const r2=H.advance({...args,sheet:r.sheet,field:r.field,histories:r.histories});ck('repeat_history',r2.accepted&&r2.histories[0].time_s===2&&r2.elasticAfterCreep_J<r.elasticAfterCreep_J);
 const mismatch=H.advance({...args,sheet:r.sheet});ck('stale_history_rejected',!mismatch.accepted&&mismatch.reason==='history_eigenstrain_mismatch');
 const input={...sheet,faceEigenstrains:H.eigenstrains(sheet,[u],histories,swelling)},res=M.evaluate(input),eps=1e-7,shift=v=>input.positions.map((p,j)=>j===1?[p[0]+v*eps,p[1],p[2]]:p),ep=M.evaluate({...input,positions:shift(1)}),em=M.evaluate({...input,positions:shift(-1)});
 ck('force_gradient',Math.abs(res.nodalInternalForces_N[1][0]+(ep.totalEnergy_J-em.totalEnergy_J)/(2*eps))<1e-5);
 const q=H.advance({...args,dt_s:1e9});ck('rollback',!q.accepted&&q.sheet===sheet&&q.field===field&&q.histories===histories);
}
const sq={uv:[[0,0],[.1,0],[0,.1],[.1,.1]],faces:[[0,1,2],[1,3,2]],positions:[[0,0,0],[.1,0,0],[0,.1,0],[.1,.1,0]],material:mat,bendingRigidity_N_m:.001};
const g={...grid,nx:2,ny:2,dx_m:.05,dy_m:.05},field=D.initial(g,[.05,.05,.05,.12]),histories=[D.creepInitial(),D.creepInitial()],r=H.advance({sheet:sq,grid:g,field,histories,swelling,creepParameters:cp,dt_s:1});
ck('spatial_sampling',r.accepted&&r.moisture[0]===.05&&r.moisture[1]===.12&&r.shell.elements[0].elasticStrain.every(x=>x===0)&&r.shell.elements[1].principalSecondPiolaStress_Pa.every(x=>x<0));
const q=R.step(r.sheet,{fixed:[0,1,2],thickness_m:.0001,maxDisplacement_m:1e-4});
ck('geometry_response',q.accepted&&q.energy_J<r.shell.totalEnergy_J&&q.positions[3].some((x,k)=>x!==sq.positions[3][k])&&q.audit.ok);
ck('supports_preserved',q.accepted&&q.positions.slice(0,3).every((p,j)=>JSON.stringify(p)===JSON.stringify(sq.positions[j])));
return {checked,failed,groups};}
const r=run(require('../js/fisica_higromecanica_v1.js'),require('../js/fisica_difusao_v1.js'),require('../js/fisica_membrana_v1.js'),require('../js/fisica_relaxamento_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
