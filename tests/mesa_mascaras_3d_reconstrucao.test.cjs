const result=(function(load){const X=load('mesa_mascaras_3d_reconstrucao'),T=load('mesa_mascaras_3d_topologia');const rows={};function ok(v){if(!v)throw Error('assertion');}function reject(f){let b=false;try{f();}catch(e){b=true;}ok(b);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[-1,0,0],[-2,1,0],[-3,0,0],[1,0,0],[2,1,0],[3,0,0],[2,2,0]],F:[[0,1,2],[3,4,6],[4,5,6]]},opts={kind:'object',confirmTechnical:true};
test('missing opposite face found',()=>{let r=X.scan(m,6);ok(r.candidates.length===1&&r.candidates[0].sourceFace===0&&r.candidates[0].borders===2);});
test('reconstruct without new nodes',()=>{let r=X.apply(m,0,6,opts);ok(r.mesh&&r.mesh.F.length===4&&JSON.stringify(r.mesh.V)===JSON.stringify(m.V)&&T.diagnose(r.mesh).boundaryEdges===T.diagnose(m).boundaryEdges-1);});
test('does not duplicate existing face',()=>{let r=X.apply(m,0,6,opts);ok(X.scan(r.mesh,6).candidates.length===0);});
test('explicit confirmation required',()=>reject(()=>X.apply(m,0,6)));
test('protected nodes block reconstruction',()=>{ok(X.scan(m,6,{locked:[4]}).candidates.length===0);reject(()=>X.apply(m,0,6,{...opts,locked:[4]}));});
test('wrong orientation rejected',()=>ok(X.scan({V:m.V,F:[m.F[0],m.F[1].slice().reverse(),m.F[2].slice().reverse()]},6).candidates.length===0));
test('ambiguous reflected vertex rejected',()=>{let p={V:[...m.V,[2,1,0],[2,1,2],[2,2,2]],F:[...m.F,[7,8,9]]};ok(X.scan(p,6).candidates.length===0);});
test('budget fails closed',()=>{ok(X.scan(m,6,{maxPairs:1}).budgetExceeded);reject(()=>X.apply(m,0,6,{...opts,maxPairs:1}));});
test('input stays exact',()=>{let s=JSON.stringify(m);X.apply(m,0,6,opts);ok(s===JSON.stringify(m));});
test('new contact rejects candidate',()=>{let p={V:[...m.V,[1.8,.2,0],[2.2,.2,0],[2,.6,0]],F:[...m.F,[7,8,9]]};let r=X.apply(p,0,6,opts);ok(!r.mesh&&r.newPairs.length>0);});
let stress=0;test('100 scaled missing faces',()=>{for(let i=1;i<=100;i++){let p={V:m.V.map(v=>v.map(x=>x*i/10)),F:m.F},r=X.apply(p,0,6,opts);ok(r.mesh&&r.audit.ok);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));