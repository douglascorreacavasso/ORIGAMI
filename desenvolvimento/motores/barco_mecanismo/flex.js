// Barquinho com DOBRAS MALEÁVEIS (Claude, 29/11/2026; pedido do doug de 22/11: "nas dobras ele ficar maleável", "a parte de baixo
// não está abrindo", "está sendo movido como bloco").
// Ideia: o mecanismo de painéis rígidos (mec2.js) continua dando o CAMINHO (para onde cada placa vai), mas o papel agora é uma malha
// fina que segue esse caminho como guia macio. Longe dos vincos o papel é firme (quase placa); numa faixa estreita em volta de cada
// vinco ele é mole e pode curvar. Comprimentos nunca esticam; o papel não atravessa o papel (cada ponto lembra de que lado de cada
// triângulo perto ele estava no quadro anterior). Assim o forro, que no mecanismo pulava 10 cm escondido, tem de achar caminho
// curvando, e a vela pode abrir por baixo mais do que as placas deixavam.
// Uso (na pasta do site): node motores/barco_mecanismo/flex.js [--gravar] ; variáveis: N (subdivisão, 4), FAIXA (largura da faixa mole, .014),
// W2 (abertura final do fundo, igual à do mecanismo se vazio), PASSOS (iterações por quadro, 40)
const fs=require('fs'),path=require('path');
const SITE=path.resolve(__dirname,'..','..');
const B=require(path.join(SITE,'js','barco_mecanismo.js'));
const M=require(path.join(SITE,'js','dobra_motor.js')),RB=require(path.join(SITE,'js','receitas_basicas.js'));
const NS=+(process.env.N||4),FAIXA=+(process.env.FAIXA||.014),ESP=+(process.env.ESP||.0015),PASSOS=+(process.env.PASSOS||40);
const GUIA_FIRME=+(process.env.GF||.25),GUIA_MOLE=+(process.env.GM||.02),FLEX_FIRME=+(process.env.KF||.6),FLEX_MOLE=+(process.env.KM||.01);

