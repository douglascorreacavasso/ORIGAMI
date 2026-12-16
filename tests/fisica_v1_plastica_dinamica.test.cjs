function run(P,K,I){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1],[0,-.1]],faces=[[0,1,2],[1,0,3]],sheet={uv,faces,positions:uv.map(p=>[...p,0]),velocities:[[0,0,0],[0,0,0],[0,0,0],[0,0,-.5]],fixed:[0,1,2],material,bendingRigidity_N_m:.001},k=K.evaluate(sheet).hinges[0].stiffness_N_m_rad,opts={dt_s:.002,thickness_m:.0001,forceTolerance_N:1e-6};
 for(let j=1;j<=80;j++){
 const y=k*(.0005+j%11*.00005),s=P.initial(sheet,{'0:1':{yieldMoment_N_m:y,maxAngle_rad:3}}),snap=JSON.stringify(s),r=P.step(s,opts);
 ck('accepted',r.accepted);
 if(!r.accepted){ck('yield',false);ck('energy',false);ck('supports',false);ck('history',false);ck('next',false);}else{
 const h=r.state.histories['0:1'].state,u=r.updates[0];
 ck('yield',u.yielded&&Math.abs(u.moment_N_m)<=y*(1+1e-9)&&Math.abs(h.plasticAngle_rad)>0);
 ck('energy',r.energy.plasticDissipation_J>0&&r.energy.numericalDissipation_J>=-1e-10);
 ck('supports',r.state.sheet.positions.slice(0,3).every((p,i)=>JSON.stringify(p)===JSON.stringify(sheet.positions[i]))&&r.audit.ok);
 ck('history',Math.abs(h.dissipated_J-y*h.plasticTravel_rad)<1e-12&&Math.abs(r.state.sheet.restAngles_rad['0:1']-h.plasticAngle_rad)<1e-12);
 const q=P.step(r.state,opts);ck('next',q.accepted&&q.state.histories['0:1'].state.dissipated_J>=h.dissipated_J);
 }
 ck('no_mutation',JSON.stringify(s)===snap);
 const b=P.step(s,{...opts,maxIterations:1,forceTolerance_N:1e-14});ck('rollback',!b.accepted&&b.state===s&&b.advancedTime_s===0);
 }
 const s=P.initial(sheet,{'0:1':{yieldMoment_N_m:1,maxAngle_rad:3}}),a=P.step(s,opts),b=I.step({...opts,sheet:s.sheet});
 ck('elastic_limit',a.accepted&&b.accepted&&a.energy.plasticDissipation_J===0&&a.state.sheet.positions.every((p,i)=>p.every((x,j)=>Math.abs(x-b.sheet.positions[i][j])<1e-10)));
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_plastica_dinamica_v1.js'),require('../js/fisica_casca_v1.js'),require('../js/fisica_implicita_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
