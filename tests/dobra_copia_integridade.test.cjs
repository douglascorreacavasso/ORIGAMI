// Testes de regressão do motor principal. Baseline opcional via argumento.
const A=require('../js/dobra_motor.js'),B=process.argv[2]?require(require('node:path').resolve(process.argv[2])):A;
function run(A,B){let checks=0;function ok(v,msg){checks++;if(!v)throw Error(msg);}
const face={p:[[0,0,0,0,.12],[1,0,1,0,.12],[0,1,0,1,.12]],c:2,k:5,d3:true,virada:false,sub:true,h:0};
const snap=JSON.stringify(face),copy=A.copiar([face])[0];ok(copy.h===0&&copy.sub===true,'copy metadata');ok(copy.p!==face.p&&copy.p[0]!==face.p[0],'deep vertex copy');
const step=A.passo([face],{},6);ok(step[0].h===0&&step[0].sub===true,'no-op preserves metadata');ok(A.poligonos(step)[0].sub===true,'submesh rendering flag');ok(JSON.stringify(face)===snap,'input unchanged');
const good={pts:[[0,0,0,0,0],[1,0,0,1,0],[0,1,0,0,1]]};
ok(A.auditarIntegridade([good]).ok,'valid panel');
for(const bad of [{pts:[[0,0,0,0,0],[1,0,0,1,0],[,1,0,0,1]]},{pts:[[0,0,0,0,0],[1,0,0,1,0],[0,1,0,0,1],[2,0,0,1,0]]},{pts:[[Number.MAX_VALUE,0,0,0,0],[-Number.MAX_VALUE,0,0,1,0],[0,1,0,0,1]]},{pts:[]},{pts:[null,[1,0,0,1,0],[0,1,0,0,1]]}])ok(!A.auditarIntegridade([bad]).ok,'invalid panel');
for(let i=0;i<2048;i++){const p=A.papel(1,1),a=.05+.9*(i%1024)/1023,s=i<1024?{p:[a,0],q:[a,1],mover:[0,.5]}:{p:[0,a],q:[1,a],mover:[.5,0]};const x=A.passo(p,{...s},1),y=B.passo(p,{...s},1);ok(JSON.stringify(x)===JSON.stringify(y),'flat fold state '+i);ok(A.poligonos(x).every(q=>q.pts.every(v=>v.every(Number.isFinite))),'finite frame '+i);}
return {checks,flatFolds:2048};}
console.log(run(A,B));
