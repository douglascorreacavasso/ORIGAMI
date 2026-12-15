"use strict";
const assert=require("node:assert/strict"),A=require("./adj_v5.js");
let seed=151226,checks=0;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),ck=(v)=>{assert.ok(v);checks++};
for(let i=0;i<300;i++){let s=.1+20*rnd(),x=200*rnd(),y=200*rnd(),z=200*rnd(),t=p=>[p[0]*s+x,p[1]*s+y,p[2]*s+z];let cases=[
 [[[0,0,0],[2,0,0],[0,2,0],[1,1,0]],[[0,1,2],[0,1,3]],"overlap_beyond_shared"],
 [[[0,0,0],[2,0,0],[0,2,0],[0,-2,0]],[[0,1,2],[0,1,3]],"shared_only"],
 [[[0,0,0],[2,0,0],[0,2,0],[0,0,2]],[[0,1,2],[0,1,3]],"shared_only"],
 [[[0,0,0],[2,0,0],[0,2,0],[1,.1,0],[.1,1,0]],[[0,1,2],[0,3,4]],"overlap_beyond_shared"],
 [[[0,0,0],[2,0,0],[0,2,0],[-1,0,0],[0,-1,0]],[[0,1,2],[0,3,4]],"shared_only"],
 [[[0,0,0],[2,0,0],[0,2,0],[1,.5,1],[1,.5,-1]],[[0,1,2],[0,3,4]],"overlap_beyond_shared"],
 [[[0,0,0],[2,0,0],[0,2,0],[-1,.5,1],[-1,.5,-1]],[[0,1,2],[0,3,4]],"shared_only"],
 [[[0,0,0],[2,0,0],[0,2,0]],[[0,1,2],[2,1,0]],"duplicate"]];
 for(let [V,F,e] of cases){V=V.map(t);ck(A.pair(V,...F)===e);ck(A.pair(V,F[1],F[0])===e)}
}
let v=[[0,0,0],[2,0,0],[0,2,0],[0,-2,0],[1,1,0]],f=[[0,1,2],[0,1,3],[0,1,4]],r=A.report(v,f);ck(r.tested===3&&r.overlaps===1&&r.sharedOnly===2);ck(A.report(v,f,{maxPairs:1}).truncated);ck(A.report(v,[[0,0,1]]).invalid===1);console.log(JSON.stringify({checks,failures:0}));
