'use strict';
const D=require('../../js/dobra_motor'),{auditBatch}=require('./auditar.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const cases=[],add=(id,faces,expect,mode='thin')=>cases.push({id,faces,expect,mode});
const poly=(x,y,z,u,v)=>[x,y,z,u,v];
const clone=x=>JSON.parse(JSON.stringify(x));
function plates(w,h,theta){
 const a=w*.4,c=Math.cos(theta),s=Math.sin(theta);
 const f=D.papel(w,h),def={regioes:[{de:[[0,0],[a,0],[a,h]],poli:[[0,0],[a,0],[a,h],[0,h]],para:[[0,0,0],[a,0,0],[a,h,0]]},{de:[[a,0],[w,0],[w,h]],poli:[[a,0],[w,0],[w,h],[a,h]],para:[[a,0,0],[a+(w-a)*c,0,(w-a)*s],[a+(w-a)*c,h,(w-a)*s]]}]};
 const P=D.posar(f,def,0).map(f=>({pts:f.p.map(v=>[v[0],v[1],v[4],v[2],v[3]])}));
 assert.equal(P.length,2);
 for(const face of P)for(const v of face.pts){const x=v[3],y=v[4],X=x<=a+1e-8?x:a+(x-a)*c,Z=x<=a+1e-8?0:(x-a)*s;assert.ok(Math.hypot(v[0]-X,v[1]-y,v[2]-Z)<1e-9);}
 return P;
}
for(const [i,[w,h]] of [[.7,.9],[1.2,.6],[2,1.4],[.4,1.1]].entries()){
 for(const angle of [15,45,90,135]){
  const P=plates(w,h,angle*Math.PI/180);add('rigid-'+i+'-'+angle,P,true);
  let p=clone(P);p[1].pts.forEach(v=>v[0]*=1.12);add('stretch-'+i+'-'+angle,p,false);
  p=clone(P);p[1].pts.forEach(v=>v[2]+=.03);add('tear-'+i+'-'+angle,p,false);
  p=clone(P);p.forEach(f=>f.pts.forEach(v=>{const x=v[0],z=v[2];v[0]=z+2;v[1]-=1;v[2]=-x+.2}));add('rigid-motion-'+i+'-'+angle,p,true);
 }
 for(const u of [0,.25,.5,.75,1]){
  const P=D.quadro(D.papel(w,h),{p:[w*.4,0],q:[w*.4,h],mover:[w*.9,h*.5]},1,u,.004);
  add('native-layer-'+i+'-'+u,P,true,'layered');
 }
}
function square(x,y,z,u){return {pts:[[x,y,z,u,0],[x+1,y,z,u+1,0],[x+1,y+1,z,u+1,1],[x,y+1,z,u,1]]};}
for(const shift of [0,.2,.45,.7]){
 const a=square(0,0,0,0),b={pts:[[.5,shift,-.5,3,0],[.5,shift,.5,4,0],[.5,shift+1,.5,4,1],[.5,shift+1,-.5,3,1]]};
 add('cross-'+shift,[a,b],false);
 const b2=clone(b);b2.pts.forEach(v=>v[0]+=1);add('noncross-'+shift,[a,b2],true);
}
add('degenerate',[{pts:[[0,0,0,0,0],[1,0,0,1,0],[2,0,0,2,0]]}],false);
add('repeated',[{pts:[[0,0,0,0,0],[1,0,0,1,0],[1,0,0,1,0],[0,1,0,0,1]]}],false);
add('self-cross',[{pts:[[0,0,0,0,0],[1,1,0,1,1],[1,0,0,1,0],[0,1,0,0,1]]}],false);
add('nonplanar',[{pts:[[0,0,0,0,0],[1,0,0,1,0],[1,1,.1,1,1],[0,1,0,0,1]]}],false);
const snapshot=JSON.stringify(cases);
const A=auditBatch(cases),B=auditBatch(cases,{fiscal:true,motorDir:(process.env.FISCAL_DIR||path.resolve(__dirname,'../..'))});
assert.equal(JSON.stringify(cases),snapshot);
let report={scope:'pre-specified A/B: native auditarIntegridade vs native + strict FISCAL diagnostics and validation; layered no change',cases:cases.length,baseline:{right:0,fp:0,fn:0},candidate:{right:0,fp:0,fn:0},rawFiscal:{right:0,count:0},layered:{count:0,abstain:0},energy:'not supported; no energy/stiffness simulation',rows:[]};
function tally(k,out,e){if(out===e)report[k].right++;else if(out)report[k].fn++;else report[k].fp++;}
for(let i=0;i<cases.length;i++){
 const c=cases[i],a=!!A[i].baseline.ok,b=B[i],pred=c.mode==='layered'?a:!b.invalid&&a&&b.fiscal?.aprovada===true;
 tally('baseline',a,c.expect);tally('candidate',pred,c.expect);
 if(b.fiscalStatus==='diagnostic'){report.rawFiscal.count++;if(b.fiscal.aprovada===c.expect)report.rawFiscal.right++;}
 if(c.mode==='layered'){report.layered.count++;report.layered.abstain+=b.fiscalStatus.startsWith('abstain')?1:0;assert.equal(a,pred);}
 report.rows.push({id:c.id,expected:c.expect,baseline:a,candidate:pred,fiscalStatus:b.fiscalStatus,fiscal:b.fiscal?.aprovada??null,invalid:b.invalid,originalCostura:c.mode==='thin'&&!b.invalid?D.auditarCosturas(c.faces).aberturaMax:null});
}
const first=B.findIndex(b=>b.fiscalStatus==='diagnostic');assert.ok(first>=0);
assert.equal(A[first].fiscalStatus,'disabled');
assert.equal(report.layered.abstain,report.layered.count);
// Stronger native baseline in the same thin scope, not applied to intentional gaps.
report.nativeWithSeam={right:0,fp:0,fn:0};
for(const r of report.rows){const pred=r.baseline&&(r.id.startsWith('native-layer')||r.originalCostura===null||r.originalCostura<=5e-5);tally('nativeWithSeam',pred,r.expected);}
const layered=cases.filter(c=>c.mode==='layered').map(c=>({...c,mode:'thin'}));
const unguarded=auditBatch(layered,{fiscal:true,motorDir:(process.env.FISCAL_DIR||path.resolve(__dirname,'../..'))});
report.layered.rawWouldReject=unguarded.filter(r=>r.fiscal?.aprovada===false).length;
report.layered.rawWouldAbstain=unguarded.filter(r=>r.fiscalStatus!=='diagnostic').length;
assert.throws(()=>auditBatch([cases[0]],{fiscal:true,motorDir:__dirname}),/ENOENT/);
assert.equal(auditBatch([{...cases[0],mode:'unknown'}],{fiscal:true,motorDir:__dirname})[0].fiscalStatus,'abstain: intentional layer or unknown');
console.log(JSON.stringify(report,null,2));

