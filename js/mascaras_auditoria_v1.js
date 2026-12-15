/* Máscaras V1: auditoria não destrutiva e compactação de cópia histórica. */
(function(root){const api=(function maskAuditV1(){
  'use strict';
  function compact(m){
    if(!m||!Array.isArray(m.V)||!Array.isArray(m.F)||!m.F.length||m.V.length>100000||m.F.length>100000)throw Error('Malha ausente ou fora dos limites');
    const ids=new Map(),V=[],F=m.F.map(f=>{
      if(!Array.isArray(f)||f.length!==3||new Set(f).size!==3)throw Error('Face inválida');
      return f.map(i=>{
        if(!Number.isInteger(i)||i<0||i>=m.V.length)throw Error('Índice inválido');
        if(!ids.has(i)){const p=m.V[i];if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error('Coordenada inválida');ids.set(i,V.length);V.push(p.slice());}
        return ids.get(i);
      });
    });
    return {V,F,unused:m.V.length-V.length};
  }
  function inspect(m){
    const {V,F,unused}=compact(m),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const p of V)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}
    const dimensions=hi.map((n,k)=>n-lo[k]),s=Math.max(...dimensions);
    if(!Number.isFinite(s)||s<=0)throw Error('Dimensão inválida');
    const P=V.map(p=>p.map((x,k)=>(x-lo[k])/s)),edges=new Map(),faces=new Set(),used=new Set(),parent=V.map((_,i)=>i);let degenerate=0,duplicate=0;
    function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}
    for(const f of F){
      const key=f.slice().sort((a,b)=>a-b).join(':');if(faces.has(key))duplicate++;faces.add(key);
      const [a,b,c]=f.map(i=>P[i]),u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
      if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<=1e-12)degenerate++;
      for(let k=0;k<3;k++){const i=f[k],j=f[(k+1)%3],ek=i<j?i+':'+j:j+':'+i;const e=edges.get(ek)||{n:0,sign:0,i,j};e.n++;e.sign+=i<j?1:-1;edges.set(ek,e);parent[root(i)]=root(j);used.add(i);}
    }
    let boundary=0,nonManifold=0,orientation=0;const degree=new Map();
    for(const e of edges.values()){if(e.n===1){boundary++;for(const i of [e.i,e.j])degree.set(i,(degree.get(i)||0)+1);}else if(e.n>2)nonManifold++;else if(e.sign!==0)orientation++;}
    const irregularBoundary=[...degree.values()].filter(n=>n!==2).length,components=new Set([...used].map(root)).size;
    // Silhouette on a fixed square grid; compare the front projection with its reflection around the bounding-box centre.
    const N=48,grid=new Uint8Array(N*N),w=dimensions[0]/s,h=dimensions[1]/s;
    const points=P.map(p=>[(p[0]+(1-w)/2)*(N-2)+1,(p[1]+(1-h)/2)*(N-2)+1]);
    for(const f of F){const [a,b,c]=f.map(i=>points[i]);const orient=(p,q,x,y)=>(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]);const area=orient(a,b,c[0],c[1]);if(Math.abs(area)<1e-9)continue;
      for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<Math.min(N,Math.ceil(Math.max(a[1],b[1],c[1])));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<Math.min(N,Math.ceil(Math.max(a[0],b[0],c[0])));x++){const e=[orient(a,b,x+.5,y+.5),orient(b,c,x+.5,y+.5),orient(c,a,x+.5,y+.5)];if(e.every(t=>t>=-1e-8)||e.every(t=>t<=1e-8))grid[y*N+x]=1;}
    }
    let both=0,union=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=grid[y*N+x],b=grid[y*N+N-1-x];both+=a&&b;union+=a||b;}
    return {vertices:V.length,faces:F.length,unused,dimensions,depthWidthRatio:dimensions[0]>0?dimensions[2]/dimensions[0]:null,components,boundary,irregularBoundary,nonManifold,orientation,degenerate,duplicate,silhouetteMirrorIoU:union?both/union:null,geometryFlags:!!(degenerate||duplicate||nonManifold||orientation||irregularBoundary),photoValidation:'not_run',physicalValidation:'not_run'};
  }
  return {compact,inspect};
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.maskAuditV1=api;})(typeof window!=='undefined'?window:globalThis);
