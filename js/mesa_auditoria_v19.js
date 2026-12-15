/* V19: preflight of the editable neutral surface; not a physical certificate. */
(function(root){'use strict';
const node=typeof module==='object'&&module.exports;
const K=node?require('./mesa_papel_v16.js'):root.mesaPapelV16,C=node?require('./folha_v09.js'):root.folhaV09,G=node?require('./geo_calculos_v16.js'):root.geoCalculosV16;
function audit(m,opts={}){
 const kind=opts.kind??'mask',width=Number(opts.width??22);
 const result={ok:false,scope:'neutral surface; no physical wear, glue, crease thickness or photo fidelity certification',issues:[],topology:null,contact:null};
 try{
  if(!['mask','object'].includes(kind)||!Number.isFinite(width)||width<4||width>150)throw Error('Tipo ou largura final inválidos (4 a 150 cm).');
  result.topology=K.validate(m,kind);
  const used=new Set(m.F.flat()),xs=[...used].map(i=>m.V[i][0]);
  if(Math.max(...xs)-Math.min(...xs)<=1e-9)throw Error('Largura X nula na superfície.');
  const scaled=G.escalar(m,width);
  if(scaled.V.some(v=>v.some(x=>!Number.isFinite(x))))throw Error('Escala inválida.');
  result.contact=C.staticContact({F:scaled.F,uv:scaled.V.map(()=>[0,0])},scaled.V,{thickness:.0001,maxPairs:100000,maxEvaluations:200000,stopFirst:true});
  if(!result.contact.ok)result.issues.push(result.contact.budgetExceeded?'Auditoria inconclusiva: limite de cálculo.':result.contact.blocked?'Contato indevido ou atravessamento de faces.':'Auditoria inconclusiva: precisão geométrica.');
  result.ok=!result.issues.length;
 }catch(e){result.issues.push(String(e.message||e));}
 return result;
}
function requireClear(m,opts){const a=audit(m,opts);if(!a.ok)throw Error(a.issues.join(' '));return a;}
function requireLayout(r,N,gap){const a=N.audit(r,gap);if(!a.ok||!Number.isFinite(r.maxError)||r.maxError>1e-6||a.utilization.some(x=>!Number.isFinite(x)||x>1+1e-7))throw Error('Molde bloqueado: margens, espaçamento, cobertura ou medidas não aprovados.');return a;}
const api={audit,requireClear,requireLayout};if(node)module.exports=api;else root.mesaAuditoriaV19=api;
})(typeof window!=='undefined'?window:this);
