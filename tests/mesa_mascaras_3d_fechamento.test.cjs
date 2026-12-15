const result=(function(load){const C=load('mesa_mascaras_3d_fechamento'),T=load('mesa_mascaras_3d_topologia'),R=load('mesa_mascaras_3d_revisao');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let y=false;try{f();}catch(e){y=true;}ok(y);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[2,0,0],[2,2,0],[0,2,0],[1,1,-2]],F:[[0,4,1],[1,4,2],[2,4,3],[3,4,0]]},opts={kind:'object',role:'fechamento_tecnico'};
test('planar closure preserves all existing vertices and faces',()=>{let r=C.close(m,1,4,opts);ok(r.mesh&&r.addedFaces===2&&T.diagnose(r.mesh).boundaryEdges===0&&JSON.stringify(r.mesh.V)===JSON.stringify(m.V)&&JSON.stringify(r.mesh.F.slice(0,4))===JSON.stringify(m.F));});
test('convex snout adds tip with correct orientation',()=>{let r=C.close(m,1,4,{kind:'object',role:'focinho',heightCm:.4});ok(r.mesh&&r.addedVertices===1&&r.addedFaces===4&&T.diagnose(r.mesh).orientationConflicts===0&&r.mesh.V[5][2]>.19);});
test('functional roles cannot be closed',()=>reject(()=>C.close(m,1,4,{role:'olho',kind:'object'})));
test('last mask opening protected',()=>reject(()=>C.close(m,1,4,{role:'focinho'})));
test('large contour rejected',()=>reject(()=>C.close(m,1,4,{...opts,maxDiameterCm:1})));
test('nonplanarity rejected',()=>reject(()=>C.close({V:m.V.map((p,i)=>i===2?[2,2,1]:p),F:m.F},1,4,{...opts,planarityCm:.01})));
test('concave planar ear clipping',()=>{let p=[[0,0],[2,0],[2,2],[1,1],[0,2]],f=C.ears(p);ok(f.length===3&&f.flat().every(i=>i>=0&&i<5));});
test('collision with new closure is blocked',()=>{let p={V:[...m.V,[.7,.7,0],[1.3,.7,0],[.7,1.3,0]],F:[...m.F,[5,6,7]]},r=C.close(p,1,4,opts);ok(!r.mesh&&r.newPairs.length>0);});
test('budget fails closed',()=>reject(()=>C.close(m,1,4,{...opts,maxPairs:1})));
test('one contour closure preserves other opening',()=>{let p={V:[...m.V,[4,0,0],[5,0,0],[4,1,0]],F:[...m.F,[5,6,7]]};let r=C.close(p,1,6,{role:'fechamento_tecnico'});ok(r.mesh&&R.openings(r.mesh,6).length===1);});
let stress=0;test('100 scaled closures',()=>{for(let i=1;i<=100;i++){let p={V:m.V.map(v=>v.map(x=>x*i/10)),F:m.F},r=C.close(p,1,4,opts);ok(r.mesh&&r.audit.ok);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));