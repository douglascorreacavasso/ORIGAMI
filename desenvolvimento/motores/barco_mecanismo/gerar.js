// Gera os quadros dos passos 20 e 21 do barquinho pelo mecanismo de painéis rígidos e grava js/barco_mecanismo.js (com --gravar).
const fs=require('fs'),m2=require('./mec2.js'),R=Math.PI/180;
const PSI0=+(process.env.PSI0||177),PSI1=+(process.env.PSI1||41),W2=+(process.env.W2||0.05),PSI2=+(process.env.PSI2||22),N1=+(process.env.N1||55),N2=+(process.env.N2||36),Z_FIM=0.0107;
function quadro(w,psi,chao){const P=m2.pose(w,psi*R);if(!P)throw new Error('sem solução em w='+w+' psi='+psi);let zmin=1e9;P.forEach(p=>{zmin=Math.min(zmin,p[2]);});const dz=chao-zmin;return P.map(p=>[p[0],p[1],+(p[2]+dz).toFixed(5)]);}
const suave=t=>t*t*(3-2*t);
const Q1=[],Q2=[],rel=[];
for(let k=0;k<N1;k++){const t=k/(N1-1),psi=PSI0+(PSI1-PSI0)*t,P=quadro(0,psi,Z_FIM*t);Q1.push(P);rel.push({passo:20,k,psi:+psi.toFixed(1),w:0,at:m2.atravessa(P),es:m2.esticar(m2.pose(0,psi*R,{gap:0}))});}
for(let k=0;k<N2;k++){const t=k/(N2-1),w=W2*t,psi=PSI1+(PSI2-PSI1)*t,P=quadro(w,psi,Z_FIM);Q2.push(P);rel.push({passo:21,k,psi:+psi.toFixed(1),w:+w.toFixed(4),at:m2.atravessa(P),es:m2.esticar(m2.pose(w,psi*R,{gap:0}))});}
// continuidade: maior salto entre quadros vizinhos
function salto(A,B){let m=0;A.forEach((p,i)=>{m=Math.max(m,Math.hypot(p[0]-B[i][0],p[1]-B[i][1],p[2]-B[i][2]));});return m;}
let sm=0;for(let k=1;k<Q1.length;k++)sm=Math.max(sm,salto(Q1[k-1],Q1[k]));for(let k=1;k<Q2.length;k++)sm=Math.max(sm,salto(Q2[k-1],Q2[k]));const emenda=salto(Q1[Q1.length-1],Q2[0]);
const totAt=rel.reduce((s,r)=>s+r.at.n,0),maxEs=Math.max(...rel.map(r=>r.es));
console.log('quadros passo 20:',Q1.length,'| passo 21:',Q2.length,'| pontos',m2.VERT.length,'triângulos',m2.TRI.length);
console.log('papel atravessando (soma de todos os quadros):',totAt,'| esticar máximo:',(maxEs*100).toFixed(2)+'%','| maior salto entre quadros:',(sm*297).toFixed(1),'mm | emenda 20→21:',(emenda*297).toFixed(2),'mm');
rel.filter(r=>r.at.n).forEach(r=>console.log('  passo',r.passo,'quadro',r.k,'psi',r.psi,'w',r.w,'atravessa',r.at.n,JSON.stringify(r.at.pares).slice(0,300)));
if(process.argv.indexOf('--gravar')>=0){
  const D="C:/Users/Douglas/Downloads/Criatividade e Absorver/OrigamiSimulator-V04-TESTE/";
  const dados={mecanismo:{feito:'22/11/2026',psi_inicio:PSI0,psi_fim_passo20:PSI1,w_fim:W2,psi_fim_passo21:PSI2,esticar_max:maxEs,atravessa_total:totAt},uv:m2.VERT.map(v=>v.uv),tri:m2.TRI.map(t=>t.v),papel:m2.VERT.map(v=>{const p=m2.M.FA.papel[v.fi];return p.lado+p.tipo+(p.dir||'');}),quadros:Q1,quadros2:Q2,fim20:Q1.length-1,_abre19nov:1};
  const txt=`// BARQUINHO POR MECANISMO DE PAINÉIS RÍGIDOS (Claude, 22/11/2026; pedido do doug de 18 e 19/11: fundo aberto, papel sem atravessar, passo 20 parando onde ele marcou).
// A folha é uma só. O miolo (vela) é o QUADRADO CENTRAL da folha dobrado como base bomba d'água; o casco é a MOLDURA em volta dele, dobrada para cima no contorno do quadrado.
// Cada triângulo desta malha fica inteiro dentro de um painel rígido, e os painéis só giram nos vincos: o papel não estica (máx. ${(maxEs*100).toFixed(2)}%, que é só a espessura das camadas)
// e não atravessa (soma de todos os quadros: ${totAt}). Dois números mandam em tudo:
//   psi = giro da "porta" do forro em volta da aresta inclinada da vela: 180° = losango do passo 19; 90° = as duas pontas ainda juntas no bico; ${PSI1}° = barco aberto que o doug marcou; 0° = achatado.
//   w   = meia abertura do fundo: 0 = vela fechada; ${W2} = vela aberta por baixo (dois bolsos em triângulo ligados no meio, a "gravata").
// quadros = passo 20 (psi ${PSI0}° → ${PSI1}°, w = 0); quadros2 = passo 21 (w 0 → ${W2}, psi ${PSI1}° → ${PSI2}°). Gerado por motores/barco_mecanismo/gerar.js (fórmulas em mec.js).
(function(raiz){var D=${JSON.stringify(dados)};raiz.BARCO_MECANISMO=D;if(typeof module!=="undefined"&&module.exports)module.exports=D;})(typeof window!=="undefined"?window:globalThis);
`;
  fs.writeFileSync(D+'js/barco_mecanismo.js',txt);console.log('gravado',D+'js/barco_mecanismo.js',(txt.length/1024).toFixed(0)+' KB');
}
