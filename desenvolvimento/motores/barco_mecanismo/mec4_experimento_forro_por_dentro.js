// EXPERIMENTO NAO INSTALADO (25/11/2026, Claude). Forro subindo por dentro com duas linhas provisórias (papel não estica: 0,03%), mas em
// todo caminho psi x phi testado ele atravessa o casco/faixa de baixo (phi 10-80) ou a proa (phi 100-170). Ver LEIA.md, seção 'Forro (25/11)'.
// mec4 (Claude, 25/11/2026): mecanismo do barco + o FORRO subindo por dentro no começo do passo 20 (sem salto).
// No losango do passo 19 o forro fica pendurado para baixo (o canto P_f do forro está na ponta de baixo, junto do meio do casco).
// No barco ele fica em pé por dentro da vela. Entre os dois é uma "dobra invertida para dentro": a ponta P_f gira no plano do meio,
// pelo lado da proa, de baixo (phi=0) até o bico (phi=180). Para o papel não esticar, cada triângulo do forro dobra numa linha
// provisória que sai do canto reto e vai ao meio da diagonal (ponto H): o forro de cada lado "abre como um bolso" e depois fecha.
// O pedaço da proa do forro (k0) pode soltar do casco durante a virada (gira na linha Cl-TL) e volta a encostar no fim.
const M=require('C:/Users/Douglas/Downloads/Criatividade e Absorver/OrigamiSimulator-V04-TESTE/motores/barco_mecanismo/mec.js');
const {FA,PI,uv,T,a,XC,pontos,paineis}=M;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],len=p=>Math.hypot(p[0],p[1],p[2]),unit=p=>{const l=len(p)||1;return mul(p,1/l);};
function bari(p,t){const A=t[0],B=t[1],C=t[2],d=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]),u=((p[0]-A[0])*(C[1]-A[1])-(p[1]-A[1])*(C[0]-A[0]))/d,v=((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]))/d;return [1-u-v,u,v];}
function casco2(pts){const P=pts.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]),cr=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]),lo=[],up=[];
  P.forEach(p=>{while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=1e-12)lo.pop();lo.push(p);});
  P.slice().reverse().forEach(p=>{while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=1e-12)up.pop();up.push(p);});
  return lo.slice(0,-1).concat(up.slice(0,-1));}
function recorta(poli,tri){let t=tri.slice();const ar=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]);if(ar<0)t=[t[0],t[2],t[1]];let out=poli.slice();
  for(let i=0;i<3&&out.length;i++){const A=t[i],B=t[(i+1)%3],den=p=>(B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]),ent=out;out=[];
    for(let j=0;j<ent.length;j++){const p=ent[j],q=ent[(j+1)%ent.length],dp=den(p),dq=den(q);if(dp>=-1e-10)out.push(p);if((dp>1e-10&&dq<-1e-10)||(dp<-1e-10&&dq>1e-10)){const s=dp/(dp-dq);out.push([p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s]);}}}
  return out;}