// ---------- 1. malha fina: cada triângulo do mecanismo vira NS² triângulos ----------
const V=[],chave={},TRI=[],dono=[];  // V: {uv,t (triângulo grosso), b:[b0,b1,b2]}
function vert(uv,t,b){const k=Math.round(uv[0]*1e6)+','+Math.round(uv[1]*1e6);if(chave[k]!==undefined)return chave[k];chave[k]=V.length;V.push({uv:uv,t:t,b:b});return chave[k];}
B.tri.forEach((tr,t)=>{const A=B.uv[tr[0]],Bb=B.uv[tr[1]],C=B.uv[tr[2]],id={};if(Math.abs((Bb[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(Bb[1]-A[1]))<2e-6)return;
  for(let i=0;i<=NS;i++)for(let j=0;j<=NS-i;j++){const b1=i/NS,b2=j/NS,b0=1-b1-b2;const uv=[A[0]*b0+Bb[0]*b1+C[0]*b2,A[1]*b0+Bb[1]*b1+C[1]*b2];id[i+','+j]=vert(uv,t,[b0,b1,b2]);}
  for(let i=0;i<NS;i++)for(let j=0;j<NS-i;j++){TRI.push([id[i+','+j],id[(i+1)+','+j],id[i+','+(j+1)]]);dono.push(t);if(i+j<NS-1){TRI.push([id[(i+1)+','+j],id[(i+1)+','+(j+1)],id[i+','+(j+1)]]);dono.push(t);}}});
const NV=V.length;
// arestas (comprimento = no papel aberto) e pares de triângulos vizinhos (flexão)
const ARE=[],areK={};TRI.forEach((tr,ti)=>{for(let q=0;q<3;q++){const a=tr[q],b=tr[(q+1)%3],k=Math.min(a,b)+'_'+Math.max(a,b);if(!areK[k]){areK[k]={a:Math.min(a,b),b:Math.max(a,b),t:[]};ARE.push(areK[k]);}areK[k].t.push(ti);}});
ARE.forEach(e=>{e.L=Math.hypot(V[e.a].uv[0]-V[e.b].uv[0],V[e.a].uv[1]-V[e.b].uv[1]);});
const FLEX=[];ARE.forEach(e=>{if(e.t.length!==2)return;const o=e.t.map(ti=>TRI[ti].find(x=>x!==e.a&&x!==e.b));FLEX.push({c:o[0],d:o[1],a:e.a,b:e.b});});

// ---------- 2. vincos: arestas do mecanismo onde as duas placas mudam de ângulo em algum quadro ----------
const QS=B.quadros.concat(B.quadros2);
function nrm(P,t){const a=P[t[0]],b=P[t[1]],c=P[t[2]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1e-12;return n.map(x=>x/l);}
const ARE0={};B.tri.forEach((tr,ti)=>{for(let q=0;q<3;q++){const a=tr[q],b=tr[(q+1)%3],k=Math.min(a,b)+'_'+Math.max(a,b);(ARE0[k]=ARE0[k]||[]).push(ti);}});
const VINCOS=[];Object.keys(ARE0).forEach(k=>{const f=ARE0[k];if(f.length!==2)return;let mx=0;QS.forEach(P=>{const n1=nrm(P,B.tri[f[0]]),n2=nrm(P,B.tri[f[1]]);mx=Math.max(mx,Math.acos(Math.max(-1,Math.min(1,n1[0]*n2[0]+n1[1]*n2[1]+n1[2]*n2[2]))));});
  if(mx>2*Math.PI/180){const ab=k.split('_').map(Number);VINCOS.push([B.uv[ab[0]],B.uv[ab[1]]]);}});
function distSeg(p,s){const ax=s[0][0],ay=s[0][1],vx=s[1][0]-ax,vy=s[1][1]-ay,t=Math.max(0,Math.min(1,((p[0]-ax)*vx+(p[1]-ay)*vy)/(vx*vx+vy*vy||1e-12)));return Math.hypot(p[0]-ax-vx*t,p[1]-ay-vy*t);}
const mole=V.map(v=>{let d=1e9;VINCOS.forEach(s=>{d=Math.min(d,distSeg(v.uv,s));});return d<FAIXA?1-d/FAIXA*.5:0;}); // 1 no vinco, .5 na beira da faixa, 0 fora
// também a borda do papel na proa/popa e o forro (os que mais precisam curvar) ganham um pouco de folga
// ---------- 3. alvo rígido de cada quadro (o caminho do mecanismo) ----------
function alvo(P){return V.map(v=>{const t=B.tri[v.t],a=P[t[0]],b=P[t[1]],c=P[t[2]];return [a[0]*v.b[0]+b[0]*v.b[1]+c[0]*v.b[2],a[1]*v.b[0]+b[1]*v.b[1]+c[1]*v.b[2],a[2]*v.b[0]+b[2]*v.b[1]+c[2]*v.b[2]];});}
// ---------- 4. ponto de partida: o que o site mostra no começo do passo 20 (losango em pé), lido pela posição no papel ----------
function doMotor(passoIdx,u){const r=RB.receitas.barquinho,E=M.estados(r,.004),q=M.quadro(E[passoIdx],r.passos[passoIdx],passoIdx+1,u,.004);
  return V.map(v=>{const p=v.uv;for(const f of q){const pt=f.pts;for(let i=1;i+1<pt.length;i++){const A=pt[0],Bq=pt[i],C=pt[i+1],den=(Bq[4]-C[4])*(A[3]-C[3])+(C[3]-Bq[3])*(A[4]-C[4]);if(Math.abs(den)<1e-14)continue;
      const l0=((Bq[4]-C[4])*(p[0]-C[3])+(C[3]-Bq[3])*(p[1]-C[4]))/den,l1=((C[4]-A[4])*(p[0]-C[3])+(A[3]-C[3])*(p[1]-C[4]))/den,l2=1-l0-l1;
      if(l0>=-1e-4&&l1>=-1e-4&&l2>=-1e-4)return [A[0]*l0+Bq[0]*l1+C[0]*l2,A[1]*l0+Bq[1]*l1+C[1]*l2,A[2]*l0+Bq[2]*l1+C[2]*l2];}}return null;});}
// ---------- 5. papel que não atravessa: pares ponto × triângulo com o lado lembrado ----------
function bary(p,a,b,c){const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],ln=Math.hypot(...n)||1e-12;
  const nn=n.map(x=>x/ln),w=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],d=w[0]*nn[0]+w[1]*nn[1]+w[2]*nn[2],q=[w[0]-d*nn[0],w[1]-d*nn[1],w[2]-d*nn[2]];
  const d00=e1[0]*e1[0]+e1[1]*e1[1]+e1[2]*e1[2],d01=e1[0]*e2[0]+e1[1]*e2[1]+e1[2]*e2[2],d11=e2[0]*e2[0]+e2[1]*e2[1]+e2[2]*e2[2],d20=q[0]*e1[0]+q[1]*e1[1]+q[2]*e1[2],d21=q[0]*e2[0]+q[1]*e2[1]+q[2]*e2[2],den=d00*d11-d01*d01||1e-12;
  const v=(d11*d20-d01*d21)/den,ww=(d00*d21-d01*d20)/den;return [d,1-v-ww,v,ww,nn];}
// vizinhos na malha (até 2 passos) não contam como "outra camada"
const viz=V.map(()=>new Set());ARE.forEach(e=>{viz[e.a].add(e.b);viz[e.b].add(e.a);});const LADO=ARE.reduce((m,e)=>Math.max(m,e.L),0);const viz2=V.map((v,i)=>{const s=new Set();V.forEach((w,j)=>{if(Math.hypot(v.uv[0]-w.uv[0],v.uv[1]-w.uv[1])<LADO*2.2)s.add(j);});return s;});
function pares(P){const out=[],R=ESP*4+.01,bb=TRI.map(t=>{const a=P[t[0]],b=P[t[1]],c=P[t[2]];return [Math.min(a[0],b[0],c[0])-R,Math.max(a[0],b[0],c[0])+R,Math.min(a[1],b[1],c[1])-R,Math.max(a[1],b[1],c[1])+R,Math.min(a[2],b[2],c[2])-R,Math.max(a[2],b[2],c[2])+R];});
  for(let k=0;k<NV;k++){const p=P[k];for(let ti=0;ti<TRI.length;ti++){const x=bb[ti];if(p[0]<x[0]||p[0]>x[1]||p[1]<x[2]||p[1]>x[3]||p[2]<x[4]||p[2]>x[5])continue;const t=TRI[ti];if(viz2[k].has(t[0])||viz2[k].has(t[1])||viz2[k].has(t[2]))continue;
    const r=bary(p,P[t[0]],P[t[1]],P[t[2]]);if(r[1]<-.2||r[2]<-.2||r[3]<-.2||Math.abs(r[0])>R)continue;if(Math.abs(r[0])<ESP*.2)continue;out.push([k,ti,r[0]>0?1:-1]);}}return out;}
function manterLados(P,PR){for(const [k,ti,s] of PR){const t=TRI[ti],r=bary(P[k],P[t[0]],P[t[1]],P[t[2]]);if(r[1]<-.02||r[2]<-.02||r[3]<-.02)continue;const d=r[0]*s;if(d>=ESP)continue;
  const w=1+r[1]*r[1]+r[2]*r[2]+r[3]*r[3],c=(ESP-d)/w,n=r[4];for(let q=0;q<3;q++){P[k][q]+=n[q]*s*c;P[t[0]][q]-=n[q]*s*c*r[1];P[t[1]][q]-=n[q]*s*c*r[2];P[t[2]][q]-=n[q]*s*c*r[3];}}}
// ---------- 6. medidas ----------
function esticar(P){let m=0;ARE.forEach(e=>{if(e.L<1e-5)return;const d=Math.hypot(P[e.a][0]-P[e.b][0],P[e.a][1]-P[e.b][1],P[e.a][2]-P[e.b][2]);m=Math.max(m,Math.abs(d/e.L-1));});return m;}
function furos(P){let n=0;const bb=TRI.map(t=>{const a=P[t[0]],b=P[t[1]],c=P[t[2]];return [Math.min(a[0],b[0],c[0]),Math.max(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1]),Math.max(a[1],b[1],c[1]),Math.min(a[2],b[2],c[2]),Math.max(a[2],b[2],c[2])];});
  ARE.forEach(e=>{const p=P[e.a],q=P[e.b];for(let ti=0;ti<TRI.length;ti++){const x=bb[ti];if(Math.max(p[0],q[0])<x[0]||Math.min(p[0],q[0])>x[1]||Math.max(p[1],q[1])<x[2]||Math.min(p[1],q[1])>x[3]||Math.max(p[2],q[2])<x[4]||Math.min(p[2],q[2])>x[5])continue;
    const t=TRI[ti];if(viz2[e.a].has(t[0])||viz2[e.a].has(t[1])||viz2[e.a].has(t[2])||viz2[e.b].has(t[0])||viz2[e.b].has(t[1])||viz2[e.b].has(t[2]))continue;
    const rp=bary(p,P[t[0]],P[t[1]],P[t[2]]),rq=bary(q,P[t[0]],P[t[1]],P[t[2]]);if(rp[0]*rq[0]>=0)continue;if(Math.min(Math.abs(rp[0]),Math.abs(rq[0]))<.002)continue;
    const f=rp[0]/(rp[0]-rq[0]),b1=rp[1]+(rq[1]-rp[1])*f,b2=rp[2]+(rq[2]-rp[2])*f,b3=rp[3]+(rq[3]-rp[3])*f;if(b1>.01&&b2>.01&&b3>.01)n++;}});return n;}
