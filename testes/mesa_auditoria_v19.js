'use strict';
function run(A,K,N,hist){
 const cases=[];function check(name,actual,expected){cases.push({name,actual,expected,pass:actual===expected});}
 const base=K.base(),copy=m=>JSON.parse(JSON.stringify(m)),opt={kind:'mask',width:22};
 check('base',A.audit(base,opt).ok,true);check('subdivisão',A.audit(K.split(base,0),opt).ok,true);
 for(const shape of ['triangle','quad','trapezoid','pentagon','hexagon'])check('forma '+shape,A.audit(K.shape(base,0,1,1,shape),opt).ok,true);
 let dup=copy(base);dup.F.push(dup.F[0].slice());check('face duplicada',A.audit(dup,opt).ok,false);
 let zero=copy(base);zero.V[zero.F[0][1]]=zero.V[zero.F[0][0]].slice();check('degeneração',A.audit(zero,opt).ok,false);
 let flip=copy(base);flip.F[0].reverse();check('orientação inconsistente',A.audit(flip,opt).ok,false);
 let nan=copy(base);nan.V[0][0]=NaN;check('coordenada inválida',A.audit(nan,opt).ok,false);
 check('largura inválida',A.audit(base,{width:0}).ok,false);
 const crossed={V:[[0,0,0],[4,0,0],[0,4,0],[2,2,2],[.5,.5,-2]],F:[[0,1,2],[2,1,3],[2,3,4]]};
 const crossing=A.audit(crossed,opt);check('atravessamento em superfície conectada',!crossing.ok&&crossing.contact?.blocked>0,true);
 let seed=719;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<240;i++){let m=copy(base),v=m.V[Math.floor(rnd()*m.V.length)];v[2]+=(rnd()-.5)*.04;check('perturbação '+i,A.audit(m,{width:4+rnd()*146}).ok,true);}
 let history=hist.map(h=>{const a=A.audit(h.mesh,{width:h.larg,kind:'mask'});return {id:h.id,ok:a.ok,issues:a.issues,contact:a.contact};});
 let r=K.unfold({V:[[0,0,0],[10,0,0],[0,10,0],[10,10,0]],F:[[0,1,2],[2,1,3]]},{width:10,kind:'mask',paper:'A4',margin:.5});
 check('molde simples aprovado',A.requireLayout(r,N,.15).ok,true);
 let bad=copy(r);bad.pages[0][0].x=-100;let blocked=false;try{A.requireLayout(bad,N,.15)}catch(e){blocked=true}check('molde fora da margem bloqueado',blocked,true);
 return {cases,history,summary:{total:cases.length,passed:cases.filter(c=>c.pass).length,history:history.length,historyClear:history.filter(x=>x.ok).length,historyBlocked:history.filter(x=>!x.ok).length}};
}
const w={};const fs=require('node:fs');new Function('window',fs.readFileSync(require('node:path').join(__dirname,'../dados/mascaras_fixadas_v15.js'),'utf8'))(w);
const r=run(require('../js/mesa_auditoria_v19'),require('../js/mesa_papel_v16'),require('../js/mesa_nesting_v17'),w.MASCARAS_FIXADAS_V15);console.log(JSON.stringify(r,null,2));if(r.summary.passed!==r.summary.total)process.exitCode=1;