// ---------- painéis: iguais ao mecanismo, mas o forro tem 5 pedaços (k0 proa; k1 e k2 cortados na linha provisória até H)
const FL={Cl:[-a,0],Cr:[a,0],P:[0,a],M:[0,0],Gl:[-a,a],Gr:[a,a],Gm:[0,a],TL:[-2*a,a],TR:[2*a,a],Hl:[-a/2,a/2],Hr:[a/2,a/2]};
// S = pontos do mecanismo; F = forro solto deste lado {L:{P,H,G},R:{P,H,G}} ou null (forro do mecanismo)
function paineis4(S,papel,F){
  if(papel.tipo!=='forro')return paineis(S,papel);
  const L=papel.dir==='L',fl=FL,Cx=L?S.Cfl:S.Cfr,Tx=L?S.TL:S.TR,Mx=L?S.ML:S.MR,Gx=L?S.Gl:S.Gr;
  const f=F?F[L?'L':'R']:{P:S.P,H:mul(add(Cx,S.P),.5),G:Gx};
  const fC=L?fl.Cl:fl.Cr,fT=L?fl.TL:fl.TR,fG=L?fl.Gl:fl.Gr,fH=L?fl.Hl:fl.Hr;
  return [[[fC,fT,fG],[Cx,Tx,f.G]],          // k0: pedaço da proa (encostado no casco quando G = Gl do casco)
          [[fC,fG,fH],[Cx,f.G,f.H]],          // k1a
          [[fG,fl.P,fH],[f.G,f.P,f.H]],       // k1b
          [[fl.M,fC,fH],[Mx,Cx,f.H]],         // k2a (encostado na aba pela linha Cl-M)
          [[fl.M,fH,fl.P],[Mx,f.H,f.P]]];     // k2b
}
// ---------- malha (cada triângulo inteiro dentro de um painel)
const VERT=[],TRI=[],chave={};
function vert(fi,k,p){const key=fi+':'+k+':'+Math.round(p[0]*1e5)+','+Math.round(p[1]*1e5);if(chave[key]===undefined){chave[key]=VERT.length;VERT.push({fi,flat:[p[0],p[1]],paineis:[k]});}return chave[key];}
function addTri(fi,k,A,B,C){const ar=Math.abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))/2;if(ar<1e-9)return;TRI.push({fi,k,v:[vert(fi,k,A),vert(fi,k,B),vert(fi,k,C)],area:ar});}
const S_REF=pontos(.05,.5);
FA.F.forEach((f,fi)=>{const pp=FA.papel[fi],hull=casco2(f.vs.map(v=>PI.m[fi][v]));paineis4(S_REF,pp,null).forEach((pn,k)=>{const pol=recorta(hull,pn[0]);for(let i=1;i<pol.length-1;i++)addTri(fi,k,pol[0],pol[i],pol[i+1]);});});
VERT.forEach(v=>{const f=FA.F[v.fi],t=T[f.tris[0]],fl=t.map(i=>PI.m[v.fi][i]),b=bari(v.flat,fl);v.uv=[0,1].map(c=>+(uv[t[0]][c]*b[0]+uv[t[1]][c]*b[1]+uv[t[2]][c]*b[2]).toFixed(6));v.ku=Math.round(v.uv[0]*1e4)+','+Math.round(v.uv[1]*1e4);});
const AREA=TRI.reduce((s,t)=>s+t.area,0);

// ---------- o forro solto: P_f no plano do meio, H pelos três raios a/raiz(2), G pelo menor erro
function circumcentro(A,B,C){const ab=sub(B,A),ac=sub(C,A),n=cross(ab,ac),n2=dot(n,n);if(n2<1e-18)return null;
  return add(A,mul(add(mul(cross(n,ab),dot(ac,ac)),mul(cross(ac,n),dot(ab,ab))),1/(2*n2)));}
function pontoH(Mx,Cx,Pf,lado){ // lado: -1 = para -y (lado A, para fora)
  const r=a/Math.SQRT2;let c=circumcentro(Mx,Cx,Pf);let n=unit(cross(sub(Cx,Mx),sub(Pf,Mx)));
  if(!c){c=mul(add(Mx,Cx),.5);n=[0,1,0];}
  if(n[1]<0)n=mul(n,-1);const R2=dot(sub(c,Mx),sub(c,Mx)),h=Math.sqrt(Math.max(0,r*r-R2));return add(c,mul(n,lado*h));}
function resolveG(Cx,Tx,H,Pf,G0){ // |G-C|=a, |G-T|=a, |G-H|=a/r2, |G-Pf|=a  (mínimos quadrados, Gauss-Newton)
  const alvos=[[Cx,a],[Tx,a],[H,a/Math.SQRT2],[Pf,a]];let G=G0.slice();
  for(let it=0;it<60;it++){const J=[],r=[];alvos.forEach(([Q,L])=>{const d=sub(G,Q),l=len(d)||1e-12;r.push(l-L);J.push(mul(d,1/l));});
    const A=[[0,0,0],[0,0,0],[0,0,0]],b=[0,0,0];for(let i=0;i<4;i++)for(let p=0;p<3;p++){b[p]+=J[i][p]*r[i];for(let q=0;q<3;q++)A[p][q]+=J[i][p]*J[i][q];}
    for(let p=0;p<3;p++)A[p][p]+=1e-12;const x=solve3(A,b);G=sub(G,x);if(len(x)<1e-14)break;}
  const err=alvos.map(([Q,L])=>Math.abs(len(sub(G,Q))/L-1));return {G,err:Math.max(...err)};}
