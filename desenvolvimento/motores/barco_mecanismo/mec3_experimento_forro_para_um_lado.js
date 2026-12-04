// EXPERIMENTO NAO INSTALADO (22/11): o forro girando para um lado estica 0% mas atravessa a vela em muitos quadros (ver saida do proprio arquivo). Fica guardado como ponto de partida.
// Mecanismo completo do barquinho (Claude, 22/11/2026), agora com o FORRO girando para um lado, como no papel de verdade.
// No losango (passo 19) cada forro (a aba dupla de dentro, uma à esquerda e uma à direita) está pendurado para BAIXO do fundo da vela.
// Para virar barco ele gira em volta da linha do fundo, passando por UM dos lados (aqui o lado A), até encostar em pé na vela.
// Estados:
//   {theta,tau}  (w = 0): theta = giro do forro (180° = para baixo, no losango; 0° = em pé, encostado na vela);
//                         tau = direção da ponta da proa vista do canto de baixo (45° = pontas juntas no bico; 135° = barco todo esticado)
//   {w,psi}      (forro já em pé, tudo simétrico): w = meia abertura do fundo; psi = giro da "porta" do forro (mec.js)
const M=require('./mec.js'),m2=require('./mec2.js');const {FA,PI,a,XC}=M,{VERT,TRI}=m2;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=p=>{const l=Math.hypot(p[0],p[1],p[2])||1;return mul(p,1/l);};
const mx=p=>[-p[0],p[1],p[2]],my=p=>[p[0],-p[1],p[2]];
function circ2(c1,r1,c2,r2){const dx=c2[0]-c1[0],dy=c2[1]-c1[1],d=Math.hypot(dx,dy);if(d<1e-9)return null;const A=(r1*r1-r2*r2+d*d)/(2*d),h2=r1*r1-A*A;if(h2<-1e-7)return null;const h=Math.sqrt(Math.max(0,h2)),ex=c1[0]+dx*A/d,ey=c1[1]+dy*A/d;return [[ex-dy*h/d,ey+dx*h/d],[ex+dy*h/d,ey-dx*h/d]];}

// ---------- pontos dos dois lados
function lados(est){
  if(est.w!==undefined){const S=M.pontos(est.w,est.psi);if(!S)return null;S.Pf=S.P;const B={};Object.keys(S).forEach(k=>{B[k]=Array.isArray(S[k])?my(S[k]):S[k];});return {A:S,B:B};}
  const th=est.theta,ta=est.tau,Cl=[-a,0,0],Cr=[a,0,0],Mm=[0,0,0],P=[0,0,a];
  const Pf=[0,-a*Math.sin(th),a*Math.cos(th)],pf=unit(sub(Pf,Cl)),t=[Math.cos(ta),0,Math.sin(ta)],T=add(Cl,mul(t,a*Math.SQRT2));
  const c=Math.max(0,dot(pf,t)),k=Math.SQRT1_2/(1+c),g0=mul(add(pf,t),k),gam=Math.sqrt(Math.max(0,c/(1+c)));
  let n=cross(pf,t);const ln=Math.hypot(n[0],n[1],n[2]);n=ln>1e-9?mul(n,1/ln):[0,-1,0];
  let g1=add(g0,mul(n,gam)),g2=sub(g0,mul(n,gam));if(g1[1]>g2[1]){const x=g1;g1=g2;g2=x;} // g1 = o de y menor = lado A
  function lado(g){const Gl=add(Cl,mul(g,a));const s=circ2([0,0],a,[Gl[1],Gl[2]],Math.sqrt(Math.max(0,a*a-Gl[0]*Gl[0])));let Gm;
    if(!s)Gm=[0,Pf[1],Pf[2]];else{const d=q=>Math.hypot(q[0]-Pf[1],q[1]-Pf[2]),gg=d(s[0])>d(s[1])?s[0]:s[1];Gm=[0,gg[0],gg[1]];}
    return {P:P,Cfl:Cl,Cfr:Cr,ML:Mm,MR:Mm,Gl:Gl,Gr:mx(Gl),TL:T,TR:mx(T),Gm:Gm,Pf:Pf};}
  return {A:lado(g1),B:lado(g2)};
}
// ---------- painéis (triângulo plano -> triângulo 3D) com o bico do forro (Pf) separado do bico da vela (P)
function paineis(S,papel){
  const fl={Cl:[-a,0],Cr:[a,0],P:[0,a],M:[0,0],Gl:[-a,a],Gr:[a,a],Gm:[0,a],TL:[-2*a,a],TR:[2*a,a]};
  if(papel.tipo==='vela')return [[[fl.Cl,fl.Cr,fl.P],[S.Cfl,S.Cfr,S.P]]];
  if(papel.tipo==='aba'){if(papel.dir==='L')return [[[fl.Cl,fl.M,fl.P],[S.Cfl,S.ML,S.P]]];return [[[fl.Cr,fl.M,fl.P],[S.Cfr,S.MR,S.P]]];}
  if(papel.tipo==='forro'){
    if(papel.dir==='L')return [[[fl.Cl,fl.TL,fl.Gl],[S.Cfl,S.TL,S.Gl]],[[fl.Cl,fl.Gl,fl.P],[S.Cfl,S.Gl,S.Pf]],[[fl.Cl,fl.P,fl.M],[S.Cfl,S.Pf,S.ML]]];
    return [[[fl.Cr,fl.TR,fl.Gr],[S.Cfr,S.TR,S.Gr]],[[fl.Cr,fl.Gr,fl.P],[S.Cfr,S.Gr,S.Pf]],[[fl.Cr,fl.P,fl.M],[S.Cfr,S.Pf,S.MR]]];}
  return [[[fl.Cl,fl.Cr,fl.Gm],[S.Cfl,S.Cfr,S.Gm]],[[fl.Cl,fl.Gm,fl.Gl],[S.Cfl,S.Gm,S.Gl]],[[fl.Cl,fl.Gl,fl.TL],[S.Cfl,S.Gl,S.TL]],[[fl.Cr,fl.Gm,fl.Gr],[S.Cfr,S.Gm,S.Gr]],[[fl.Cr,fl.Gr,fl.TR],[S.Cfr,S.Gr,S.TR]]];
}
function bari(p,t){const A=t[0],B=t[1],C=t[2],d=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]),u=((p[0]-A[0])*(C[1]-A[1])-(p[1]-A[1])*(C[0]-A[0]))/d,v=((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]))/d;return [1-u-v,u,v];}
// posto (camadas até o plano do meio, para o lado de fora) e sub (camadas ao longo da normal do corpo do painel)
function posto(pp,k){const proa=(k===2||k===4);
  if(pp.tipo==='casco')return k===0?[6,0]:proa?[5,-4]:[9,0];
  if(pp.tipo==='faixa')return k===0?[6,1]:proa?[5,-3]:[9,1];
  if(pp.tipo==='ponta')return [5,-2];
  if(pp.tipo==='forro')return k===0?[5,-1]:k===1?[3.5,-1]:[.5,-.5]; // porta e colado levam um 'sub' próprio: continuam separados quando o forro fica deitado
  if(pp.tipo==='vela')return [3,0];return [2,0];}
