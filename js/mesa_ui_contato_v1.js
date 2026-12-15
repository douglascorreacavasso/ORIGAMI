/* Contact inspection panel. Reports are invalidated on edits; no automatic approval. */
(function(root){'use strict';
function attach(host,{getMesh,focusFace,download,engine,doc}){
 const make=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n;};
 const title=make('h3','Auditoria de contatos 3D'),note=make('p','Triagem da superfície editável na escala atual. Contatos podem ser intencionais; a auditoria não certifica montagem, cola, espessura ou segurança de uso.'),run=make('button','Auditar contatos da malha'),exportBtn=make('button','Exportar relatório JSON'),out=make('div'),list=make('div');
 run.type=exportBtn.type='button';out.setAttribute('role','status');host.append(title,note,run,exportBtn,out,list);let report=null;
 function invalidate(){report=null;exportBtn.disabled=true;out.textContent='Auditoria não executada para a geometria atual.';list.replaceChildren();}
 invalidate();
 const labels={no_proximity_detected:'Nenhuma proximidade detectada nos critérios limitados.',contacts_to_review:'Há contatos ou proximidades a revisar.',topology_blocked:'Topologia reprovada.',invalid_mesh:'Malha inválida.',inconclusive:'Auditoria inconclusiva.'};
 run.onclick=()=>{invalidate();run.disabled=true;try{
  const m=getMesh(),r=engine.inspect({V:m.V,F:m.F},{gap:.001,maxPairs:200000,exampleLimit:16});
  report=r;out.textContent=(labels[r.status]||'Resultado não reconhecido.')+' '+(r.tested??0)+' pares examinados; '+(r.total??0)+' sinais de contato. Grupos não inferidos após edição. Sem homologação física.';
  if(r.topology&&!r.topology.ok)list.append(make('p','A auditoria topológica também identificou pendências.'));
  for(const pairs of Object.values(r.examples||{}))for(const p of pairs){let row=make('div'),caption=make('span','Faces '+p.faces.map(i=>i+1).join(' / ')+' · distância '+p.distance.toPrecision(3)+' · ');row.append(caption);for(const i of p.faces){let b=make('button','Ver face '+(i+1));b.type='button';b.onclick=()=>focusFace(i);row.append(b);}list.append(row);}
  exportBtn.disabled=false;
 }catch(e){out.textContent='Auditoria interrompida: '+String(e.message||e);}finally{run.disabled=false;}};
 exportBtn.onclick=()=>{if(report)download('auditoria-contatos-mascara.json',JSON.stringify(report,null,2),'application/json');};
 return {invalidate};
}
const api={attach};if(typeof module==='object')module.exports=api;else root.mesaContatoUIV1=api;
})(typeof window!=='undefined'?window:this);
