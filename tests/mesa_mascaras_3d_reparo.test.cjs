const result=(function(load){const R=load('mesa_mascaras_3d_reparo'),Q=load('mesa_mascaras_3d_componentes');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let y=false;try{f();}catch(e){y=true;}ok(y);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[2,0,0],[0,2,0],[.2,.2,0],[1,.2,0],[.2,1,0]],F:[[0,1,2],[3,4,5]]};
test('all pair identifiers',()=>{let r=R.pairAudit(m,22,.1);ok(r.blocked.length===1&&r.blocked[0]==='0:1');});
test('rigid candidate resolves overlap',()=>{let a=R.search(m,2,22,.1,.1);ok(a.mesh&&a.removed===1&&a.after.ok&&m.V[3][2]===0&&a.mesh.V.every((v,i)=>v[0]===m.V[i][0]&&v[1]===m.V[i][1]));});
test('minimum successful displacement chosen',()=>ok(Math.abs(R.search(m,2,22,.1,.1).deltaCm)===.025));
test('thickness changes clearance',()=>{let p=R.translate(m,2,.05,22);ok(R.pairAudit(p,22,.1).ok&&!R.pairAudit(p,22,1).ok);});
test('no repair when clear',()=>ok(!R.search(R.translate(m,2,.2,22),2,22).mesh));
test('shared vertex prevents rigid translation',()=>reject(()=>R.translate({V:m.V,F:[[0,1,2],[0,4,5]]},2,.1)));
test('invalid thickness',()=>reject(()=>R.pairAudit(m,22,0)));
test('invalid shift',()=>reject(()=>R.search(m,2,22,.1,2)));
test('preserve fixed component',()=>{let p=R.translate(m,2,.1);ok(JSON.stringify(p.V.slice(0,3))===JSON.stringify(m.V.slice(0,3)));});
test('reject new contact pairs',()=>{let p={V:[...m.V,[.2,.2,.1/11],[1,.2,.1/11],[.2,1,.1/11],[.2,.2,-.1/11],[1,.2,-.1/11],[.2,1,-.1/11]],F:[...m.F,[6,7,8],[9,10,11]]},a=R.search(p,2,22,.5,.1);ok(!a.mesh&&a.attempts.some(x=>x.newPairs.length));});
test('budget fails closed',()=>{let p={V:[...m.V,[.3,.3,0],[.9,.3,0],[.3,.9,0]],F:[...m.F,[6,7,8]]};ok(R.pairAudit(p,22,.1,1).budgetExceeded&&!R.search(p,2,22,.1,.1,{maxPairs:1}).mesh);});
let stress=0;test('300 rigid repairs across scales',()=>{for(let i=1;i<=300;i++){let p={V:m.V.map(v=>v.map(x=>x*i/100)),F:m.F};let a=R.search(p,2,22,.1,.1);ok(a.mesh&&a.after.ok);stress++;}});
return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));