"use strict";
const assert=require("node:assert/strict"),S=require("./solid_v9.js"),V8=require("./solid_v8.js"),R=require("./repair_v7.js"),E={clear:require("./clear_v6.js"),geo:require("./geo_v3.js"),adj:require("./adj_v5.js"),top:require("./audit_v2.js")};
let checks=0;const ck=v=>{assert.ok(v);checks++};
for(let i=0;i<150;i++){let a=(15+i%66)*Math.PI/180,n=[[0,0,1],[0,Math.sin(a),Math.cos(a)]],r=S.fit(n,[0,0,1]);ck(r.feasible);ck(r.minimum>=.8-1e-9&&r.maximum<=1.25+1e-9);ck(Math.hypot(...r.x)<=4+1e-9);
let l=10+i*.1,t=.3+i*.004,m={vertices:[[0,0,0],[l,0,0],[0,l,0],[0,0,l]],triangles:[[0,1,2],[1,0,3]]};let v=S.build(m,t,V8,"bounded_axis");ck(v.metrics.failedConstraints===0);ck(R.solidAudit(v,E).ok);ck(JSON.stringify(v.vertices.slice(0,4))===JSON.stringify(m.vertices));let q=S.search(m,t,t,E,R,V8);ck(q.status==="accepted_requested");ck(q.attempts[0].origin==="V8")}
ck(!S.fit([[0,0,1],[0,0,-1]],[0,0,1]).feasible);
let bow={vertices:[[0,0,0],[3,0,0],[0,3,0],[-3,0,0],[0,-3,0]],triangles:[[0,1,2],[0,3,4]]};let b=S.search(bow,1,.3,E,R,V8,{allowReduction:true});ck(b.status==="blocked"&&b.diagnostic.includes("vertex_link"));
let parallel={vertices:[[0,0,0],[4,0,0],[0,4,0],[0,0,.8],[4,0,.8],[0,4,.8]],triangles:[[0,1,2],[3,4,5]]};ck(S.search(parallel,1.2,.3,E,R,V8).status==="blocked");let p=S.search(parallel,1.2,.3,E,R,V8,{allowReduction:true});ck(p.status==="accepted_reduced"&&p.candidate.solid.metrics.thickness>=.3);ck(p.attempts.every(a=>a.reason&&a.t>=.3));console.log(JSON.stringify({checks,failures:0}));
