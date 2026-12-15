const result=(function(load){const M=load('mesa_mascaras_3d_espelho');const rows={};function ok(x){if(!x)throw Error('assertion');}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[-2,0,0],[-1,1,0],[-1,0,1],[2,0,0],[1,1.02,0],[1,0,1.02],[0,3,0],[0,4,0],[0,3,1]],F:[[0,1,2],[3,5,4],[6,7,8]]};
test('unique reciprocal pairs and protected center',()=>{let a=M.match(m,4);ok(a.pairs.length===3&&a.central.length===3&&a.protected.includes(0)&&a.protected.includes(3));});
test('corrects opposite side without creating vertices or faces',()=>{let a=M.correct(m,4);ok(a.mesh&&a.errorAfter<a.errorBefore&&a.mesh.V.length===m.V.length&&JSON.stringify(a.mesh.F)===JSON.stringify(m.F));});
test('source and center exact',()=>{let a=M.correct(m,4);ok([0,1,2,3,6,7,8].every(i=>JSON.stringify(a.mesh.V[i])===JSON.stringify(m.V[i])));});
test('other direction works',()=>{let a=M.correct(m,4,{side:'right'});ok(a.mesh&&[3,4,5].every(i=>JSON.stringify(a.mesh.V[i])===JSON.stringify(m.V[i])));});
test('locked target respected',()=>{let a=M.correct(m,4,{locked:[4]});ok(a.mesh&&JSON.stringify(a.mesh.V[4])===JSON.stringify(m.V[4]));});
test('all targets locked',()=>ok(!M.correct(m,4,{locked:[4,5]}).mesh));
test('ambiguous duplicate target excluded',()=>{let p={V:[...m.V,[2,0,0],[1,1.02,0],[1,0,1.02]],F:[...m.F,[9,11,10]]};ok(M.match(p,4).pairs.length===0);});
test('matching budget fails closed',()=>ok(!M.correct(m,4,{maxPairs:1}).mesh));
test('geometric limit rejects overcorrection',()=>ok(!M.correct(m,4,{edgeLimit:1e-10}).mesh));
test('no new collision pairs',()=>{let a=M.correct(m,4);ok(a.attempts.filter(t=>t.eligible).every(t=>t.newPairs.length===0));});
test('input unchanged',()=>{let s=JSON.stringify(m);M.correct(m,4);ok(s===JSON.stringify(m));});
let stress=0;test('100 scaled mirror corrections',()=>{for(let i=1;i<=100;i++){let p={V:m.V.map(v=>v.map(x=>x*i/10)),F:m.F},a=M.correct(p,4);ok(a.mesh&&a.errorAfter<a.errorBefore);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));