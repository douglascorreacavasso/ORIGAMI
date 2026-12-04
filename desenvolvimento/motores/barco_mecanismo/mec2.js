// Malha própria do mecanismo: cada triângulo fica inteiro dentro de UM painel rígido (as arestas seguem os vincos), com uv exato.
const M=require('./mec.js');const {FA,PI,uv,T,a,XC,pontos,paineis}=M;
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=p=>{const l=Math.hypot(p[0],p[1],p[2])||1;return mul(p,1/l);};
function bari(p,t){const A=t[0],B=t[1],C=t[2],d=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]),u=((p[0]-A[0])*(C[1]-A[1])-(p[1]-A[1])*(C[0]-A[0]))/d,v=((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]))/d;return [1-u-v,u,v];}
function casco2(pts){const P=pts.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]),cr=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]),lo=[],up=[];
  P.forEach(p=>{while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=1e-12)lo.pop();lo.push(p);});
  P.slice().reverse().forEach(p=>{while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=1e-12)up.pop();up.push(p);});
  return lo.slice(0,-1).concat(up.slice(0,-1));} // anti-horário
function recorta(poli,tri){let t=tri.slice();const ar=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]);if(ar<0)t=[t[0],t[2],t[1]];let out=poli.slice();
  for(let i=0;i<3&&out.length;i++){const A=t[i],B=t[(i+1)%3],den=p=>(B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]),ent=out;out=[];
    for(let j=0;j<ent.length;j++){const p=ent[j],q=ent[(j+1)%ent.length],dp=den(p),dq=den(q);if(dp>=-1e-10)out.push(p);if((dp>1e-10&&dq<-1e-10)||(dp<-1e-10&&dq>1e-10)){const s=dp/(dp-dq);out.push([p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s]);}}}
  return out;}
// ---------- constrói a malha
const SUB=+(process.env.SUBDIV||0); // subdivisões extras de cada triângulo (0 = só os painéis)
const VERT=[],TRI=[],chave={};
// pontos divididos entre painéis vizinhos da mesma folha: só onde o vinco nunca fecha de todo (leque|proa do casco). Onde o vinco fecha 180° em
// algum momento (forro: proa|porta|colado; casco: meio|leque) cada painel tem os seus pontos, e a faixa mole do site liga os dois lados.
function grupo(fi,k){return k;} // 22/11: cada painel com os seus pontos -> painel 100% rígido (a espessura desloca o painel inteiro, sem entortar)
function vert(fi,k,p){const key=fi+':'+grupo(fi,k)+':'+Math.round(p[0]*1e5)+','+Math.round(p[1]*1e5);if(chave[key]===undefined){chave[key]=VERT.length;VERT.push({fi,flat:[p[0],p[1]],paineis:[k]});}else if(VERT[chave[key]].paineis.indexOf(k)<0)VERT[chave[key]].paineis.push(k);return chave[key];}
function addTri(fi,k,A,B,C,n){if(n>0){const ab=[(A[0]+B[0])/2,(A[1]+B[1])/2],bc=[(B[0]+C[0])/2,(B[1]+C[1])/2],ca=[(C[0]+A[0])/2,(C[1]+A[1])/2];addTri(fi,k,A,ab,ca,n-1);addTri(fi,k,ab,B,bc,n-1);addTri(fi,k,ca,bc,C,n-1);addTri(fi,k,ab,bc,ca,n-1);return;}
  const ar=Math.abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))/2;if(ar<1e-9)return;TRI.push({fi,k,v:[vert(fi,k,A),vert(fi,k,B),vert(fi,k,C)],area:ar});}
