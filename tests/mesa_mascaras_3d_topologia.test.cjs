const result=(function(load){const T=load('mesa_mascaras_3d_topologia'),D=load('mesa_mascaras_3d_v1');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let yes=false;try{f();}catch(e){yes=true;}ok(yes);}function test(n,f){f();rows[n]='pass';}
const a={V:[[0,0,0],[2,0,0],[2,2,0],[0,2,0]],F:[[0,1,2],[0,2,3]]};const b={V:[...a.V,[0,0,0],[2,2,0]],F:[[0,1,2],[4,5,3]]};
test('connected and boundary loop',()=>{let x=T.diagnose(a);ok(x.components.length===1&&x.boundaryGroups.length===1&&x.boundaryGroups[0].closed);});
test('separate by edges',()=>ok(T.components(b).length===2));
test('extract without changing original',()=>{let x=T.extract(b,T.components(b)[1]);ok(x.V.length===3&&x.F.length===1&&b.V.length===6);});
test('exact welding recovers connection',()=>{let x=T.weldExact(b);ok(x.merged===2&&x.after.components.length===1&&D.audit(x.mesh).contact.ok);});
test('orientation repair',()=>{let m={V:a.V,F:[[0,1,2],[0,3,2]]},x=T.reorient(m);ok(x.flipped===1&&T.diagnose(x.mesh).orientationConflicts===0&&m.F[1][1]===3);});
test('weld degeneracy rejected',()=>reject(()=>T.weldExact({V:[[0,0,0],[0,0,0],[1,0,0]],F:[[0,1,2]]})));
test('weld duplicate face rejected',()=>reject(()=>T.weldExact({V:[...a.V,[0,0,0],[2,0,0],[2,2,0]],F:[[0,1,2],[4,5,6]]})));
test('vertex edit copies input',()=>{let x=T.setVertex(a,0,[0,0,2]);ok(x.V[0][2]===2&&a.V[0][2]===0);});
test('nonfinite coordinate rejected',()=>reject(()=>T.setVertex(a,0,[0,0,Infinity])));
test('nonmanifold reorientation rejected',()=>reject(()=>T.reorient({V:[...a.V,[1,1,1]],F:[[0,1,2],[0,2,3],[0,2,4]]})));
let stress=0;test('1000 disconnected copies repaired',()=>{for(let i=1;i<=1000;i++){let s=i/100,m={V:b.V.map(v=>v.map(x=>x*s)),F:b.F},x=T.weldExact(m);ok(x.after.components.length===1&&m.V.length===6);stress++;}});
return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));