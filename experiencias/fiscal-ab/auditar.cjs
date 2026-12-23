'use strict';
// Optional offline diagnostic for thin-paper virtual geometry. No changes to folding engine.
const D=require('../../js/dobra_motor.js'),fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process'),path=require('node:path');
const PIN='79530f9764589c513b55d84c7b6995df087b04b3';
function validate(ps){
 if(!Array.isArray(ps)||ps.length<1||ps.length>600) return 'faces count';
 for(const p of ps){
  if(!p||p.ponte||!Array.isArray(p.pts)||p.pts.length<3||p.pts.length>64||!p.pts.every(v=>Array.isArray(v)&&v.length===5&&v.every(Number.isFinite)&&v.every(x=>Math.abs(x)<=1e4)))return 'vertex shape';
  // Convex, nondegenerate planar UV and XYZ. Strictly convex excludes coincident/collinear edges.
  for (const idx of [[3,4],[0,1,2]]) {
   const P=p.pts.map(v=>idx.map(i=>v[i])), sub=(a,b)=>a.map((x,i)=>x-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
   const Q=P.map(v=>v.length===2?[...v,0]:v), n=cross(sub(Q[1],Q[0]),sub(Q[2],Q[0])),L=Math.hypot(...n);
   if(L<1e-12)return 'degenerate';
   const u=n.map(x=>x/L);
   if(Q.some(v=>Math.abs(dot(sub(v,Q[0]),u))>1e-8))return 'nonplanar';
   // Every other vertex strictly on the inner side of each edge; catches self-crossing too.
   for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];
    for(let j=0;j<Q.length;j++){if(j===i||j===(i+1)%Q.length)continue;
     if(dot(cross(sub(b,a),sub(Q[j],a)),u)<=1e-12)return 'nonconvex or repeated';
    }
   }
  }
 }
 return null;
}
function auditBatch(cases,{fiscal=false,motorDir,python='python3'}={}){
 if(!Array.isArray(cases)||cases.length>250||cases.some(c=>!c||!Array.isArray(c.faces)||c.faces.length>600||c.faces.some(f=>!f||!Array.isArray(f.pts)||f.pts.length>64)))throw new Error('Input exceeds diagnostic limits');
 const rows=cases.map(c=>{
  let baseline; try{baseline=D.auditarIntegridade(c.faces,.004)}catch(e){baseline={ok:false,error:e.name}}
  const invalid=validate(c.faces);
  const thin=c.mode==='thin';
  return {id:c.id,baseline,invalid,thin,fiscalStatus:!fiscal?'disabled':!thin?'abstain: intentional layer or unknown':invalid?'invalid':'pending',fiscal:null};
 });
 if(!fiscal)return rows;
 const pending=rows.map((r,i)=>r.fiscalStatus==='pending'?i:-1).filter(i=>i>=0);
 if(!pending.length)return rows;
 const file=path.resolve(motorDir,'motor.py'),bytes=fs.readFileSync(file);
 const blob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 if(blob!==PIN)throw new Error('Unexpected FISCAL pin');
 const inputs=pending.map(i=>({aberta:cases[i].faces.map(f=>f.pts.map(v=>v.slice(3,5))),dobrada:cases[i].faces.map(f=>f.pts.map(v=>v.slice(0,3)))}));
 const script="import sys,json,runpy\nf=runpy.run_path(sys.argv[1])['executar']\nprint(json.dumps([f(x, {'tolerancia':1e-6}) for x in json.load(sys.stdin)],allow_nan=False))";
 const res=cp.spawnSync(python,['-B','-I','-c',script,file],{input:JSON.stringify(inputs),encoding:'utf8',timeout:30000,maxBuffer:8e6});
 if(res.status!==0)throw new Error('FISCAL unavailable: '+res.status);
 const outputs=JSON.parse(res.stdout);
 if(outputs.length!==pending.length)throw new Error('FISCAL invalid result count');
 pending.forEach((i,j)=>{rows[i].fiscal=outputs[j];rows[i].fiscalStatus=outputs[j].erro?'error':'diagnostic';});
 return rows;
}
module.exports={auditBatch,validate};
if(require.main===module){
 const args=process.argv.slice(2),flag=args.includes('--fiscal'),ix=args.indexOf('--motor-dir');
 if(flag&&ix<0)throw new Error('Specify --motor-dir for pinned source');
 const data=JSON.parse(fs.readFileSync(0,'utf8'));
 process.stdout.write(JSON.stringify(auditBatch(data,{fiscal:flag,motorDir:args[ix+1],python:process.env.ORIGAMI_PYTHON||'python3'}),null,2)+'\n');
}

