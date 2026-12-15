(function(root){'use strict';
// Geometric paper is inextensible. Invalid geometry never replaces the last accepted state.
const DEFAULT={tolerance:1e-5,rupture:0.005};
const point=p=>Array.isArray(p)&&[2,3].includes(p.length)&&Array.from(p).every(Number.isFinite);
function inspect(rest,pts,opts={}){
 const {tolerance,rupture}={...DEFAULT,...opts};
 if(!Number.isFinite(tolerance)||!Number.isFinite(rupture)||tolerance<0||rupture<=tolerance)throw new RangeError('limites invalidos');
 let maxStretch=0,maxCompression=0,bad=0;
 if(!Array.isArray(rest)||!rest.length||!Array.isArray(pts)||!pts.length)return {ok:false,rupture:false,maxStretch,maxCompression,bad:1,tolerance,ruptureThreshold:rupture};
 const dimension=pts[0]?.length;
 for(const p of pts)if(!point(p)||p.length!==dimension)bad++;
 for(const e of rest){
  if(!e||!Number.isInteger(e.a)||!Number.isInteger(e.b)||e.a===e.b||!Number.isFinite(e.rest)||e.rest<=0){bad++;continue;}
  const a=pts[e.a],b=pts[e.b];
  if(!point(a)||!point(b)||a.length!==b.length){bad++;continue;}
  const d=Math.hypot(...a.map((x,i)=>x-b[i]))/e.rest-1;
  if(!Number.isFinite(d)){bad++;continue;}
  maxStretch=Math.max(maxStretch,d);maxCompression=Math.max(maxCompression,-d);
 }
 return {ok:!bad&&maxStretch<=tolerance&&maxCompression<=tolerance,rupture:maxStretch>rupture,maxStretch,maxCompression,bad,tolerance,ruptureThreshold:rupture};
}
function accept(rest,previous,candidate,opts){const result=inspect(rest,candidate,opts);return {accepted:result.ok,points:result.ok?candidate:previous,result};}
function triangleRest(p){if(!Array.isArray(p)||p.length!==3||!Array.from(p).every(point)||!p.every(x=>x.length===p[0].length))throw new RangeError('triangulo invalido');const r=[[0,1],[1,2],[2,0]].map(([a,b])=>({a,b,rest:Math.hypot(...p[a].map((x,i)=>x-p[b][i]))}));if(r.some(e=>!Number.isFinite(e.rest)||e.rest<=0))throw new RangeError('aresta degenerada');return r;}
const api={DEFAULT,inspect,accept,triangleRest};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.papelV03=api;
})(typeof window!=='undefined'?window:this);
