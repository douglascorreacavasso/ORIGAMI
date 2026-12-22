/* ORIGAMI Mesa de Mimetismo: prévia e aceitação local da reconstrução. */
(function(){
'use strict';
const schema='origami-reconstrucao/1';
function origemRGB(meta){
 if(!meta||typeof meta!=='object')return null;
 const m=meta.motores||{},r={segmentacao:typeof meta.segmentacao==='string'?meta.segmentacao.slice(0,80):null,profundidade:typeof meta.profundidade==='string'?meta.profundidade.slice(0,100):null,motores:{}};
 for(const k of ['ota','votra','depth_anything_v2_q4','image_sha256'])if(typeof m[k]==='string')r.motores[k]=m[k].slice(0,100);
 if(typeof m.crota?.revisao==='string')r.motores.crota={revisao:m.crota.revisao.slice(0,100)};
 return r;
}
const isNum=(v,l,h)=>typeof v==='number'&&Number.isFinite(v)&&v>=l&&v<=h;
function validate(v){
 if(!v||v.schema!==schema||!['rgb-estimado','rgbd-medido'].includes(v.modo)||!Array.isArray(v.nodes)||!Array.isArray(v.edges)||v.nodes.length<3||v.nodes.length>1000||v.edges.length<3||v.edges.length>2200)throw Error('Reconstrução incompatível, vazia ou grande demais.');
 const nodes=v.nodes.map(n=>{if(!n||!isNum(n.x,0,800)||!isNum(n.y,0,650)||!isNum(n.z,-10000,10000))throw Error('Nó inválido. Use x/y na mesa 800 × 650 e Z em mm.');return {x:n.x,y:n.y,z:n.z};});
 const keys=new Set(), used=new Set(), xy=new Set();
 for(const n of nodes){const k=[n.x,n.y].join(':');if(xy.has(k))throw Error('Nós sobrepostos na projeção frontal.');xy.add(k);}
 const edges=v.edges.map(e=>{
  if(!Array.isArray(e)||e.length!==2||!e.every(i=>Number.isInteger(i)&&i>=0&&i<nodes.length)||e[0]===e[1])throw Error('Aresta inválida: informe dois índices de nós distintos.');
  const k=key(...e);if(keys.has(k))throw Error('Aresta duplicada.');keys.add(k);e.forEach(i=>used.add(i));return e.slice();
 });
 if(used.size!==nodes.length)throw Error('O grafo contém nós sem arestas.');
 const {faces,bad}=extractFaces(nodes,edges);
 if(bad||!faces.length||faces.some(f=>!MesaGeo06.simple(f.map(i=>nodes[i]))))throw Error('Grafo sem contorno fechado válido.');
 // A malha da mesa não subtrai automaticamente uma ilha interior de
 // uma face exterior. Exija que as aberturas sejam delimitadas na malha.
 if(faces.some((a,i)=>faces.some((b,j)=>i!==j&&!a.some(k=>b.includes(k))&&pointIn(nodes[a[0]],b.map(k=>nodes[k])))))throw Error('Contorno interior desconectado: triangule a superfície ao redor do vazio antes de importar.');
 const tol=1e-8, side=(a,b,c)=>Math.sign(Math.abs(cross(a,b,c))<tol?0:cross(a,b,c));
 const on=(a,b,p)=>!side(a,b,p)&&(p.x-a.x)*(p.x-b.x)+(p.y-a.y)*(p.y-b.y)<-tol;
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){
  const [a,b]=edges[i].map(k=>nodes[k]),[c,d]=edges[j].map(k=>nodes[k]);
  if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))throw Error('Arestas cruzam ou se sobrepõem sem nó compartilhado.');
 }
 const meta=v.proveniencia; if(v.larguraMm!=null&&!isNum(v.larguraMm,40,1000))throw Error('Largura nominal/métrica inválida.');
 if(v.modo==='rgbd-medido'&&(!meta||typeof meta.sensor!=='string'||!meta.sensor.trim()||typeof meta.calibracao!=='string'||!meta.calibracao.trim()||typeof meta.referenciaProfundidade!=='string'||!meta.referenciaProfundidade.trim()||meta.unidade!=='mm'||meta.registradoAoRGB!==true))throw Error('RGB-D exige a origem do sensor, calibração, referência do mapa, unidade mm e registro ao RGB. Uma foto única não fornece medição.');
 if(v.confianca!=null&&!isNum(v.confianca,0,1))throw Error('Confiança inválida.');
 if(v.avisos!=null&&(!Array.isArray(v.avisos)||v.avisos.length>30||!v.avisos.every(x=>typeof x==='string'&&x.length<=500)))throw Error('Avisos de reconstrução inválidos.');
 if(v.holes!=null&&(!Array.isArray(v.holes)||v.holes.length>faces.length||!v.holes.every(i=>Number.isInteger(i)&&i>=0&&i<faces.length)||new Set(v.holes).size!==v.holes.length))throw Error('Aberturas incompatíveis com as faces extraídas pela mesa.');
 const holeRegions=v.holeRegions??[];
 if(!Array.isArray(holeRegions)||holeRegions.length>24||holeRegions.some(P=>!Array.isArray(P)||P.length>160||P.some(n=>!n||!isNum(n.x,0,800)||!isNum(n.y,0,650))||!MesaGeo06.simple(P)))throw Error('Regiões de abertura inválidas.');
 const set=new Set(v.holes||[]), frequencia=holeRegions.map(()=>0);
 if(holeRegions.length)faces.forEach((f,i)=>{
  const T=triangulate(f,nodes), P=f.map(k=>nodes[k]);
  holeRegions.forEach((R,j)=>{
   const dentro=n=>pointIn(n,R)||R.some((a,k)=>dist(n,closestOn(n,a,R[(k+1)%R.length]))<.001);
   const centros=T.map(t=>({x:t.reduce((a,k)=>a+nodes[k].x,0)/3,y:t.reduce((a,k)=>a+nodes[k].y,0)/3}));
   if(centros.length&&P.every(dentro)&&centros.every(n=>pointIn(n,R))){set.add(i);frequencia[j]++;}
  });
 });
 const holes=[...set], naoVinculadas=frequencia.filter(n=>!n).length;
 if(holes.length===faces.length)throw Error('Todas as faces foram marcadas como aberturas.');
 return {nodes,edges,faces,holes,larguraMm:v.larguraMm??null,modo:v.modo,confianca:v.confianca??null,avisos:[...(v.avisos||[]),...(naoVinculadas?[naoVinculadas+' regiões candidatas não foram removidas automaticamente; revise o contorno e as aberturas manualmente.']:[])],proveniencia:v.modo==='rgbd-medido'?{sensor:meta.sensor.slice(0,200),calibracao:meta.calibracao.slice(0,200),referenciaProfundidade:meta.referenciaProfundidade.slice(0,200),unidade:'mm',registradoAoRGB:true}:origemRGB(meta)};
}
const painel=document.createElement('details');painel.id='photoReconV1';painel.className='volumeCard stack';
painel.innerHTML='<summary>Reconstrução por imagem · prévia</summary><p>Compare o grafo sugerido antes de substituir o traçado atual. Enviar uma foto não aplica uma reconstrução.</p><label>Profundidade <select data-r="modo"><option value="rgb-estimado">RGB: relevo estimado</option><option value="rgbd-medido">RGB-D: dados medidos declarados</option></select></label><div class="row"><button data-r="sugerir">Sugerir a partir da foto atual</button><button data-r="usar-binaria">Carregar recorte binário revisado</button><input type="file" data-r="binaria" accept="image/png" hidden><button data-r="importar">Importar JSON de reconstrução</button><input type="file" data-r="arquivo" accept=".json,application/json" hidden></div><p role="status" aria-live="polite" data-r="status">RGB não mede profundidade e não revela a parte de trás.</p><svg data-r="preview" viewBox="0 0 800 650" role="img" aria-label="Prévia do grafo sugerido" style="display:none;width:100%;max-height:280px;background:#13111b"></svg><ul data-r="avisos"></ul><div class="row"><button data-r="aplicar" disabled>Confirmar e substituir traçado</button><button data-r="descartar" disabled>Descartar prévia</button></div>';
$('traceSettings').append(painel);
const r=k=>painel.querySelector('[data-r="'+k+'"]'),msg=t=>{r('status').textContent=t;};
const token=()=>JSON.stringify([s.nodes,s.edges,s.faces,s.holes,s.connectors,s.roll,s.photoBox,s.settings.width,s.frontCalibration]);
let pending=null, request=0;
function clear(){request++;pending=null;r('preview').replaceChildren();r('preview').style.display='none';r('avisos').replaceChildren();r('aplicar').disabled=r('descartar').disabled=true;}
function refreshMode(){const locked=r('modo').value==='rgbd-medido';r('sugerir').disabled=locked;r('usar-binaria').disabled=locked;}
function stage(v,fromPhoto){
 const q=validate(v);
 if(q.modo!==r('modo').value)throw Error('O modo no arquivo não corresponde ao escolhido no painel.');
 pending={q,project:s,token:token(),image:s.photo};
 const p=r('preview');p.replaceChildren();p.style.display='block';
 function tag(name,attrs){const o=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))o.setAttribute(k,v);p.append(o);}
 if(fromPhoto&&s.photo&&s.photoBox){
  const b=s.photoBox;tag('image',{href:s.photo,x:b.x,y:b.y,width:b.w,height:b.h,opacity:'.7'});
 }
 for(const [a,b] of q.edges){const A=q.nodes[a],B=q.nodes[b];tag('line',{x1:A.x,y1:A.y,x2:B.x,y2:B.y,stroke:'#72e7dc','stroke-width':2});}
 for(const n of q.nodes)tag('circle',{cx:n.x,cy:n.y,r:2,fill:'#ffd17a'});
 const c=q.confianca===null?'sem confiança calibrada':('indicador informado pelo motor: '+Math.round(q.confianca*100)+'% (não é precisão medida)');
 msg(q.nodes.length+' nós · '+q.edges.length+' arestas · '+q.faces.length+' faces · '+c+'. Nada foi alterado.');
 const avisos=[q.modo==='rgb-estimado'?'Z é uma estimativa geométrica, não profundidade medida.':'Valores RGB-D declarados pelo produtor do JSON; a Mesa não verificou o sensor, o mapa original ou a calibração.', 'A prévia frontal não valida fidelidade 3D, oclusões, cortes nem fabricação.', ...(q.holes.length?[q.holes.length+' aberturas declaradas: confirme antes de aplicar.']:[]), ...q.avisos];
 r('avisos').replaceChildren(...avisos.map(t=>{const n=document.createElement('li');n.textContent=t;return n;}));
 r('aplicar').disabled=r('descartar').disabled=false;
}
r('modo').onchange=()=>{clear();refreshMode();msg(r('modo').value==='rgbd-medido'?'Importe uma reconstrução RGB-D com metadados. A fotografia não é uma medição.':'Use a foto atual para sugerir o grafo, ou importe um JSON de reconstrução.');};
r('descartar').onclick=()=>{clear();msg('Prévia descartada. O projeto não foi alterado.');};
r('sugerir').onclick=async()=>{
 clear();const job=request, project=s, photo=s?.photo, before=s?token():'';
 try{
  if(!photo||!s.photoBox)throw Error('Adicione primeiro uma foto na Mesa.');
  if(s.roll||s.frontCalibration)throw Error('Use a fotografia original sem rotação ou recalibração frontal para alinhar a sugestão.');
  const engine=window.OrigamiPhotoV1;
  if(typeof engine?.reconstruir!=='function')throw Error('Motor de reconstrução indisponível nesta distribuição.');
  msg('Preparando prévia local da fotografia…');
  const im=new Image();im.src=photo;await im.decode();
  const k=Math.min(1,640/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
  const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,c.width,c.height);
  const v=await engine.reconstruir(cx.getImageData(0,0,c.width,c.height),{modo:'rgb-estimado',photoBox:{...s.photoBox},larguraMm:s.settings.width});
  if(job!==request)return;
  if(s!==project||photo!==s.photo||before!==token())throw Error('O projeto mudou. Gere uma nova prévia.');
  stage(v,true);
 }catch(e){if(job===request)msg(e.message);}
};
r('usar-binaria').onclick=()=>r('binaria').click();
r('binaria').onchange=async()=>{
 const f=r('binaria').files?.[0];r('binaria').value='';if(!f)return;
 clear();const job=request,project=s,photo=s?.photo,before=s?token():'';
 let cut=null;
 try{
  if(r('modo').value!=='rgb-estimado'||!photo||!s.photoBox||s.roll||s.frontCalibration)throw Error('Escolha RGB e adicione a foto original sem rotação/recalibração.');
  if(f.type!=='image/png'||f.size>10485760)throw Error('Selecione um PNG binário de até 10 MB: branco sólido, preto fundo e vazados, sem transparência.');
  const im=new Image();im.src=photo;await im.decode();
  const w=im.naturalWidth,h=im.naturalHeight;
  if(w*h>1048576)throw Error('Recorte/alinha ambos os arquivos na mesma resolução de até 1.048.576 pixels.');
  cut=await createImageBitmap(f);
  if(cut.width!==w||cut.height!==h)throw Error('Foto e máscara devem ter exatamente as mesmas dimensões e alinhamento.');
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(cut,0,0);
  const data=cx.getImageData(0,0,w,h).data,foregroundMask=new Uint8Array(w*h);
  for(let i=0;i<foregroundMask.length;i++){
   const k=i*4,p=data[k];
   if((p!==0&&p!==255)||data[k+1]!==p||data[k+2]!==p||data[k+3]!==255)throw Error('PNG deve usar somente preto e branco opacos, sem cinza, suavização ou transparência.');
   foregroundMask[i]=p===255?1:0;
  }
  if(job!==request)return;
  if(s!==project||photo!==s.photo||before!==token())throw Error('O projeto mudou; refaça a prévia.');
  cx.clearRect(0,0,w,h);cx.drawImage(im,0,0);
  const engine=window.OrigamiPhotoV1;
  if(typeof engine?.reconstruir!=='function')throw Error('Motor de reconstrução indisponível.');
  stage(engine.reconstruir(cx.getImageData(0,0,w,h),{modo:'rgb-estimado',photoBox:{...s.photoBox},larguraMm:s.settings.width,foregroundMask,preservarMascaraRevisada:true}),true);
 }catch(e){if(job===request)msg(e.message);}
 finally{cut?.close();}
};
// Optional same-origin runtime: available only on the locally configured server.
if(location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)){
 fetch('/api/mascaras/status',{cache:'no-store'}).then(v=>v.ok?v.json():null).then(cap=>{
  if(!cap?.local||!Array.isArray(cap.motores)||!cap.motores.includes('OCROTA'))return;
  const btn=document.createElement('button');btn.type='button';btn.dataset.r='local';btn.textContent=cap.neural?'Reconstruir com motores locais + neural':'Reconstruir com motores locais';r('sugerir').after(btn);
  btn.onclick=async()=>{
   clear();let job=request, project=s,photo=s.photo,before=token();
   if(r('modo').value!=='rgb-estimado'){msg('Escolha RGB estimado; o servidor não mede foto única.');return;}
   if(!photo||!s.photoBox||s.roll||s.frontCalibration){msg('Carregue a foto original sem rotação primeiro.');return;}
   btn.disabled=true;msg('Executando OCROTA, OTA, VOTRA'+(cap.neural?' e motor neural local…':'…'));
   try{
    const im=new Image();im.src=photo;await im.decode();const k=Math.min(1,640/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    const rr=await fetch('/api/mascaras/reconstruir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo:c.toDataURL('image/jpeg',.92),photoBox:{...s.photoBox},larguraMm:s.settings.width})});
    const v=await rr.json();if(!rr.ok||v.erro)throw Error(v.erro||'Servidor local indisponível');
    if(job!==request)return;if(s!==project||photo!==s.photo||before!==token())throw Error('A cena mudou. Gere uma nova prévia.');stage(v,true);
   }catch(e){if(job===request)msg(e.message);}finally{btn.disabled=false;}
  };
 }).catch(()=>{});
}
r('importar').onclick=()=>{r('arquivo').value='';r('arquivo').click();};
r('arquivo').onchange=async()=>{
 const f=r('arquivo').files[0];if(!f)return;clear();const job=request, project=s,before=token(), photo=s.photo;
 try{if(f.size>2_000_000)throw Error('O JSON deve ter até 2 MB.');const raw=await f.text();if(job!==request)return;
  if(s!==project||before!==token()||photo!==s.photo)throw Error('O projeto mudou durante a leitura. Importe de novo.');
  stage(JSON.parse(raw),false);
 }catch(e){if(job===request)msg(e.message);}
};
// O exportador e o checkpoint já serializam o estado completo. A importação de
// projetos usa lista permitida: capture apenas a procedência da reconstrução.
const importarProjeto=importJSON;
importJSON=function(v){
 const m=v?.reconstrucaoFotoV1;
 let provenance=null;
 if(m?.schema===schema&&['rgb-estimado','rgbd-medido'].includes(m.modo)&&Array.isArray(m.avisos)&&m.avisos.length<=40&&m.avisos.every(a=>typeof a==='string'&&a.length<=500)&& (m.confianca===null||isNum(m.confianca,0,1))){
  const p=m.proveniencia, valid=p&&p.unidade==='mm'&&p.registradoAoRGB===true&&['sensor','calibracao','referenciaProfundidade'].every(k=>typeof p[k]==='string'&&p[k].trim()&&p[k].length<=200);
  if(m.modo==='rgb-estimado'||valid)provenance={schema,modo:m.modo,confianca:m.confianca,avisos:m.avisos.slice(),proveniencia:m.modo==='rgbd-medido'?{sensor:p.sensor,calibracao:p.calibracao,referenciaProfundidade:p.referenciaProfundidade,unidade:'mm',registradoAoRGB:true}:origemRGB(p)};
 }
 importarProjeto(v);
 if(provenance){s.reconstrucaoFotoV1=provenance;if(!s.depthEstimate)s.depthEstimate={method:'Profundidade importada da reconstrução; não recalculada pela Mesa',initialZ:s.nodes.map(n=>n.z)};resetBaseline();}
};
window.ORIGAMI_TEST.importJSON=importJSON;
const renderVolume=refreshVolumeWidgets;
refreshVolumeWidgets=function(){renderVolume();if(step===2&&s.reconstrucaoFotoV1){const el=$('depthEstimateStatus'),prev=el.textContent;el.textContent=prev.replace(/ · (estimativa inicial|ajustado manualmente)$/,s.reconstrucaoFotoV1.modo==='rgbd-medido'?' · origem: RGB-D declarada, não verificada':' · origem: RGB estimado')+(s.depthEdited?' · editado':'');}};
r('aplicar').onclick=()=>{
 if(!pending)return;
 if(pending.project!==s||pending.image!==s.photo||pending.token!==token()){clear();msg('O projeto mudou. Gere ou importe outra prévia.');return;}
 const q=pending.q;
 finishCurrent();stop06();invalidate();Object.assign(s,{nodes:q.nodes,edges:q.edges,faces:q.faces,holes:q.holes,approval:'Rascunho',depthEdited:false,depthEstimate:{method:q.modo==='rgbd-medido'?'Dados RGB-D declarados no arquivo (não verificados pela Mesa)':'Relevo estimado a partir da reconstrução RGB, não medido',initialZ:q.nodes.map(n=>n.z)},reconstrucaoFotoV1:{schema,modo:q.modo,confianca:q.confianca,avisos:q.avisos,proveniencia:q.proveniencia}});
 if(q.larguraMm!=null)s.settings.width=q.larguraMm;selected.clear();active=null;suggest=[];lineDraft=null;tool='move';view='front';step=1;sync();ui();draw();clear();msg('Reconstrução aplicada como rascunho. Use Desfazer para recuperar o estado anterior.');
};
})();
