"use strict";
const assert=require("node:assert/strict"),A=require("./color_v4.js"),base=require("./foto_v1.js");
let seed=151226,checks=0;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),ck=(v)=>{assert.ok(v);checks++};
function fixture(w,h,fn){let a=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a.set([...fn(x,y),255],4*(y*w+x));return a}
for(let j=0;j<240;j++){let w=48,h=48,m=12+Math.floor(rnd()*24),v=100+Math.floor(rnd()*100),g=Math.round(v*.2126/.7152),horizontal=j%2===0;
 let a=fixture(w,h,(x,y)=>(horizontal?y:x)<m?[v,0,0]:[0,g,0]),r=A.prepare(a,w,h,base);ck(base.prepare(a,w,h).points.length===0);ck(r.report.colorOnly>0);ck(r.points.every(p=>Math.abs((horizontal?p.y:p.x)-m)<=1));
 let flat=fixture(w,h,()=>[80,80,80]);ck(A.prepare(flat,w,h,base).points.length===0);
 flat.set([255,0,0,255],4*((10+j%25)*w+10+(j*3)%25));let p=A.prepare(flat,w,h,base);ck(p.report.colorOnly===0&&p.report.colorCorrected===1);
 let gray=fixture(w,h,(x,y)=>(horizontal?y:x)<m?[20,20,20]:[190,190,190]),old=base.prepare(gray,w,h),q=A.prepare(gray,w,h,base);ck(q.points.length===old.points.length&&q.report.colorOnly===0)
}
console.log(JSON.stringify({checks,failures:0}));
