"use strict";
const assert=require("node:assert/strict"),S=require("./solid_v10.js"),V8=require("./solid_v8.js"),V9=require("./solid_v9.js"),R=require("./repair_v7.js"),E={clear:require("./clear_v6.js"),geo:require("./geo_v3.js"),adj:require("./adj_v5.js"),top:require("./audit_v2.js")};let checks=0;const ck=v=>{assert.ok(v);checks++};
for(let i=0;i<180;i++){let a=(10+i*.8)*Math.PI/180,N=[[0,0,1],[Math.sin(a),0,Math.cos(a)]],r=S.activeFit(N,[0,0,0]),expected=.8/Math.cos(a/2);ck(r.status==="feasible");ck(Math.abs(r.minNorm-expected)<1e-7);ck(r.minimum>=.8-1e-9&&r.maximum<=1.25+1e-9);let q=S.activeFit(N.slice().reverse(),[0,0,0]);ck(Math.abs(q.minNorm-r.minNorm)<1e-7)}
for(let i=0;i<100;i++){let a=i*.123,N=[[.5*Math.cos(a),.5*Math.sin(a),Math.sqrt(.75)],[.5*Math.cos(a+2.1),.5*Math.sin(a+2.1),Math.sqrt(.75)],[.5*Math.cos(a+4.2),.5*Math.sin(a+4.2),Math.sqrt(.75)]],r=S.activeFit(N,[0,0,0]);ck(r.status==="feasible");ck(r.minimum>=.8-1e-9&&r.maximum<=1.25+1e-9);ck(Math.hypot(...r.x)<1)}
ck(S.activeFit([[0,0,1],[0,0,-1]]).status==="pair_cap_conflict");
ck(S.activeFit([[1,0,0],[0,1,0],[-1/Math.sqrt(2),-1/Math.sqrt(2),0]]).status==="no_feasible_candidate");
ck(S.activeFit([[0,0,1],[0,1,0]],[0,0,0],{maxNormals:1}).status==="budget_exceeded");
let l=20,t=1.2,m={vertices:[[0,0,0],[l,0,0],[0,l,0],[0,0,l]],triangles:[[0,1,2],[1,0,3]]};let d=S.diagnose(m,V8,t);ck(d.blocked===0&&d.vertices===4);let q=S.search(m,t,t,E,R,V8,V9);ck(q.status==="accepted_requested");ck(q.candidate.solid.metrics.thickness===t);ck(q.attempts[0].origin==="V8");
for(let i=0;i<10;i++){let a=(158+i*2)*Math.PI/180;ck(S.activeFit([[0,0,1],[Math.sin(a),0,Math.cos(a)]]).status==="pair_cap_conflict")}
console.log(JSON.stringify({checks,failures:0}));
