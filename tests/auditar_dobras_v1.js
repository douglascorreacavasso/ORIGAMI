'use strict';
// Read-only screening of the embedded ORIGAMI folding motor. Node 18+.
function audit(html){
  const w={};const scripts=[...html.matchAll(/<script>\s*\/\* js\/([^*]+) \*\/([\s\S]*?)<\/script>/g)];
  for(const name of ["dobra_motor.js","barco_malha.js","barco_malha_abre.js","barco_miolo.js","barco_mecanismo.js","receitas_basicas.js"]){const s=scripts.find(x=>x[1]===name);if(!s)throw Error("Missing "+name);new Function("window",s[2])(w);}
  const s=scripts.find(x=>x[1]==="oficina.js")[2];const start=s.indexOf("var R=1.414;"),end=s.indexOf("// --- 3D",start);if(start<0||end<0)throw Error("Recipe boundary changed");const recipes=new Function("window",s.slice(start,end)+"\nreturn RECEITAS;")(w);
  const M=w.dobraMotor, out={scope:"Embedded default motor and built-in recipes; no browser rendering or external patches",samples:[0,.25,.5,.75,1],gap:.0012,relativeTolerance:.001,models:[],totals:{steps:0,frames:0,flaggedFrames:0,unknownContact:0,errors:0}};
  function measure(ps,r){
    let area=0,stretch=0,invalid=0,triangles=0; const uvArea=P=>Math.abs(P.reduce((a,p,i)=>{let q=P[(i+1)%P.length];return a+p[3]*q[4]-q[3]*p[4]},0))/2;
    for(const f of ps){const P=f.pts;if(!Array.isArray(P)||P.length<3||P.some(p=>p.length<5||p.slice(0,5).some(v=>!Number.isFinite(v)))){invalid++;continue;}area+=uvArea(P);triangles+=P.length-2;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const p=P[i],q=P[j],d=Math.hypot(p[3]-q[3],p[4]-q[4]),l=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(d>1e-6)stretch=Math.max(stretch,Math.abs(l-d)/d);}}
    const areaError=Math.abs(area-r.w*r.h)/(r.w*r.h);const crossing=invalid||!triangles||triangles>300?null:M.contarAtravessa(ps,300);const contact=crossing===null||crossing<0?null:crossing;return {areaError,stretch,invalid,triangles,contact,flag:invalid>0||!triangles||areaError>.001||stretch>.001||contact>0};
  }
  for(const [id,r] of Object.entries(recipes)){if(!r.passos.length)continue;const m={id,steps:r.passos.length,frames:0,flagged:0,unknown:0,maxStretch:0,maxAreaError:0,findings:[],errors:[]};out.models.push(m);out.totals.steps+=r.passos.length;
    try{const E=M.estados(r,out.gap);for(let i=0;i<r.passos.length;i++){for(const u of out.samples){try{const q=measure(M.quadro(E[i],r.passos[i],i+1,u,out.gap),r);m.frames++;out.totals.frames++;m.maxStretch=Math.max(m.maxStretch,q.stretch);m.maxAreaError=Math.max(m.maxAreaError,q.areaError);if(q.flag){m.flagged++;out.totals.flaggedFrames++;}if(q.contact===null){m.unknown++;out.totals.unknownContact++;}if(q.flag||q.contact===null)m.findings.push({step:i+1,u,...q});}catch(e){m.errors.push({step:i+1,u,error:String(e)});out.totals.errors++;}}}}catch(e){m.errors.push({error:String(e)});out.totals.errors++;}
  }return out;
}
const fs=require('node:fs');const path=require('node:path');const report=audit(fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'));console.log(JSON.stringify(report,null,2));if(report.totals.errors||report.totals.flaggedFrames||report.totals.unknownContact)process.exitCode=1;
