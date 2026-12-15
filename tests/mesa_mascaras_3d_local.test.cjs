const result=(function(load){const L=load('mesa_mascaras_3d_local'),J=load('mesa_mascaras_3d_reparo');let rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let y=false;try{f();}catch(e){y=true;}ok(y);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[2,0,0],[0,2,0],[2,2,0],[.2,.2,0],[.6,.2,0],[.2,.6,0]],F:[[0,1,2],[1,3,2],[4,5,6]]};
test('falloff across graph',()=>{let w=L.weights(m,0,1);ok(w[0]===1&&w[3]===.5&&w[4]===0);});
test('protected vertex stays fixed',()=>{let p=L.propose(m,0,22,.1,1,[1]);ok(p.mesh.V[1][2]===0&&p.mesh.V[0][2]>0);});
test('local correction removes overlap',()=>{let r=L.search(m,0,22,.1,.1,{rings:0});ok(r.mesh&&r.after.ok&&r.moved===3&&r.distortion.maxEdgeChange<=.02&&m.V[0][2]===0);});
test('preserves topology and XY',()=>{let p=L.propose(m,0,22,.1);ok(JSON.stringify(p.mesh.F)===JSON.stringify(m.F)&&p.mesh.V.every((v,i)=>v[0]===m.V[i][0]&&v[1]===m.V[i][1]));});
test('reject excessive deformation',()=>{let r=L.search(m,0,22,.1,1,{rings:0,edgeLimit:1e-8});ok(!r.mesh&&r.attempts.every(a=>a.reason));});
test('all seeds locked',()=>ok(!L.search(m,0,22,.1,.1,{locked:[0,1,2]}).mesh));
test('reject invalid face',()=>reject(()=>L.weights(m,99)));
test('reject XY change',()=>reject(()=>L.distortion(m,{V:m.V.map((v,i)=>i===0?[1,0,0]:v),F:m.F},22)));
test('rigid shift has zero edge strain',()=>{let d=L.distortion(m,J.translate(m,2,.1,22),22);ok(d.maxEdgeChange<1e-12&&d.maxAreaChange<1e-12);});
test('rank actual blocked faces',()=>{let r=L.rankFaces(m,J.pairAudit(m));ok(r.length===2&&r.some(x=>x.face===2));});
test('budget fails closed',()=>ok(!L.search(m,0,22,.1,.1,{maxPairs:1}).mesh));
let stress=0;test('200 scaled local repairs',()=>{for(let i=1;i<=200;i++){let p={V:m.V.map(v=>v.map(x=>x*i/100)),F:m.F},r=L.search(p,0,22,.1,.1,{rings:0});ok(r.mesh&&r.after.ok);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));