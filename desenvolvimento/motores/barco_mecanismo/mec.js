// Barco por MECANISMO de painéis rígidos (Claude, 22/11/2026). Uma folha só (malha de js/barco_malha.js: uv + tri), cada ponto no seu painel.
// Estados: psi = giro da "porta" do forro em volta da aresta inclinada da vela (180° = losango do passo 19, 0° = barco achatado),
//          w = meia abertura do fundo (0 = vela fechada; >0 = vela aberta por baixo em triângulos ligados).
const fs=require("fs"),D="C:/Users/Douglas/Downloads/Criatividade e Absorver/OrigamiSimulator-V04-TESTE/";
global.window=global.window||{};const B=require(D+"js/barco_malha.js");
const uv=B.uv,T=B.tri,FLAT=B.quadros[B.quadros.length-1];
const a=0.1767767,XC=0.3535534;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],len=p=>Math.hypot(p[0],p[1],p[2]),unit=p=>{const l=len(p)||1;return mul(p,1/l);};
function rot(p,o,k,th){const v=sub(p,o),c=Math.cos(th),s=Math.sin(th),kx=cross(k,v),kd=dot(k,v);return add(o,add(add(mul(v,c),mul(kx,s)),mul(k,kd*(1-c))));}
function circ2(c1,r1,c2,r2){const dx=c2[0]-c1[0],dy=c2[1]-c1[1],d=Math.hypot(dx,dy);if(d<1e-9)return null;const A=(r1*r1-r2*r2+d*d)/(2*d),h2=r1*r1-A*A;if(h2<-1e-7)return null;const h=Math.sqrt(Math.max(0,h2)),mx=c1[0]+dx*A/d,my=c1[1]+dy*A/d;return [[mx-dy*h/d,my+dx*h/d],[mx+dy*h/d,my-dx*h/d]];}
function newton2(f,x0){let x=x0.slice();for(let it=0;it<80;it++){const F=f(x),h=1e-7,J=[[0,0],[0,0]];for(let j=0;j<2;j++){const y=x.slice();y[j]+=h;const G=f(y);J[0][j]=(G[0]-F[0])/h;J[1][j]=(G[1]-F[1])/h;}const det=J[0][0]*J[1][1]-J[0][1]*J[1][0];if(Math.abs(det)<1e-16)break;const dx=[(-F[0]*J[1][1]+F[1]*J[0][1])/det,(-J[0][0]*F[1]+J[1][0]*F[0])/det];x[0]+=dx[0];x[1]+=dx[1];if(Math.hypot(dx[0],dx[1])<1e-13)break;}return x;}

// ---------- pontos-chave do mecanismo (lado A = y negativo; B é o espelho)
function pontos(w,psi){
  w=Math.max(w,1e-5);psi=Math.min(Math.PI-1e-4,Math.max(1e-4,psi));
  const zp=Math.sqrt(a*a-w*w);
  const ml=newton2(v=>[(v[0]-a)**2+w*w+v[1]**2-a*a, v[0]**2+(zp-v[1])**2-a*a],[w*w/a,-w*w/a]);
  const P=[0,0,zp],Cfl=[-a,-w,0],Cfr=[a,-w,0],ML=[-ml[0],0,ml[1]],MR=[ml[0],0,ml[1]];
  const Gl0=add(Cfl,sub(P,ML)),k=unit(sub(P,Cfl));
  let Gl=rot(Gl0,Cfl,k,psi);if(Gl[1]>Gl0[1]+1e-9)Gl=rot(Gl0,Cfl,k,-psi);
  const t=circ2([Cfl[0],Cfl[2]],Math.sqrt(2*a*a-w*w),[Gl[0],Gl[2]],Math.sqrt(Math.max(0,a*a-Gl[1]*Gl[1])));if(!t)return null;
  // das duas soluções uma é sempre o bico da vela (painel dobrado em cima da porta): a ponta de verdade é a OUTRA
  const dP=q=>Math.hypot(q[0]-P[0],q[1]-P[2]),tt=psi>=Math.PI/2?[P[0],P[2]]:(dP(t[0])>dP(t[1])?t[0]:t[1]),TL=[tt[0],0,tt[1]]; // do losango (180°) até 90° as duas pontas ficam juntas no bico; abaixo de 90° elas se afastam
  const g=circ2([-w,0],a,[Gl[1],Gl[2]],Math.sqrt(Math.max(0,a*a-Gl[0]*Gl[0])));if(!g)return null;
  const dG=q=>Math.hypot(q[0]-P[1],q[1]-P[2]),gg=dG(g[0])>dG(g[1])?g[0]:g[1],Gm=[0,gg[0],gg[1]];
  const mx=p=>[-p[0],p[1],p[2]];
  return {P,Cfl,Cfr,ML,MR,Gl,Gr:mx(Gl),TL,TR:mx(TL),Gm,zp,w,psi};
}

