'use strict';
function run(K){
 const m=(z=0,split=false)=>({V:[[0,0,0],[1,0,0],[0,1,0],[0,0,z],[1,0,z],[0,1,z]],F:[[0,1,2],[3,4,5]],grupos:split?[{de:0,ate:1},{de:1,ate:2}]:[{de:0,ate:2}]});
 const check=(b,n)=>{if(!b)throw Error(n);};let tests=0;
 for(let i=0;i<300;i++){const gap=.001,z=.01+i*.001;check(K.inspect(m(z),{gap}).total===0,'separated');check(K.inspect(m(gap/2),{gap}).counts.sameGroupNonincident===1,'proximity');check(K.inspect(m(0,true),{gap}).counts.betweenGroups===1,'separate modules');tests+=3;}
 let crease={V:[[0,0,0],[1,0,0],[0,1,0],[0,-1,0]],F:[[0,1,2],[1,0,3]],grupos:[{de:0,ate:2}]};check(K.inspect(crease).total===0,'shared legal edge');tests++;
 let crossing={V:[[0,0,0],[2,0,0],[0,2,0],[.5,.5,-1],[.5,.5,1],[1,.5,0]],F:[[0,1,2],[3,4,5]],grupos:[{de:0,ate:2}]};check(K.inspect(crossing).counts.sameGroupNonincident===1,'crossing');tests++;
 let coincident=m(0);coincident.V.push([0,0,0],[1,0,0],[0,1,0]);coincident.F.push([6,7,8]);coincident.grupos[0].ate=3;check(K.inspect(coincident,{maxPairs:1}).status==='inconclusive','budget');tests++;
 let unknown=m(0);delete unknown.grupos;check(K.inspect(unknown).counts.unknownGroup===1,'unknown group');tests++;
 let invalid=m();invalid.V[0][0]=NaN;check(K.inspect(invalid).status==='invalid_mesh','bad point');tests++;
 for(const opts of [{gap:NaN},{gap:-1},{maxPairs:Infinity},{maxPairs:0}]){let thrown=false;try{K.inspect(m(),opts);}catch(e){thrown=true;}check(thrown,'invalid opts');tests++;}
 return tests;
}
module.exports=run;
if(typeof require==='function'&&require.main===module)console.log('Verificações aprovadas:',run(require('../js/mascaras_contato_v1')));
