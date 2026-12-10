/* V14: finite-width, piecewise-isometric straight first crease. Neutral surface only.
 * No claim of constitutive plasticity, later multilayer folds or solid-shell contact. */
(function(root){'use strict';
const node=typeof module!=='undefined'&&module.exports,F=node?require('./folha_v08'):root.folhaV08,H=node?require('./folha_v09'):root.folhaV09,M=node?require('./folha_v13'):root.folhaV13;
function prepare(recipe,id='receita',opts={}){
 const {w,h}=recipe,L=[w,h];if(!L.every(x=>Number.isFinite(x)&&x>0))throw Error('invalid paper');const s=M.axisSpec(recipe.passos?.[0],w,h);if(!s)throw Error('unsupported first crease');
 const thickness=opts.thickness??.0001,n=opts.segments??8,width=opts.width??32*thickness;
 if(!Number.isFinite(thickness)||thickness<=0||!Number.isFinite(width)||width<=0||!Number.isInteger(n)||n<4||n>32||width/n<=2*thickness||width/Math.PI<=thickness/2)throw Error('inadmissible crease band');
 const start=s.c-s.side*width/2,end=s.c+s.side*width/2;if(Math.min(start,end)<=0||Math.max(start,end)>=L[s.k])throw Error('crease band outside paper');
 const coords=[0,...Array.from({length:n+1},(_,i)=>start+s.side*width*i/n),L[s.k]].sort((a,b)=>a-b),uv=[],faces=[];
 const X=s.k===0?coords:[0,w],Y=s.k===1?coords:[0,h];for(const y of Y)for(const x of X)uv.push([x,y]);for(let y=0;y<Y.length-1;y++)for(let x=0;x<X.length-1;x++){const i=y*X.length+x;faces.push([i,i+1,i+X.length+1],[i,i+X.length+1,i+X.length]);}
 const S=F.create(uv,faces,{id,expectedArea:w*h});if(!S.report.ok)throw Error('invalid topology');return {S,s,start,end,width,n,thickness,completed:0,P:uv.map(v=>[...v,0]),history:[]};
}
function path(state,degrees=180){if(state.completed!==0||!Number.isFinite(degrees)||degrees<0||degrees>180)throw Error('unsupported angle or state');const {S,s,start,width,n}=state,angle=degrees*Math.PI/180,d=width/n,sign=Math.sign(s.angle)*(s.k===0?-1:1)*s.side;
 // Every strip has fixed material length d, and every triangle stays planar and rigid.
 function at(t){if(!Number.isFinite(t)||t<0||t>1)throw Error('invalid path parameter');let a=angle*t,points=[[0,0]];for(let i=0;i<n;i++){let q=points[i],b=a*(i+.5)/n;points.push([q[0]+d*Math.cos(b),q[1]+d*Math.sin(b)]);}return S.uv.map(v=>{let u=(v[s.k]-start)*s.side,p=[...v,0];if(u<=0)return p;let k=Math.min(n,Math.max(0,Math.round(u/d))),q=points[k];if(u>=width-1e-12){q=points[n];let tail=Math.max(0,u-width);q=[q[0]+tail*Math.cos(a),q[1]+tail*Math.sin(a)];}p[s.k]=start+s.side*q[0];p[2]=sign*q[1];return p;});}
 const speeds=S.uv.map(v=>angle*Math.max(0,(v[s.k]-start)*s.side));return {at,speeds,angle};
}
function preview(state,degrees=180,opts={}){const h=path(state,degrees),P=h.at(1),metric=F.metric(state.S,P),contact=H.auditPath(state.S,h.at,h.speeds,{depth:18,maxEvaluations:1000000,...opts,thickness:state.thickness,stopFirst:true});return {accepted:metric.ok&&contact.ok,P,metric,contact,degrees,materialId:state.S.id,completed:state.completed,closedGap:state.width/state.n/Math.sin(Math.PI/(2*state.n)),scope:'neutral surface; first straight crease; no solid offset or plasticity'};}
function execute(state,opts={}){let r=preview(state,180,opts);if(!r.accepted)return {accepted:false,state,preview:r,reason:'closure_blocked'};let P=r.P;if(state.s.vinco){const h=path(state,180),back=H.auditPath(state.S,t=>h.at(1-t),h.speeds,{depth:18,maxEvaluations:1000000,...opts,thickness:state.thickness,stopFirst:true});if(!back.ok)return {accepted:false,state,preview:r,reason:'return_blocked',back};P=h.at(0);}return {accepted:true,state:{...state,P,completed:1,history:[...state.history,{P:state.P.map(p=>p.slice()),completed:0}]},preview:r};}
function undo(state){const h=state.history.at(-1);return h?{...state,P:h.P.map(p=>p.slice()),completed:h.completed,history:state.history.slice(0,-1)}:state;}
const api={prepare,path,preview,execute,undo};if(node)module.exports=api;else root.folhaV14=api;
})(typeof window!=='undefined'?window:this);
