"use strict";
const assert=require("node:assert/strict"),core=require("./foto_v1.js");
let seed=41226,checks=0;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}function check(v){assert.ok(v);checks++}
for(let j=0;j<300;j++){let w=48,h=48,a=new Uint8ClampedArray(w*h*4),mid=18+Math.floor(rnd()*12),lo=15+rnd()*65,hi=lo+45+rnd()*100;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=(x<mid?lo:hi)+(rnd()-.5)*10;let i=(y*w+x)*4;a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}const {points,report}=core.prepare(a,w,h);check(points.length>0);check(points.filter(p=>Math.abs(p.x-mid)<=1).length/Math.max(1,points.length)>.95);check(report.corrected===0)}
const rect=[{x:0,y:0},{x:99,y:0},{x:99,y:79},{x:0,y:79}];
for(let i=0;i<300;i++){const q=[{x:1+rnd()*15,y:1+rnd()*10},{x:82+rnd()*15,y:1+rnd()*10},{x:82+rnd()*15,y:65+rnd()*12},{x:1+rnd()*15,y:65+rnd()*12}],H=core.homography(rect,q),inv=core.homography(q,rect),p={x:rnd()*99,y:rnd()*79};check(rect.every((p,j)=>{let r=core.project(H,p);return Math.hypot(r.x-q[j].x,r.y-q[j].y)<1e-7}));let r=core.project(inv,core.project(H,p));check(Math.hypot(r.x-p.x,r.y-p.y)<1e-7)}
let a=new Uint8ClampedArray(16*16*4).fill(120);for(let i=3;i<a.length;i+=4)a[i]=255;check(core.prepare(a,16,16).points.length===0);a[4*(8*16+8)]=a[4*(8*16+8)+1]=a[4*(8*16+8)+2]=255;check(core.prepare(a,16,16).report.corrected===1);const q=[{x:0,y:0},{x:15,y:0},{x:15,y:15},{x:0,y:15}];check(core.warp(a,16,16,q,16,16).every((x,i)=>x===a[i]));assert.throws(()=>core.homography([q[0],q[2],q[1],q[3]],q));checks++;
console.log(JSON.stringify({checks,failures:0}));