function solve3(A,b){const m=A.map((r,i)=>r.concat([b[i]]));for(let c=0;c<3;c++){let p=c;for(let r=c+1;r<3;r++)if(Math.abs(m[r][c])>Math.abs(m[p][c]))p=r;[m[c],m[p]]=[m[p],m[c]];for(let r=0;r<3;r++)if(r!==c){const f=m[r][c]/m[c][c];for(let k=c;k<4;k++)m[r][k]-=f*m[c][k];}}return [m[0][3]/m[0][0],m[1][3]/m[1][1],m[2][3]/m[2][2]];}
let G_ANT={L:null,R:null};
function forroSolto(S,phi,lado){ // lado A (-1) ou B (+1) só muda a direção do bolso; as contas são feitas no lado A e espelhadas no pose
  const out={};let err=0;
  ['L','R'].forEach(d=>{const sx=d==='L'?-1:1,Cx=d==='L'?S.Cfl:S.Cfr,Mx=d==='L'?S.ML:S.MR,Tx=d==='L'?S.TL:S.TR,Gx=d==='L'?S.Gl:S.Gr;
    const Pf=add(Mx,[sx*a*Math.sin(phi),0,-a*Math.cos(phi)]); // phi 0 = para baixo; 90 = na linha do fundo, do lado da proa; 180 = no bico
    const H=pontoH(Mx,Cx,Pf,-1);
    const G0=G_ANT[d]||Gx;const g=resolveG(Cx,Tx,H,Pf,G0);G_ANT[d]=g.G;err=Math.max(err,g.err);out[d]={P:Pf,H,G:g.G};});
  out.err=err;return out;}

// ---------- pose (igual ao mec2: espessura por painel, lado B espelhado)
function posto(pp,k){const proa=(k===2||k===4);
  if(pp.tipo==='casco')return k===0?[6,0]:proa?[5,-4]:[9,0];
  if(pp.tipo==='faixa')return k===0?[6,1]:proa?[5,-3]:[9,1];
  if(pp.tipo==='ponta')return [5,-2];
  if(pp.tipo==='forro')return k===0?[5,-1]:(k===1||k===2)?[4.5,0]:[1,0];
  if(pp.tipo==='vela')return [3,0];return [2,0];}
function pose(w,psi,phi,opc){opc=opc||{};const S=pontos(w,psi);if(!S)return null;const g=opc.gap!==undefined?opc.gap:.0003,YM=opc.ymid!==undefined?opc.ymid:.2995,cache={};
  const F=(phi!==undefined&&phi!==null&&phi<Math.PI-1e-9)?forroSolto(S,phi):null;if(F&&opc.info)opc.info.err=F.err;
  return VERT.map(v=>{const pp=FA.papel[v.fi],acc=[0,0,0];let ps=cache[v.fi];if(!ps)ps=cache[v.fi]=paineis4(S,pp,F);
    v.paineis.forEach(k=>{const fl=ps[k][0],d3=ps[k][1],b=bari(v.flat,fl),e1=sub(d3[1],d3[0]),e2=sub(d3[2],d3[0]),sg=((fl[1][0]-fl[0][0])*(fl[2][1]-fl[0][1])-(fl[1][1]-fl[0][1])*(fl[2][0]-fl[0][0]))>0?1:-1;
      const n=mul(unit(cross(e1,e2)),-sg);
      const cx0=(fl[0][0]+fl[1][0]+fl[2][0])/3,meio=((pp.tipo==='casco'||pp.tipo==='faixa')&&k===0),rf=[cx0<-1e-6?-.25:cx0>1e-6?.25:0,-1,meio?-.25:.25],ps2=posto(pp,k),nA=dot(n,rf)>0?n:mul(n,-1);
      let p=add(add(mul(d3[0],b[0]),mul(d3[1],b[1])),mul(d3[2],b[2]));p=add(p,add(mul(nA,ps2[0]*g),mul(n,ps2[1]*g)));acc[0]+=p[0];acc[1]+=p[1];acc[2]+=p[2];});
    const q=mul(acc,1/v.paineis.length);if(pp.lado==='B')q[1]=-q[1];return [+(q[0]+XC).toFixed(5),+(q[1]+YM).toFixed(5),+(q[2]+PI.Z0).toFixed(5)];});}