// ---------- facetas (regiões planas do barco achatado) e papéis
function facetas(){
  const mp=T.map(t=>{const i=t[0],j=t[1],k=t[2],u1=[uv[j][0]-uv[i][0],uv[j][1]-uv[i][1]],u2=[uv[k][0]-uv[i][0],uv[k][1]-uv[i][1]],p1=[FLAT[j][0]-FLAT[i][0],FLAT[j][2]-FLAT[i][2]],p2=[FLAT[k][0]-FLAT[i][0],FLAT[k][2]-FLAT[i][2]],det=u1[0]*u2[1]-u1[1]*u2[0];
    const I=[[u2[1]/det,-u2[0]/det],[-u1[1]/det,u1[0]/det]];
    const M=[[p1[0]*I[0][0]+p2[0]*I[1][0],p1[0]*I[0][1]+p2[0]*I[1][1]],[p1[1]*I[0][0]+p2[1]*I[1][0],p1[1]*I[0][1]+p2[1]*I[1][1]]];
    return {s:M[0][0]*M[1][1]-M[0][1]*M[1][0]>0?1:-1,ang:Math.round(Math.atan2(M[1][0],M[0][0])*180/Math.PI/15)*15};});
  const E={};T.forEach((t,ti)=>{for(let k=0;k<3;k++){const p=t[k],q=t[(k+1)%3],key=p<q?p+'-'+q:q+'-'+p;(E[key]=E[key]||[]).push(ti);}});
  const pai=T.map((_,i)=>i),ach=x=>{while(pai[x]!==x){pai[x]=pai[pai[x]];x=pai[x];}return x;};
  Object.values(E).forEach(l=>{if(l.length===2&&mp[l[0]].s===mp[l[1]].s&&((mp[l[0]].ang-mp[l[1]].ang+540)%360-180)===0)pai[ach(l[0])]=ach(l[1]);});
  const g={};T.forEach((t,i)=>{(g[ach(i)]=g[ach(i)]||[]).push(i);});
  const F=Object.values(g).map(l=>{let ar=0,y=0,x=0;const vs=new Set();
    l.forEach(i=>{const t=T[i],A=Math.abs((uv[t[1]][0]-uv[t[0]][0])*(uv[t[2]][1]-uv[t[0]][1])-(uv[t[1]][1]-uv[t[0]][1])*(uv[t[2]][0]-uv[t[0]][0]))/2;ar+=A;t.forEach(k=>{y+=FLAT[k][1]*A/3;x+=FLAT[k][0]*A/3;vs.add(k);});});
    return {tris:l,area:ar,y:y/ar,x:x/ar,vs:[...vs],s:mp[l[0]].s,ang:mp[l[0]].ang};});
  const de=[];F.forEach((f,i)=>f.tris.forEach(t=>de[t]=i));
  const adj=F.map(()=>({}));
  Object.entries(E).forEach(([k,l])=>{if(l.length===2&&de[l[0]]!==de[l[1]]){const pq=k.split('-').map(Number),L=Math.hypot(uv[pq[0]][0]-uv[pq[1]][0],uv[pq[0]][1]-uv[pq[1]][1]);adj[de[l[0]]][de[l[1]]]=(adj[de[l[0]]][de[l[1]]]||0)+L;adj[de[l[1]]][de[l[0]]]=(adj[de[l[1]]][de[l[0]]]||0)+L;}});
  const perto=(v,x)=>Math.abs(v-x)<.004;
  const cascos=F.map((f,i)=>i).filter(i=>perto(F[i].area,.0937)).sort((p,q)=>F[p].y-F[q].y);
  const papel=F.map(()=>null);
  cascos.forEach((h,si)=>{const lado=si===0?'A':'B';papel[h]={lado,tipo:'casco',cam:0};
    Object.keys(adj[h]).map(Number).forEach(n=>{
      if(perto(F[n].area,.0313)){papel[n]={lado,tipo:'vela',cam:3};Object.keys(adj[n]).map(Number).forEach(m=>{if(perto(F[m].area,.0156))papel[m]={lado,tipo:'aba',dir:F[m].x>XC?'R':'L',cam:4};});}
      else if(perto(F[n].area,.0821)){papel[n]={lado,tipo:'faixa',cam:1};Object.keys(adj[n]).map(Number).forEach(m=>{if(perto(F[m].area,.0107))papel[m]={lado,tipo:'ponta',cam:2};});}
      else if(perto(F[n].area,.0469))papel[n]={lado,tipo:'forro',dir:F[n].x>XC?'R':'L',cam:5};});});
  return {F,papel,de,E};
}
const FA=facetas();

