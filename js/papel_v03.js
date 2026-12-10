(function(root){'use strict';
// Paper is inextensible in the geometric model. Rupture is an invalid state, never a permitted fold.
const DEFAULT={tolerance:1e-5,rupture:0.005};
function inspect(rest,pts,opts={}){let {tolerance,rupture}={...DEFAULT,...opts};if(!(tolerance>=0&&rupture>tolerance))throw new RangeError('limites invalidos');let maxStretch=0,maxCompression=0,bad=0;for(const e of rest){const a=pts[e.a],b=pts[e.b];if(!a||!b||!a.every(Number.isFinite)||!b.every(Number.isFinite)||!(e.rest>0)){bad++;continue;}const d=Math.hypot(...a.map((x,i)=>x-b[i]))/e.rest-1;maxStretch=Math.max(maxStretch,d);maxCompression=Math.max(maxCompression,-d);}return {ok:!bad&&maxStretch<=tolerance&&maxCompression<=tolerance,rupture:maxStretch>rupture,maxStretch,maxCompression,bad,tolerance,ruptureThreshold:rupture};}
function accept(rest,previous,candidate,opts){const result=inspect(rest,candidate,opts);return {accepted:result.ok,points:result.ok?candidate:previous,result};}
function triangleRest(p){return [[0,1],[1,2],[2,0]].map(([a,b])=>({a,b,rest:Math.hypot(...p[a].map((x,i)=>x-p[b][i]))}));}
const api={DEFAULT,inspect,accept,triangleRest};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.papelV03=api;
})(typeof window!=='undefined'?window:this);
