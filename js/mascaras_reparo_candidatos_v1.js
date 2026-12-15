/* Candidate repairs only: no overwriting original catalog or automatic promotion. */
(function(root){'use strict';
const A=typeof module==='object'?require('./origami_v02'):root.origamiV02;
const clone=m=>JSON.parse(JSON.stringify(m)),edge=(a,b)=>a<b?a+':'+b:b+':'+a;
function splitFans(m){
 const r=clone(m),E=new Map(),fans=new Map(),adj=r.F.map(()=>[]);
 for(let i=0;i<r.F.length;i++)for(let j=0;j<3;j++){const a=r.F[i][j],b=r.F[i][(j+1)%3],k=edge(a,b);if(!E.has(k))E.set(k,[]);E.get(k).push(i);if(!fans.has(a))fans.set(a,[]);fans.get(a).push(i);}
 for(const e of E.values())if(e.length===2){adj[e[0]].push(e[1]);adj[e[1]].push(e[0]);}
 const splits=[];
 // Determine components against original connectivity before applying any changes.
 for(const [v,fan] of fans){const pending=new Set(fan),parts=[];while(pending.size){let q=[pending.values().next().value];pending.delete(q[0]);for(let i=0;i<q.length;i++)for(const b of adj[q[i]])if(pending.has(b)&&m.F[b].includes(v)){pending.delete(b);q.push(b);}parts.push(q);}
 for(const part of parts.slice(1)){let id=r.V.length;r.V.push(m.V[v].slice());for(const i of part)r.F[i]=r.F[i].map(k=>k===v?id:k);splits.push({original:v,duplicate:id,faces:part.slice()});}}
 return {mesh:r,splits};
}
const sub=(a,b)=>a.map((v,k)=>v-b[k]),dot=(a,b)=>a.reduce((s,v,k)=>s+v*b[k],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const n=Math.hypot(...a);return a.map(v=>v/n);};
function surfaceArea(m){return m.F.reduce((s,f)=>{let [a,b,c]=f.map(i=>m.V[i]);return s+Math.hypot(...cross(sub(b,a),sub(c,a)))/2;},0);}
function raster(m,d,ref,N=128){
 const view=unit(d),u=unit(cross(Math.abs(view[1])>.9?[1,0,0]:[0,1,0],view)),v=cross(view,u);
 const project=p=>[dot(p,u),dot(p,v),dot(p,view)],p=m.V.map(project),refP=ref.F.flatMap(f=>f.map(i=>project(ref.V[i])));
 let lo=[0,1].map(k=>Math.min(...refP.map(p=>p[k]))),hi=[0,1].map(k=>Math.max(...refP.map(p=>p[k]))),scale=(N-4)/Math.max(hi[0]-lo[0],hi[1]-lo[1]),cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2;
 const q=p.map(([x,y,z])=>[(x-cx)*scale+N/2,(cy-y)*scale+N/2,z]),mask=new Uint8Array(N*N),depth=new Float64Array(N*N).fill(-Infinity);
 const orient=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
 for(const f of m.F){let [a,b,c]=f.map(i=>q[i]),ar=orient(a,b,c[0],c[1]);if(Math.abs(ar)<1e-10)continue;
 for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<Math.min(N,Math.ceil(Math.max(a[1],b[1],c[1])));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<Math.min(N,Math.ceil(Math.max(a[0],b[0],c[0])));x++){
 const w=[orient(b,c,x+.5,y+.5)/ar,orient(c,a,x+.5,y+.5)/ar,orient(a,b,x+.5,y+.5)/ar];if(w.some(t=>t< -1e-9))continue;let k=y*N+x,z=w[0]*a[2]+w[1]*b[2]+w[2]*c[2];mask[k]=1;depth[k]=Math.max(depth[k],z);
 }}
 return {mask,depth,N};
}
function compare(a,b,N=128){let rows=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){if(!x&&!y&&!z)continue;let dir=[x,y,z],p=raster(a,dir,a,N),q=raster(b,dir,a,N),diff=0,shared=0,maxDepth=0;for(let i=0;i<p.mask.length;i++){if(p.mask[i]!==q.mask[i])diff++;if(p.mask[i]&&q.mask[i]){shared++;maxDepth=Math.max(maxDepth,Math.abs(p.depth[i]-q.depth[i]));}}rows.push({dir,differentPixels:diff,shared,maxDepth});}return rows;}
function candidate(mesh){
 const before=A.audit(mesh);if(before.ok)return {status:'already_valid',before};
 if(before.bad||before.duplicates||before.nonManifold||before.orientation)return {status:'unsupported',before};
 let r=clone(mesh),actions=[];
 if(before.degenerate){const res=A.repairTopology(r);r=res.mesh;actions.push({kind:'retriangulate',changed:res.changed});}
 if(A.audit(r).nonManifoldVertices){const s=splitFans(r);r=s.mesh;actions.push({kind:'split_coincident_fans',splits:s.splits});}
 const after=A.audit(r),views=compare(mesh,r),areaBefore=surfaceArea(mesh),areaAfter=surfaceArea(r);
 const geometryPreserved=views.every(v=>v.differentPixels===0&&v.maxDepth<1e-7)&&Math.abs(areaBefore-areaAfter)<1e-7;
 return {status:after.ok&&geometryPreserved?'candidate_only':'blocked',before,after,actions,views,areaBefore,areaAfter,geometryPreserved,mesh:r,physicalValidation:'not_run',photoValidation:'not_run'};
}
const api={candidate,compare,raster,surfaceArea};if(typeof module==='object')module.exports=api;else root.maskRepairCandidatesV1=api;
})(typeof window!=='undefined'?window:this);
