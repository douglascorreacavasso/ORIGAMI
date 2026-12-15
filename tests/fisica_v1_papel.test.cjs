function run(P){
 let checked=0,failures=[],groups={};
 function check(name,condition){checked++;groups[name]=(groups[name]||0)+1;if(!condition)failures.push(name);}
 const base=[[0,0,0],[1,0,0],[0,1,0]],r=P.triangleRest(base);
 for(let i=0;i<3600;i++){const a=i*Math.PI/1800,c=Math.cos(a),s=Math.sin(a);const p=[[2,3,4],[2+c,3,4+s],[2,4,4]];check('rotacao_translacao',P.inspect(r,p).ok);const stretch=1.001+i/100000;const bad=[[0,0,0],[stretch,0,0],[0,1,0]];const v=P.accept(r,base,bad);check('deformacao_rejeitada',!v.accepted&&v.points===base);}
 const invalid=[[],[[0,0,0],[1,0],[0,1,0]],[[0,0,0],[1,0,NaN],[0,1,0]],[[0,0,0],[1,0,0],[0,1,0],[Infinity,0,0]]];
 for(const p of invalid)check('vertices_invalidos',!P.inspect(r,p).ok);
 for(const e of [[],[{a:0,b:1,rest:Infinity}],[{a:0,b:1,rest:NaN}],[{a:0,b:0,rest:1}],[{a:0,b:7,rest:1}],[null]]){try{check('arestas_invalidas',!P.inspect(e,base).ok)}catch{check('arestas_invalidas',false)}}
 for(const opts of [{tolerance:Infinity,rupture:Infinity},{rupture:Infinity},{tolerance:-1}]){let rejected=false;try{P.inspect(r,base,opts)}catch{rejected=true}check('limites_invalidos',rejected)}
 check('ruptura',P.inspect(r,[[0,0,0],[1.1,0,0],[0,1,0]]).rupture);
 return {checked,failures:failures.length,failedGroups:[...new Set(failures)],groups};
}
const result=run(require('../js/papel_v03.js'));console.log(JSON.stringify(result));if(result.failures)process.exitCode=1;
