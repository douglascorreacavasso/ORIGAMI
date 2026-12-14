// Auditoria da folga original e regressão de quadros do motor principal. Baseline opcional como argumento.
const A=require('../js/dobra_motor.js'),B=process.argv[2]?require(require('node:path').resolve(process.argv[2])):A;
function run(A,B){
 let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m);};
 const gap=.004,e=gap/12;
 const panel=(z,u,x=0)=>({pts:[[x,0,z,u,0],[x+1,0,z,u+1,0],[x+1,1,z,u+1,1],[x,1,z,u,1]]});
 const ps=[panel(0,0),panel(0,2)],snap=JSON.stringify(ps),d=A.auditarIntegridade(ps,gap);
 ok(!d.ok&&d.folgaParalela.placasDeslocadas===1,'raw overlap');
 ok(d.cruzamentos===0&&d.erroMax===0,'legacy metrics preserved');
 ok(Math.abs(d.folgaParalela.deslocamentoMax-e)<1e-12,'separation');
 ok(JSON.stringify(ps)===snap,'audit non-mutating');
 const fixed=A.separarCamadasParalelas(ps,e);ok(A.auditarIntegridade(fixed,gap).ok,'separated valid');
 ok(A.auditarFolgaParalela(fixed,gap).ok,'idempotent');
 ok(A.auditarFolgaParalela([panel(0,0),panel(0,2,1)],gap).ok,'shared edge');
 ok(A.auditarFolgaParalela([panel(0,0),panel(0,2,2)],gap).ok,'disjoint');
 let overlaps=0,clear=0,frames=0;
 for(let i=0;i<2048;i++){
  const angle=2*Math.PI*(i%1024)/1024,c=Math.cos(angle),s=Math.sin(angle),z=i<1024?e*.25:e*2;
  const q=[panel(0,0),panel(z,2)].map(f=>({pts:f.pts.map(v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c,v[3],v[4]])}));
  const saved=JSON.stringify(q),r=A.auditarIntegridade(q,gap);
  ok(r.ok===(i>=1024),'oriented parallel clearance '+i);
  ok(JSON.stringify(q)===saved,'input');
  if(i<1024)overlaps++;else clear++;
 }
 for(let i=0;i<128;i++){
  const a=.1+.8*(i%32)/31,f=A.papel(1,1),s=i<64?{p:[a,0],q:[a,1],mover:[0,.5]}:{p:[0,a],q:[1,a],mover:[.5,0]},t=(i%17)/16;
  const x=A.quadro(f,{...s},1,t,gap),y=B.quadro(f,{...s},1,t,gap);
  ok(JSON.stringify(x)===JSON.stringify(y),'render regression '+i);
  const nx=A.auditarIntegridade(x,gap),oy=B.auditarIntegridade(y,gap);
  ok(nx.cruzamentos===oy.cruzamentos&&nx.erroMax===oy.erroMax,'legacy audit regression '+i);
  frames++;
 }
 return {checks,overlaps,clear,frames};
}
console.log(run(A,B));
