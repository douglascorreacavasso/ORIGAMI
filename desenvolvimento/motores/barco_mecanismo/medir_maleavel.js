// Mede as dobras maleáveis em todos os quadros dos passos 20 e 21: quanto o papel estica e quantas arestas furam o papel.
// Uso: node motores/barco_mecanismo/medir_maleavel.js [FAIXA=.016] [W2=.05]
const m2=require('./mec2.js'),ML=require('./maleavel.js'),R=Math.PI/180;
const PSI0=177,PSI1=+(process.env.PSI1||41),W2=+(process.env.W2||.05),PSI2=+(process.env.PSI2||22),N1=55,N2=36;
const UV=ML.UV,TRI=ML.TRI;
const ARE=[];const vis={};TRI.forEach(t=>{for(let q=0;q<3;q++){const a=t[q],b=t[(q+1)%3],k=Math.min(a,b)+'_'+Math.max(a,b);if(!vis[k]){vis[k]=1;ARE.push([a,b,Math.hypot(UV[a][0]-UV[b][0],UV[a][1]-UV[b][1])]);}}});
const passo=1/ML.NS*.2;  // tamanho típico de uma aresta fina (o maior lado de triângulo grosso ~ .2)
function vizinho(i,j){return Math.hypot(UV[i][0]-UV[j][0],UV[i][1]-UV[j][1])<passo*2.6;}
function bary(p,a,b,c){const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],ln=Math.hypot(...n)||1e-12,nn=n.map(x=>x/ln),
  w=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],d=w[0]*nn[0]+w[1]*nn[1]+w[2]*nn[2],q=[w[0]-d*nn[0],w[1]-d*nn[1],w[2]-d*nn[2]],d00=e1[0]*e1[0]+e1[1]*e1[1]+e1[2]*e1[2],d01=e1[0]*e2[0]+e1[1]*e2[1]+e1[2]*e2[2],d11=e2[0]*e2[0]+e2[1]*e2[1]+e2[2]*e2[2],
  d20=q[0]*e1[0]+q[1]*e1[1]+q[2]*e1[2],d21=q[0]*e2[0]+q[1]*e2[1]+q[2]*e2[2],den=d00*d11-d01*d01||1e-12,v=(d11*d20-d01*d21)/den,ww=(d00*d21-d01*d20)/den;return [d,1-v-ww,v,ww];}
function furos(P){let n=0;const bb=TRI.map(t=>{const a=P[t[0]],b=P[t[1]],c=P[t[2]];return [Math.min(a[0],b[0],c[0]),Math.max(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1]),Math.max(a[1],b[1],c[1]),Math.min(a[2],b[2],c[2]),Math.max(a[2],b[2],c[2])];});
  ARE.forEach(e=>{const p=P[e[0]],q=P[e[1]];for(let ti=0;ti<TRI.length;ti++){const x=bb[ti];if(Math.max(p[0],q[0])<x[0]||Math.min(p[0],q[0])>x[1]||Math.max(p[1],q[1])<x[2]||Math.min(p[1],q[1])>x[3]||Math.max(p[2],q[2])<x[4]||Math.min(p[2],q[2])>x[5])continue;
    const t=TRI[ti];if(t.some(v=>vizinho(v,e[0])||vizinho(v,e[1])))continue;const rp=bary(p,P[t[0]],P[t[1]],P[t[2]]),rq=bary(q,P[t[0]],P[t[1]],P[t[2]]);if(rp[0]*rq[0]>=0)continue;if(Math.min(Math.abs(rp[0]),Math.abs(rq[0]))<.002)continue;
    const f=rp[0]/(rp[0]-rq[0]),b1=rp[1]+(rq[1]-rp[1])*f,b2=rp[2]+(rq[2]-rp[2])*f,b3=rp[3]+(rq[3]-rp[3])*f;if(b1>.01&&b2>.01&&b3>.01)n++;}});return n;}
function esticar(P){let m=0;ARE.forEach(e=>{if(e[2]<1e-6)return;const d=Math.hypot(P[e[0]][0]-P[e[1]][0],P[e[0]][1]-P[e[1]][1],P[e[0]][2]-P[e[1]][2]);m=Math.max(m,Math.abs(d/e[2]-1));});return m;}
function esticarMm(P){let m=0;ARE.forEach(e=>{const d=Math.hypot(P[e[0]][0]-P[e[1]][0],P[e[0]][1]-P[e[1]][1],P[e[0]][2]-P[e[1]][2]);m=Math.max(m,Math.abs(d-e[2])*297);});return m;}
function curva(P,P0){let m=0;P.forEach((p,i)=>{m=Math.max(m,Math.hypot(p[0]-P0[i][0],p[1]-P0[i][1],p[2]-P0[i][2])*297);});return m;}
const Q=[];for(let k=0;k<N1;k++){const t=k/(N1-1);Q.push(['20',k,0,PSI0+(PSI1-PSI0)*t]);}for(let k=0;k<N2;k++){const t=k/(N2-1);Q.push(['21',k,W2*t,PSI1+(PSI2-PSI1)*t]);}
// a dobra fica mole no meio do movimento e volta a vincada quando o papel assenta (como a dobradiça elástica dos passos 1 a 19)
function fatorDe(q){if(!process.env.CURVA)return 1;const t=q[0]==='20'?q[1]/(N1-1):q[1]/(N2-1);return q[0]==='20'?Math.pow(Math.sin(Math.PI*Math.min(1,t*1.15)),.7):.35*Math.sin(Math.PI*t);}
let sm={e0:0,e1:0,f0:0,f1:0,mm:0,cv:0},pior=[];
Q.forEach((q,i)=>{if(i%3&&i!==Q.length-1)return;const P=m2.pose(q[2],q[3]*R);const fat=fatorDe(q);const P0=ML.arredondar(P,0),P1=ML.arredondar(P,fat);const e0=esticar(P0),e1=esticar(P1),f0=furos(P0),f1=furos(P1);
  sm.e0=Math.max(sm.e0,e0);sm.mm=Math.max(sm.mm,esticarMm(P1));sm.cv=Math.max(sm.cv,curva(P1,P0));sm.e1=Math.max(sm.e1,e1);sm.f0+=f0;sm.f1+=f1;if(f1>f0)pior.push(q[0]+'/'+q[1]+': '+f0+'→'+f1);});
console.log('malha fina',UV.length,'pontos',TRI.length,'triângulos | vincos',ML.VINCOS.length,'| faixa',ML.B0);
console.log('placas duras : esticar máx',(sm.e0*100).toFixed(2)+'%','| arestas furando (soma)',sm.f0);
console.log('dobra maleável: esticar máx',(sm.e1*100).toFixed(2)+'%','(em milímetros: '+sm.mm.toFixed(2)+' mm)','| maior curva (quanto o papel sai da placa dura)',sm.cv.toFixed(1)+' mm','| arestas furando (soma)',sm.f1);
if(pior.length)console.log('quadros que pioraram:',pior.slice(0,20).join(' ; '));
