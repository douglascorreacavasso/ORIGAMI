function run(P,O){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
const near=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1e-20,Math.abs(a),Math.abs(b));
const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},D=O.material(material).D;
for(let i=1;i<=500;i++){
 const w=.05+i%13*.003,h=.04+i%17*.002,a=.1+i%31*.03,angle=i*.043,uv=[[0,0],[w,0],[0,h],[0,-h]],faces=[[0,1,2],[1,0,3]],positions=[[0,0,0],[w,0,0],[0,h,0],[0,-h*Math.cos(a),-h*Math.sin(a)]],input={uv,faces,positions,material,bendingModel:'orthotropic',angle_rad:angle};
 const q=P.evaluate(input),c=Math.sin(angle),s=Math.cos(angle),ref=D[0]*c**4+2*(D[1]+2*D[3])*c*c*s*s+D[2]*s**4;
 ck('directional_rigidity',q.accepted&&near(q.hinges[0].bendingRigidity_N_m,ref));
 ck('energy',q.accepted&&near(q.bendingEnergy_J,.5*ref*w/(2*h/3)*a*a));
 const r=P.evaluate({...input,angle_rad:angle+Math.PI});ck('fiber_periodicity',r.accepted&&near(q.bendingEnergy_J,r.bendingEnergy_J));
 const m=P.evaluate({...input,faceAngles_rad:[0,Math.PI/2]});ck('heterogeneous_faces',m.accepted&&near(m.hinges[0].bendingRigidity_N_m,2/(1/D[0]+1/D[2])));
 const iso={...material,E_CD_Pa:material.E_MD_Pa,G_MDCD_Pa:material.E_MD_Pa/(2*(1+material.nu_MDCD))},b=P.evaluate({...input,material:iso});
 ck('isotropic_limit',b.accepted&&near(b.hinges[0].bendingRigidity_N_m,O.material(iso).D[0]));
}
return {checked,failed,groups};}
const r=run(require('../js/fisica_casca_v1.js'),require('../js/fisica_ortotropica_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
