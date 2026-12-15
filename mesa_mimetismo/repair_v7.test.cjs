"use strict";
const assert=require("node:assert/strict"),R=require("./repair_v7.js"),engines={clear:require("./clear_v6.js"),geo:require("./geo_v3.js"),adj:require("./adj_v5.js"),top:require("./audit_v2.js")};
let checks=0;function ck(v){assert.ok(v);checks++}
for(let i=0;i<150;i++){let s=1+i*.025,V=[[0,0,0],[2,0,0],[0,2,0],[0,0,.2],[2,0,.2],[0,2,.2]].map(p=>p.map(x=>x*s)),F=[[0,1,2],[3,4,5]],z=V.map(p=>p[2]),build=q=>({vertices:V.map((p,j)=>[p[0],p[1],q[j]]),triangles:F});
 let r=R.search(z,build,engines,{thickness:.25*s,margin:0,maxMove:.15*s});
 ck(r.status==="improved"&&r.before===1&&r.after===0);ck(r.depths.every((x,j)=>Math.abs(x-z[j])<=.15*s+1e-9));ck(z.every((v,j)=>v===V[j][2]));ck(r.changes.length>0);
 let locked=R.search(z,build,engines,{thickness:.25*s,margin:0,maxMove:.15*s,editable:[]});ck(locked.status==="no_improvement"&&locked.depths===null);
 let tight=R.search(z,build,engines,{thickness:.25*s,margin:0,maxMove:.001*s});ck(tight.status==="no_improvement");
 let clear=R.search(z,build,engines,{thickness:.1*s,margin:0,maxMove:.15*s});ck(clear.status==="no_risk");
}
const V=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],F=[[0,2,1],[0,1,3],[0,3,2],[1,2,3]];
ck(R.solidAudit({vertices:V,triangles:F},engines).ok);
ck(!R.solidAudit({vertices:V,triangles:F.slice(0,3)},engines).ok);
ck(!R.solidAudit({vertices:V,triangles:[...F,F[0]]},engines).ok);
console.log(JSON.stringify({checks,failures:0}));
