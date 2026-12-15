const result=(function(load){const Q=load('mesa_mascaras_3d_componentes');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let yes=false;try{f();}catch(e){yes=true;}ok(yes);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[1,0,0],[1,1,0],[1.2,0,0],[2.2,0,0],[1.2,1,0]],F:[[0,1,2],[3,4,5]]};
test('two separated components inspected',()=>{let r=Q.inspect(m,22);ok(r.parts.length===2&&r.parts.every(p=>p.valid)&&r.contact.ok&&Math.abs(r.parts[0].dimensionsCm[0]-10)<1e-8);});
test('bridge preserves original vertices',()=>{let r=Q.bridge(m,[1,2],[5,3],22,3);ok(r.mesh&&r.after===1&&r.mesh.F.length===4&&JSON.stringify(r.mesh.V)===JSON.stringify(m.V)&&m.F.length===2);});
test('bridge edge order independent',()=>ok(Q.bridge(m,[2,1],[3,5],22,3).mesh));
test('reject excessive gap',()=>reject(()=>Q.bridge(m,[1,2],[5,3],22,1)));
test('reject same component',()=>reject(()=>Q.bridge(m,[0,1],[1,2])));
test('ignore orphan in physical scale',()=>ok(Q.scale({...m,V:[...m.V,[500,0,0]]},22)===10));
test('cross-component contact detected',()=>{let p={V:[[0,0,0],[2,0,0],[0,2,0],[.2,.2,0],[1,.2,0],[.2,1,0]],F:[[0,1,2],[3,4,5]]};let r=Q.inspect(p,22);ok(!r.contact.ok&&r.examples.some(e=>e.betweenComponents));});
test('bridge fails closed with intersection',()=>{let p={V:[...m.V,[1.05,.1,-1],[1.15,.1,1],[1.1,.8,0]],F:[...m.F,[6,7,8]]};let r=Q.bridge(p,[1,2],[5,3],22,3);ok(!r.mesh);});
test('bridge fails closed on budget',()=>ok(!Q.bridge(m,[1,2],[5,3],22,3,{maxPairs:1}).mesh));
let stress=0;test('500 scale invariant bridge trials',()=>{for(let i=1;i<=500;i++){let s=i/100,p={V:m.V.map(v=>v.map(x=>x*s)),F:m.F};let r=Q.bridge(p,[1,2],[5,3],22,3);ok(r.mesh&&r.contact.ok);stress++;}});
return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));