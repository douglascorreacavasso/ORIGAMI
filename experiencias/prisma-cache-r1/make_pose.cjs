'use strict';
// One explicitly prescribed thin two-plate virtual pose through pinned native ORIGAMI engine.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const MOTOR=path.resolve(__dirname,'../../js/dobra_motor.js');
const MOTOR_SHA='939994d04ff94782dab20fbdbd63114b9b102795d895a0c166fabd349d0363fc';
const MOTOR_COMMIT='bff9fc643ca1f2e431256c5c6ad92cbb440ea898';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
if(sha(fs.readFileSync(MOTOR))!==MOTOR_SHA)throw Error('Pinned ORIGAMI motor mismatch');
const D=require(MOTOR);
const angle=Number(process.argv[2]);
if(process.argv.length!==3||![35,65].includes(angle))throw Error('Only the two fresh virtual folds');
const w=1.05,h=.75,creaseFraction=.43,a=w*creaseFraction,t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
const f=D.papel(w,h),def={regioes:[
 {de:[[0,0],[a,0],[a,h]],poli:[[0,0],[a,0],[a,h],[0,h]],para:[[0,0,0],[a,0,0],[a,h,0]]},
 {de:[[a,0],[w,0],[w,h]],poli:[[a,0],[w,0],[w,h],[a,h]],para:[[a,0,0],[a+(w-a)*c,0,(w-a)*s],[a+(w-a)*c,h,(w-a)*s]]}
]};
const faces=D.posar(f,def,0).map(x=>({pts:x.p.map(v=>[v[0],v[1],v[4],v[2],v[3]])}));
assert.equal(faces.length,2);assert(faces.every(x=>x.pts.length===4));
let maxError=0;
for(const face of faces)for(const v of face.pts){const [x,y,z,u,vv]=v;const X=u<=a+1e-8?u:a+(u-a)*c,Z=u<=a+1e-8?0:(u-a)*s;maxError=Math.max(maxError,Math.hypot(x-X,y-vv,z-Z));}
assert(maxError<1e-9);
const gate=D.auditarIntegridade(faces,.004);
assert(gate.ok===true&&gate.cruzamentosOriginais===0&&gate.invalidos===0);
const geometry_json=JSON.stringify(faces);
console.log(JSON.stringify({schema:'origami.simple-rigid-pose-receipt/1',motor_commit:MOTOR_COMMIT,motor_sha256:MOTOR_SHA,solver:'D.posar',solver_calls:1,input:{width:w,height:h,crease_fraction:creaseFraction,angle_deg:angle},geometry_json,geometry_sha256:sha(geometry_json),native_audit:{ok:gate.ok,invalidos:gate.invalidos,pares:gate.pares,erroMax:gate.erroMax,cruzamentosOriginais:gate.cruzamentosOriginais},analytic_max_error:maxError,scope:'virtual prescribed rigid two-plate pose, no physical simulation'}));
