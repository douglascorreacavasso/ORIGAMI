// Testa geometria real V08/V09; baseline opcional via arquivo de referência.
const F=require('../js/folha_v08.js'),C=require('../js/folha_v09.js');const B=process.argv[2]?require(require('node:path').resolve(process.argv[2])):C;

function run(F,C,B){
 let checks=0;function ok(v,m){checks++;if(!v)throw Error(m);}function throws(fn){try{fn();return false;}catch{return true;}}
 const S=F.create([[0,0],[1,0],[0,1],[1,1]],[[0,1,2],[1,3,2]]),P=S.uv.map(v=>[...v,0]);
 const hinge=a=>C.hinge(S,P,{axis:[1,2],moving:[3],angle:a});
 const closed=hinge(Math.PI),half=hinge(Math.PI/2);
 ok(S.report.ok,'topology');ok(C.staticContact(S,P).ok,'flat');ok(C.auditPath(S,half.at,half.speeds).ok,'90-degree fold');ok(!C.auditPath(S,closed.at,closed.speeds).ok,'overlap at 180 degrees');
 for(const opts of [{numericMargin:-1},{numericMargin:NaN},{numericMargin:Infinity},{depth:NaN},{depth:25},{depth:-1},{maxPairs:0},{maxPairs:NaN},{maxEvaluations:0},{maxEvaluations:Infinity}])ok(throws(()=>C.auditPath(S,half.at,half.speeds,opts)),'invalid option');
 ok(throws(()=>C.auditPath(S,t=>t===.5?P.map(()=>[NaN,0,0]):half.at(t),half.speeds)),'invalid midpoint');
 ok(throws(()=>C.auditPath(S,t=>t===.5?P.map(()=>[,0,0]):half.at(t),half.speeds)),'sparse midpoint');
 ok(!C.auditPath(S,half.at,half.speeds,{maxEvaluations:1}).ok,'budget fail closed');
 const snapshot=JSON.stringify(P);let accepted=0,rejected=0;
 for(let i=0;i<2048;i++){const angle=(i%1024)*Math.PI/1023*(i<1024?1:-1),h=hinge(angle),r=C.auditPath(S,h.at,h.speeds);const prior=B.auditPath(S,h.at,h.speeds);ok(r.ok===prior.ok,'valid input regression '+i);ok(F.metric(S,h.at(1)).ok,'material metric '+i);if(r.ok)accepted++;else rejected++;}
 ok(JSON.stringify(P)===snapshot,'input preserved');
 return {checks,trajectories:2048,accepted,rejected};
}

console.log(run(F,C,B));
