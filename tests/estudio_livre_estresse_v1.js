function stress(M,E){
let seed=191215,accepted=0,rejected=0,checks=0,deep=0,rows=[],reasons={};
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let k=0;k<24;k++){
 const w=.5+rand(),h=.5+rand(),z=E.editor(M,{version:1,nome:"Sintético",w,h,passos:[]});
 for(let j=0;j<8;j++){
  const before=z.get(),f=before.states.at(-1),b=M.caixa(f),x=b.x0,y=b.y0,X=b.x1,Y=b.y1,cx=(x+X)/2,cy=(y+Y)/2,mode=j%4;
  const [p,q,mover]=mode===0?[[cx,y],[cx,Y],[X,cy]]:mode===1?[[x,cy],[X,cy],[cx,Y]]:mode===2?[[x,y],[X,Y],[X,y]]:[[X+1,y],[X+1,Y],[X+2,cy]];
  const op={p,q,mover,tipo:rand()<.5?"vale":"montanha",camadas:["todas","cima","baixo"][Math.floor(rand()*3)],vinco:rand()<.25};
  let error=null;try{z.add(op);}catch(e){error=e.message;}
  if(error){rejected++;reasons[error]=(reasons[error]||0)+1;if(z.get()!==before)throw Error("Falha de atomicidade");}
  else{accepted++;const v=z.get();if(v.project.passos.length!==before.project.passos.length+1||v.reports.some(r=>Math.abs(r.area-w*h)>1e-7))throw Error("Regressão de área ou estado");}
  checks++;deep=Math.max(deep,z.get().project.passos.length);
  rows.push({case:k,step:j,w,h,prior:before.project.passos,operation:op,outcome:error?"rejected":"accepted",reason:error,source:"synthetic_motor"});
 }
}
return {seed:191215,projects:24,attempts:checks,accepted,rejected,maxCommittedDepth:deep,reasons,rows};
}
console.log(JSON.stringify(stress(require('../js/dobra_motor.js'),require('../js/estudio_livre_v1.js')),null,2));