const S_REF=pontos(.05,.5);
FA.F.forEach((f,fi)=>{const pp=FA.papel[fi],hull=casco2(f.vs.map(v=>PI.m[fi][v]));paineis(S_REF,pp).forEach((pn,k)=>{const pol=recorta(hull,pn[0]);for(let i=1;i<pol.length-1;i++)addTri(fi,k,pol[0],pol[i],pol[i+1],SUB);});});
// uv de cada vértice (mapa afim da faceta, tirado de um triângulo da malha antiga)
VERT.forEach(v=>{const f=FA.F[v.fi],t=T[f.tris[0]],fl=t.map(i=>PI.m[v.fi][i]),b=bari(v.flat,fl);v.uv=[0,1].map(c=>+(uv[t[0]][c]*b[0]+uv[t[1]][c]*b[1]+uv[t[2]][c]*b[2]).toFixed(6));v.ku=Math.round(v.uv[0]*1e4)+','+Math.round(v.uv[1]*1e4);});
const AREA=TRI.reduce((s,t)=>s+t.area,0);
// posto (camadas até o plano do meio) e sub (camadas para dentro do painel que carrega) de cada painel
// painéis da proa/popa (k 2 e 4 do casco, com a faixa, a pontinha e o forro da proa colados): posto 5 e sub negativo, para a pilha continuar
// separada da "porta" mesmo quando o painel fica de lado para o plano do meio (perto de psi = 90°, com a ponta ainda no bico)
function posto(pp,k){const proa=(k===2||k===4);
  if(pp.tipo==='casco')return k===0?[6,0]:proa?[5,-4]:[9,0];
  if(pp.tipo==='faixa')return k===0?[6,1]:proa?[5,-3]:[9,1];
  if(pp.tipo==='ponta')return [5,-2];
  if(pp.tipo==='forro')return k===0?[5,-1]:k===1?[4.5,0]:[1,0];
  if(pp.tipo==='vela')return [3,0];return [2,0];}
// ---------- pose
function pose(w,psi,opc){opc=opc||{};const S=pontos(w,psi);if(!S)return null;const g=opc.gap!==undefined?opc.gap:.0003,YM=opc.ymid!==undefined?opc.ymid:.2995,cache={};
  return VERT.map(v=>{const pp=FA.papel[v.fi],acc=[0,0,0];let ps=cache[v.fi];if(!ps)ps=cache[v.fi]=paineis(S,pp);
    v.paineis.forEach(k=>{const fl=ps[k][0],d3=ps[k][1],b=bari(v.flat,fl),e1=sub(d3[1],d3[0]),e2=sub(d3[2],d3[0]),sg=((fl[1][0]-fl[0][0])*(fl[2][1]-fl[0][1])-(fl[1][1]-fl[0][1])*(fl[2][0]-fl[0][0]))>0?1:-1;
      const n=mul(unit(cross(e1,e2)),-sg); // normal "do corpo" do painel: aponta para DENTRO no lado A enquanto o painel não vira (no achatado é +y)
      // ESPESSURA: cada painel fica a 'posto' camadas do plano do meio, sempre para o lado de FORA (-y no lado A), e as folhas que andam
      // coladas nele (faixa, pontinha, forro da proa) ficam 'sub' camadas para o lado de dentro DO PAINEL (que vira junto quando ele dobra).
      // lado de FORA do painel: o da normal que aponta para -y; quando o painel fica de lado para o plano do meio (porta perto de 90°), decide pelo
      // lado para onde a proa se afasta (para longe do meio do barco e para cima), para a pilha não trocar de lado de um quadro para o outro
      const cx0=(fl[0][0]+fl[1][0]+fl[2][0])/3,meio=((pp.tipo==='casco'||pp.tipo==='faixa')&&k===0),rf=[cx0<-1e-6?-.25:cx0>1e-6?.25:0,-1,meio?-.25:.25],ps2=posto(pp,k) /* painel do meio do casco deitado: a espessura vai para BAIXO (ele passa por baixo da linha do fundo da vela) */,nA=dot(n,rf)>0?n:mul(n,-1),sy=1;
      let p=add(add(mul(d3[0],b[0]),mul(d3[1],b[1])),mul(d3[2],b[2]));p=add(p,add(mul(nA,ps2[0]*g*sy),mul(n,ps2[1]*g)));acc[0]+=p[0];acc[1]+=p[1];acc[2]+=p[2];});
    const q=mul(acc,1/v.paineis.length);if(pp.lado==='B')q[1]=-q[1];return [+(q[0]+XC).toFixed(5),+(q[1]+YM).toFixed(5),+(q[2]+PI.Z0).toFixed(5)];});}