function desvio(P,T){let m=0;P.forEach((p,i)=>{m=Math.max(m,Math.hypot(p[0]-T[i][0],p[1]-T[i][1],p[2]-T[i][2]));});return m;}
// ---------- 7. o passo de física: segue o guia, não estica, flexiona pouco nas placas e muito nas faixas, não atravessa ----------
function relaxar(P,T,passos){const PR=pares(P);
  // distância "de flexão" alvo: a do caminho rígido (placa fica como placa); na faixa mole quase não manda
  const FD=FLEX.map(f=>Math.hypot(T[f.c][0]-T[f.d][0],T[f.c][1]-T[f.d][1],T[f.c][2]-T[f.d][2]));
  for(let it=0;it<passos;it++){
    for(let i=0;i<NV;i++){const g=mole[i]?GUIA_MOLE+(GUIA_FIRME-GUIA_MOLE)*(1-mole[i])*.3:GUIA_FIRME;for(let q=0;q<3;q++)P[i][q]+=(T[i][q]-P[i][q])*g;}
    FLEX.forEach((f,j)=>{const k=(mole[f.a]||mole[f.b])?FLEX_MOLE:FLEX_FIRME,a=P[f.c],b=P[f.d],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz)||1e-12,s=(d-FD[j])/d*.5*k;a[0]+=dx*s;a[1]+=dy*s;a[2]+=dz*s;b[0]-=dx*s;b[1]-=dy*s;b[2]-=dz*s;});
    for(let r=0;r<3;r++)ARE.forEach(e=>{const a=P[e.a],b=P[e.b],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz)||1e-12,s=(d-e.L)/d*.5;a[0]+=dx*s;a[1]+=dy*s;a[2]+=dz*s;b[0]-=dx*s;b[1]-=dy*s;b[2]-=dz*s;});
    manterLados(P,PR);manterLados(P,PR);}
  for(let r=0;r<6;r++){ARE.forEach(e=>{const a=P[e.a],b=P[e.b],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz)||1e-12,s=(d-e.L)/d*.5;a[0]+=dx*s;a[1]+=dy*s;a[2]+=dz*s;b[0]-=dx*s;b[1]-=dy*s;b[2]-=dz*s;});manterLados(P,PR);}
  return P;}

