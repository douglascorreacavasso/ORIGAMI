const result=(function(load){const D=load('mesa_mascaras_3d_v1'),K=load('mesa_papel_v17'),N=load('mesa_nesting_v17');let passed=0;const cases={};function test(name,fn){fn();passed++;cases[name]='pass';}function ok(x){if(!x)throw Error('assertion failed');}function reject(fn){let threw=false;try{fn();}catch(e){threw=true;}ok(threw);}
const m={V:[[0,0,0],[2,0,0],[2,2,0],[0,2,0]],F:[[0,1,2],[0,2,3]]};
test('interior edge conforming',()=>{let n=D.splitEdge(m,0,2);ok(n.F.length===4&&n.V.length===5&&JSON.stringify(n.V[4])==='[1,1,0]'&&m.F.length===2);});
test('boundary edge',()=>ok(D.splitEdge(m,0,1).F.length===3));
test('reject invalid edge',()=>reject(()=>D.splitEdge(m,1,3)));
test('reject repeated vertex',()=>reject(()=>D.checkInput({V:m.V,F:[[0,0,2]]})));
test('reject empty mesh',()=>reject(()=>D.checkInput({V:[],F:[]})));
test('orphan excluded from scale',()=>{let p={V:[...m.V,[999,0,0]],F:m.F};ok(D.prepare(p,'mask',22).V.length===4&&p.V.length===5);});
test('zero width rejected',()=>reject(()=>D.prepare({V:[[0,0,0],[0,1,0],[0,0,1]],F:[[0,1,2]]},'mask',22)));
test('flat surface static audit',()=>{let a=D.audit(m,'mask',22);ok(a.contact.ok&&a.dimensionsCm[0]===22);});
test('collision budget inconclusive',()=>{let a=D.audit(D.splitEdge(m,0,2),'mask',22,{maxPairs:1});ok(!a.contact.ok&&a.contact.budgetExceeded);});
test('overlapping layout rejected',()=>{let r={W:21,H:29.7,margin:.5,maxError:0,pieces:[0,1].map(i=>({i,polys:[[[0,0],[2,0],[0,2]]],tabs:[]})),pages:[[{i:0,x:1,y:1},{i:1,x:1,y:1}]]};reject(()=>D.verifyPrint(r,.15));});
test('valid layout and requested gap',()=>{let r={W:21,H:29.7,margin:.5,maxError:0,pieces:[0,1].map(i=>({i,polys:[[[0,0],[2,0],[0,2]]],tabs:[]})),pages:[[{i:0,x:1,y:1},{i:1,x:4,y:1}]]};ok(D.verifyPrint(r,.15).ok);r.pages[0][1].x=3.05;reject(()=>D.verifyPrint(r,.15));});
test('metric unfold A4 A3 Letter',()=>{for(const paper of ['A4','A3','Carta']){let r=K.unfold(D.prepare(m,'mask',12),{kind:'mask',width:12,paper,margin:.5,gap:.15});ok(D.verifyPrint(r,.15).ok&&r.maxError<1e-6);}});
let stress=0;test('1000 independent scaled edge edits',()=>{for(let i=1;i<=1000;i++){let s=.25+i/100,p={V:m.V.map(v=>v.map(x=>x*s)),F:m.F};let out=D.splitEdge(p,0,i%2?1:2);ok(K.validate(out,'mask').ok&&p.V.length===4);stress++;}});
return {passed,cases,stress,scope:'synthetic fixtures, real ORIGAMI JS modules; not browser or external engines'};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));