// ---------- coordenadas planas ideais (X ao longo do barco, 0 no meio; Z para cima, 0 no fundo) por faceta, tiradas do uv (isometria exata)
function planoIdeal(){
  const Z0=Math.min(...FLAT.map(p=>p[2]));
  const out=FA.F.map(f=>{const n=f.vs.length,cu=[0,0],cp=[0,0];
    f.vs.forEach(v=>{cu[0]+=uv[v][0]/n;cu[1]+=uv[v][1]/n;cp[0]+=(FLAT[v][0]-XC)/n;cp[1]+=(FLAT[v][2]-Z0)/n;});
    let Sxx=0,Sxy=0,Syx=0,Syy=0;
    f.vs.forEach(v=>{const u=[uv[v][0]-cu[0],uv[v][1]-cu[1]],p=[FLAT[v][0]-XC-cp[0],FLAT[v][2]-Z0-cp[1]];Sxx+=u[0]*p[0];Sxy+=u[0]*p[1];Syx+=u[1]*p[0];Syy+=u[1]*p[1];});
    let R;
    if(f.s>0){const th=Math.atan2(Sxy-Syx,Sxx+Syy);R=[[Math.cos(th),-Math.sin(th)],[Math.sin(th),Math.cos(th)]];}
    else{const th=Math.atan2(Sxy+Syx,Sxx-Syy);R=[[Math.cos(th),Math.sin(th)],[Math.sin(th),-Math.cos(th)]];}
    const exatos=[0,1,-1,Math.SQRT1_2,-Math.SQRT1_2];
    R=R.map(r=>r.map(v=>exatos.reduce((b,x)=>Math.abs(x-v)<Math.abs(b-v)?x:b,9)));
    const m={};f.vs.forEach(v=>{const u=[uv[v][0]-cu[0],uv[v][1]-cu[1]];m[v]=[R[0][0]*u[0]+R[0][1]*u[1]+cp[0],R[1][0]*u[0]+R[1][1]*u[1]+cp[1]];});
    return m;});
  const passo=a/8;
  out.forEach((m,fi)=>{const tp=FA.papel[fi].tipo;if(tp==='faixa'||tp==='ponta')return;let dx=0,dz=0,n=0;Object.values(m).forEach(p=>{dx+=p[0]-Math.round(p[0]/passo)*passo;dz+=p[1]-Math.round(p[1]/passo)*passo;n++;});dx/=n;dz/=n;Object.values(m).forEach(p=>{p[0]-=dx;p[1]-=dz;});});
  // faixa (aba da borda) e pontinhas não caem na grade: encaixam pelos pontos que dividem com o vizinho já certo (casco -> faixa -> ponta)
  ['faixa','ponta'].forEach(tp=>{out.forEach((m,fi)=>{if(FA.papel[fi].tipo!==tp)return;const viz=tp==='faixa'?'casco':'faixa';let dx=0,dz=0,n=0;
    out.forEach((m2,fj)=>{if(FA.papel[fj].tipo!==viz||FA.papel[fj].lado!==FA.papel[fi].lado)return;Object.keys(m).forEach(v=>{if(m2[v]){dx+=m2[v][0]-m[v][0];dz+=m2[v][1]-m[v][1];n++;}});});
    if(n){dx/=n;dz/=n;Object.values(m).forEach(p=>{p[0]+=dx;p[1]+=dz;});}});});
  return {m:out,Z0};
}
const PI=planoIdeal();

