const result=(function(load){const R=load('mesa_mascaras_3d_revisao');const rows={};function ok(x){if(!x)throw Error('assertion');}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const a=[[0,0,0],[2,0,0],[0,2,0]],b=[[.5,.2,-1],[.5,.2,1],[.5,1.2,0]],c=[[.2,.2,0],[1,.2,0],[.2,1,0]],d=[[0,0,0],[2,0,0],[0,-2,0]],m={V:[[-1,0,0],[1,0,0],[1,2,0],[-1,2,0]],F:[[0,1,2],[0,2,3]]};
test('transverse crossing',()=>ok(R.classify(a,b).type==='transverse_crossing'));
test('coplanar area',()=>{let x=R.classify(a,c);ok(x.type==='coplanar_overlap'&&Math.abs(x.overlapCm2-.32)<1e-8);});
test('shared edge not classified as overlap',()=>ok(R.classify(a,d).type==='contact_or_proximity_unresolved'));
test('near parallel not confirmed',()=>ok(R.classify(a,c.map(p=>[p[0],p[1],.0001])).type==='contact_or_proximity_unresolved'));
test('degenerate inconclusive',()=>ok(R.classify(a,[[0,0,0],[1,0,0],[2,0,0]]).type==='inconclusive_degenerate'));
test('crossing symmetric in order',()=>ok(R.classify(b,a).type==='transverse_crossing'));
test('closed boundary perimeter',()=>{let x=R.openings(m,20);ok(x.length===1&&x[0].closed&&x[0].nodes.length===4&&x[0].perimeterCm===80);});
test('exact vertex symmetry',()=>{let x=R.symmetry(m,20);ok(x.matched===4&&x.maxErrorCm===0);});
test('asymmetry and orphan ignored',()=>{let x=R.symmetry({V:[[-1,0,0],[1,0,0],[1,3,0],[-1,2,0],[900,0,0]],F:m.F},20);ok(x.matched===2&&x.vertices===4&&x.maxErrorCm===10);});
test('symmetry budget',()=>ok(R.symmetry(m,20,null,.15,1).budgetExceeded));
test('actual contact engine examples classified',()=>{let p={V:[...a,...c],F:[[0,1,2],[3,4,5]]},r=R.analyze(p,22);ok(r.classificationCounts.coplanar_overlap===1&&!r.contact.ok);});
let stress=0;test('500 translated and scaled crossing/overlap checks',()=>{for(let i=1;i<=500;i++){let f=t=>t.map(p=>p.map((v,j)=>v*(i/100)+j*2));ok(R.classify(f(a),f(b)).type==='transverse_crossing'&&R.classify(f(a),f(c)).type==='coplanar_overlap');stress++;}});
return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));