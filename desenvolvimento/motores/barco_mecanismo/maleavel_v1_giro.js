// DOBRAS MALEÁVEIS no barco do mecanismo (Claude, 29/11/2026; pedido do doug de 22/11: "nas dobras ele ficar maleável",
// "está sendo movido como bloco"). As placas continuam saindo do mecanismo (mec2.pose), mas cada vinco deixa de ser uma quina:
// numa faixa em volta dele o papel curva como uma dobradiça de verdade. A faixa é larga quando as duas placas estão no meio da
// dobra (90°) e some quando o papel está aberto (0°) ou já vincado e deitado (180°), igual à dobradiça elástica dos passos 1 a 19
// (dobra_motor, DOBRA_ELASTICA). O papel não estica: cada ponto da faixa gira em volta da linha do vinco (fica à mesma distância dela).
//
// arredondar(P) recebe as posições das 150 pontas do mecanismo num quadro e devolve as posições da malha fina (MALHA.uv / MALHA.tri).
const m2=require('./mec2.js');
const NS=+(process.env.NS||4),B0=+(process.env.FAIXA||.016);
function k6(u){return Math.round(u[0]*1e5)+','+Math.round(u[1]*1e5);}
// ---------- malha fina, um conjunto de pontos por placa (as placas continuam separadas pela espessura) ----------
const UV=[],PAI=[],TRI=[],idx={};   // PAI[i] = {t: triângulo do mecanismo, b: baricêntricas}
function pt(fi,uv,t,b){const k=t+'|'+k6(uv);if(idx[k]===undefined){idx[k]=UV.length;UV.push(uv);PAI.push({t:t,b:b,fi:fi});}return idx[k];}
m2.TRI.forEach((T,t)=>{const A=m2.VERT[T.v[0]].uv,B=m2.VERT[T.v[1]].uv,C=m2.VERT[T.v[2]].uv,id={};
  for(let i=0;i<=NS;i++)for(let j=0;j<=NS-i;j++){const b1=i/NS,b2=j/NS,b0=1-b1-b2;id[i+','+j]=pt(T.fi,[A[0]*b0+B[0]*b1+C[0]*b2,A[1]*b0+B[1]*b1+C[1]*b2],t,[b0,b1,b2]);}
  for(let i=0;i<NS;i++)for(let j=0;j<NS-i;j++){TRI.push([id[i+','+j],id[(i+1)+','+j],id[i+','+(j+1)]]);if(i+j<NS-1)TRI.push([id[(i+1)+','+j],id[(i+1)+','+(j+1)],id[i+','+(j+1)]]);}});