function esticar(P){let mx=0;TRI.forEach(t=>{for(let k=0;k<3;k++){const p=t.v[k],q=t.v[(k+1)%3],r=Math.hypot(VERT[p].flat[0]-VERT[q].flat[0],VERT[p].flat[1]-VERT[q].flat[1]),l=Math.hypot(P[p][0]-P[q][0],P[p][1]-P[q][1],P[p][2]-P[q][2]);if(r>1e-6)mx=Math.max(mx,Math.abs(l/r-1));}});return +mx.toFixed(4);}
function segTri(p,q,A,B,C){const e1=sub(B,A),e2=sub(C,A),d=sub(q,p),h=cross(d,e2),det=dot(e1,h);if(Math.abs(det)<1e-14)return false;const f=1/det,s=sub(p,A),u=f*dot(s,h);if(u<0||u>1)return false;const qv=cross(s,e1),v=f*dot(d,qv);if(v<0||u+v>1)return false;const t=f*dot(e2,qv);return t>0&&t<1;}
function atravessa(P,ENC){ENC=ENC===undefined?.06:ENC;const tr=TRI.map(t=>{const p=t.v.map(i=>P[i]),c=mul(add(add(p[0],p[1]),p[2]),1/3),s=p.map(x=>add(c,mul(sub(x,c),1-ENC)));return {s,ku:t.v.map(i=>VERT[i].ku),lo:[0,1,2].map(k=>Math.min(s[0][k],s[1][k],s[2][k])),hi:[0,1,2].map(k=>Math.max(s[0][k],s[1][k],s[2][k])),fi:t.fi,k:t.k};});
  let n=0;const pares={};for(let i=0;i<tr.length;i++)for(let j=i+1;j<tr.length;j++){const A=tr[i],B=tr[j];if(A.lo[0]>B.hi[0]||B.lo[0]>A.hi[0]||A.lo[1]>B.hi[1]||B.lo[1]>A.hi[1]||A.lo[2]>B.hi[2]||B.lo[2]>A.hi[2])continue;
    if(A.ku.some(k=>B.ku.indexOf(k)>=0))continue;let x=false;for(let e=0;e<3&&!x;e++){if(segTri(A.s[e],A.s[(e+1)%3],B.s[0],B.s[1],B.s[2])||segTri(B.s[e],B.s[(e+1)%3],A.s[0],A.s[1],A.s[2]))x=true;}
    if(x){n++;const nm=q=>FA.papel[q.fi].lado+FA.papel[q.fi].tipo+(FA.papel[q.fi].dir||'')+q.k,kk=[nm(A),nm(B)].sort().join(' x ');pares[kk]=(pares[kk]||0)+1;}}
  return {n,pares};}
function resetar(){G_ANT={L:null,R:null};}
module.exports={VERT,TRI,pose,esticar,atravessa,AREA,pontos,M,resetar,forroSolto};
if(require.main===module){
  const R=Math.PI/180;console.log('malha:',VERT.length,'pontos',TRI.length,'triângulos, área',AREA.toFixed(4));
  const psis=(process.env.PSIS||'180,179,178,176,174,172,170,165,160,155,150,140,130,120').split(',').map(Number);
  const PH0=+(process.env.PH0||180),PH1=+(process.env.PH1||140);
  for(const ps of psis){const phi=Math.min(180,Math.max(0,180*(PH0-ps)/(PH0-PH1)));const info={};const P=pose(0,ps*R,phi*R,{info});const P0=pose(0,ps*R,phi*R,{gap:0});const at=atravessa(P);
    console.log('psi',String(ps).padStart(3),'phi',phi.toFixed(0).padStart(3),'erro G',((info.err||0)*100).toFixed(2)+'%','esticar',(esticar(P0)*100).toFixed(2)+'%','atravessa',String(at.n).padStart(3),at.n?JSON.stringify(at.pares).slice(0,240):'');}
}
