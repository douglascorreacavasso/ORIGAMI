'use strict';
// Read-only queue planning: no mesh modification or physical certification.
function plan(report){
 const summary=report.summary,queue=report.queue;
 if(!summary||!Array.isArray(queue)||!summary.states)throw Error('Relatório inválido');
 const ids=new Set(),counts={inconclusive:0,contacts_to_review:0};
 for(const x of queue){
  if(!/^\d{3}-v[1-5]$/.test(x.id)||ids.has(x.id)||!Object.hasOwn(counts,x.status)||!Number.isSafeInteger(x.internalSignals)||x.internalSignals<0||!Number.isSafeInteger(x.betweenGroupSignals)||x.betweenGroupSignals<0)throw Error('Registro inválido ou duplicado: '+x.id);
  ids.add(x.id);counts[x.status]++;
 }
 if(Object.keys(counts).some(k=>counts[k]!==summary.states[k])||summary.variants!==queue.length+summary.states.no_proximity_detected)throw Error('Divergência entre fila e resumo');
 const compare=(a,b)=>b.internalSignals-a.internalSignals||b.betweenGroupSignals-a.betweenGroupSignals||a.id.localeCompare(b.id);
 const incomplete=queue.filter(x=>x.status==='inconclusive').sort(compare),review=queue.filter(x=>x.status==='contacts_to_review').sort(compare);
 const styles={};for(const x of incomplete){const v=x.id.slice(-1);styles[v]=(styles[v]||0)+1;}
 return {scope:'Prioridade de triagem; sinais não equivalem a colisões confirmadas.',total:summary.variants,counts,styles,firstTen:incomplete.slice(0,10),incomplete:incomplete.map(x=>x.id),review:review.map(x=>x.id),physicalCertification:false};
}
module.exports={plan};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const src=process.argv[2]||path.join(__dirname,'../../auditoria/enciclopedia_contatos_consolidado_20261216.json');const r=plan(JSON.parse(fs.readFileSync(src,'utf8')));console.log(JSON.stringify(r,null,2));}
