function run(P,K){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const mat={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1]],sheet={uv,faces:[[0,1,2]],positions:uv.map(p=>[...p,.00015]),velocities:uv.map(()=>[0,0,0]),material:mat,bendingRigidity_N_m:.001},options={dt_s:.001,thickness_m:.0001};
 let state=sheet,completed=0,settled=0,reason=null;
 for(let i=0;i<150;i++){const r=P.step({...options,sheet:state});ck('persistent_step',r.accepted);if(!r.accepted){reason=r.reason;break;}state=r.sheet;completed++;ck('no_penetration',state.positions.every(p=>p[2]>=.00005)&&r.audit.ok);ck('energy_gate',r.energy.discreteDissipation_J>=-1e-12);if(i>=20){settled++;ck('resting',state.positions.every(p=>p[2]===.00005)&&state.velocities.every(v=>Math.hypot(...v)<1e-12));ck('reaction',Math.abs(r.reactions_N.reduce((a,b)=>a+b,0)-.0004*9.81)<1e-9);}}
 ck('long_sequence',completed===150&&settled===130);ck('input_preserved',sheet.positions[0][2]===.00015);
 for(let i=1;i<=100;i++){const h=.01+i*.0001,v=-.01*i,dt=.001,s={...sheet,positions:uv.map(p=>[...p,h]),velocities:uv.map(()=>[0,0,v])},r=P.step({...options,sheet:s,dt_s:dt});ck('ballistic_reference',r.accepted&&r.sheet.positions.every(p=>Math.abs(p[2]-(h+dt*(v-9.81*dt)))<1e-12));}
 const bad={...sheet,positions:uv.map(p=>[...p,0])},r=P.step({...options,sheet:bad});ck('penetration_rollback',!r.accepted&&r.sheet===bad&&r.advancedTime_s===0);
 const U=[],F=[];for(let y=0;y<7;y++)for(let x=0;x<7;x++)U.push([x*.02,y*.02]);for(let y=0;y<6;y++)for(let x=0;x<6;x++){const a=y*7+x;F.push([a,a+1,a+7],[a+1,a+8,a+7]);}
 const big={uv:U,faces:F,positions:U.map(p=>[...p,.00005]),velocities:U.map(()=>[0,0,0]),material:mat,bendingRigidity_N_m:.001},b=P.step({...options,sheet:big});ck('147_dof',b.accepted&&b.activeNodes.length===49&&Math.abs(b.reactions_N.reduce((a,b)=>a+b,0)-.12*.12*.08*9.81)<1e-9);
 const largeMeshes=[];
 for(const n of [5,7,9]){
  const uv=[],faces=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)uv.push([x*.02,y*.02]);for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const a=y*n+x;faces.push([a,a+1,a+n],[a+1,a+n+1,a+n]);}
  const s={uv,faces,positions:uv.map(([x,y])=>[x*1.0001,y,.00005]),velocities:uv.map(()=>[0,0,0]),fixed:uv.map((p,i)=>p[0]===0?i:-1).filter(i=>i>=0),material:mat,bendingRigidity_N_m:.001},snap=JSON.stringify(s),before=K.evaluate(s),r=P.step({...options,sheet:s,dt_s:.0001,maxIterations:256,forceTolerance_N:1e-5});
  const after=r.accepted?K.evaluate(r.sheet).totalEnergy_J:null;
  ck('deformed_large_mesh',r.accepted&&r.iterations>0&&after<before.totalEnergy_J);
  ck('large_residual',r.accepted&&r.peakResidual_N<=1e-5&&r.audit.ok);
  ck('large_supports',r.accepted&&s.fixed.every(i=>JSON.stringify(s.positions[i])===JSON.stringify(r.sheet.positions[i])));
  ck('large_energy',r.accepted&&r.energy.discreteDissipation_J>=-1e-12&&JSON.stringify(s)===snap);
  largeMeshes.push({nodes:n*n,dof:3*(n*n-n),iterations:r.iterations,residual_N:r.peakResidual_N,before_J:before.totalEnergy_J,after_J:after});
 }
 const lift={...sheet,positions:uv.map(p=>[...p,.00005]),velocities:uv.map(()=>[0,0,.1])},l=P.step({...options,sheet:lift});
 ck('unilateral_release',l.accepted&&l.activeNodes.length===0&&l.reactions_N.every(x=>x===0)&&l.sheet.positions.every(p=>p[2]>.00005));
 const limit=P.step({...options,sheet:{...big,positions:big.positions.map(([x,y,z])=>[x*1.0001,y,z])},maxIterations:1,forceTolerance_N:1e-12});
 ck('iteration_rollback',!limit.accepted&&limit.advancedTime_s===0);
 return {checked,failed,groups,diagnostics:{completed,settled,reason,largeDOF:147,largeAccepted:b.accepted,largeMeshes}};
}
const r=run(require('../js/fisica_plano_implicito_v1.js'),require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
