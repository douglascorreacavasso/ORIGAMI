"use strict";
const assert=require("node:assert/strict"),S=require("./solid_v8.js"),R=require("./repair_v7.js"),E={clear:require("./clear_v6.js"),geo:require("./geo_v3.js"),adj:require("./adj_v5.js"),top:require("./audit_v2.js")};let checks=0;const ck=x=>{assert.ok(x);checks++};
for(let i=0;i<120;i++){let l=10+i*.1,t=.3+i*.004,m={vertices:[[0,0,0],[l,0,0],[0,l,0],[l,l,0]],triangles:[[0,1,2],[1,3,2]]},s=S.build(m,t);ck(s.vertices.length===8&&s.triangles.length===12);ck(s.metrics.minNormal>=.999*t);ck(R.solidAudit(s,E).ok);ck(JSON.stringify(s.vertices.slice(0,4))===JSON.stringify(m.vertices));
let fold={vertices:[[0,0,0],[l,0,0],[0,l,0],[0,0,l]],triangles:[[0,1,2],[1,0,3]]};let f=S.build(fold,t);ck(f.metrics.minNormal>=.999*t);ck(R.solidAudit(f,E).ok);
let q=S.search(m,t,t,E,R);ck(q.status==="accepted_requested");ck(q.candidate.solid.metrics.thickness===t);
}
let bow={vertices:[[0,0,0],[3,0,0],[0,3,0],[-3,0,0],[0,-3,0]],triangles:[[0,1,2],[0,3,4]]};ck(S.search(bow,1,.3,E,R,{allowReduction:true}).status==="blocked");
let parallel={vertices:[[0,0,0],[4,0,0],[0,4,0],[0,0,.8],[4,0,.8],[0,4,.8]],triangles:[[0,1,2],[3,4,5]]};
ck(S.search(parallel,1.2,.3,E,R).status==="blocked");let p=S.search(parallel,1.2,.3,E,R,{allowReduction:true});ck(p.status==="accepted_reduced"&&p.candidate.solid.metrics.thickness<.8&&p.candidate.solid.metrics.thickness>=.3);ck(p.attempts.every(x=>x.t>=.3));
console.log(JSON.stringify({checks,failures:0}));