// ---------- vincos: lado de triângulo do mecanismo que duas placas diferentes dividem ----------
const lados={};m2.TRI.forEach((T,t)=>{for(let q=0;q<3;q++){const a=T.v[q],b=T.v[(q+1)%3],ua=m2.VERT[a].uv,ub=m2.VERT[b].uv,k=[k6(ua),k6(ub)].sort().join('/');(lados[k]=lados[k]||[]).push({t:t,fi:T.fi,a:a,b:b});}});
const VINCOS=[];Object.keys(lados).forEach(k=>{const L=lados[k];for(let x=0;x<L.length;x++)for(let y=x+1;y<L.length;y++)if(L[x].fi!==L[y].fi)VINCOS.push({p:L[x],q:L[y],uvA:m2.VERT[L[x].a].uv,uvB:m2.VERT[L[x].b].uv});});
// para cada ponto da malha fina: o vinco mais perto da sua placa (só os vincos da própria placa contam)
function distSeg(p,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy||1e-12)));return Math.hypot(p[0]-a[0]-vx*t,p[1]-a[1]-vy*t);}
const PERTO=UV.map((uv,i)=>{const fi=PAI[i].fi;let best=null,bd=B0;VINCOS.forEach(v=>{let eu=null,outro=null;if(v.p.fi===fi){eu=v.p;outro=v.q;}else if(v.q.fi===fi){eu=v.q;outro=v.p;}else return;const d=distSeg(uv,v.uvA,v.uvB);if(d<bd){bd=d;best={eu:eu,outro:outro,v:v,d:d};}});return best;});
// ---------- contas ----------
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}function mul(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}function cr(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function nz(a){const l=Math.hypot(...a)||1e-12;return mul(a,1/l);}
function rot(v,k,ang){const c=Math.cos(ang),s=Math.sin(ang);return add(add(mul(v,c),mul(cr(k,v),s)),mul(k,dot(k,v)*(1-c)));}
// mapa afim de um triângulo do mecanismo: posição de um ponto (u,v) qualquer no plano daquela placa (vale fora do triângulo também)
function mapa(P,t){const T=m2.TRI[t].v,a=m2.VERT[T[0]].uv,b=m2.VERT[T[1]].uv,c=m2.VERT[T[2]].uv,A=P[T[0]],B=P[T[1]],C=P[T[2]],den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  return function(uv){const l1=((uv[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(uv[1]-a[1]))/den,l2=((b[0]-a[0])*(uv[1]-a[1])-(uv[0]-a[0])*(b[1]-a[1]))/den,l0=1-l1-l2;return [A[0]*l0+B[0]*l1+C[0]*l2,A[1]*l0+B[1]*l1+C[1]*l2,A[2]*l0+B[2]*l1+C[2]*l2];};}
// cada placa é dura: o mapa dela sai do seu maior triângulo (os triângulos finíssimos dão conta instável)
const MAIOR={};m2.TRI.forEach((T,t)=>{if(MAIOR[T.fi]===undefined||T.area>m2.TRI[MAIOR[T.fi]].area)MAIOR[T.fi]=t;});
function arredondar(P,fator){fator=fator===undefined?1:fator;const mp={};function M(t){return mp[t]||(mp[t]=mapa(P,t));}
  return UV.map((uv,i)=>{const pai=PAI[i],T=m2.TRI[pai.t].v,base=[0,1,2].reduce((s,q)=>add(s,mul(P[T[q]],pai.b[q])),[0,0,0]),pr=PERTO[i];if(!pr||fator<=0)return base;
    // eixo do vinco (pela placa de cá) e ângulo entre as duas placas
    const mE=M(MAIOR[pr.eu.fi]),mO=M(MAIOR[pr.outro.fi]),a=mE(pr.v.uvA),b=mE(pr.v.uvB),k=nz(sub(b,a));
    // só é dobradiça de verdade se as duas placas se encontram nessa linha (há lados que só se tocam no papel aberto: o forro solto, a vela aberta por baixo)
    const oa=mO(pr.v.uvA),ob=mO(pr.v.uvB);if(Math.hypot(...sub(oa,a))>.012||Math.hypot(...sub(ob,b))>.012)return base;
    const pE=mE(uv),pO=mO(uv);                     // o ponto na placa de cá e na placa de lá (continuada)
    const rE=sub(pE,a),rO=sub(pO,a),qE=sub(rE,mul(k,dot(rE,k))),qO=sub(rO,mul(k,dot(rO,k)));
    const lE=Math.hypot(...qE),lO=Math.hypot(...qO);if(lE<1e-9||lO<1e-9)return base;
    let ang=Math.acos(Math.max(-1,Math.min(1,dot(qE,qO)/(lE*lO))));const sg=dot(cr(qO,qE),k)<0?-1:1;
    // largura da faixa: maior no meio da dobra, zero com o papel aberto ou deitado
    const lb=B0*Math.sin(Math.min(Math.PI,ang))*fator;if(lb<1e-5||pr.d>=lb)return base;
    const s=pr.d/lb,f=.5+.5*(s*s*(3-2*s));       // 0,5 no vinco, 1 na beira da faixa (do lado de cá)
    // gira o ponto da placa de lá até a fração f do ângulo; o resto (espessura) entra junto com f
    const giro=add(a,rot(rO,k,sg*ang*f)),cheio=add(a,rot(rO,k,sg*ang));return add(giro,mul(sub(pE,cheio),f));});}
module.exports={UV,TRI,PAI,VINCOS,arredondar,NS,B0};
if(require.main===module){console.log('malha fina',UV.length,'pontos',TRI.length,'triângulos | vincos entre placas',VINCOS.length,'| pontos na faixa',PERTO.filter(x=>x).length);}
