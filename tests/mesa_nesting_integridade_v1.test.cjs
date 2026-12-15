'use strict';
function run(N,K){
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const fixture=()=>({W:21,H:29.7,margin:.5,pieces:[{polys:[[[0,0],[2,0],[0,2]]],tabs:[]}],pages:[[{i:0,x:1,y:1}]]});
 const rejects=(f)=>{try{return !f().ok;}catch(e){return true;}};
 const attacks=[
 ['NaN x',r=>r.pages[0][0].x=NaN],['Infinity y',r=>r.pages[0][0].y=Infinity],
 ['null x',r=>r.pages[0][0].x=null],['string x',r=>r.pages[0][0].x='1'],
 ['missing x',r=>delete r.pages[0][0].x],['NaN W',r=>r.W=NaN],
 ['Infinity H',r=>r.H=Infinity],['negative margin',r=>r.margin=-1],
 ['zero useful area',r=>r.margin=10.5],['NaN vertex',r=>r.pieces[0].polys[0][0][0]=NaN],
 ['null vertex',r=>r.pieces[0].polys[0][0][0]=null],['degenerate',r=>r.pieces[0].polys[0]=[[0,0],[1,1],[2,2]]],
 ['no polys',r=>r.pieces[0].polys=[]],['empty pages',r=>r.pages=[]],
 ['empty page',r=>r.pages.push([])],['duplicate',r=>r.pages[0].push({...r.pages[0][0]})],
 ['bad index',r=>r.pages[0][0].i=9],['outside',r=>r.pages[0][0].x=-1],
 ['missing piece',r=>r.pieces.push({polys:[[[0,0],[2,0],[0,2]]],tabs:[]})],
 ['overlap',r=>{r.pieces.push({polys:[[[0,0],[2,0],[0,2]]],tabs:[]});r.pages[0].push({i:1,x:1.1,y:1.1});}],
 ['invalid tab',r=>r.pieces[0].tabs.push({poly:[[0,0],[0,0],[0,0]]})]
 ];
 let accepted=[];for(const [name,mutate] of attacks){let r=fixture();mutate(r);if(!rejects(()=>N.audit(r,.15)))accepted.push(name);}
 for(const gap of [NaN,Infinity,-1,'0.15',null])if(!rejects(()=>N.audit(fixture(),gap)))accepted.push('gap '+String(gap));
 let valid=0;for(let i=0;i<1000;i++){let r=fixture();r.pages[0][0].x=.5+(i%170)*.1;r.pages[0][0].y=.5+(i%250)*.1;check(N.audit(r,.15).ok,'valid fixture '+i);valid++;}
 const actual=K.unfold(K.base(),{width:15,margin:.5});check(N.audit(actual,.0).ok,'real humanoid baseline');
 return {attacks:attacks.length+5,accepted,valid,real:{pages:actual.pages.length,pieces:actual.pieces.length}};
}
if(typeof module==='object')module.exports=run;
if(typeof require==='function'&&require.main===module){const r=run(require('../js/mesa_nesting_v17'),require('../js/mesa_papel_v16'));console.log(JSON.stringify(r,null,2));if(r.accepted.length)process.exitCode=1;}