// ---------- pose
function pose(est,opc){
  opc=opc||{};const L=lados(est);if(!L)return null;const g=opc.gap!==undefined?opc.gap:.0008,YM=opc.ymid!==undefined?opc.ymid:.2995,cache={};
  return VERT.map(v=>{const pp=FA.papel[v.fi],S=L[pp.lado],fora=pp.lado==='A'?-1:1,acc=[0,0,0];let ps=cache[v.fi];if(!ps)ps=cache[v.fi]=paineis(S,pp);
    v.paineis.forEach(k=>{const fl=ps[k][0],d3=ps[k][1],b=bari(v.flat,fl),e1=sub(d3[1],d3[0]),e2=sub(d3[2],d3[0]),sg=((fl[1][0]-fl[0][0])*(fl[2][1]-fl[0][1])-(fl[1][1]-fl[0][1])*(fl[2][0]-fl[0][0]))>0?1:-1;
      let n=mul(unit(cross(e1,e2)),-sg);                 // normal do corpo: no achatado aponta +y
      if(pp.lado==='B')n=mul(n,-1);                       // no lado B o "para dentro" é o contrário
      const pq=posto(pp,k),nF=(n[1]*fora>0)?n:mul(n,-1),sy=Math.min(1,Math.abs(n[1])/.2); // nF = normal virada para o lado de fora (em y)
      let p=add(add(mul(d3[0],b[0]),mul(d3[1],b[1])),mul(d3[2],b[2]));p=add(p,add(mul(nF,pq[0]*g*sy),mul(n,pq[1]*g)));acc[0]+=p[0];acc[1]+=p[1];acc[2]+=p[2];});
    const q=mul(acc,1/v.paineis.length);return [+(q[0]+XC).toFixed(5),+(q[1]+YM).toFixed(5),+(q[2]+PI.Z0).toFixed(5)];});
}
function medidas(P){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;P.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);});return {comp:+(x1-x0).toFixed(3),larg:+(y1-y0).toFixed(3),alt:+(z1-z0).toFixed(3)};}
module.exports={lados,pose,paineis,medidas,esticar:m2.esticar,atravessa:m2.atravessa,VERT,TRI,M,m2};
if(require.main===module){
  const R=Math.PI/180;console.log('theta tau  -> comp larg alt | esticar | atravessa');
  for(const tt of [[178,45],[150,45],[120,45],[90,45],[60,45],[45,45],[100,60],[80,70],[70,80],[60,90],[50,100],[45,110],[40,119],[30,119],[20,125],[5,133],[1,134.5]]){
    const e={theta:tt[0]*R,tau:tt[1]*R},P=pose(e),at=m2.atravessa(P);console.log(String(tt[0]).padStart(4),String(tt[1]).padStart(5),JSON.stringify(medidas(P)),m2.esticar(pose(e,{gap:0})),at.n,at.n?JSON.stringify(at.pares).slice(0,260):'');}
}
