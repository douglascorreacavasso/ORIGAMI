// Auditoria de cruzamentos antes e depois da acomodação. Baseline opcional como argumento.
const A=require('../js/dobra_motor.js'),B=process.argv[2]?require(require('node:path').resolve(process.argv[2])):A;
function run(A,B){
 let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m);};
 const gap=.004,e=gap/12;
 const plate=(z,u)=>({pts:[[0,0,z,u,0],[1,0,z,u+1,0],[1,1,z,u+1,1],[0,1,z,u,1]]});
 const vertical=(lo,hi)=>({pts:[[.5,.2,lo,4,0],[.5,.8,lo,4.6,0],[.5,.8,hi,4.6,hi-lo],[.5,.2,hi,4,hi-lo]]});
 const raw=[plate(0,0),plate(e*.5,2),vertical(e*.2,e*.8)];
 const d=A.auditarIntegridade(raw,gap),prev=B.auditarIntegridade(raw,gap);
 ok(d.cruzamentosOriginais>0,'original crossing');ok(d.cruzamentos===0&&prev.cruzamentos===0,'accommodation hides crossing');ok(!d.ok,'reject original');ok(d.folgaParalela.placasDeslocadas===1,'one shifted plate');
 let hidden=0,residual=0,clear=0,frames=0;
 for(let i=0;i<1024;i++){
  const angle=2*Math.PI*(i%512)/512,c=Math.cos(angle),s=Math.sin(angle);
  const panels=(i<512?raw:[plate(0,0),plate(e*2,2),vertical(e*.2,e*.8)]).map(f=>({pts:f.pts.map(v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c,v[3],v[4]])}));
  const snap=JSON.stringify(panels),r=A.auditarIntegridade(panels,gap),old=B.auditarIntegridade(panels,gap);
  ok(r.cruzamentosOriginais===A.contarAtravessa(panels,700,e*.1),'original count');
  ok(i<512?r.cruzamentosOriginais>0&&!r.ok:r.cruzamentosOriginais===0&&r.ok,'separation or crossing '+i);
  ok(r.cruzamentos===old.cruzamentos&&r.erroMax===old.erroMax,'legacy unchanged');
  ok(JSON.stringify(panels)===snap,'non-mutating');
  if(i<512){if(r.cruzamentos===0)hidden++;else residual++;}else clear++;
 }
 ok(hidden>0&&residual>0,'orientation dependent accommodation exposed');
 const bad=A.auditarIntegridade([{pts:[]}],gap);ok(bad.cruzamentosOriginais===-1&&!bad.ok,'invalid input');
 const over=A.auditarIntegridade(Array.from({length:701},(_,i)=>({pts:[[0,0,i*.01,0,0],[1,0,i*.01,1,0],[0,1,i*.01,0,1]]})),gap);ok(over.cruzamentosOriginais===-1&&!over.ok,'budget not approved');
 for(let i=0;i<128;i++){const f=A.papel(1,1),x=.1+.8*(i%32)/31,s=i<64?{p:[x,0],q:[x,1],mover:[0,.5]}:{p:[0,x],q:[1,x],mover:[.5,0]},t=(i%17)/16;
  const q=A.quadro(f,{...s},1,t,gap),b=B.quadro(f,{...s},1,t,gap);ok(JSON.stringify(q)===JSON.stringify(b),'frame regression');const a=A.auditarIntegridade(q,gap),p=B.auditarIntegridade(b,gap);ok(a.cruzamentos===p.cruzamentos&&a.erroMax===p.erroMax,'legacy metric');frames++;}
 return {checks,hidden,residual,clear,frames,example:{original:d.cruzamentosOriginais,adjusted:d.cruzamentos}};
}
console.log(run(A,B));
