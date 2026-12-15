'use strict';
function run(A,H,checkAssembly=true){
 const tri=()=>({V:[[0,0,0],[1,0,0],[0,1,0]],F:[[0,1,2]]});
 const tet=()=>({V:[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],F:[[0,2,1],[0,1,3],[1,2,3],[2,0,3]]});
 const invalid=[
 ['empty',m=>m.F=[]],['string index',m=>m.F[0][1]='1'],['sparse point',m=>delete m.V[0][2]],['2D point',m=>m.V[0]=[0,0]],['4D point',m=>m.V[0]=[0,0,0,0]],['NaN point',m=>m.V[0][0]=NaN],['huge cross product',m=>{m.V[1][0]=1e200;m.V[2][1]=1e200;}],['duplicate face',m=>m.F.push([2,1,0])],['repeated index',m=>m.F[0]=[0,0,1]],['out of range',m=>m.F[0][2]=9],['pinched closed fans',m=>{const t=tet();m.V=[...t.V,[-1,0,0],[0,-1,0],[0,0,-1]];m.F=[...t.F,...t.F.map(f=>f.map(i=>i?i+3:0))];}]
 ];
 let accepted=[],exceptions=[];for(const [n,mutate] of invalid){let m=tri();mutate(m);try{if(A.audit(m).ok)accepted.push(n);}catch(e){exceptions.push(n);}}
 let valid=0;for(let i=0;i<500;i++){const m=i%2?tet():tri();m.V=m.V.map(p=>p.map((v,k)=>v*(i+1)/10+k));if(!A.audit(m).ok)throw Error('valid '+i);let q=A.refine(m,1);if(!A.audit(q).ok)throw Error('refine '+i);valid+=2;}
 const historical=H.map(h=>({id:h.id,...A.audit(h.mesh)}));
 let assembly=null;if(checkAssembly){let p={pecas:[{faces:[0]},{faces:[1,2]}],abas:[]},base=[{alvo:1},{alvo:0}];let o=A.assemblyOrder(p,base);if(o.order.length!==2||new Set(o.order).size!==2||o.order.some(i=>i<0||i>1))throw Error('assembly start');assembly=o.order;}
 let repair=null;try{let m=tri();m.F[0][1]='1';let prev=JSON.stringify(m),r=A.repairTopology(m);repair={ok:r.audit.ok,unchanged:prev===JSON.stringify(m),changed:r.changed};}catch(e){repair={exception:true};}
 return {invalid:invalid.length,accepted,exceptions,valid,historical,assembly,repair};
}
module.exports=run;
if(typeof require==='function'&&require.main===module){const fs=require('fs'),H=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../dados/mascaras_fixadas_v15.js'),'utf8').replace(/^window\.MASCARAS_FIXADAS_V15=/,'').trim().replace(/;$/,''));let r=run(require('../js/origami_v02'),H);console.log(JSON.stringify(r,null,2));if(r.accepted.length||r.exceptions.length||r.repair.ok||!r.repair.unchanged)process.exitCode=1;}
