const m2=require('./mec2.js'),R=Math.PI/180,FA=m2.M.FA;const {VERT,TRI}=m2;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
function atr(P,DEL){DEL=DEL||0.6/297;const tr=TRI.map(t=>{const p=t.v.map(i=>P[i]),n=cross(sub(p[1],p[0]),sub(p[2],p[0])),l=Math.hypot(n[0],n[1],n[2])||1;return {p,n:[n[0]/l,n[1]/l,n[2]/l],ku:t.v.map(i=>VERT[i].ku),t};});const pares={};let tot=0;
 for(let i=0;i<tr.length;i++)for(let j=0;j<tr.length;j++){if(i===j)continue;const A=tr[i],B=tr[j];if(A.ku.some(k=>B.ku.indexOf(k)>=0))continue;
  for(let e=0;e<3;e++){const p=A.p[e],q=A.p[(e+1)%3],dp=dot(sub(p,B.p[0]),B.n),dq=dot(sub(q,B.p[0]),B.n);if(!((dp>DEL&&dq<-DEL)||(dp<-DEL&&dq>DEL)))continue;const s=dp/(dp-dq),x=[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s,p[2]+(q[2]-p[2])*s];
   // dentro de B?
   const v0=sub(B.p[1],B.p[0]),v1=sub(B.p[2],B.p[0]),v2=sub(x,B.p[0]),d00=dot(v0,v0),d01=dot(v0,v1),d11=dot(v1,v1),d20=dot(v2,v0),d21=dot(v2,v1),den=d00*d11-d01*d01,b1=(d11*d20-d01*d21)/den,b2=(d00*d21-d01*d20)/den;if(b1<0||b2<0||b1+b2>1)continue;
   const nm=q=>{const pp=FA.papel[q.t.fi];return pp.lado+pp.tipo+(pp.dir||'')+q.t.k;};const k=nm(A)+' fura '+nm(B);pares[k]=(pares[k]||0)+1;tot++;}}
 return {tot,pares};}
module.exports={atr};
if(require.main===module){for(const ps of (process.argv[2]||'177,150,120,100,92,90,88,85,80,76,70,60,41').split(',').map(Number)){const r=atr(m2.pose(0,ps*R));console.log('psi',ps,'furos',r.tot,JSON.stringify(r.pares).slice(0,500));}
 for(const wp of [[.02,34],[.05,23],[.075,14]]){const r=atr(m2.pose(wp[0],wp[1]*R));console.log('w',wp[0],'psi',wp[1],'furos',r.tot,JSON.stringify(r.pares).slice(0,300));}}
