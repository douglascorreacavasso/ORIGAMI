function run(P){
 let count=0,failed=0,groups={};
 const check=(name,ok)=>{count++;groups[name]??={passed:0,failed:0};groups[name][ok?'passed':'failed']++;if(!ok)failed++;};
 const close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const throws=f=>{try{f();return false}catch{return true}};
 check('overflow',throws(()=>P.frictionImpulse(1e308,[1,0,0],1e308)));
 check('overflow',throws(()=>P.frictionImpulse(1,[1.7e308,1.7e308,0],1)));
 for(let i=1;i<=4000;i++){
 const a=i*.013, v=[Math.cos(a)*i/100,Math.sin(a)*i/100,3],mass=.1+i/1000,j=.2+i/2000,ms=.65,mk=.4;
 const legacy=P.frictionImpulse(j,v,ms);check('legacy_cap',Math.hypot(...legacy.impulse)<=ms*j+1e-10);
 if(typeof P.contactFriction!=='function'){check('contact_law',false);continue;}
 const r=P.contactFriction({normal:[0,0,2],relativeVelocity:v,effectiveMass:mass,normalImpulse:j,muStatic:ms,muKinetic:mk});
 const speed=Math.hypot(v[0],v[1]),demand=mass*speed,expectedStick=demand<=ms*j,expectedJ=expectedStick?demand:mk*j;
 const post=Math.hypot(...r.tangentialVelocityAfter);
 check('contact_law',r.mode===(expectedStick?'stick':'slide')&&close(Math.hypot(...r.impulse),expectedJ)&&close(r.impulse[2],0)&&close(r.normalVelocity,3)&&post<=speed+1e-9&&close(r.dissipatedEnergy_J,.5*mass*(speed**2-post**2))&&r.dissipatedEnergy_J>=0);
 }
 if(P.contactFriction){const args={normal:[0,0,1],relativeVelocity:[0,0,5],effectiveMass:1,normalImpulse:1,muStatic:.5,muKinetic:.3};check('zero_tangent',P.contactFriction(args).dissipatedEnergy_J===0);for(const patch of [{normal:[0,0,0]},{effectiveMass:0},{muKinetic:.6},{normalImpulse:-1},{relativeVelocity:[NaN,0,0]}])check('invalid_contact',throws(()=>P.contactFriction({...args,...patch}))); }
 return {count,failed,groups};
}
const r=run(require('../js/folha_v09.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