// ---------- 8. rodar o caminho inteiro ----------
const t0=Date.now();
let P=doMotor(19,.2499);const falt=P.filter(x=>!x).length;if(falt){console.log('aviso: pontos sem posição no começo do passo 20:',falt);P=P.map((x,i)=>x||alvo(B.quadros[0])[i]);}
const ENTRADA=+(process.env.ENTRADA||30);   // quadros extras para o forro sair do losango até o caminho do mecanismo
const T0=alvo(B.quadros[0]),S=P.map(p=>p.slice());
const saida1=[],saida2=[],rel=[];
console.log('malha fina:',NV,'pontos',TRI.length,'triângulos | vincos',VINCOS.length,'| pontos na faixa mole',mole.filter(x=>x).length);
console.log('começo: esticar',(esticar(P)*100).toFixed(2)+'% atravessa',furos(P),'| distância até o 1º quadro do mecanismo',(desvio(P,T0)*297).toFixed(1),'mm');
// entrada: o alvo vai do losango (S) até o 1º quadro do mecanismo aos poucos; a física decide por onde o forro passa
for(let k=1;k<=ENTRADA;k++){const u=k/ENTRADA,uu=u*u*(3-2*u),T=S.map((s,i)=>[s[0]+(T0[i][0]-s[0])*uu,s[1]+(T0[i][1]-s[1])*uu,s[2]+(T0[i][2]-s[2])*uu]);relaxar(P,T,PASSOS);saida1.push(P.map(p=>p.slice()));}
rel.push({fase:'entrada',esticar:esticar(P),atravessa:furos(P),desvio:desvio(P,T0)});
B.quadros.forEach((Q,k)=>{const T=alvo(Q);relaxar(P,T,PASSOS);saida1.push(P.map(p=>p.slice()));if(k%9===0||k===B.quadros.length-1)rel.push({fase:'passo20',k,esticar:esticar(P),atravessa:furos(P),desvio:desvio(P,T)});});
B.quadros2.forEach((Q,k)=>{const T=alvo(Q);relaxar(P,T,PASSOS);saida2.push(P.map(p=>p.slice()));if(k%7===0||k===B.quadros2.length-1)rel.push({fase:'passo21',k,esticar:esticar(P),atravessa:furos(P),desvio:desvio(P,T)});});
rel.forEach(r=>console.log(r.fase,r.k===undefined?'':r.k,'esticar',(r.esticar*100).toFixed(2)+'%','atravessa',r.atravessa,'longe do rígido',(r.desvio*297).toFixed(1),'mm'));
let salto=0;for(let k=1;k<saida1.length;k++)salto=Math.max(salto,desvio(saida1[k],saida1[k-1]));for(let k=1;k<saida2.length;k++)salto=Math.max(salto,desvio(saida2[k],saida2[k-1]));
console.log('maior salto entre quadros vizinhos',(salto*297).toFixed(1),'mm | tempo',((Date.now()-t0)/1000).toFixed(0),'s');
module.exports={V,TRI,saida1,saida2,mole,esticar,furos};
if(process.argv.indexOf('--json')>=0)fs.writeFileSync(process.argv[process.argv.indexOf('--json')+1],JSON.stringify({uv:V.map(v=>v.uv),tri:TRI,mole:mole,q1:saida1,q2:saida2}));
