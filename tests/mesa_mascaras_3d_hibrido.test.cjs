const result=(function(load){const H=load('mesa_mascaras_3d_hibrido'),J=load('mesa_mascaras_3d_reparo');const rows={};function ok(x){if(!x)throw Error('assertion');}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[2,0,0],[0,2,0],[.2,.2,0],[.6,.2,0],[.2,.6,0],[3,0,0],[5,0,0],[3,2,0],[3.2,.2,0],[3.6,.2,0],[3.2,.6,0]],F:[[0,1,2],[3,4,5],[6,7,8],[9,10,11]]};
test('two independent conflicts require successive steps',()=>{let r=H.search(m,22,.1,.3);ok(r.mesh&&r.history.length===2&&r.after.ok&&r.base.blocked.length===2);});
test('one step still reports residual',()=>{let r=H.search(m,22,.1,.3,{steps:1});ok(r.mesh&&r.after.blocked.length===1);});
test('cumulative bounds and immutable input',()=>{let original=JSON.stringify(m),r=H.search(m);ok(r.distortion.maxShiftCm<=.3+1e-9&&r.distortion.maxEdgeChange<=.02&&r.distortion.maxAreaChange<=.04&&JSON.stringify(m)===original&&r.mesh.V.every((p,i)=>p[0]===m.V[i][0]&&p[1]===m.V[i][1]));});
test('protected nodes exact',()=>{let r=H.search(m,22,.1,.3,{locked:[0,1,2,6,7,8]});ok(r.mesh&&r.after.ok&&[0,1,2,6,7,8].every(i=>JSON.stringify(m.V[i])===JSON.stringify(r.mesh.V[i])));});
test('all locked fails closed',()=>ok(!H.search(m,22,.1,.3,{locked:m.V.map((_,i)=>i)}).mesh));
test('no new blocked pairs',()=>{let r=H.search(m);ok(r.history.every(t=>t.newPairs.length===0));});
test('budget stops',()=>ok(!H.search(m,22,.1,.3,{maxPairs:1}).mesh));
test('trial cap explicit',()=>{let r=H.search(m,22,.1,.3,{maxTrials:1});ok(r.exhausted&&r.attempts.length===1);});
test('invalid options rejected',()=>{let y=false;try{H.search(m,22,.1,.3,{steps:0});}catch(e){y=true;}ok(y);});
test('already clear no action',()=>{let p=J.translate(J.translate(m,2,.2),4,.2);ok(!H.search(p).mesh);});
let stress=0;test('100 scaled two-step repairs',()=>{for(let i=1;i<=100;i++){let p={V:m.V.map(v=>v.map(x=>x*i/100)),F:m.F},r=H.search(p);ok(r.after.ok&&r.history.length===2);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));