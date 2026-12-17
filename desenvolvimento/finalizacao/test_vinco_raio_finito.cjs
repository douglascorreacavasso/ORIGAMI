'use strict';
function run(crease){let checks=0;const ck=(b,msg)=>{if(!b)throw Error(msg);checks++;};const dist=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
for(const w of [.001,.005,.02])for(const t of [.00005,.0001,.0003])for(const a of [-Math.PI,-Math.PI/2,-.1,0,1e-9,.1,Math.PI/2,Math.PI]){
const c=crease({width:w,thickness:t,angle:a});for(const u of [-w,-w/2,0,w*.1,w*.5,w*.9,w,w*1.5,w*2]){
const p=c.map(u,.03),lo=c.map(u,.03,-t/2),hi=c.map(u,.03,t/2),T=c.tangent(u);
ck(Math.abs(dist(lo,hi)-t)<1e-12,'thickness');ck(Math.abs(dist(p,c.map(u,.04))-.01)<1e-12,'along crease');ck(Math.abs(Math.hypot(...T)-1)<1e-12,'tangent length');const e=w*1e-5,der=c.map(u+e,.03).map((v,i)=>(v-c.map(u-e,.03)[i])/(2*e));ck(Math.abs(Math.hypot(...der)-1)<1e-8,'neutral derivative length');ck(dot(der,T)>1-1e-8,'neutral tangent');
}
if(Math.abs(a)===Math.PI){const sep=Math.abs(c.map(w*2,0)[2]-c.map(-w,0)[2]);ck(Math.abs(sep-2*c.radius)<1e-12,'closed plate neutral separation');ck(sep>t,'positive plate gap');}
for(const u of [0,w]){ck(dist(c.map(u-1e-10,0),c.map(u+1e-10,0))<2.00001e-10,'continuous joins');}
}
for(const input of [{width:0,angle:1,thickness:.001},{width:.001,angle:Math.PI,thickness:.001},{width:.1,angle:4,thickness:.01},{width:NaN,angle:1,thickness:.01}]){let rejected=false;try{crease(input)}catch{rejected=true}ck(rejected,'reject invalid');}
return checks;}
const checks=run(require('./vinco_raio_finito.cjs').crease);console.log(JSON.stringify({checks,status:'PASS',scope:'isolated cylindrical crease; no boat trajectory certification'}));
