/* Mesa de Máscaras 3D V1: edição não destrutiva e auditoria local. */
(function(root){'use strict';
const node=typeof module==='object'&&module.exports;
const K=node?require('./mesa_papel_v17'):root.mesaPapelV17,A=node?require('./mascaras_auditoria_v1'):root.maskAuditV1,C=node?require('./folha_v09'):root.folhaV09,N=node?require('./mesa_nesting_v17'):root.mesaNestingV17;
function checkInput(m){if(!m||!Array.isArray(m.V)||!Array.isArray(m.F)||!m.F.length||m.F.length>1500||m.V.length>6000||m.V.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))||m.F.some(f=>!Array.isArray(f)||f.length!==3||new Set(f).size!==3||f.some(i=>!Number.isInteger(i)||i<0||i>=m.V.length)))throw Error('Malha inválida ou fora dos limites.');}
function compact(m){checkInput(m);const a=A.compact(m);return {V:a.V,F:a.F};}
function splitEdge(m,a,b,kind='mask'){checkInput(m);if(!Number.isInteger(a)||!Number.isInteger(b)||a===b||!m.V[a]||!m.V[b])throw Error('Selecione dois vértices distintos.');
const hits=m.F.filter(f=>f.includes(a)&&f.includes(b));if(hits.length<1||hits.length>2)throw Error('Selecione uma aresta válida.');
if(m.F.length+hits.length>1500||m.V.length>=6000)throw Error('Limite da malha atingido.');
const n=m.V.length,V=m.V.map(v=>v.slice()),F=[];V.push(m.V[a].map((x,k)=>x/2+m.V[b][k]/2));
for(const f of m.F){if(!f.includes(a)||!f.includes(b)){F.push(f.slice());continue;}const i=f.findIndex((v,j)=>(v===a&&f[(j+1)%3]===b)||(v===b&&f[(j+1)%3]===a));const u=f[i],v=f[(i+1)%3],w=f[(i+2)%3];F.push([u,n,w],[n,v,w]);}
const out={V,F};K.validate(out,kind);return out;}
function prepare(m,kind,width){const copy=compact(m);K.validate(copy,kind);const xs=copy.V.map(v=>v[0]),span=Math.max(...xs)-Math.min(...xs);if(!Number.isFinite(span)||span<=1e-9||!Number.isFinite(width)||width<=0||width>150)throw Error('Largura real inválida.');return copy;}
function audit(m,kind='mask',width=22,opts={}){const copy=prepare(m,kind,width),shape=A.inspect(copy),xs=copy.V.map(v=>v[0]),span=Math.max(...xs)-Math.min(...xs),origin=copy.V[0],P=copy.V.map(v=>v.map((x,i)=>(x-origin[i])*width/span));const contact=C.staticContact({F:copy.F,uv:P.map(()=>[0,0])},P,{thickness:.001,maxPairs:opts.maxPairs??100000,maxEvaluations:opts.maxEvaluations??200000});return {schema:1,unused:m.V.length-copy.V.length,topology:K.validate(copy,kind),shape,dimensionsCm:shape.dimensions.map(x=>x*width/span),contact,scope:'Auditoria numérica local de painéis; sem certificação anatômica, física ou de motores externos.'};}
function verifyPrint(r,gap){if(!Number.isFinite(gap)||gap<.1||gap>.8)throw Error('Espaçamento inválido.');if(!r||!Number.isFinite(r.maxError)||r.maxError>1e-6||!Array.isArray(r.pages)||!r.pages.length||!Array.isArray(r.pieces)||!r.pieces.length)throw Error('Molde incompleto ou erro métrico.');const m=N.audit(r,gap);if(!m.ok)throw Error('Impressão bloqueada: margem, distância, sobreposição ou peça ausente.');return m;}
const api={checkInput,compact,splitEdge,prepare,audit,verifyPrint};if(node)module.exports=api;else root.mesaMascaras3DV1=api;
})(typeof window!=='undefined'?window:globalThis);
