/* Mesa Pop-up V1: auditoria amostrada, sem alterar o projeto, em ambos os sentidos. */
(function(root){
'use strict';
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const dist=(a,b)=>Math.hypot(...sub(a,b));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const area=q=>Math.hypot(...q.reduce((s,p,i)=>s.map((v,k)=>v+cross(p,q[(i+1)%q.length])[k]),[0,0,0]))/2;
const finite=q=>Array.isArray(q)&&q.length===3&&q.every(Number.isFinite);
const canon=(polis)=>JSON.stringify(polis.map(q=>[q.id,q.pts]));
function auditar(pecas,livro,op={}){
 const P=op.motorV||root.popup180,M=op.motor||root.popupMotores;
 if(!P||!M)throw Error('Motores Pop-up indisponíveis');
 if(!Array.isArray(pecas)||!livro||!(livro.largura>0&&livro.altura>0))throw Error('Cena ou dimensões inválidas');
 const passo=op.passo===undefined?2:Number(op.passo);
 if(!Number.isFinite(passo)||passo<.5||passo>30)throw Error('Passo de 0,5° a 30°');
 const limite=op.maxPoligonos||1200, maxComparacoes=op.maxComparacoes||2e6;
 const achados=[], chaves=new Set(), vertices=new Map(), assinaturas=new Map();
 let amostras=0, avaliados=0, pares=0, maiorErro=0, maiorDesvio=0, incompleto=false;
 function add(tipo,id,angulo,extra={}){
  const key=JSON.stringify([tipo,id,extra.outro??null]);
  if(chaves.has(key))return;chaves.add(key);achados.push({tipo,id,angulo,...extra});
 }
 const ids=new Set();
 for(const p of pecas){
  if(!p||p.id==null||ids.has(p.id))add('identificador_invalido',p?.id??null,null);
  if(p)ids.add(p.id);
 }
 if(!pecas.length)add('cena_vazia',null,null);
 // Clonagem conserva funções de seção dos modelos de fatias; elimina caches para comparar os sentidos.
 const clone=(x)=>Array.isArray(x)?x.map(clone):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>k!=='_tab').map(([k,v])=>[k,clone(v)])):x;
 if(achados.length)return {schema:'origami-popup-auditoria/1',status:'falha',amostras,achados,metrica:{maiorErro,maiorDesvio,pares},escopo:'cena inválida'};
 const angs=[.6];for(let a=passo;a<180;a+=passo){if(a>.6)angs.push(+a.toFixed(6));}angs.push(180);
 const vps=pecas.filter(p=>!p.tipo||p.tipo==='V');
 const geom=clone(pecas);
 // Validadores existentes também verificam cola, fechamento dentro do livro e restrições do mecanismo.
 try{for(const aviso of M.conferir(clone(pecas),livro))if(aviso.grave)add('restricao_existente',aviso.id,aviso.angulo??null,{texto:aviso.t,outro:aviso.outro??null});}catch(e){add('erro_validador',null,null,{texto:String(e)});incompleto=true;}
 for(const [sentido,seq] of [['abrindo',angs],['fechando',[...angs].reverse()]]){
  const cena=clone(geom), vs=cena.filter(p=>!p.tipo||p.tipo==='V');
  for(let th of seq){
   let polys;
   try{
    const r=P.resolverCena(vs,th);
    for(const e of r.erros)add('hierarquia',e.id,th,{texto:e.motivo});
    for(const p of vs){
     const v=r.V[p.id]; if(!v)continue;
     if(!v.ok||![v.O,v.R,v.eE,v.eD].every(finite))add('articulacao_inviavel',p.id,th);
     else for(const [g,f] of [[v.gE,p.phiE??p.phi],[v.gD,p.phiD??p.phi]]){
      const e=Math.abs(dot(v.R,g)-Math.cos(f*Math.PI/180));maiorErro=Math.max(maiorErro,e);
      if(e>1e-5)add('angulo_de_cola_incompativel',p.id,th,{erro:e});
     }
    }
    polys=M.poligonos3D(cena,th).polis;
   }catch(e){add('erro_geometria',null,th,{texto:String(e)});incompleto=true;break;}
   amostras++;
   if(polys.length>limite||pares+polys.length*(polys.length-1)/2>maxComparacoes){
    add('orcamento_excedido',null,th);incompleto=true;break;
   }
   const cont=new Map();
   for(const q of polys){
    const n=cont.get(q.id)||0;cont.set(q.id,n+1);
    if(!Array.isArray(q.pts)||q.pts.length<3||!q.pts.every(finite)){add('superficie_invalida',q.id,th);continue;}
    if(area(q.pts)<1e-9)add('superficie_degenerada',q.id,th);
    const key=q.id+':'+n,edges=q.pts.map((p,i)=>dist(p,q.pts[(i+1)%q.pts.length]));
    const ref=vertices.get(key);
    if(sentido==='abrindo'&&!ref)vertices.set(key,edges);
    else if(ref){
     if(ref.length!==edges.length)add('topologia_variou',q.id,th);
     else for(let i=0;i<edges.length;i++){
      const d=Math.abs(edges[i]-ref[i]);maiorDesvio=Math.max(maiorDesvio,d);
      if(d>1e-4*Math.max(1,ref[i]))add('comprimento_variou',q.id,th,{desvioCm:d});
     }
    }
   }
   for(const p of cena)if(!cont.has(p.id))add('mecanismo_sem_superficie',p.id,th);
   const assinatura=canon(polys);
   if(sentido==='abrindo')assinaturas.set(th,assinatura);
   else if(assinaturas.get(th)!==assinatura)add('retorno_divergente',null,th);
   // Cruza os polígonos do motor misto real, não uma segunda representação simplificada.
   const validos=polys.filter(q=>Array.isArray(q.pts)&&q.pts.length>=3&&q.pts.every(finite));
   pares+=validos.length*(validos.length-1)/2;
   for(const c of P.cruzamentos(cena,{angulos:[th],folga:.005,zonaCola:0,poligonos:()=>({polis:validos})}))
    add('atravessamento',c.id,th,{outro:c.outro,ponto:c.ponto});
   avaliados++;
  }
  if(incompleto)break;
 }
 const status=incompleto?'inconclusivo':achados.length?'falha':'sem_falha_nas_amostras';
 return {schema:'origami-popup-auditoria/1',status,amostras,avaliados,esperadas:2*angs.length,passoGraus:passo,achados,
 metrica:{maiorErro,maiorDesvio,pares},escopo:'Amostragem de 0,6° a 180° e retorno; cruzamentos entre IDs distintos. Não prova ausência contínua, contato coplanar, espessura, atrito ou encaixes internos do mesmo ID.'};
}
const api={auditar};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.popupAuditoriaV1=api;
})(typeof window!=='undefined'?window:globalThis);
