// Mapa estrutural dos 21 passos oficiais do barquinho (02/12/2026).
// Não inventa uma segunda receita: lê RECEITAS_BASICAS.barquinho e o mesmo
// dobraMotor usado pelo site. Pode ser requerido pelo Node para a bancada.
(function(raiz,fabrica){var api=fabrica();if(typeof module!=="undefined"&&module.exports)module.exports=api;else raiz.BARCO_21_MAPA=api;}(typeof window!=="undefined"?window:this,function(){
"use strict";
var NOMES={dobra:"Dobra simples",vinco:"Marcar vinco e desdobrar",virar:"Virar o modelo",colapso:"Abrir e reencaixar painéis",pose3d:"Mecanismo 3D",nada:"Conferência visual"};
var TRES_INSPECOES={6:1,13:1,15:1};
function somaArea(M,faces){return faces.reduce(function(a,f){return a+M.areaUV(f.p);},0);}
function arred(x,n){var p=Math.pow(10,n||4);return Math.round(x*p)/p;}
function faixa(M,f){var c=M.faixaC(f);return [arred(c[0],3),arred(c[1],3)];}
function segmentoLinha(a,d,b){var L=Math.hypot(d[0],d[1])||1,u=[d[0]/L,d[1]/L],lo=-1e9,hi=1e9;[[0,b.x0,b.x1],[1,b.y0,b.y1]].forEach(function(x){var k=x[0];if(Math.abs(u[k])<1e-10)return;var p=(x[1]-a[k])/u[k],q=(x[2]-a[k])/u[k];lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));});return hi>lo?[[a[0]+u[0]*lo,a[1]+u[1]*lo],[a[0]+u[0]*hi,a[1]+u[1]*hi]]:null;}
function filtroTexto(s){var q=[];if(s.de!==undefined)q.push("somente o papel criado no passo "+s.de);if(s.acima!==undefined)q.push("camadas acima de "+s.acima);if(s.abaixo!==undefined)q.push("camadas abaixo de "+s.abaixo);if(s.tipo==="montanha")q.push("dobra para trás");else if(s.p||s.leva)q.push("dobra para frente");return q.length?q.join("; "):"todas as partes ligadas ao lado escolhido";}
function formula(tipo,n){
 if(tipo==="dobra")return "P' = A + Rodrigues(d, θ)·(P−A), θ = 180°·suaviza(u); a pilha gira em torno da linha A+t·d.";
 if(tipo==="vinco")return "A mesma rotação em linha arbitrária, θ = 165,6°·(1−cos(2πu))/2; em u=1 o papel volta e só o vinco permanece.";
 if(tipo==="virar")return "Rotação de apresentação: x' = cx+(x−cx)cos(πu)−z sen(πu), z'=(x−cx)sen(πu)+z cos(πu)+elevação.";
 if(tipo==="colapso")return "Cada painel usa coordenadas baricêntricas: X'=A'+s(B'−A')+t(C'−A'); as dobradiças compartilhadas acumulam o reencaixe.";
 if(tipo==="pose3d"&&n===20)return "Painéis rígidos do losango ao barco: ψ vai de 180° a 41°. Cada triângulo conserva suas distâncias; X(u)=Rᵢ(ψ)X+Tᵢ(ψ).";
 if(tipo==="pose3d"&&n===21)return "Abertura inferior: w vai de 0 a 0,05; zₚ=√(a²−w²), enquanto ψ vai de 41° a 22°. Cada painel mantém a forma.";
 return "Identidade X'=X: cartão oficial de conferência, sem transformação geométrica.";
}
function eixoDescricao(tipo,n,r,s){if(tipo==="dobra"||tipo==="vinco")return "linha A+t·d no estado do passo anterior";if(tipo==="virar")return "eixo vertical pelo centro da caixa do modelo";if(tipo==="colapso")return "arestas do chapéu/losango compartilhadas pelos painéis";if(n===20)return "múltiplas dobradiças: contorno da vela, portas do forro e eixo proa–popa";if(n===21)return "múltiplas dobradiças do fundo e das paredes do miolo";return "nenhum: o modelo fica parado";}
function criar(M,RB,gap){
 gap=gap===undefined?.004:gap;var r=(RB.receitas||RB).barquinho;if(!r)throw new Error("receita oficial do barquinho não encontrada");if(r.passos.length!==21)throw new Error("a receita oficial deveria ter 21 passos; encontrei "+r.passos.length);
 var estados=M.estados(r,gap),conf=M.conferir(r,gap),passos=r.passos.map(function(s,i){var n=i+1,t=M.tipoPasso(s),antes=estados[i],depois=estados[i+1],b=M.caixa(antes),mov=0,fix=somaArea(M,antes),moveisUV=[],moveTudo=false,eixo=null,angulo="";
   if(t==="dobra"||t==="vinco"){var dm=M.dobrar(antes,s);mov=somaArea(M,dm.moveis);fix=somaArea(M,dm.fixas);moveisUV=dm.moveis.map(function(f){return f.p.map(function(v){return [v[2],v[3]];});});var rr=M.resolver(s);eixo=segmentoLinha(rr.a,rr.d,b);angulo=t==="vinco"?"0° → 165,6° → 0°":"0° → 180°";}
   else if(t!=="nada"){mov=somaArea(M,antes);fix=0;moveTudo=true;angulo=t==="virar"?"0° → 180°":t==="pose3d"?"vários ângulos de painel":"vários ângulos acoplados";}
   var exato=n<=19,pendencia=n===20?"Forro salta 105,1 mm: placas rígidas não têm caminho simétrico sem atravessar; precisa curvatura real das abas.":n===21?"Fundo termina 74% tampado na medida atual; depende da correção física iniciada no passo 20.":"";
   return {numero:n,texto:s.t,tipo:t,tipoNome:NOMES[t]||t,inspecao:!!TRES_INSPECOES[n],dependencia:n===1?"folha A4 aberta":"estado completo do passo "+(n-1),regiaoMovel:t==="nada"?"nenhuma (cartão de conferência)":filtroTexto(s),regiaoFixa:fix?"restante do modelo, "+arred(fix*100,2)+"% da folha somada por camadas":"nenhuma; o mecanismo inteiro é reposicionado",areaMovelPct:arred(mov/(r.w*r.h)*100,2),areaFixaPct:arred(fix/(r.w*r.h)*100,2),eixo:eixo,eixoDescricao:eixoDescricao(t,n),angulo:angulo,sentido:s.tipo==="montanha"?"montanha/para trás":t==="virar"?"virada de frente para verso":t==="nada"?"sem movimento":"vale/abertura indicada pelas setas",pivo:t==="dobra"||t==="vinco"?"todos os pontos da linha de vinco":t==="colapso"?"vértices e arestas compartilhados do losango":n>=20?"dobradiças de cada painel rígido":"centro do modelo",formula:formula(t,n),facesAntes:antes.length,facesDepois:depois.length,camadasAntes:faixa(M,antes),camadasDepois:faixa(M,depois),moveisUV:moveisUV,moveTudo:moveTudo,exato:exato,pendencia:pendencia,erroIso:arred(conf[i].erroIso,6),areaPapel:arred(conf[i].areaPapel,8),nan:conf[i].nan};
 });
 return {receita:r,estados:estados,passos:passos,gap:gap,oficial:"js/receitas_basicas.js (BV)",acoes:passos.filter(function(p){return !p.inspecao;}).length,inspecoes:passos.filter(function(p){return p.inspecao;}).length};
}
function chave(v){return Math.round(v[3]*1e5)+","+Math.round(v[4]*1e5);}
function nuvem(ps){var m={};ps.forEach(function(q){(q.pts||[]).forEach(function(v){(m[chave(v)]=m[chave(v)]||[]).push(v.slice(0,3));});});return m;}
function deslocamento(A,B){var a=nuvem(A),b=nuvem(B),mx=0;Object.keys(b).forEach(function(k){if(!a[k])return;b[k].forEach(function(p){var md=1e9;a[k].forEach(function(q){md=Math.min(md,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));});mx=Math.max(mx,md);});});return mx;}
function assinatura(ps){var s=0,n=0;ps.forEach(function(q){(q.pts||[]).forEach(function(v){for(var i=0;i<5;i++){s+=(i+1)*(v[i]||0)*(n+1);n++;}});});return arred(s,9)+":"+n;}
function validar(M,RB,gap){var mapa=criar(M,RB,gap),r=mapa.receita,e=mapa.estados,A=r.w*r.h,linhas=[],aprovados=0;
 mapa.passos.forEach(function(meta,i){var p=i+1,s=r.passos[i],ini=M.poligonos(e[i],mapa.gap),quadros=[0,.25,.5,.75,1].map(function(u){return M.quadro(e[i],s,p,u,mapa.gap);}),fin=M.poligonos(e[i+1],mapa.gap),finito=true;quadros.forEach(function(q){q.forEach(function(f){f.pts.forEach(function(v){v.forEach(function(x){if(!isFinite(x))finito=false;});});});});
   /* o mecanismo 3D é gravado com 5–6 casas decimais: a soma pode perder até 1,0e-6 da folha só pelo arredondamento do arquivo */
   var rep=assinatura(M.quadro(e[i],s,p,.5,mapa.gap))===assinatura(M.quadro(e[i],s,p,.5,mapa.gap)),mov=Math.max.apply(0,quadros.map(function(q){return deslocamento(ini,q);})),area=Math.abs(somaArea(M,e[i+1])-A)<2e-6,espera=!meta.inspecao,moveOk=espera?mov>1e-5:mov<1e-9,base=finito&&rep&&area&&moveOk&&!meta.nan,aprovado=base&&meta.exato;
   if(aprovado)aprovados++;linhas.push({passo:p,tipo:meta.tipo,finito:finito,repetivel:rep,areaPreservada:area,movimentoDetectado:arred(mov,6),movimentoEsperado:espera,regiaoMapeada:meta.moveTudo||meta.moveisUV.length>0||meta.inspecao,eixoMapeado:!!meta.eixo||["virar","colapso","pose3d","nada"].indexOf(meta.tipo)>=0,exato:meta.exato,aprovado:aprovado,pendencia:meta.pendencia});
 });
 return {total:21,aprovados:aprovados,pendentes:21-aprovados,passos:linhas,mapa:mapa};
}
return {criar:criar,validar:validar};
}));
