/* ORIGAMI V25 — experimental registered layer-order guard. No personal video data. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.folhaV25=factory();})(typeof globalThis!=='undefined'?globalThis:this,function factory(){
  "use strict";
  const sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  const mul=(a,s)=>a.map(x=>x*s);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const norm=a=>Math.hypot(...a);
  const finitePoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
  function extrema(c){
    const [a,b,d,e]=c, A=3*e,B=2*d,C=b;
    const scale=Math.max(Math.abs(A),Math.abs(B),Math.abs(C));
    const ts=[0,1];
    if(scale>0){
      const p=A/scale,q=B/scale,r=C/scale;
      if(p===0){if(q!==0){const t=-r/q;if(t>0&&t<1)ts.push(t);}}
      else{
        const disc=q*q-4*p*r;
        if(disc>=0){
          const k=-0.5*(q+(q>=0?1:-1)*Math.sqrt(disc));
          const roots=k===0?[-q/(2*p)]:[k/p,r/k];
          for(const t of roots)if(t>0&&t<1)ts.push(t);
        }
      }
    }
    const values=ts.map(t=>({t,value:((e*t+d)*t+b)*t+a}));
    return values.reduce((x,y)=>y.value<x.value?y:x);
  }
  function witness(P,Q,w){
    if(!w||!Array.isArray(w.face)||w.face.length!==3||!Number.isInteger(w.vertex)||
      new Set([...w.face,w.vertex]).size!==4||[...w.face,w.vertex].some(i=>!Number.isInteger(i)||i<0||i>=P.length)||
      ![1,-1].includes(w.side)||!Number.isFinite(w.clearance)||w.clearance<0)throw Error("Invalid registered layer witness");
    const [a,b,c]=w.face, d=w.vertex;
    const u0=sub(P[b],P[a]),v0=sub(P[c],P[a]),r0=sub(P[d],P[a]);
    const u1=sub(Q[b],Q[a]),v1=sub(Q[c],Q[a]),r1=sub(Q[d],Q[a]);
    const du=sub(u1,u0),dv=sub(v1,v0),dr=sub(r1,r0);
    const n0=cross(u0,v0), nm=add(cross(u0,dv),cross(du,v0)), n2=cross(du,dv);
    const coeff=[dot(n0,r0),dot(n0,dr)+dot(nm,r0),dot(nm,dr)+dot(n2,r0),dot(n2,dr)].map(x=>x*w.side);
    const normalUpper=Math.max(norm(n0),norm(mul(add(cross(u0,v1),cross(u1,v0)),.5)),norm(cross(u1,v1)));
    if(!Number.isFinite(normalUpper)||!coeff.every(Number.isFinite))return {status:"uncertain",reason:"numeric_range"};
    const threshold=w.clearance*normalUpper;
    if(!Number.isFinite(threshold)||normalUpper===0)return {status:"uncertain",reason:"degenerate_reference"};
    const m=extrema(coeff);
    const scale=Math.max(...coeff.map(Math.abs),threshold,Number.MIN_VALUE);
    const eps=128*Number.EPSILON*scale;
    if(!Number.isFinite(m.value))return {status:"uncertain",reason:"numeric_range"};
    const status=m.value < -eps?"blocked":m.value>threshold+eps?"clear":"uncertain";
    return {status,reason:status==="blocked"?"registered_side_violation":status==="clear"?"positive_side_bound":"contact_or_clearance_unresolved",t:m.t,minSignedVolume:m.value,clearanceVolumeBound:threshold};
  }
  function audit(P,Q,witnesses){
    if(!Array.isArray(P)||!Array.isArray(Q)||P.length!==Q.length||!P.every(finitePoint)||!Q.every(finitePoint)||!Array.isArray(witnesses))throw Error("Invalid material trajectory");
    const seen=new Set();
    const records=witnesses.map(w=>{
      const r=witness(P,Q,w);
      const key=w.vertex+":"+w.face.slice().sort((a,b)=>a-b).join(":");
      if(seen.has(key))throw Error("Duplicate layer witness");
      seen.add(key);
      return {vertex:w.vertex,face:w.face.slice(),side:w.side,...r};
    });
    const accepted=records.length>0&&records.every(r=>r.status==="clear");
    return {accepted,scope:"registered_order_only_not_full_collision_or_strain_certificate",records};
  }
  function gate(P,Q,witnesses){
    const report=audit(P,Q,witnesses);
    return {...report,P:(report.accepted?Q:P).map(p=>p.slice())};
  }
  return {audit,gate};
});
