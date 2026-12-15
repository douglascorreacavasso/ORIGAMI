const result=(function(load){const S=load('mesa_mascaras_3d_costuras'),T=load('mesa_mascaras_3d_topologia'),D=load('mesa_mascaras_3d_v1');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let yes=false;try{f();}catch(e){yes=true;}ok(yes);}function test(n,f){f();rows[n]='pass';}
const m={V:[[0,0,0],[2,0,0],[2,2,0],[0,2,0],[0,.01,0],[2,2.01,0]],F:[[0,1,2],[4,5,3]]};
test('candidate in real scale',()=>{let r=S.candidates(m,22,.2);ok(r.total===1&&r.candidates[0].gapCm<.2);});
test('tight tolerance rejects',()=>ok(S.candidates(m,22,.05).total===0));
test('stitch connects and preserves original',()=>{let c=S.candidates(m).candidates[0],r=S.stitch(m,c);ok(r.after.components.length===1&&m.V.length===6&&r.mesh.V.length===4&&D.audit(r.mesh).contact.ok);});
test('invalid candidate rejected',()=>reject(()=>S.stitch(m,{edgeA:[0,1],edgeB:[4,5]})));
test('budget reported',()=>ok(S.candidates(m,22,.2,1).budgetExceeded));
test('no candidate on connected mesh',()=>{let r=S.stitch(m,S.candidates(m).candidates[0]);ok(!S.candidates(r.mesh).total);});
let stress=0;test('500 scaled seam searches',()=>{for(let i=1;i<=500;i++){let s=i/100,a={V:m.V.map(v=>v.map(x=>x*s)),F:m.F};ok(S.candidates(a,22,.2).total===1);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));