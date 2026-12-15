"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),A=require("./audit_v2.js");
const refs=JSON.parse(fs.readFileSync(__dirname+"/index.html","utf8").match(/<script id="refs" type="application\/json">([\s\S]*?)<\/script>/)[1]);
let checks=0;const ck=v=>{assert.ok(v);checks++};
for(let r of refs){let v=A.symmetry(r.paths);ck(Number.isFinite(v.mean));ck(v.coverage>=0&&v.coverage<=1);ck(v.segments>0)}
for(let j=0;j<400;j++){let a=.1+j*.0005,p=[[[a,.1],[.5,.8],[1-a,.1]]];let z=A.symmetry(p,.5);ck(z.mean<1e-12&&z.coverage===1);let points=Array.from({length:100},(_,y)=>({x:50,y}));ck(A.edgeAgreement([[[50/99,0],[50/99,1]]],points,100,100).coverage===1);ck(A.edgeAgreement([[[.1,0],[.1,1]]],points,100,100).coverage===0);let n={x:90+j,y:230,z:33},r=A.project(n,0,0,.4,400,325);ck(Math.hypot(r.x-n.x,r.y-n.y)<1e-10)}
const V=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[2,2,2]];let m=A.meshReport(V,[[0,1,2],[0,2,3]]);ck(m.components===1&&m.boundary===4&&m.unused===1&&m.orientation===0);m=A.meshReport(V,[[0,1,2],[0,1,3],[0,1,4],[0,1,2],[0,0,1],[0,1,9]]);ck(m.nonManifold===1&&m.duplicates===1&&m.invalid===1&&m.degenerate===1);m=A.meshReport(V,[[0,1,2],[0,3,2]]);ck(m.orientation===1);
console.log(JSON.stringify({checks,failures:0,references:refs.length}));
