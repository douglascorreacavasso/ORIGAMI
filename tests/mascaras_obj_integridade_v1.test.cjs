'use strict';
function run(A,historical){
 const mesh={V:[[0,0,0],[1,0,0],[0,1,0]],F:[[0,1,2]]};
 const copy=x=>JSON.parse(JSON.stringify(x));
 const obj=(points,ids)=>points.map(p=>'v '+p.join(' ')).join('\n')+'\nf '+ids.join(' ')+'\n';
 const ngon=n=>Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n),0]);
 const bad=[
 ['pentagram',()=>A.parseOBJ(obj(ngon(5),[1,3,5,2,4]))],
 ['heptagram',()=>A.parseOBJ(obj(ngon(7),[1,3,5,7,2,4,6]))],
 ['overflow geometry',()=>A.parseOBJ(obj([[0,0,0],[1e200,0,0],[0,1e200,0]],[1,2,3]))],
 ['concave polygon',()=>A.parseOBJ(obj([[0,0,0],[2,0,0],[1,.5,0],[2,2,0],[0,2,0]],[1,2,3,4]))],
 ['crossed quad',()=>A.parseOBJ(obj([[0,0,0],[1,1,0],[0,1,0],[1,0,0]],[1,2,3,4]))],
 ['nonplanar',()=>A.parseOBJ(obj([[0,0,0],[1,0,0],[1,1,1],[0,1,0]],[1,2,3,4]))],
 ['NaN coordinate',()=>{let m=copy(mesh);m.V[0][0]=NaN;return A.check(m,'mask');}],
 ['infinite coordinate',()=>{let m=copy(mesh);m.V[0][0]=Infinity;return A.check(m,'mask');}],
 ['null coordinate',()=>{let m=copy(mesh);m.V[0][0]=null;return A.check(m,'mask');}],
 ['sparse coordinate',()=>{let m=copy(mesh);delete m.V[0][0];return A.check(m,'mask');}],
 ['overflow cross product',()=>A.check({V:[[0,0,0],[1e200,0,0],[0,1e200,0]],F:[[0,1,2]]},'mask')],
 ['empty geometry',()=>A.check({V:[],F:[]},'object')],
 ['out-of-range index',()=>A.check({V:mesh.V,F:[[0,1,8]]},'mask')],
 ['quad passed to triangle audit',()=>A.check({V:[...mesh.V,[0,0,1]],F:[[0,1,2,3]]},'mask')],
 ['duplicate indices',()=>A.check({V:mesh.V,F:[[0,0,1]]},'mask')],
 ['pinched closed connected surface',()=>{const V=[[0,0,0],[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]];const F=[[0,1,2],[0,3,4],[2,1,5],[4,3,6],[2,5,6],[5,4,6],[1,0,2]];return A.check({V,F},'object');}]
 ];
 let accepted=[];for(const [name,f] of bad){try{const r=f();if(r&&r.ok!==false)accepted.push(name);}catch(e){}}
 let valid=0;for(let n=3;n<=18;n++)for(let i=0;i<32;i++){const p=ngon(n).map(([x,y,z])=>[x*(i+1),y*(i+1),z]);let ids=p.map((_,j)=>j+1);if(i%2)ids.reverse();ids=ids.slice(i%n).concat(ids.slice(0,i%n));const m=A.parseOBJ(obj(p,ids));if(m.F.length!==n-2||!A.check(m,'mask').ok)throw Error('convex regression '+n+' '+i);valid++;}
 const negative=A.parseOBJ('v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3/-1 -2/-1 -1/-1');if(!A.check(negative,'mask').ok)throw Error('negative index regression');valid++;
 const history=historical.map(h=>{let a=A.check(h.mesh,'mask');return {id:h.id,ok:a.ok,issues:a.issues,nonManifoldVertices:a.nonManifoldVertices??null};});
 return {invalid:bad.length,accepted,valid,history};
}
module.exports=run;
if(typeof require==='function'&&require.main===module){const fs=require('fs'),h=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../dados/mascaras_fixadas_v15.js'),'utf8').replace(/^window\.MASCARAS_FIXADAS_V15=/,'').trim().replace(/;$/,''));let r=run(require('../js/mascaras_superficie_v14'),h);console.log(JSON.stringify(r,null,2));if(r.accepted.length)process.exitCode=1;}