// ---------- medidas
function esticar(P){let mx=0;TRI.forEach(t=>{for(let k=0;k<3;k++){const p=t.v[k],q=t.v[(k+1)%3],r=Math.hypot(VERT[p].flat[0]-VERT[q].flat[0],VERT[p].flat[1]-VERT[q].flat[1]),l=Math.hypot(P[p][0]-P[q][0],P[p][1]-P[q][1],P[p][2]-P[q][2]);if(r>1e-6)mx=Math.max(mx,Math.abs(l/r-1));}});return +mx.toFixed(4);}
function segTri(p,q,A,B,C){const e1=sub(B,A),e2=sub(C,A),d=sub(q,p),h=cross(d,e2),det=dot(e1,h);if(Math.abs(det)<1e-14)return false;const f=1/det,s=sub(p,A),u=f*dot(s,h);if(u<0||u>1)return false;const qv=cross(s,e1),v=f*dot(d,qv);if(v<0||u+v>1)return false;const t=f*dot(e2,qv);return t>0&&t<1;}
// papel atravessando papel: pares de triângulos (sem ponto do papel em comum) que se cortam, encolhidos ENC para toque de aresta não contar
function atravessa(P,ENC){ENC=ENC===undefined?.06:ENC;const tr=TRI.map(t=>{const p=t.v.map(i=>P[i]),c=mul(add(add(p[0],p[1]),p[2]),1/3),s=p.map(x=>add(c,mul(sub(x,c),1-ENC)));return {s,ku:t.v.map(i=>VERT[i].ku),lo:[0,1,2].map(k=>Math.min(s[0][k],s[1][k],s[2][k])),hi:[0,1,2].map(k=>Math.max(s[0][k],s[1][k],s[2][k])),fi:t.fi,k:t.k};});
  let n=0;const pares={};for(let i=0;i<tr.length;i++)for(let j=i+1;j<tr.length;j++){const A=tr[i],B=tr[j];if(A.lo[0]>B.hi[0]||B.lo[0]>A.hi[0]||A.lo[1]>B.hi[1]||B.lo[1]>A.hi[1]||A.lo[2]>B.hi[2]||B.lo[2]>A.hi[2])continue;
    if(A.ku.some(k=>B.ku.indexOf(k)>=0))continue;let x=false;for(let e=0;e<3&&!x;e++){if(segTri(A.s[e],A.s[(e+1)%3],B.s[0],B.s[1],B.s[2])||segTri(B.s[e],B.s[(e+1)%3],A.s[0],A.s[1],A.s[2]))x=true;}
    if(x){n++;const nm=q=>FA.papel[q.fi].lado+FA.papel[q.fi].tipo+(FA.papel[q.fi].dir||'')+q.k,kk=[nm(A),nm(B)].sort().join(' x ');pares[kk]=(pares[kk]||0)+1;}}
  return {n,pares};}
module.exports={VERT,TRI,pose,esticar,atravessa,AREA,pontos,M};
if(require.main===module){
  console.log('malha nova:',VERT.length,'pontos,',TRI.length,'triângulos, área',AREA.toFixed(4),'(folha = 0.7071)');
  const R=Math.PI/180;
  for(const wp of [[0,178],[0,170],[0,150],[0,120],[0,90],[0,60],[0,45],[0,30],[0,20],[0,10],[0,2],[.02,30],[.04,30],[.06,25],[.08,20],[.08,10],[.10,10]]){const P=pose(wp[0],wp[1]*R);if(!P){console.log('w',wp[0],'psi',wp[1],'SEM SOLUÇÃO');continue;}const at=atravessa(P),S=pontos(wp[0],wp[1]*R);
    console.log('w',wp[0],'psi',String(wp[1]).padStart(3),'esticar',esticar(pose(wp[0],wp[1]*R,{gap:0})),'atravessa',String(at.n).padStart(3),'| comprimento',(2*Math.abs(S.TL[0])).toFixed(3),'boca',(2*Math.abs(S.Gm[1])).toFixed(3),'ponta z',S.TL[2].toFixed(3),'Gm z',S.Gm[2].toFixed(3),at.n?JSON.stringify(at.pares):'');}
}