// ---------- painéis: triângulo plano -> triângulo 3D
function paineis(S,papel){
  const fl={Cl:[-a,0],Cr:[a,0],P:[0,a],M:[0,0],Gl:[-a,a],Gr:[a,a],Gm:[0,a],TL:[-2*a,a],TR:[2*a,a]};
  if(papel.tipo==='vela')return [[[fl.Cl,fl.Cr,fl.P],[S.Cfl,S.Cfr,S.P]]];
  if(papel.tipo==='aba'){
    if(papel.dir==='L')return [[[fl.Cl,fl.M,fl.P],[S.Cfl,S.ML,S.P]]];
    return [[[fl.Cr,fl.M,fl.P],[S.Cfr,S.MR,S.P]]];
  }
  if(papel.tipo==='forro'){
    if(papel.dir==='L')return [[[fl.Cl,fl.TL,fl.Gl],[S.Cfl,S.TL,S.Gl]],[[fl.Cl,fl.Gl,fl.P],[S.Cfl,S.Gl,S.P]],[[fl.Cl,fl.P,fl.M],[S.Cfl,S.P,S.ML]]];
    return [[[fl.Cr,fl.TR,fl.Gr],[S.Cfr,S.TR,S.Gr]],[[fl.Cr,fl.Gr,fl.P],[S.Cfr,S.Gr,S.P]],[[fl.Cr,fl.P,fl.M],[S.Cfr,S.P,S.MR]]];
  }
  return [[[fl.Cl,fl.Cr,fl.Gm],[S.Cfl,S.Cfr,S.Gm]],[[fl.Cl,fl.Gm,fl.Gl],[S.Cfl,S.Gm,S.Gl]],[[fl.Cl,fl.Gl,fl.TL],[S.Cfl,S.Gl,S.TL]],[[fl.Cr,fl.Gm,fl.Gr],[S.Cfr,S.Gm,S.Gr]],[[fl.Cr,fl.Gr,fl.TR],[S.Cfr,S.Gr,S.TR]]];
}
function bari(p,t){const A=t[0],Bq=t[1],C=t[2],d=(Bq[0]-A[0])*(C[1]-A[1])-(Bq[1]-A[1])*(C[0]-A[0]),u=((p[0]-A[0])*(C[1]-A[1])-(p[1]-A[1])*(C[0]-A[0]))/d,v=((Bq[0]-A[0])*(p[1]-A[1])-(Bq[1]-A[1])*(p[0]-A[0]))/d;return [1-u-v,u,v];}
// painel de cada TRIÂNGULO da malha (pelo centro)
const S_REF=pontos(.05,.5);
const PAINEL_TRI=T.map((t,ti)=>{const fi=FA.de[ti],pp=FA.papel[fi],m=PI.m[fi],c=[0,0];t.forEach(v=>{c[0]+=m[v][0]/3;c[1]+=m[v][1]/3;});
  const ps=paineis(S_REF,pp);let best=0,bv=-9;ps.forEach((p,i)=>{const b=Math.min.apply(null,bari(c,p[0]));if(b>bv){bv=b;best=i;}});return best;});

