/* ORIGAMI · Editor de fabricação da Mesa de Pop-up 180° */
(function(root){
'use strict';
const presets={retangulo:[[0,-1.5],[0,1.5],[5,1.5],[5,-1.5]],ponta:[[0,-1.5],[0,1.5],[5,0]],degrau:[[0,-1.5],[0,1.5],[2.5,1.5],[2.5,.8],[5,.8],[5,-.8],[2.5,-.8],[2.5,-1.5]]};
const clone=(s)=>s.map(p=>({...p,forma:p.forma?.map(q=>q.slice()),pintas:p.pintas?.map(e=>({...e}))}));
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function toca(a,b,c,d){
 const eps=1e-8, on=(p,q,r)=>Math.abs(cross(p,q,r))<eps&&r.every((x,i)=>x>=Math.min(p[i],q[i])-eps&&x<=Math.max(p[i],q[i])+eps);
 return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b);
}
function contorno(s){
 const p=s.trim().split(/\n/).map(l=>l.trim().split(/\s*;\s*|\s+/).map(n=>n===''?NaN:Number(n.replace(',','.'))));
 if(p.length<3||p.length>200||p.some(q=>q.length!==2||q.some(n=>!Number.isFinite(n)||Math.abs(n)>100)||q[0]<0))throw Error('Use 3 a 200 linhas x; y em cm, com x entre 0 e 100.');
 if(!p.some(q=>q[1]<0)||!p.some(q=>q[1]>0))throw Error('O contorno precisa ocupar os dois lados do vinco y = 0.');
 let area=0;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-7)throw Error('Remova pontos consecutivos repetidos.');
  area+=a[0]*b[1]-a[1]*b[0];
  for(let j=i+2;j<p.length;j++)if(!(i===0&&j===p.length-1)&&toca(a,b,p[j],p[(j+1)%p.length]))throw Error('O corte se cruza ou se toca fora de uma união consecutiva.');
 }
 if(Math.abs(area)<1e-6)throw Error('O corte não delimita área.');
 return p;
}
function pais(cena,id){
 const ids=new Map(cena.map(p=>[p.id,p]));
 return cena.filter(p=>{let q=p,seen=new Set();while(q){if(q.id===id||seen.has(q.id))return false;seen.add(q.id);q=ids.get(q.pai);}return true;});
}
if(typeof module!=='undefined'&&module.exports){module.exports={contorno,pais,presets};return;}
function montar(){
 const host=document.querySelector('.pag[data-a="popup"] .dirTopo'), P=root.pop180;
 if(!host||!P||!P.atualizarEditor)return false;
 const ui=document.createElement('details'), $=id=>ui.querySelector('[data-e="'+id+'"]');
 ui.id='popupEditorV1';ui.className='ppEditorV1'; ui.style.cssText='margin:8px 0;padding:8px;border:1px solid #64748b;border-radius:8px';
 ui.innerHTML='<summary>Editor de fabricação · 180°</summary><p>Selecione uma peça para editar seu mecanismo e molde.</p><label>Peça <select data-e="peca"></select></label> <button data-e="nova">Adicionar V</button> <button data-e="ler">Reler cena</button><section data-e="form"><p><label>Nome <input data-e="nome" maxlength="80"></label> <label>Cor <input type="color" data-e="cor"></label></p><p><label>Vínculo <select data-e="pai"></select></label> <label>Ponto de colagem (cm) <input type="number" step=".1" data-e="y0"></label> <label>Direção <select data-e="dir"><option value="1">Fundo</option><option value="-1">Frente</option></select></label></p><p><label>Cola E° <input type="number" step=".1" data-e="aE"></label> <label>Cola D° <input type="number" step=".1" data-e="aD"></label> <label>Vinco E° <input type="number" step=".1" data-e="phiE"></label> <label>Vinco D° <input type="number" step=".1" data-e="phiD"></label></p><p><label>Superfície <select data-e="modelo"><option value="">Contorno editável</option><option value="retangulo">Retângulo</option><option value="ponta">Ponta</option><option value="degrau">Degrau</option></select></label></p><label>Corte exterior (x; y em cm, um ponto por linha)<br><textarea data-e="corte" rows="5" spellcheck="false"></textarea></label><p><label>Desenho <select data-e="pinta"><option value="">Sem alteração</option><option>circulo</option><option>quadrado</option><option>estrela</option></select></label> <label>x <input type="number" data-e="px" step=".1" value="2"></label> <label>y <input type="number" data-e="py" step=".1" value=".5"></label></p><button data-e="aplica">Aplicar à peça</button> <button data-e="desfaz">Desfazer última edição</button></section><p><button data-e="auditar">Auditar abertura e fechamento</button> <button data-e="relatorio" disabled>Exportar relatório JSON</button></p><p data-e="res"></p><p role="status" aria-live="polite" data-e="msg"></p>';
 host.after(ui);
 ui.querySelectorAll('input[type=number]').forEach(e=>e.style.width='4.5em');
 function entrada(k,v){$(k).value=String(v);}
 function opt(el,value,label){const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o);}
 function msg(s){$('msg').textContent=s;}
 const estado=()=>P.st, id=()=>Number($('peca').value), atual=()=>estado().pecas.find(p=>p.id===id());
 const vs=arr=>arr.filter(p=>!p.tipo||p.tipo==="V");
 const assinatura=e=>JSON.stringify([e.pecas,e.livro],(k,v)=>k==="_tab"||k==="alturaAberto"?undefined:v);
 let undo=null, leitura=null;
 function carregar(sel){
  const e=estado();leitura=assinatura(e);$('peca').replaceChildren();e.pecas.forEach(p=>opt($('peca'),p.id,p.nome));
  if(e.pecas.some(p=>p.id===sel))entrada('peca',sel);
  preencher();
 }
 function preencher(){
  const p=atual();
  $('aplica').disabled=!p||!!p.fatias||!!p.tipo;
  $('desfaz').disabled=!undo;
  if(!p)return;
  $('pai').replaceChildren(); opt($('pai'),'','Lombada do livro');
  pais(vs(estado().pecas),p.id).forEach(q=>opt($('pai'),q.id,q.nome));
  entrada('pai',p.pai??'');entrada('nome',p.nome);entrada('cor','#'+(p.cor??0x2563eb).toString(16).padStart(6,'0').slice(-6)); entrada('dir',p.dir||1);entrada('y0',p.y0??0);
  for(const k of ['aE','aD','phiE','phiD'])entrada(k,p[k]??p[k.slice(0,-1)]);
  entrada('corte',(p.forma||[]).map(q=>q.join('; ')).join('\n'));entrada('modelo','');entrada('pinta','');
  msg(p.fatias||p.tipo?'Peça especial: preserve o mecanismo no editor original.':'Peça '+p.id+' · cortes exteriores e vincos do V. Não abre furos internos.');
 }
 function confirma(next,sel){
  const e=estado();const r=root.popup180.resolverCena(vs(next),e.theta);
  if(r.erros.length)throw Error('Hierarquia inválida: '+r.erros[0].motivo);
  undo={anterior:clone(e.pecas),cena:null,nome:e.nomeModelo,sel:e.sel};
  e.pecas=next;P.atualizarEditor(sel);undo.cena=assinatura(e);carregar(sel);
  let avisos=[];
  try{avisos=root.popup180.conferir(vs(next),e.livro,{semCruzamento:true}).filter(a=>a.id===sel);}catch(_){}
  msg(avisos.length?'Aplicado; há '+avisos.length+' avisos de montagem para revisar.':'Aplicado. Confira a abertura completa antes de fabricar.');
 }
 function executar(fn){try{if(!estado().on)throw Error('Ative primeiro a Mesa de 180°.');fn();}catch(e){msg(e.message);}}
 function num(k,min,max){const v=$(k).valueAsNumber;if(!Number.isFinite(v)||v<min||v>max)throw Error('Valor fora do intervalo: '+$(k).parentElement.textContent.trim()+'.');return v;}
 $('ler').onclick=()=>carregar(estado().sel);$('peca').onchange=preencher;
 ui.addEventListener('toggle',()=>{if(ui.open)carregar(estado().sel);});
 $('modelo').onchange=()=>{if(presets[$('modelo').value])entrada('corte',presets[$('modelo').value].map(p=>p.join('; ')).join('\n'));};
 $('nova').onclick=()=>executar(()=>{const e=estado(),n=Math.max(0,e.id||0,...e.pecas.map(p=>p.id))+1;confirma([...clone(e.pecas),{id:n,nome:'V '+n,pai:null,y0:0,a:45,phi:88,dir:1,forma:presets.retangulo.map(q=>q.slice()),cor:0x2563eb}],n);e.id=n;});
 $('aplica').onclick=()=>executar(()=>{
  if(leitura!==assinatura(estado()))throw Error('A cena mudou. Clique em Reler cena antes de aplicar.');
  const next=clone(estado().pecas), p=next.find(x=>x.id===id());
  if(!p||p.fatias||p.tipo)throw Error('Peça indisponível.');
  const nome=$('nome').value.trim();if(!nome)throw Error('Digite um nome.');
  const forma=contorno($('corte').value),y0=num('y0',-100,100),aE=num('aE',1,89),aD=num('aD',1,89),phiE=num('phiE',2,90),phiD=num('phiD',2,90);
  if(phiE<=aE||phiD<=aD)throw Error('O ângulo do vinco de cada lado deve superar o ângulo de colagem neste editor.');
  Object.assign(p,{nome,forma,y0,pai:$('pai').value?+$('pai').value:null,dir:+$('dir').value,cor:parseInt($('cor').value.slice(1),16),a:(aE+aD)/2,phi:(phiE+phiD)/2,aE,aD,phiE,phiD});
  if($('pinta').value){
   const h=num('px',0,100),s=num('py',-100,100), r=.25, sg=Math.sign(s)||1;
   const vis=root.popup180.cortaCola(root.popup180.metades(p.forma)[sg>0?'E':'D']||[],sg>0?p.phiE:p.phiD,sg);
   const cabe=(x,y)=>vis?.reduce((d,a,i)=>{const b=vis[(i+1)%vis.length];return ((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])?!d:d;},false);
   if(Math.abs(s)<=r||![-r,r].every(dx=>[-r,r].every(dy=>cabe(h+dx,s+dy))))throw Error('O desenho deve caber no painel visível, sem cruzar o vinco/cola.');
   p.pintas=[...(p.pintas||[]),{forma:$('pinta').value,h,s,r,cor:0x1e293b}];
  }
  confirma(next,p.id);
 });
 $('desfaz').onclick=()=>executar(()=>{
  const e=estado();if(!undo||assinatura(e)!==undo.cena||e.nomeModelo!==undo.nome)throw Error('A cena mudou; nada foi desfeito.');
  const anterior=undo;undo=null;e.pecas=anterior.anterior;P.atualizarEditor(anterior.sel);carregar(anterior.sel);msg('Edição desfeita.');
 });
 let rel=null, fonteRel=null;
 $('auditar').onclick=()=>executar(()=>{
  if(!root.popupAuditoriaV1)throw Error('Motor de auditoria indisponível.');
  $('auditar').disabled=true; $('relatorio').disabled=true;
  $('res').textContent='Calculando a varredura da cena…';
  setTimeout(()=>{
   try{
    const e=estado();fonteRel=assinatura(e);
    rel=root.popupAuditoriaV1.auditar(e.pecas,e.livro,{passo:2});
    if(!rel)throw Error('Auditoria não devolveu resultado.');
    const n=Array.isArray(rel.achados)?rel.achados.length:Number(rel.achados)||0;
    $('res').textContent='Resultado: '+rel.status+' · '+n+' achado(s). Verifique o relatório; a varredura não é certificação física.';
    $('relatorio').disabled=false;
   }catch(e){$('res').textContent=e.message;}finally{$('auditar').disabled=false;}
  },30);
 });
 $('relatorio').onclick=()=>executar(()=>{
  if(!rel||fonteRel!==assinatura(estado()))throw Error('A cena mudou; rode a auditoria novamente.');
  const u=URL.createObjectURL(new Blob([JSON.stringify(rel,null,2)],{type:'application/json'})), a=document.createElement('a');
  a.href=u;a.download='ORIGAMI-popup-auditoria-v1.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
 });
 const modo=()=>{ui.hidden=!estado().on;};modo();new MutationObserver(modo).observe(document.body,{attributes:true,attributeFilter:['class']});
 return true;
}
if(!montar()){const t=setInterval(()=>{if(montar())clearInterval(t);},500);}
})(typeof window==='undefined'?globalThis:window);
