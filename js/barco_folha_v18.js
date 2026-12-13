/* V18 — Motor do barco de origami: valida a malha e o contato entre camadas e simula a manipulação suave sem aceitar estados inválidos. */
/* V18: material reference and transactional soft manipulation. Never loads invalid target as state. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,F=node?require('./folha_v08'):root.folhaV08,C=node?require('./folha_v09'):root.folhaV09,V=node?require('./folha_v12'):root.folhaV12;
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
function reference19(recipe,motor){const r=motor.estados(recipe)[19];if(!r?.length)throw Error('Passo 19 indisponível');const a=F.fromPolygons(r.map(f=>({pts:f.p.map(p=>[p[0],0,p[1],p[2],p[3]])})),{id:'barco/material19',expectedArea:recipe.w*recipe.h});return {...a,metric:F.metric(a.sheet,a.P),contact:C.staticContact(a.sheet,a.P,{stopFirst:true}),scope:'referência plana ideal do passo 19, com camadas coincidentes; não é estado físico de espessura positiva'};}
function material(B){return F.create(B.uv,B.tri,{id:'barco/material-original',orientMaterial:true});}
function inspect(B,opts={}){const S=material(B);let frames=[];for(const key of ['q20','q21','quadros'])for(let i=0;i<B[key].length;i++){const P=B[key][i],m=F.metric(S,P),c=C.staticContact(S,P,{thickness:opts.thickness??.0001,maxPairs:opts.maxPairs??100000,stopFirst:true});frames.push({key,i,metric:m,contact:c});}return {topology:S.report,frames,scope:'quadros legados, sem offsets artificiais de renderização'};}
function start(S,P,opts={}){const metric=F.metric(S,P,opts.tolerance??1e-5),contact=C.staticContact(S,P,{...opts,stopFirst:true});return {ok:S.report.ok&&metric.ok&&contact.ok,metric,contact};}
// Soft dihedral memory: discrete bending energy, no positional welding. Defaults to zero stiffness unless supplied.
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),unit=a=>{let l=norm(a);if(l<1e-14)throw Error('Degenerate crease');return a.map(v=>v/l);},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function dihedral(P,h){let [a,b,c,d]=h.vertices.map(i=>P[i]),e=unit(sub(b,a)),n=unit(cross(sub(b,a),sub(c,a))),m=unit(cross(sub(a,b),sub(d,b)));return Math.atan2(dot(e,cross(n,m)),dot(n,m));}
function creaseMemory(S,P){let edges=new Map(),hinges=[];for(const f of S.F)for(let k=0;k<3;k++){let a=f[k],b=f[(k+1)%3],c=f[(k+2)%3],key=a<b?a+':'+b:b+':'+a;if(edges.has(key)){let old=edges.get(key);if(old.a!==b||old.b!==a)throw Error('Inconsistent face orientation');let h={vertices:[old.a,old.b,old.c,c],length:dist(S.uv[old.a],S.uv[old.b])};h.rest=dihedral(P,h);hinges.push(h);}else edges.set(key,{a,b,c});}return hinges;}
function bendEnergy(P,H,k=1){if(!Number.isFinite(k)||k<0)throw Error('Invalid stiffness');return H.reduce((s,h)=>s+.5*k*h.length*wrap(dihedral(P,h)-h.rest)**2,0);}
function bendAcceleration(P,H,k=1){let out=P.map(()=>[0,0,0]);if(!Number.isFinite(k)||k<0)throw Error('Invalid stiffness');if(k===0)return out;let Q=P.map(p=>p.slice());for(let h of H){let residual=wrap(dihedral(Q,h)-h.rest);if(Math.abs(residual)<1e-12)continue;let eps=Math.max(1e-9,h.length*1e-6);for(let i of h.vertices)for(let j=0;j<3;j++){let x=Q[i][j];Q[i][j]=x+eps;let a=dihedral(Q,h);Q[i][j]=x-eps;let b=dihedral(Q,h);Q[i][j]=x;out[i][j]-=k*h.length*residual*wrap(a-b)/(2*eps);}}return out;}
// Soft grip acceleration: no arbitrary vertex teleport or rigid glue; every accepted step is a full-sheet transaction.
function finiteVectors(A,n){return Array.isArray(A)&&A.length===n&&Array.from(A).every(v=>Array.isArray(v)&&v.length===3&&Array.from(v).every(Number.isFinite));}
function limitAcceleration(a,max){if(!Array.isArray(a)||a.length!==3||!Array.from(a).every(Number.isFinite))return false;const scale=Math.max(...a.map(Math.abs));if(scale===0)return true;const q=a.map(x=>x/scale),length=Math.hypot(...q);if(scale>max/length){const factor=max/length;for(let j=0;j<3;j++)a[j]=q[j]*factor;}return true;}
function manipulate(S,P,U,grips=[],opts={}){
 if(!Array.isArray(P)||!finiteVectors(P,S?.uv?.length)||!finiteVectors(U,P.length))throw Error('Invalid position or velocity vectors');
 const check=start(S,P,opts);
 const reject=reason=>({accepted:false,P:P.map(p=>p.slice()),velocities:U.map(v=>v.slice()),reason,check});
 if(!check.ok)return reject('initial_state_invalid');
 const mass=P.map(()=>1),acc=P.map(()=>[0,0,0]),k=opts.stiffness??20,damping=opts.damping??3,maxAcceleration=opts.maxAcceleration??2;
 if(![k,damping,maxAcceleration].every(x=>Number.isFinite(x)&&x>=0))throw Error('Invalid material parameters');
 for(let i=0;i<P.length;i++)for(let j=0;j<3;j++)acc[i][j]=-damping*U[i][j];
 for(const g of grips){
  if(!Number.isInteger(g.vertex)||!P[g.vertex]||!finiteVectors([g.target],1))throw Error('Invalid grip');
  if(k!==0)for(let j=0;j<3;j++)acc[g.vertex][j]+=k*(g.target[j]-P[g.vertex][j]);
 }
 if(opts.bendMemory){const b=bendAcceleration(P,opts.bendMemory,opts.bendStiffness??.001);for(let i=0;i<P.length;i++)for(let j=0;j<3;j++)acc[i][j]+=b[i][j];}
 for(const a of acc)if(!limitAcceleration(a,maxAcceleration))return reject('nonfinite_acceleration');
 const r=V.step(S,P,U,mass,{...opts,acceleration:acc});
 return {...r,scope:'soft grip / release, one full-sheet validated substep; no physical boat trajectory yet'};
}
const api={reference19,material,inspect,start,manipulate,creaseMemory,bendEnergy,bendAcceleration};if(node)module.exports=api;else root.barcoFolhaV18=api;})(typeof window!=='undefined'?window:this);
