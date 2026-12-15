function test(M,E){
 const initial={version:1,nome:"Teste",w:1,h:1,passos:[]},s={p:[.5,0],q:[.5,1],mover:[.9,.5],tipo:"vale",camadas:"todas",vinco:false};
 let checks=0;const assert=(x,label)=>{checks++;if(!x)throw Error(label);};
 const ed=E.editor(M,initial);ed.add(s);assert(ed.get().states.length===2,"adicionar");
 const saved=JSON.stringify(ed.get().project);ed.undo();assert(ed.get().project.passos.length===0,"undo");ed.redo();assert(JSON.stringify(ed.get().project)===saved,"redo");
 ed.edit(0,{...s,vinco:true});assert(ed.get().project.passos[0].vinco,"editar");ed.remove(0);assert(ed.get().project.passos.length===0,"remover");
 const t=E.transform(s,0,0,90,false);assert(Math.abs(t.p[1]-t.q[1])<1e-9,"rotacionar");
 const bad=[{...s,q:s.p},{...s,mover:s.p},{...s,tipo:"x"},{...s,p:[NaN,0]},{...s,q:[.5,Infinity]},{...s,p:[3,0],q:[3,1],mover:[4,0]}];
 for(const b of bad){let rejected=false;try{ed.add(b);}catch(_){rejected=true;}assert(rejected,"entrada inválida");assert(ed.get().project.passos.length===0,"atomicidade");}
 for(const p of [{...initial,w:0},{...initial,passos:Array(33).fill(s)},{...initial,version:2},{...initial,nome:""}]){let rejected=false;try{ed.commit(p);}catch(_){rejected=true;}assert(rejected,"importação inválida");}
 let seed=1901;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const stats={tentativas:0,aceitas:0,rejeitadas:0,amostras:[]};
 for(let k=0;k<120;k++){
  const x=.05+.9*rnd(),a={...s,p:[x,0],q:[x,1],mover:[Math.min(1,x+.03),.5],tipo:k%2?"vale":"montanha",vinco:k%3===0};
  const b={...s,p:[0,.5],q:[1,.5],mover:[.5,.8],camadas:["todas","cima","baixo"][k%3],vinco:k%5===0};
  const z=E.editor(M,initial);
  for(const op of [a,b]){stats.tentativas++;const before=JSON.stringify(z.get().project);try{z.add(op);stats.aceitas++;assert(z.get().reports.every(r=>Math.abs(r.area-1)<1e-7),"área");}catch(err){stats.rejeitadas++;assert(JSON.stringify(z.get().project)===before,"rollback");if(stats.amostras.length<10)stats.amostras.push({passos:JSON.parse(before).passos,operacao:op,motivo:err.message});}}
 }
 assert(stats.aceitas>0,"operações úteis");
 return {...stats,assertions:checks,seed:1901};
}
console.log(JSON.stringify(test(require('../js/dobra_motor.js'),require('../js/estudio_livre_v1.js')),null,2));
