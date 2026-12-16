function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const near=(a,b,t=1e-8)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25};
 for(let i=1;i<=500;i++){
 const w=.05+i%11*.004,h=.04+i%13*.003,uv=[[0,0],[w,0],[0,h],[0,-h]],faces=[[0,1,2],[1,0,3]],theta=(i%121-60)*.025,k=.001+i*.000001;
 const positions=[[0,0,0],[w,0,0],[0,h,0],[0,-h*Math.cos(theta),-h*Math.sin(theta)]],input={uv,faces,positions,material,bendingRigidity_N_m:k};
 const r=P.evaluate(input),stiff=k*w/(2*h/3);
 ck('hinge_angle',r.accepted&&r.hinges.length===1&&near(r.hinges[0].angle_rad,theta,1e-11));
 ck('energy',r.accepted&&near(r.bendingEnergy_J,.5*stiff*theta*theta,1e-12)&&r.membraneEnergy_J<1e-20);
 const q=P.evaluate({...input,positions:positions.map(([x,y,z])=>[z+.2,x-.1,y+.4])});
 ck('rigid_rotation',q.accepted&&near(q.totalEnergy_J,r.totalEnergy_J,1e-12));
 const force=[0,1,2].map(k=>r.nodalInternalForces_N.reduce((s,v)=>s+v[k],0));
 ck('force_balance',Math.hypot(...force)<1e-8);
 const torque=[0,0,0];for(let j=0;j<4;j++){const [x,y,z]=positions[j],[a,b,c]=r.nodalInternalForces_N[j];torque[0]+=y*c-z*b;torque[1]+=z*a-x*c;torque[2]+=x*b-y*a;}ck('torque_balance',Math.hypot(...torque)<1e-8);
 const j=i%4,d=i%3,eps=1e-7,perturb=s=>positions.map((p,l)=>p.map((x,m)=>x+(l===j&&m===d?s*eps:0))),ep=P.evaluate({...input,positions:perturb(1)}),em=P.evaluate({...input,positions:perturb(-1)});
 ck('energy_gradient',ep.accepted&&em.accepted&&near(r.nodalInternalForces_N[j][d],-(ep.totalEnergy_J-em.totalEnergy_J)/(2*eps),2e-6));
 const rest=P.evaluate({...input,restAngles_rad:{'0:1':theta}});ck('rest_angle',rest.accepted&&rest.bendingEnergy_J<1e-20);
 }
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
