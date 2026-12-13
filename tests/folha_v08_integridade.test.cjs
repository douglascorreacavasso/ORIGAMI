// Regressão real dos motores V08/V09. Baseline opcional como argumento.
const F=require('../js/folha_v08.js'),C=require('../js/folha_v09.js'),B=process.argv[2]?require(require('node:path').resolve(process.argv[2])):F;
function run(F,B,C){
 let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error(m);},throws=fn=>{try{fn();return false;}catch{return true;}};
 const S=F.create([[0,0],[1,0],[0,1],[1,1]],[[0,1,2],[1,3,2]]),P=S.uv.map(v=>[...v,0]),stretched=P.map(p=>p.map(x=>x*2));
 ok(F.metric(S,P).ok,'flat metric');ok(!F.metric(S,stretched).ok,'stretch');
 for(const t of [NaN,Infinity,-Infinity,-1])ok(!F.metric(S,stretched,t).ok,'invalid tolerance');
 for(const t of [NaN,Infinity,-1])ok(!F.metric(S,P,1e-5,t).ok,'invalid rupture');
 for(const rest of [Infinity,NaN,0,-1])ok(!F.metric({...S,E:[{...S.E[0],rest}]},P).ok,'invalid rest');
 ok(!F.metric(S,P.map(p=>[,p[1],p[2]])).ok,'sparse vertex');
 ok(!F.metric(S,P.map(p=>[NaN,p[1],p[2]])).ok,'nan vertex');
 ok(!F.metric(S,[[Number.MAX_VALUE,0,0],[-Number.MAX_VALUE,0,0],P[2],P[3]]).ok,'overflow edge');
 ok(!F.advance(S,P,stretched,{tolerance:NaN}).accepted,'advance invalid tolerance');
 for(const o of [{numericMargin:-1},{numericMargin:NaN},{depth:NaN},{depth:25},{maxPairs:0},{maxPairs:Infinity}])ok(throws(()=>F.contact(S,P,P,o)),'invalid contact option');
 const snap=JSON.stringify(P);
 let rigid=0,deformed=0;
 for(let i=0;i<4096;i++){const angle=(i%1024)*Math.PI/1023*(i<2048?-1:1),h=C.hinge(S,P,{axis:[1,2],moving:[3],angle}),Q=h.at(1);const m=F.metric(S,Q),prev=B.metric(S,Q);ok(m.ok&&m.ok===prev.ok,'rigid metric');rigid++;
 const scale=1+.0001+(i%19)/1000,T=Q.map(p=>p.map(x=>x*scale));ok(!F.metric(S,T).ok&&!B.metric(S,T).ok,'deformed metric');deformed++;}
 ok(JSON.stringify(P)===snap,'unchanged input');
 const D={uv:[[0,0],[1,0],[0,1],[0,0],[1,0],[0,1]],F:[[0,1,2],[3,4,5]]},X=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,0,1],[0,1,1]];
 const Y=X.map((p,i)=>i<3?p.slice():[p[0],p[1],-1]);
 ok(F.contact(D,X,X).ok,'separate layers');ok(!F.contact(D,X,Y).ok,'midpath crossing');ok(F.contact(D,X,Y).ok===B.contact(D,X,Y).ok,'contact regression');
 return {assertions,rigid,deformed};
}
console.log(run(F,B,C));
