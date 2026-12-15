const result=(function(load){const M=load('mesa_mascaras_3d_regioes');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let b=false;try{f();}catch(e){b=true;}ok(b);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const A=[[-3,0,0],[-1,0,0],[-1,2,0],[-3,2,0]],B=[[3,0,0],[2,0,0],[1,0,0],[1,2,0],[3,2,0]],m={V:[...A,...B],F:[[0,1,2],[0,2,3],[4,5,8],[5,6,7],[5,7,8]]};
test('arc length sampling invariant to subdivision',()=>{const r=M.compare(M.sample(A),M.sample(B),0);ok(r.rmsCm<1e-10);});
test('opposite winding and cyclic start supported',()=>ok(M.compare(M.sample(A),M.sample(B.slice().reverse()),0).rmsCm<1e-10));
test('different tessellation matched',()=>{const r=M.match(m,6);ok(r.pairs.length===1&&r.unmatched===0&&r.pairs[0].rmsCm<1e-10);});
test('central crossing contour excluded',()=>{let p={V:[[-2,0,0],[2,0,0],[0,2,0]],F:[[0,1,2]]},r=M.match(p,4);ok(r.regions[0].side==='central_or_crossing'&&r.pairs.length===0);});
test('ambiguous equal candidates rejected',()=>{let p={V:[...m.V,...B],F:[...m.F,[9,10,13],[10,11,12],[10,12,13]]};ok(M.match(p,6).pairs.length===0);});
test('large vertical offset rejected',()=>{let p={V:m.V.map((v,i)=>i>=4?[v[0],v[1]+1,v[2]]:v),F:m.F};ok(M.match(p,6).pairs.length===0);});
test('manual anatomical labels protect nodes',()=>{let r=M.match(m,6),a=M.mark(r,[{id:1,role:'olho'},{id:2,role:'orelha'}]);ok(a.protectedNodes.length===9&&a.labels.every(x=>x.origin==='manual'));});
test('technical label does not claim protection',()=>ok(M.mark(M.match(m,6),[{id:1,role:'tecnico'}]).protectedNodes.length===0));
test('invalid or duplicate labels rejected',()=>{let r=M.match(m,6);reject(()=>M.mark(r,[{id:1,role:'olho'},{id:1,role:'boca'}]));reject(()=>M.mark(r,[{id:99,role:'olho'}]));});
test('degenerate contour rejected',()=>reject(()=>M.sample([[0,0,0],[0,0,0],[1,1,0]])));
test('budget explicit',()=>{let p={V:[...m.V,...B],F:[...m.F,[9,10,13],[10,11,12],[10,12,13]]};ok(M.match(p,6,{maxPairs:1}).budgetExceeded);});
let stress=0;test('100 scaled region comparisons',()=>{for(let i=1;i<=100;i++){let p={V:m.V.map(v=>v.map(x=>x*i/10)),F:m.F};ok(M.match(p,6).pairs.length===1);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));