// ---------- pose: posições 3D dos 361 pontos (coordenadas do site)
function pose(w,psi,opc){
  opc=opc||{};const S=pontos(w,psi);if(!S)return null;
  const g=opc.gap!==undefined?opc.gap:.0012,YM=opc.ymid!==undefined?opc.ymid:.2995,acc=uv.map(()=>[0,0,0,0]);
  T.forEach((t,ti)=>{const fi=FA.de[ti],pp=FA.papel[fi],m=PI.m[fi],pn=paineis(S,pp)[PAINEL_TRI[ti]],fl=pn[0],d3=pn[1];
    const e1=sub(d3[1],d3[0]),e2=sub(d3[2],d3[0]),f1=[fl[1][0]-fl[0][0],fl[1][1]-fl[0][1]],f2=[fl[2][0]-fl[0][0],fl[2][1]-fl[0][1]],sg=(f1[0]*f2[1]-f1[1]*f2[0])>0?1:-1;
    let n=unit(cross(e1,e2));n=mul(n,-sg); // "para fora" do lado A (no achatado é -y)
    t.forEach(v=>{const b=bari(m[v],fl);let p=add(add(mul(d3[0],b[0]),mul(d3[1],b[1])),mul(d3[2],b[2]));p=add(p,mul(n,-pp.cam*g));if(pp.lado==='B')p=[p[0],-p[1],p[2]];acc[v][0]+=p[0];acc[v][1]+=p[1];acc[v][2]+=p[2];acc[v][3]++;});});
  return acc.map(q=>[+(q[0]/q[3]+XC).toFixed(5),+(q[1]/q[3]+YM).toFixed(5),+(q[2]/q[3]+PI.Z0).toFixed(5)]);
}

// ---------- medidas
const ARESTAS=Object.keys(FA.E).map(k=>k.split('-').map(Number));
function esticar(P){let mx=0,sm=0;ARESTAS.forEach(e=>{const p=e[0],q=e[1],r=Math.hypot(uv[p][0]-uv[q][0],uv[p][1]-uv[q][1]),l=Math.hypot(P[p][0]-P[q][0],P[p][1]-P[q][1],P[p][2]-P[q][2]),s=Math.abs(l/r-1);mx=Math.max(mx,s);sm+=s;});return {max:+mx.toFixed(4),med:+(sm/ARESTAS.length).toFixed(5)};}
module.exports={pontos,pose,esticar,FA,PI,T,uv,B,a,XC,PAINEL_TRI,paineis,FLAT};

if(require.main===module){
  console.log('papéis:',FA.papel.map((p,i)=>i+':'+(p?p.lado+p.tipo+(p.dir||''):'??')).join(' '));
  const dif=(P,Q)=>{let m=0,s=0;P.forEach((p,i)=>{const d=Math.hypot(p[0]-Q[i][0],p[1]-Q[i][1],p[2]-Q[i][2]);m=Math.max(m,d);s+=d;});return 'máx '+(m*297).toFixed(1)+' mm, média '+(s/P.length*297).toFixed(1)+' mm';};
  const chato=pose(0,0,{gap:0}),los=pose(0,Math.PI,{gap:0});
  console.log('achatado: esticar',JSON.stringify(esticar(chato)),'| contra o fim do passo 20 antigo:',dif(chato,FLAT));
  console.log('losango : esticar',JSON.stringify(esticar(los)),'| contra o começo do passo 20 antigo:',dif(los,B.quadros[0]));
  for(const wp of [[0,150],[0,90],[0,45],[0,25],[.04,25],[.07,10],[.09,5]]){const P=pose(wp[0],wp[1]*Math.PI/180,{gap:0});console.log('w',wp[0],'psi',wp[1],P?JSON.stringify(esticar(P)):'sem solução');}
}
