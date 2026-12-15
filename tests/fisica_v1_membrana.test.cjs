function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const near=(a,b,t=1e-8)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25};
 for(let i=1;i<=700;i++){
 const w=.05+i%17*.003,h=.04+i%11*.004,uv=[[0,0],[w,0],[0,h],[w,h]],faces=[[0,1,2],[1,3,2]],theta=i*.017,ct=Math.cos(theta),st=Math.sin(theta),a=.0001*(i%13-6),b=.0001*(i%11-5),g=.0001*(i%7-3);
 const rot=([x,y,z])=>[ct*x-st*z+.2,y-.3,st*x+ct*z+.4],positions=uv.map(([x,y])=>rot([(1+a)*x+g*y,(1+b)*y,0]));
 const input={uv,faces,positions,material,angle_rad:i*.023},r=P.evaluate(input);
 const A=1+a,B=1+b,expected=[(A*A-1)/2,(B*B+g*g-1)/2,A*g];
 ck('affine_patch',r.accepted&&r.elements.every(e=>e.strain.every((x,j)=>near(x,expected[j],1e-12)))&&near(r.elements[0].energy_J,r.elements[1].energy_J));
 const rigid=P.evaluate({...input,positions:uv.map(([x,y])=>rot([x,y,0]))});ck('rigid_objectivity',rigid.accepted&&rigid.totalEnergy_J<1e-20&&rigid.nodalInternalForces_N.every(v=>Math.hypot(...v)<1e-8));
 ck('mass',r.accepted&&near(r.nodalMasses_kg.reduce((x,y)=>x+y,0),w*h*.08,1e-12));
 const force=[0,1,2].map(k=>r.nodalInternalForces_N.reduce((sum,v)=>sum+v[k],0));ck('net_force',Math.hypot(...force)<1e-8);
 const torque=[0,0,0];for(let j=0;j<4;j++){const [x,y,z]=positions[j],[fx,fy,fz]=r.nodalInternalForces_N[j];torque[0]+=y*fz-z*fy;torque[1]+=z*fx-x*fz;torque[2]+=x*fy-y*fx;}ck('net_torque',Math.hypot(...torque)<1e-8);
 const j=i%4,k=i%3,eps=1e-7,delta=sg=>positions.map((p,n)=>p.map((x,d)=>x+(n===j&&d===k?sg*eps:0)));
 const ep=P.evaluate({...input,positions:delta(1)}).totalEnergy_J,em=P.evaluate({...input,positions:delta(-1)}).totalEnergy_J;
 ck('energy_gradient',near(r.nodalInternalForces_N[j][k],-(ep-em)/(2*eps),2e-6));
 const flat=P.evaluate({...input,positions:uv.map(([x,y])=>[(1+a)*x+g*y,(1+b)*y,0])});
 ck('rotation_energy',near(flat.totalEnergy_J,r.totalEnergy_J,1e-11));
 }
 const uv=[[0,0],[1,0],[0,1]],faces=[[0,1,2]],input={uv,faces,positions:[[0,0,0],[1.2,0,0],[0,1,0]],material};
 ck('strain_rejection',!P.evaluate(input).accepted);
 let bad=false;try{P.evaluate({...input,maxPrincipalStrain:1})}catch{bad=true}ck('limit_guard',bad);
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_membrana_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
