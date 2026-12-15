/* Rodada 7: busca híbrida incremental, limites cumulativos em relação ao original. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,D=node?require('./mesa_mascaras_3d_v1'):root.mesaMascaras3DV1,T=node?require('./mesa_mascaras_3d_topologia'):root.mesaMascaras3DTopology,J=node?require('./mesa_mascaras_3d_reparo'):root.mesaMascaras3DRepair,L=node?require('./mesa_mascaras_3d_local'):root.mesaMascaras3DLocal;
function search(m,width=22,thicknessMm=.1,maxShiftCm=.3,opts={}){
D.checkInput(m);const steps=opts.steps??3,rankLimit=opts.rankLimit??2,locked=opts.locked??[],edgeLimit=opts.edgeLimit??.02,maxPairs=opts.maxPairs??200000,maxTrials=opts.maxTrials??192;
if(!Number.isInteger(steps)||steps<1||steps>5||!Number.isInteger(rankLimit)||rankLimit<1||rankLimit>3||!Number.isInteger(maxTrials)||maxTrials<1||maxTrials>500||!Number.isFinite(maxShiftCm)||maxShiftCm<=0||maxShiftCm>1||!Number.isFinite(edgeLimit)||edgeLimit<=0||edgeLimit>.1||!Array.isArray(locked)||locked.some(i=>!Number.isInteger(i)||!m.V[i]))throw Error('Limites da busca híbrida inválidos');
const base=J.pairAudit(m,width,thicknessMm,maxPairs),attempts=[],history=[];if(base.budgetExceeded||base.uncertain.length||base.ok)return {mesh:null,base,attempts,history,reason:base.ok?'Sem pares bloqueados':'Auditoria inicial inconclusiva'};
const groups=T.components(m),owner=[];groups.forEach((g,i)=>g.forEach(f=>owner[f]=i+1));const protectedSet=new Set(locked),groupNodes=groups.map(g=>new Set(g.flatMap(f=>m.F[f])));let current=m,audit=base,exhausted=false;
for(let step=1;step<=steps&&!audit.ok;step++){const allowed=new Set(audit.blocked),scores=Array(groups.length+1).fill(0);for(const p of audit.blocked){const [a,b]=p.split(':').map(Number);if(owner[a]!==owner[b]){scores[owner[a]]++;scores[owner[b]]++;}}
const choices=[];for(const {i} of scores.map((n,i)=>({n,i})).filter(x=>x.i&&x.n&&!Array.from(groupNodes[x.i-1]).some(v=>protectedSet.has(v))).sort((a,b)=>b.n-a.n||a.i-b.i).slice(0,rankLimit))choices.push({type:'rigid',component:i});
for(const {face} of L.rankFaces(current,audit).slice(0,rankLimit))for(const rings of [0,1])choices.push({type:'local',face,rings});
let best=null;
outer:for(const choice of choices)for(const frac of [.25,.5,.75,1])for(const sign of [-1,1]){if(attempts.length>=maxTrials){exhausted=true;break outer;}const deltaCm=frac*sign*maxShiftCm,row={step,...choice,deltaCm,eligible:false};attempts.push(row);try{const candidate=choice.type==='rigid'?J.translate(current,choice.component,deltaCm,width):L.propose(current,choice.face,width,deltaCm,choice.rings,locked).mesh;
const d=L.distortion(m,candidate,width);row.distortion=d;
if(!d.valid||d.maxShiftCm>maxShiftCm+1e-9||d.maxEdgeChange>edgeLimit||d.maxAreaChange>.04||d.minNormalCos<Math.cos(Math.PI/12)||locked.some(i=>candidate.V[i].some((v,k)=>v!==m.V[i][k]))){row.reason='limite cumulativo';continue;}
const a=J.pairAudit(candidate,width,thicknessMm,maxPairs),newPairs=a.blocked.filter(p=>!allowed.has(p));Object.assign(row,{remaining:a.blocked.length,newPairs,budgetExceeded:a.budgetExceeded,uncertain:a.uncertain.length});if(a.budgetExceeded||a.uncertain.length||newPairs.length||a.blocked.length>=audit.blocked.length){row.reason='sem melhora segura';continue;}row.eligible=true;
if(!best||a.blocked.length<best.audit.blocked.length||a.blocked.length===best.audit.blocked.length&&(d.maxEdgeChange<best.row.distortion.maxEdgeChange||d.maxEdgeChange===best.row.distortion.maxEdgeChange&&d.maxShiftCm<best.row.distortion.maxShiftCm))best={candidate,audit:a,row};
}catch(e){row.reason=e.message;}}
if(!best)break;current=best.candidate;audit=best.audit;history.push({...best.row});if(exhausted)break;}
return history.length?{mesh:current,base,after:audit,history,attempts,exhausted,distortion:L.distortion(m,current,width),scope:'Busca gulosa de poses finais; limites cumulativos; sem certificação anatômica, dinâmica ou física.'}:{mesh:null,base,history,attempts,exhausted,reason:'Nenhuma melhora dentro dos limites cumulativos'};
}
const api={search};if(node)module.exports=api;else root.mesaMascaras3DHybrid=api;
})(typeof window!=='undefined'?window:globalThis);
