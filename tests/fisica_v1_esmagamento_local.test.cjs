function run(P,K){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1e-15,Math.abs(a),Math.abs(b));
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1],[0,-.1]],faces=[[0,1,2],[1,0,3]],parameters={initialThickness_m:.0001,elasticModulus_Pa:1e7,yieldPressure_Pa:1e5,hardening_Pa:2e6,maxStrain:.25};
 for(let i=1;i<=240;i++){
 const theta=.1+i%23*.02,sheet={uv,faces,positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(theta),-.1*Math.sin(theta)]],material,bendingRigidity_N_m:.001};
 const s=P.initial(sheet,parameters),snap=JSON.stringify(s),pressure=1e5+i%31*3000+1000,r=P.advance(s,[pressure,0]),p=(pressure-1e5)/2e6,t=.0001*(1-p-pressure/1e7),ratio=(t/.0001)**3;
 ck('local_thickness',r.accepted&&near(r.state.sheet.faceThickness_m[0],t)&&r.state.sheet.faceThickness_m[1]===.0001);
 ck('mass',r.accepted&&near(r.massBefore_kg,r.massAfter_kg)&&near(r.massAfter_kg,.0008));
 ck('bending_harmonic',r.accepted&&near(r.shell.hinges[0].bendingRigidity_N_m,.001*2/(1/ratio+1)));
 ck('compression_work',r.accepted&&near(r.compressionDissipation_J,1e5*p*.005*.0001)&&r.clearance_m===.0001);
 const u=P.advance(r.state,[0,0]);ck('permanent_thickness',u.accepted&&near(u.state.sheet.faceThickness_m[0],.0001*(1-p))&&u.state.sheet.faceThickness_m[0]>t&&u.compressionDissipation_J===0);
 ck('input_unchanged',JSON.stringify(s)===snap);
 const bad=P.advance(s,[1e9,0]);ck('rollback',!bad.accepted&&bad.state===s);
 const stretched={...sheet,positions:sheet.positions.map(([x,y,z])=>[x*1.001,y,z])},b=K.evaluate(stretched),a=K.evaluate({...stretched,faceThickness_m:[t,.0001]});
 ck('membrane_scaling',a.accepted&&near(a.elements[0].energy_J/b.elements[0].energy_J,t/.0001)&&near(a.elements[1].energy_J,b.elements[1].energy_J));
 }
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_esmagamento_local_v1.js'),require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
