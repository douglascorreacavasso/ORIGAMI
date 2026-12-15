
// Pop-up no meio do livro, abrindo até 180° (Claude, 08/11). Sem modelo externo: geometria exata da dobra em V.
// Livro: lombada no eixo y (de baixo para cima da página), página esquerda x<0, direita x>0, z para cima quando aberto a 180°.
// Dobra em V: duas metades (painéis) unidas por um vinco central (cume). Cada metade é colada numa linha que faz ângulo "a" com a lombada.
// O ângulo "phi" (no próprio papel) entre a linha de cola e o cume decide quanto o V se ergue. Com o livro aberto num ângulo theta,
// o cume R tem de fazer o ângulo phi com as duas linhas de cola: R = alfa*(gE+gD)/|gE+gD| + beta*n, alfa = cos(phi)/sqrt((1+gE.gD)/2).
// Um V pode ser colado sobre os painéis de outro V (V em camadas): a mesma conta vale com as linhas de cola nos painéis do pai.
(function(raiz){
"use strict";
function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function mul(a,k){return [a[0]*k,a[1]*k,a[2]*k];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function len(a){return Math.sqrt(dot(a,a));}function unit(a){var l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];}
var RAD=Math.PI/180;
// páginas no ângulo de abertura theta (graus, 0 fechado, 180 aberto plano)
function paginas(theta){var h=Math.max(.6,theta)*RAD/2;return {E:{o:[0,0,0],u:[-Math.sin(h),0,Math.cos(h)],v:[0,1,0]},D:{o:[0,0,0],u:[Math.sin(h),0,Math.cos(h)],v:[0,1,0]}};}
// um "suporte" é um plano com origem o, direção u (para fora do vínculo) e v (ao longo do vínculo); ponto (s,t) do suporte = o + s*u + t*v
function noSuporte(S,s,t){return add(S.o,add(mul(S.u,s),mul(S.v,t)));}
// resolve um V: pai = {E:suporte esquerdo, D:suporte direito} com o vínculo (eixo v) comum; peça: y0 (posição no vínculo), a (graus), phi (graus), dir (+1 abre para cima da página, -1 para baixo)
// V assimétrico (pop-up com rotação, 09/11): ângulos de cola aE/aD e de vinco phiE/phiD diferentes em cada página. O cume tem de fazer
// phiE com a cola esquerda e phiD com a direita: R = al*gE + be*gD + ga*n, com al + be*c = cos phiE e al*c + be = cos phiD (c = gE.gD).
// Com os lados iguais isso é a fórmula do V simétrico. Com lados diferentes o cume muda de direção enquanto o livro abre: a peça gira.
function resolverV(pai,p){var O=noSuporte(pai.E,0,p.y0),dir=p.dir||1,aE=(p.aE!=null?p.aE:p.a)*RAD,aD=(p.aD!=null?p.aD:p.a)*RAD,fE=(p.phiE!=null?p.phiE:p.phi)*RAD,fD=(p.phiD!=null?p.phiD:p.phi)*RAD,
        gE=unit(add(mul(pai.E.v,Math.cos(aE)*dir),mul(pai.E.u,Math.sin(aE)))),gD=unit(add(mul(pai.D.v,Math.cos(aD)*dir),mul(pai.D.u,Math.sin(aD)))),c=Math.max(-1,Math.min(1,dot(gE,gD))),
        bis=unit(add(gE,gD)),n=cross(gD,gE),R,ok,alfa,b2;
    if(dir<0)n=mul(n,-1);if(len(n)<1e-9)n=unit(add(pai.E.u,pai.D.u));else n=unit(n);
    if(Math.abs(fE-fD)<1e-9&&Math.abs(aE-aD)<1e-9||1-c*c<1e-7){var fm=(fE+fD)/2;alfa=Math.cos(fm)/Math.sqrt(Math.max(1e-9,(1+c)/2));ok=alfa<=1+1e-9;b2=Math.max(0,1-alfa*alfa);R=unit(add(mul(bis,Math.min(1,alfa)),mul(n,Math.sqrt(b2))));}
    else{var cE=Math.cos(fE),cD=Math.cos(fD),al=(cE-c*cD)/(1-c*c),be=(cD-c*cE)/(1-c*c),pl=add(mul(gE,al),mul(gD,be)),m2=dot(pl,pl);ok=m2<=1+1e-9;b2=Math.max(0,1-m2);R=unit(add(m2>1?mul(pl,1/Math.sqrt(m2)):pl,mul(n,Math.sqrt(b2))));}
    // painel esquerdo: base (R, eE) com eE perpendicular a R, do lado da linha de cola esquerda (no papel aberto: y>0)
    var eE=unit(sub(gE,mul(R,dot(gE,R)))),eD=unit(sub(gD,mul(R,dot(gD,R))));
    return {O:O,R:R,eE:eE,eD:eD,ok:ok,gE:gE,gD:gD,E:{o:O,u:eE,v:R},D:{o:O,u:eD,v:R}};}
// ponto da peça aberta (x ao longo do cume, y > 0 metade esquerda, y < 0 metade direita) em 3D
function ponto(V,q){return q[1]>=0?add(V.O,add(mul(V.R,q[0]),mul(V.eE,q[1]))):add(V.O,add(mul(V.R,q[0]),mul(V.eD,-q[1])));}
// a forma de uma peça é um contorno no papel aberto (x ao longo do cume, y para os lados). Corta pelo cume (y=0) para dobrar.
function metades(pts){var E=[],D=[],n=pts.length;for(var i=0;i<n;i++){var p=pts[i],q=pts[(i+1)%n];if(p[1]>=0)E.push(p);if(p[1]<=0)D.push(p);if((p[1]>0&&q[1]<0)||(p[1]<0&&q[1]>0)){var t=p[1]/(p[1]-q[1]),x=[p[0]+t*(q[0]-p[0]),0];E.push(x);D.push(x);}}return {E:E.length>=3?E:null,D:D.length>=3?D:null};}
// V04: cleanup in paper coordinates, before rotation. Duplicate points from clipping must not create zero-length edges.
function limparContornoV04(P){var out=[];P.forEach(function(p){if(!out.length||Math.hypot(p[0]-out[out.length-1][0],p[1]-out[out.length-1][1])>1e-8)out.push(p);});if(out.length>1&&Math.hypot(out[0][0]-out[out.length-1][0],out[0][1]-out[out.length-1][1])<=1e-8)out.pop();var mudou=true;while(mudou&&out.length>3){mudou=false;for(var i=0;i<out.length;i++){var a=out[(i+out.length-1)%out.length],b=out[i],c=out[(i+1)%out.length],x=b[0]-a[0],y=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1];if(Math.abs(x*v-y*u)<=1e-9*Math.max(1,Math.hypot(x,y)*Math.hypot(u,v))&&x*u+y*v>=0){out.splice(i,1);mudou=true;break;}}}return out;}
// linha de cola: no papel aberto a metade esquerda é colada pela aba que fica no ângulo phi com o cume; a parte da forma além dessa linha é aba (não aparece)
function cortaCola(meia,phi,lado){var d=[Math.cos(phi*RAD),Math.sin(phi*RAD)*lado],out=[],n=meia.length;function s(p){return (p[0]*d[1]-p[1]*d[0])*lado;} // s>0: entre o cume e a cola
    for(var i=0;i<n;i++){var p=meia[i],q=meia[(i+1)%n],sp=s(p),sq=s(q);if(sp>=-1e-9)out.push(p);if((sp>1e-9&&sq<-1e-9)||(sp<-1e-9&&sq>1e-9)){var t=sp/(sp-sq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}out=limparContornoV04(out);return out.length>=3?out:null;}
// cena: lista de peças {id, nome, pai (id ou null = páginas), lado:"E"/"D" (só para V sobre V: em qual painel do pai fica o vínculo; padrão = cume do pai), y0, a, phi, dir, forma:[[x,y]...] (cm), cor}
// Auditoria 09/12: pais resolvidos por dependência, independentemente da ordem de entrada.
// Hierarquias inválidas são marcadas e omitidas da geometria, nunca ancoradas silenciosamente no livro.
// Pop-up V1: rejeita entradas não finitas ou sem contorno antes de criar malhas.
function entradaInvalidaV1(p){
    if(!p||typeof p!=="object")return "peça inválida";
    if(!((typeof p.id==="number"&&Number.isFinite(p.id))||(typeof p.id==="string"&&p.id.trim())))return "identificador inválido";
    if(!Number.isFinite(p.y0))return "posição na lombada inválida";
    var angs=[p.aE!=null?p.aE:p.a,p.aD!=null?p.aD:p.a,p.phiE!=null?p.phiE:p.phi,p.phiD!=null?p.phiD:p.phi];
    if(!angs.every(function(a){return Number.isFinite(a)&&a>=0&&a<=180;}))return "ângulo de cola/vinco inválido";
    if(!Array.isArray(p.forma)||p.forma.length<3||!p.forma.every(function(q){return Array.isArray(q)&&q.length===2&&q.every(Number.isFinite);}))return "contorno inválido";
    if(new Set(p.forma.map(function(q){return q.join(",");})).size<3)return "contorno degenerado";
    return null;
}
function resolverCena(pecas,theta){var pg=paginas(theta),res=Object.create(null),livro={E:pg.E,D:pg.D},porId=Object.create(null),estado=Object.create(null),erros=[],invalidos=Object.create(null);
    function erro(p,m){if(!invalidos[p.id])erros.push({id:p.id,nome:p.nome,motivo:m});invalidos[p.id]=true;return null;}
    pecas.forEach(function(p){var motivo=entradaInvalidaV1(p);if(motivo){erro(p||{},motivo);return;}if(porId[p.id])erro(p,"identificador duplicado");else porId[p.id]=p;});
    function resolve(p){if(!p||typeof p!=="object")return null;var id=p.id;if(invalidos[id])return null;if(estado[id]===2)return res[id];if(estado[id]===1)return erro(p,"ciclo na hierarquia");estado[id]=1;var pai=livro;
        if(p.pai!=null){var base=porId[p.pai];if(!base)return erro(p,"pai ausente: "+p.pai);var V=resolve(base);if(!V)return erro(p,"dependência inválida: "+p.pai);pai={E:V.E,D:V.D};}
        var V=resolverV(pai,p);if(!V.ok)return erro(p,"articulação inviável a "+theta+"°");estado[id]=2;return res[id]=V;}
    pecas.forEach(resolve);return {pg:pg,V:res,erros:erros};}
function poligonos3D(pecas,theta){var c=resolverCena(pecas,theta),out=[];pecas.forEach(function(p){if(!p)return;var V=c.V[p.id];if(!V)return;var m=metades(p.forma);["E","D"].forEach(function(l){var meia=m[l];if(!meia)return;var vis=cortaCola(meia,l==="E"?(p.phiE!=null?p.phiE:p.phi):(p.phiD!=null?p.phiD:p.phi),l==="E"?1:-1);if(!vis)return;out.push({id:p.id,cor:p.cor,pts:vis.map(function(q){return ponto(V,q);})});});
        if(p.fatias)fatiasPolis(V,p).forEach(function(q){out.push(q);});});return {polis:out,cena:c};}
// ---------------------------------------------------------------- fatias de encaixe guiadas por um V (pedido do Douglas, 09/11)
// "A base dela é um quadrado: em diagonal no meio do livro ela fecha junto e se monta de novo." Medido: funciona quando as fatias
// são paralelas aos dois painéis de um V e as linhas de encaixe (as fendas) são paralelas ao cume do V. Então cada célula do
// reticulado é um paralelogramo com as quatro dobradiças paralelas ao cume: é um mecanismo plano, que segue o ângulo entre os
// painéis sem esticar nada. Fatia A_j: plano paralelo ao painel esquerdo, deslocado j*d na direção do painel direito; fatia B_i, o
// contrário. As fatias de índice 0 são os próprios painéis do V (prolongados). Cada fatia tem o contorno (s, w) no próprio plano:
// w ao longo do cume, s ao longo do painel. Com o V de cola a 45° e vinco a 90°, os painéis ficam a 90° no livro aberto e a seção
// do reticulado é uma grade quadrada; fechando, a grade cisalha até deitar junto com o V. As fatias são da mesma peça (id do V):
// elas se cruzam de propósito nas fendas, então o teste de "peça atravessa peça" não compara uma fatia com a outra.
function fatiasPolis(V,p){var F=p.fatias,out=[],d=F.d,amostras=F.amostras||40,w0=F.w0,w1=F.w1,cor=F.cor||p.cor,cor2=F.cor2||cor;
    function P3(w,s,t){return add(V.O,add(mul(V.R,w),add(mul(V.eE,s),mul(V.eD,t))));}
    function meiaLarg(w,off){var r=F.secao(w);if(!(r>0))return 0;if(F.tipo==="circulo"){var q=r*r-off*off;return q>0?Math.sqrt(q):0;}return Math.abs(off)<r?r:0;}
    function fatia(off,fam){var ws=[],k;for(k=0;k<=amostras;k++)ws.push(w0+(w1-w0)*k/amostras);var dir=[],esq=[];
        ws.forEach(function(w){var h=meiaLarg(w,off);if(h>.05){dir.push([w,h]);esq.push([w,-h]);}});if(dir.length<2)return;
        var T=function(w,u){return fam==="A"?P3(w,u+(F.cs||0),off+(F.ct||0)):P3(w,off+(F.cs||0),u+(F.ct||0));},c=fam==="A"?cor:cor2;
        if(F.anel){var e=F.anel;for(k=0;k<dir.length-1;k++){var a=dir[k],b=dir[k+1],ia=Math.max(0,a[1]-e),ib=Math.max(0,b[1]-e);
                out.push({id:p.id,cor:c,fatia:1,pts:[T(a[0],ia),T(b[0],ib),T(b[0],b[1]),T(a[0],a[1])]});out.push({id:p.id,cor:c,fatia:1,pts:[T(a[0],-a[1]),T(b[0],-b[1]),T(b[0],-ib),T(a[0],-ia)]});}
            /* tampas de cima e de baixo do anel (onde a fatia é cortada pela esfera) */
            var lo=dir[0],hi=dir[dir.length-1];out.push({id:p.id,cor:c,fatia:1,pts:[T(lo[0],-lo[1]),T(lo[0],lo[1]),T(lo[0]+e,lo[1]),T(lo[0]+e,-lo[1])]});out.push({id:p.id,cor:c,fatia:1,pts:[T(hi[0]-e,-hi[1]),T(hi[0]-e,hi[1]),T(hi[0],hi[1]),T(hi[0],-hi[1])]});return;}
        for(k=0;k<dir.length-1;k++){var a2=dir[k],b2=dir[k+1];out.push({id:p.id,cor:c,fatia:1,pts:[T(a2[0],-a2[1]),T(b2[0],-b2[1]),T(b2[0],b2[1]),T(a2[0],a2[1])]});}}
    for(var j=-F.n;j<=F.n;j++){if(F.semCentro&&j===0)continue;fatia(j*d,"A");fatia(j*d,"B");}
    return out;}
// fatias de um V em diagonal: secao(w) = meia largura da seção na altura w (quadrado) ou raio (círculo)
function vFatias(c,opc){var id=c.add({nome:opc.nome,y0:opc.y0||0,a:45,phi:90,forma:opc.base,cor:opc.corBase||opc.cor});var p=c.L[c.L.length-1];
    p.fatias={d:opc.d,n:opc.n,tipo:opc.tipo||"quadrado",secao:opc.secao,w0:opc.w0,w1:opc.w1,anel:opc.anel||0,cor:opc.cor,cor2:opc.cor2,amostras:opc.amostras||48,cs:opc.c||0,ct:opc.c||0};return id;}
// REGRA medida (09/11): o reticulado fica do lado de dentro do V (centro em s = t = c > 0). Com o livro fechado o V deita com o cume
// numa diagonal e os painéis na outra: um ponto (w, s, t) do reticulado fica a 0,71·(w + s + t) da lombada, então s + t não pode
// ficar menor que -w, senão a peça sai pela lombada. Por isso a torre tem a base quadrada com dois lados nos painéis (c = meia base)
// e a esfera fica com o centro a 0,7 raio de cada painel (os painéis cortam a borda da esfera e a seguram).

// ---------------------------------------------------------------- peça atravessando peça (regra do Douglas: proibido, em qualquer ângulo de abertura)
// Para cada ângulo de 5° a 180°, cada aresta de cada painel é testada contra cada painel das outras peças: se a aresta fura o
// painel (os dois lados do plano, e o ponto do furo dentro do polígono, com folga de 0,05 cm), as duas peças se atravessam.
// Pai e filho (V sobre V) são testados também, exceto onde o filho nasce colado no painel do pai (contato, não furo).
var ANGULOS_CRUZ=[5,15,25,35,45,55,65,75,85,95,105,115,125,135,145,155,165,175,180];
function furaPoligono(A,B,eps){var n=B.n,o=B.pts[0],sA=A.pts.map(function(p){return dot(sub(p,o),n);}),m=A.pts.length;
    for(var i=0;i<m;i++){var j=(i+1)%m,si=sA[i],sj=sA[j];if(!((si>eps&&sj<-eps)||(si<-eps&&sj>eps)))continue;var t=si/(si-sj),P=add(A.pts[i],mul(sub(A.pts[j],A.pts[i]),t));
        if(dentroPoli(P,B,eps))return P;}return null;}
function dentroPoli(P,B,eps){var k=B.pts.length,u=B.u,v=B.v,o=B.pts[0],px=dot(sub(P,o),u),py=dot(sub(P,o),v),pts=B.p2,d=false;
    for(var i=0,j=k-1;i<k;j=i++){var a=pts[i],b=pts[j];if(((a[1]>py)!==(b[1]>py))&&(px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0]))d=!d;}
    if(!d)return false;/* dentro: ainda exige folga da borda, senão contato de canto conta como furo */
    for(var e=0;e<k;e++){var a2=pts[e],b2=pts[(e+1)%k],dx=b2[0]-a2[0],dy=b2[1]-a2[1],L=Math.hypot(dx,dy)||1,dist=Math.abs((px-a2[0])*dy-(py-a2[1])*dx)/L;if(dist<eps)return false;}return true;}
function prepPoli(q){var pts=q.pts,n=[0,0,0];for(var i=0;i<pts.length;i++){var a=pts[i],b=pts[(i+1)%pts.length];n=add(n,cross(a,b));}if(len(n)<1e-9)return null;n=unit(n);var u=unit(sub(pts[1],pts[0])),v=cross(n,u),o=pts[0];
    return {id:q.id,n:n,u:u,v:v,pts:pts,p2:pts.map(function(p){return [dot(sub(p,o),u),dot(sub(p,o),v)];})};}
function cruzamentos(pecas,opc){opc=opc||{};var eps=opc.folga||.05,angs=opc.angulos||ANGULOS_CRUZ,achados={},pais={},nomes={};pecas.forEach(function(p){pais[p.id]=p.pai;nomes[p.id]=p.nome;});
    angs.forEach(function(th){var polis=(opc.poligonos?opc.poligonos(th):poligonos3D(pecas,th)).polis.map(prepPoli).filter(Boolean);
        for(var i=0;i<polis.length;i++)for(var j=i+1;j<polis.length;j++){var A=polis[i],B=polis[j];if(A.id===B.id)continue;var k=A.id<B.id?A.id+"-"+B.id:B.id+"-"+A.id;if(achados[k])continue;
            var P=furaPoligono(A,B,eps)||furaPoligono(B,A,eps);if(P&&Math.hypot(P[0],P[2])>(opc.zonaCola==null?1.0:opc.zonaCola))achados[k]={a:A.id,b:B.id,ang:th,ponto:P};}}); /* a 1 cm da lombada é a zona de cola: ali as abas ficam empilhadas, não é furo */
    return Object.keys(achados).map(function(k){var c=achados[k];return {id:c.a,outro:c.b,angulo:c.ang,nomeA:nomes[c.a],nomeB:nomes[c.b],ponto:c.ponto};});}
// peça que passa por baixo das páginas em algum ângulo (não só aberto a 180°)
function abaixoDaPagina(pecas,opc){var out=[],angs=(opc&&opc.angulos)||ANGULOS_CRUZ;angs.forEach(function(th){var pg=paginas(th),nE=cross(pg.E.u,pg.E.v),nD=cross(pg.D.v,pg.D.u);poligonos3D(pecas,th).polis.forEach(function(q){if(out.some(function(o){return o.id===q.id;}))return;
        q.pts.forEach(function(v){var dE=-dot(v,nE),dD=-dot(v,nD),lado=v[0]<0?dE:dD;if(th>=179)lado=v[2]; /* normais apontam para baixo das páginas: o sinal trocado mede "acima" */if(lado<-.08&&!out.some(function(o){return o.id===q.id;}))out.push({id:q.id,angulo:th,prof:-lado});});});});return out;}
// conferências: fechado tem de caber dentro do livro; aberto não pode passar para baixo das páginas; o V tem de conseguir subir (phi > a)
function paginaNecessaria(pecas,margem){margem=margem==null?.5:margem;var W=0,H=0;poligonos3D(pecas,.6).polis.forEach(q=>q.pts.forEach(v=>{W=Math.max(W,Math.hypot(v[0],v[2]));H=Math.max(H,2*Math.abs(v[1]));}));return {largura:Math.ceil((W+margem)*10)/10,altura:Math.ceil((H+2*margem)*10)/10,nota:"Dimensões mínimas estimadas sem reduzir peças; não validam sustentação ou colisões."};}
function conferir(pecas,livro,opc){var cena=resolverCena(pecas,180),avisos=cena.erros.map(function(e){return {id:e.id,grave:true,t:(e.nome||e.id)+": "+e.motivo,corrige:"hierarquia"};}),W=livro.largura,H=livro.altura;pecas=pecas.filter(function(p){return p&&!!cena.V[p.id];});pecas.forEach(function(p){
        if(p.phi<=p.a+.5)avisos.push({id:p.id,grave:true,t:p.nome+": o ângulo do vinco ("+p.phi+"°) tem de ser maior que o ângulo de cola ("+p.a+"°), senão o V não sobe.",corrige:"phi"});
        var fech=poligonos3D(pecas,.6).polis.filter(function(q){return q.id===p.id;}),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,zmax=0;fech.forEach(function(q){q.pts.forEach(function(v){var s=Math.hypot(v[0],v[2]);x1=Math.max(x1,s);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);});});
        if(x1>W+.05)avisos.push({id:p.id,grave:true,t:p.nome+": com o livro fechado ela passa "+(x1-W).toFixed(1)+" cm da borda lateral da página.",corrige:"tam"});
        if(y1>H/2+.05||y0<-H/2-.05)avisos.push({id:p.id,grave:true,t:p.nome+": com o livro fechado ela sai "+Math.max(y1-H/2,-H/2-y0).toFixed(1)+" cm por cima ou por baixo da página.",corrige:"tam"});
        var ab=poligonos3D(pecas,180).polis.filter(function(q){return q.id===p.id;}),zmin=1e9;ab.forEach(function(q){q.pts.forEach(function(v){zmin=Math.min(zmin,v[2]);zmax=Math.max(zmax,v[2]);});});
        if(zmin<-.05)avisos.push({id:p.id,grave:true,t:p.nome+": aberta, ela passa por baixo da página.",corrige:"dir"});
        p.alturaAberto=zmax;});
    if(!(opc&&opc.semCruzamento)){
        var inviaveis=Object.create(null),angulos=(opc&&opc.angulos)||ANGULOS_CRUZ;
        [.6].concat(angulos).forEach(function(th){resolverCena(pecas,th).erros.forEach(function(e){if(inviaveis[e.id])return;inviaveis[e.id]=true;avisos.push({id:e.id,grave:true,t:(e.nome||e.id)+": "+e.motivo,corrige:"articulacao",angulo:th});});});
        cruzamentos(pecas,opc).forEach(function(c){avisos.push({id:c.id,grave:true,t:c.nomeA+" atravessa "+c.nomeB+" com o livro a "+c.angulo+"°. Peça não pode passar por dentro de peça em nenhum ângulo.",corrige:"cruza",outro:c.outro,angulo:c.angulo});});
        abaixoDaPagina(pecas,opc).forEach(function(c){var p=pecas.filter(function(x){return x.id===c.id;})[0];avisos.push({id:c.id,grave:true,t:(p?p.nome:c.id)+": com o livro a "+c.angulo+"° ela passa "+c.prof.toFixed(1)+" cm por baixo da página.",corrige:"dir"});});}
    soltas(pecas).forEach(function(x){avisos.push({id:x.id,grave:true,t:x.nome+": a aba de cola do lado "+(x.lado==="E"?"esquerdo":"direito")+" fica só "+Math.round(x.dentro*100)+"% sobre o papel de "+(x.pai||"quem a segura")+": a peça fica solta no ar.",corrige:"solta"});});
    return avisos;}
// ajuste automático: diminui a peça (e as filhas) até caber fechada; corrige phi <= a
function ajustar(pecas,livro){var mudou=[],guarda=0;pecas.forEach(function(p){if(p.phi<=p.a+.5){p.phi=Math.min(89,p.a+15);mudou.push(p.nome+": vinco ajustado para "+p.phi+"°");}});
    while(guarda++<40){var av=conferir(pecas,livro,{semCruzamento:true}).filter(function(a){return a.corrige==="tam";});if(!av.length)break;var ids={};av.forEach(function(a){ids[a.id]=1;});
        // ERRO achado 10/11 (a bandeira do castelo solta no ar): ao diminuir uma peça, as filhas presas nela continuavam com a linha de
        // cola na altura antiga — fora do papel do pai. Agora a linha de cola da filha encolhe junto com o pai (uma vez só).
        pecas.forEach(function(p){var mexe=ids[p.id]||(p.pai!=null&&ids[p.pai]);if(ids[p.id])p.forma=p.forma.map(function(q){return [q[0]*.94,q[1]*.94];});if(mexe)p.y0*=.94;});}
    if(guarda>1)mudou.push("Peças redimensionadas para caber no livro fechado ("+(guarda-1)+" ajuste(s) de 6%).");
    // e nenhuma peça pode ficar solta: se a aba não cai sobre o papel do pai, a linha de cola desce pelo cume do pai até cair
    for(var g2=0;g2<60;g2++){var so=soltas(pecas);if(!so.length)break;var vis={};so.forEach(function(x){if(vis[x.id])return;vis[x.id]=1;var q=pecas.filter(function(z){return z.id===x.id;})[0];if(q&&q.y0>.2)q.y0=Math.max(.2,q.y0-.25);});}
    var rest=soltas(pecas);if(g2)mudou.push(rest.length?"Atenção: "+rest.map(function(x){return x.nome;}).join(", ")+" ainda não está bem colada no pai.":"Peças presas no pai: a linha de cola foi descida até cair sobre o papel.");
    return mudou;}
// ---------------------------------------------------------------- modelos prontos
function retangulo(w,h){return [[0,-w/2],[h,-w/2],[h,w/2],[0,w/2]];}
function semicirculos(r,n){var p=[];for(var i=0;i<=n;i++){var t=Math.PI*i/n;p.push([r*Math.sin(t)*0+r-r*Math.cos(t),0]);}return p;}
// disco com aba de cola: o círculo só encostaria na lombada num ponto (ficaria solto); a aba reta dá a linha de cola
function disco(r,n){var b=r*.5,xb=r-Math.sqrt(r*r-b*b),ini=Math.PI-Math.asin(b/r),fim=-Math.PI+Math.asin(b/r),p=[[0,-b],[0,b],[xb,b]];for(var i=1;i<n;i++){var t=ini-(ini-fim)*i/n;p.push([r+r*Math.cos(t),r*Math.sin(t)]);}p.push([xb,-b]);return p;}
function silhuetaHeroi(){return [[0,-3.2],[0,3.2],[1.2,3.2],[2,1.8],[6,1.8],[8,6],[12,9],[13,4],[15,2],[17,2.2],[18,1],[19.2,1.2],[19.5,0],[19.2,-1.2],[18,-1],[17,-2.2],[15,-2],[13,-4],[12,-9],[8,-6],[6,-1.8],[2,-1.8],[1.2,-3.2]];} // base larga = aba de cola maior (com 1,5 cm a figura de 19 cm cai no aviso de cola curta)
var MODELOS={
 heroi:{n:"Herói saindo do livro (V central)",p:function(){return [{id:1,nome:"Herói",pai:null,y0:-2,a:80,phi:89,dir:1,forma:silhuetaHeroi(),cor:0x3b4a6b}];}},
 globo:{n:"Globo (discos em V)",p:function(){var l=[];[[30,0x2563eb],[55,0x16a34a],[78,0x0ea5e9]].forEach(function(x,i){l.push({id:i+1,nome:"Disco "+(i+1),pai:null,y0:-4,a:x[0],phi:90,dir:1,forma:disco(5,40),cor:x[1]});});return l;}},
 castelo:{n:"Castelo central (V em camadas)",p:function(){var torre=[[0,-4],[0,4],[9,4],[9,3],[10,3],[10,1.5],[13,0],[10,-1.5],[10,-3],[9,-3],[9,-4]];
    return [{id:1,nome:"Muralha",pai:null,y0:-5,a:75,phi:90,dir:1,forma:[[0,-9],[0,9],[6,9],[6,7.5],[7,7.5],[7,6],[6,6],[6,4.5],[7,4.5],[7,3],[6,3],[6,1.5],[7,1.5],[7,0],[7,-1.5],[6,-1.5],[6,-3],[7,-3],[7,-4.5],[6,-4.5],[6,-6],[7,-6],[7,-7.5],[6,-7.5],[6,-9]],cor:0x8b7355},
        {id:2,nome:"Torre central",pai:null,y0:-1,a:45,phi:80,dir:1,forma:torre,cor:0x6b5a45},{id:3,nome:"Torre da frente",pai:null,y0:-9,a:75,phi:86,dir:1,forma:torre.map(function(q){return [q[0]*.6,q[1]*.6];}),cor:0x9c8461}];}},
 dragao:{n:"Dragão de asas abertas (V + V nas asas)",p:function(){return [{id:1,nome:"Corpo",pai:null,y0:-3,a:60,phi:85,dir:1,forma:[[0,-2],[0,2],[3,4],[6,5],[10.5,5],[12,2.5],[13,1],[13,-1],[12,-2.5],[10.5,-5],[6,-5],[3,-4]],cor:0x9a6b3a} /* 10/11: corpo mais largo onde as asas colam (antes a aba das asas ficava metade no ar) */,
        {id:2,nome:"Asas",pai:1,y0:4,a:40,phi:70,dir:1,forma:[[0,-1],[0,1],[3,8],[6,6],[5,9],[8,7],[7,10],[2,2],[2,-2],[7,-10],[8,-7],[5,-9],[6,-6],[3,-8]],cor:0xc49a5c}];}}};
// ---------------------------------------------------------------- imagem -> V central
// contorno (em pixels, y para cima) de uma imagem colocada na página com altura alturaCm; o eixo de simetria do desenho vira o cume
function deContorno(poli,alturaCm,opc){opc=opc||{};var y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;poli.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});
    var k=alturaCm/Math.max(1,y1-y0),cx=opc.eixo!=null?opc.eixo:(x0+x1)/2,forma=poli.map(function(q){return [(q[1]-y0)*k,-(q[0]-cx)*k];});
    return {id:opc.id||1,nome:opc.nome||"Figura",pai:null,y0:opc.y0!=null?opc.y0:-alturaCm*.35,a:opc.a||72,phi:opc.phi||89,dir:1,forma:forma,cor:opc.cor||0x64748b};}
function globoDe(poli,alturaCm,n,cor){var y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;poli.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});var k=alturaCm/Math.max(1,y1-y0),cx=(x0+x1)/2,f=poli.map(function(q){return [(q[1]-y0)*k,-(q[0]-cx)*k];}),l=[];
    for(var i=0;i<(n||3);i++)l.push({id:i+1,nome:"Camada "+(i+1),pai:null,y0:-alturaCm*.5,a:25+i*(60/Math.max(1,(n||3)-1)),phi:90,dir:1,forma:f,cor:cor||0x2563eb});return l;}
// modelos novos (Claude, 09/11): contornos com y para cima e a base encostando na dobra (y = 0), com uma aba de cola larga embaixo
function figura(poli,alt,nome,cor,a){var P=poli.map(function(q){return [q[0],q[1]];});var p=deContorno(P,alt,{a:a||76,phi:89,nome:nome,cor:cor});p.id=1;return [p];}
function cor2(cx,cy,r){var l=[];for(var i=0;i<=40;i++){var t=Math.PI*i/40;l.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}return l;}
(function(){var cora=[[-6,0],[6,0],[6,1.2]],i,hp=function(t){return [16*Math.pow(Math.sin(t),3),13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+17];};
    for(i=60;i>=0;i--){var q=hp(Math.PI*i/60);if(q[1]>1.2)cora.push(q);}for(i=119;i>60;i--){var q2=hp(Math.PI*i/60);if(q2[1]>1.2)cora.push(q2);}cora.push([-6,1.2]);
    MODELOS.coracao={n:"Coração que sai do livro",p:function(){return figura(cora,13,"Coração",0xe11d48,80);}};
    MODELOS.arvore={n:"Árvore de Natal",p:function(){return figura([[-4,0],[4,0],[4,2],[1.2,2],[1.2,3],[9,3],[3.5,9],[7,9],[2.5,14],[5,14],[0,20],[-5,14],[-2.5,14],[-7,9],[-3.5,9],[-9,3],[-1.2,3],[-1.2,2],[-4,2]],15,"Árvore",0x15803d,82);}};
    var bal=[[-3,0],[3,0],[3,3],[1.5,3],[1.5,4],[4.5,9]].concat(cor2(0,13,7).filter(function(q){return q[1]>=9;}).map(function(q){return q;}).sort(function(a,b){return b[0]-a[0];})).concat([[-4.5,9],[-1.5,4],[-1.5,3],[-3,3]]);
    MODELOS.balao={n:"Balão de ar quente",p:function(){return figura(bal,15,"Balão",0xf97316,80);}};
    var est=[[-3,0],[3,0],[3,1.5],[.8,1.5],[.8,8.7]];for(i=0;i<9;i++){var ang=(306+36*i)*Math.PI/180,r=i%2?3.4:8;est.push([r*Math.cos(ang),12+r*Math.sin(ang)]);}est.push([-.8,8.7],[-.8,1.5],[-3,1.5]);
    MODELOS.estrela={n:"Estrela no palito",p:function(){return figura(est,14,"Estrela",0xfacc15,82);}};
    MODELOS.casa={n:"Casinha que se levanta",p:function(){return figura([[-8,0],[8,0],[8,9],[10,9],[0,17],[-10,9],[-8,9]],13,"Casa",0xb45309,74);}};})();
// ---------------------------------------------------------------- pop-ups grandes (Claude, 09/11)
// silhueta por "linha do céu": cada parte (muralha com ameias, torre com telhado, montanha...) diz a altura em cada ponto da largura;
// o contorno é a maior altura em cada ponto. Assim um castelo inteiro vira uma peça só, sem buracos nem cruzamentos.
function horizonte(partes,meia,passo){passo=passo||.25;var pts=[[0,-meia],[0,meia]],ys=[];for(var y=meia;y>=-meia-1e-9;y-=passo)ys.push(+y.toFixed(3));
    ys.forEach(function(y){var h=0;partes.forEach(function(f){h=Math.max(h,f(y)||0);});pts.push([Math.max(.3,+h.toFixed(3)),y]);});return pts;}
function muralha(c,w,h,ameia){return function(y){if(Math.abs(y-c)>w/2)return 0;var k=Math.floor((y-c+w/2)/ameia);return h+(k%2?0:ameia*.8);};}
function torre(c,w,h,telhado){return function(y){var d=Math.abs(y-c);if(d>w/2)return 0;if(d>w*.38)return h;return h+telhado*(1-d/(w*.38));};}
function pico(c,w,h){return function(y){var d=Math.abs(y-c);return d>w/2?0:h*(1-d/(w/2));};}
function caixa(c,w,h){return function(y){return Math.abs(y-c)<=w/2?h:0;};}
function arco(c,w,h){return function(y){var d=Math.abs(y-c);return d>w/2?0:h*Math.sqrt(Math.max(0,1-(d*d)/(w*w/4)));};}
// recorta um vão (porta, arco da ponte) na base de uma forma: só abre por baixo, então o contorno continua simples
function comVao(F,c,w,h){var r=w/2,v=[[0,c-r]];for(var t=0;t<=12;t++){var a=Math.PI*t/12;v.push([h+r*.9*Math.sin(a),c-r*Math.cos(a)]);}v.push([0,c+r]);return [F[0]].concat(v).concat(F.slice(1));}
// ---------------------------------------------------------------- pop-ups grandes, refeitos (Claude, 09/11, à noite)
// REGRA (do Douglas): peça não pode atravessar peça em ângulo nenhum da abertura. Medido no motor (função cruzamentos):
//  - dois V colados na página só nunca se cruzam quando têm o MESMO ângulo de cola, o mesmo ângulo de vinco e abrem para o
//    mesmo lado: aí as placas ficam paralelas em todo ângulo, como camadas;
//  - V abrindo para o fundo (dir 1) junto com V abrindo para o leitor (dir -1): ao fechar, um deita para a frente e o outro
//    para trás, um por dentro do outro. Por isso NENHUM modelo mistura os dois lados: tudo abre para o fundo.
//  - um ângulo de cola maior atrás de um menor cruza no meio da abertura.
// Com isso, o que uma peça pode fazer é ser alta e larga: passa pelos LADOS da página (x além de ±10 cm) e, no fundo, pela
// borda de cima. Fechado, cada peça deita para a frente quase a altura inteira: peça da frente baixa, peça do fundo alta.
var PHI=89;
function novaCena(A0){var id=0,L=[];return {L:L,add:function(o){o.id=++id;o.pai=o.pai||null;o.dir=1;if(o.a==null)o.a=A0;if(o.phi==null)o.phi=PHI;L.push(o);return o.id;}};}
function bandeirola(alt){return [[0,-.35],[0,.35],[alt,.35],[alt,2.6],[alt-1.1,2.1],[alt-1.6,.35],[alt-1.6,-.35]];}
function rajada(n,meia,alto,baixo){return function(y){var t=(y+meia)/(2*meia)*n,f=t-Math.floor(t);return baixo+(alto-baixo)*(1-Math.abs(f-.5)*2);};}
function oval(c,w,h,x0){return function(y){var d=(y-c)/(w/2);return Math.abs(d)>1?0:(x0||0)+h*Math.sqrt(1-d*d);};}
function discoAlto(H,r,hast){var P=[[0,-hast/2],[0,hast/2]],a0=Math.PI/2+Math.asin(Math.min(.99,hast/2/r)),n=36;for(var i=0;i<=n;i++){var ang=a0+i/n*(2*Math.PI-2*(a0-Math.PI/2));P.push([H+r*Math.sin(ang),r*Math.cos(ang)]);}return P;}
// anel (órbita): círculo de raio r e espessura t com o centro a H do pé, fenda no alto e uma haste até a dobra; um planeta é uma bolinha no anel
function anel(H,r,t,hast,planeta){var P=[],n=40,i,a0=Math.PI/2+Math.asin(.3/r),a1=Math.PI/2-Math.asin(.3/r)+2*Math.PI,fundo=3*Math.PI/2;
    function pt(ang,rr){return [H+rr*Math.sin(ang),rr*Math.cos(ang)];}
    for(i=0;i<=n;i++){var ang=a0+(a1-a0)*i/n;
        if(i>0&&a0+(a1-a0)*(i-1)/n<fundo&&ang>=fundo){P.push(pt(fundo-.11,r),[H-r+.01,hast/2],[0,hast/2],[0,-hast/2],[H-r+.01,-hast/2],pt(fundo+.11,r));}
        else if(planeta!=null&&Math.abs(ang-planeta)<(a1-a0)/n*.6){var pr=t*1.7,c=pt(planeta,r+t*.1);for(var k=0;k<=10;k++){var b=planeta-Math.PI/2+Math.PI*k/10;P.push([c[0]+pr*Math.sin(b),c[1]+pr*Math.cos(b)]);}}
        else P.push(pt(ang,r));}
    for(i=n;i>=0;i--){var ang2=a0+(a1-a0)*i/n;if(i>0&&a0+(a1-a0)*(i-1)/n<fundo&&ang2>=fundo){P.push(pt(fundo+.13,r-t),pt(fundo-.13,r-t));}else P.push(pt(ang2,r-t));}
    return P;}
function galaxia(R,hast){var P=[[0,-hast/2],[0,hast/2]],n=90;for(var i=0;i<=n;i++){var ang=i/n*2*Math.PI,rr=R*(.72+.28*Math.pow(Math.max(0,Math.sin(3*ang)),.8));P.push([R+rr*Math.cos(ang-Math.PI/2+.35),rr*Math.sin(ang-Math.PI/2+.35)]);}return P;}
// ---------------------------------------------------------------- quadrado de dois V (o "cubo" do pop-up), explicado pelo Douglas
// Um V da frente abrindo para trás (cola a 45°) e um V de trás abrindo para a frente, com o vinco a 90°: aberto a 180° os quatro
// painéis formam um quadrado em pé (losango com duas pontas na lombada e duas nas páginas), com o alto alinhado. Fechando, cada V
// deita para o seu lado, sem um atravessar o outro; os dois cantos laterais ficam juntos no chão e se afastam no alto no meio da
// abertura (como no papel de verdade, onde esses cantos não são colados). Medido: os dois V batem com o motor geral (0,01%).
// A silhueta é dada por uma função da distância ao canto lateral: torres com pináculo nos cantos, muralha com ameias no meio.
function quadradoV(c,opc){var S=opc.S,w=S*Math.SQRT2,f=opc.silhueta,pts=[[0,-w],[0,w]];for(var y=w;y>=-w-1e-9;y-=.25){pts.push([Math.max(.3,+f(Math.abs(y),w).toFixed(3)),+y.toFixed(3)]);}
    var F=opc.vao?comVao(pts,0,opc.vao[0],opc.vao[1]):pts,T=pts.map(function(q){return q.slice();});
    var a=c.add({nome:opc.nome+" (frente)",y0:opc.yc-S,a:45,phi:90,forma:F,cor:opc.cor});c.L[c.L.length-1].dir=1;
    var b=c.add({nome:opc.nome+" (trás)",y0:opc.yc+S,a:45,phi:90,forma:T,cor:opc.cor});c.L[c.L.length-1].dir=-1;return [a,b];}
// muralha com ameias e, nos dois cantos, uma torre com pináculo (o pico fica exatamente na aresta do canto: vira uma ponta de pirâmide)
function torreCanto(hMuro,hTorre,hPico,larg){return function(d,w){if(d>w-larg){var r=d-(w-larg);return r<larg*.5?hTorre:hTorre+hPico*(r-larg*.5)/(larg*.5);}var k=Math.floor(d/1.2);return hMuro+(k%2?0:.7);};}
MODELOS.castelo_grande={n:"Castelo de torres em volta (quadrados de dois V)",p:function(){var c=novaCena(45),add=c.add;
    // três quadrados encaixados, um dentro do outro: muralha de fora (torres nos 4 cantos e portão na frente), muralha do meio
    // (mais 4 torres) e a torre de menagem no centro. Visto de qualquer lado é um castelo com volume, não um recorte de frente.
    quadradoV(c,{nome:"Muralha de fora com 4 torres",yc:0,S:6.6,cor:0x9ca3af,silhueta:torreCanto(5.2,8.6,2.2,2.2),vao:[3.6,2.6]});
    quadradoV(c,{nome:"Muralha do meio com 4 torres",yc:0,S:4.4,cor:0xc8b08a,silhueta:torreCanto(7,10.6,2.6,2.2)});
    var k=quadradoV(c,{nome:"Torre de menagem",yc:0,S:2.3,cor:0xd6c3a5,silhueta:function(d,w){return d>w-.9?15.2:13.6;}});
    add({nome:"Bandeira",pai:k[0],y0:14.6,a:40,phi:70,forma:bandeirola(2.4),cor:0xdc2626});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.cubo_dois_v={n:"Cubo de dois V (quadrado tridimensional)",p:function(){var c=novaCena(45);var S=3.6,lado=S*Math.SQRT2;
    quadradoV(c,{nome:"Cubo",yc:0,S:S,cor:0x16a34a,silhueta:function(){return lado;}});return c.L;}};
// Torre Eiffel em diagonal (pedido do Douglas, 09/11): a base é um quadrado com a diagonal na lombada. Medido: um reticulado de
// fendas (encaixe) só dobra exato no livro nas peças que passam pelo centro da lombada; as outras travariam ou furariam a página
// (ver relatório). O que fecha exato é o quadrado de dois V (lados a 45° da lombada): aqui são quatro quadrados encaixados, um
// dentro do outro, cada um com a sua altura: pernas com arcos, primeiro andar, corpo e agulha. Fecha com o livro e se arma de novo.
function comVaos(F,lista){var out=[F[0]];lista.forEach(function(g){var c=g[0],r=g[1]/2,h=g[2];out.push([0,c-r]);for(var t=0;t<=12;t++){var a=Math.PI*t/12;out.push([h+r*.9*Math.sin(a),c-r*Math.cos(a)]);}out.push([0,c+r]);});return out.concat(F.slice(1));}
function quadradoVaos(c,opc){var S=opc.S,w=S*Math.SQRT2,f=opc.silhueta,pts=[[0,-w],[0,w]];for(var y=w;y>=-w-1e-9;y-=.25){pts.push([Math.max(.3,+f(Math.abs(y),w).toFixed(3)),+y.toFixed(3)]);}
    var F=comVaos(pts,opc.vaos),T=comVaos(pts.map(function(q){return q.slice();}),opc.vaos);
    c.add({nome:opc.nome+" (frente)",y0:opc.yc-S,a:45,phi:90,forma:F,cor:opc.cor});c.L[c.L.length-1].dir=1;
    c.add({nome:opc.nome+" (trás)",y0:opc.yc+S,a:45,phi:90,forma:T,cor:opc.cor});c.L[c.L.length-1].dir=-1;}
MODELOS.torre_eiffel_diagonal={n:"Torre Eiffel em diagonal (quadrados de dois V)",p:function(){var c=novaCena(45),V=0xdc2626,w1=4.2*Math.SQRT2;
    // pernas: quadrado de 5,9 cm de lado com um arco no meio de cada lado (lado = painel do V, do canto da lombada ao canto lateral)
    quadradoVaos(c,{nome:"Pernas com arcos",yc:0,S:4.2,cor:V,silhueta:function(){return 2.5;},vaos:[[-w1/2,2.6,1.6],[w1/2,2.6,1.6]]});
    // primeiro andar: quadrado menor, mais alto, com a plataforma saliente nos cantos
    quadradoV(c,{nome:"Primeiro andar",yc:0,S:2.6,cor:V,silhueta:function(d,w){return d>w-.5||d<.5?5.3:5;}});
    // corpo: quadrado estreito e alto; agulha: quadrado mínimo até 12 cm
    quadradoV(c,{nome:"Corpo da torre",yc:0,S:1.3,cor:V,silhueta:function(d,w){return d>w-.4||d<.4?9.6:9.2;}});
    quadradoV(c,{nome:"Agulha",yc:0,S:.7,cor:V,silhueta:function(d,w){return d<.35||d>w-.35?12:11.2;}});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
// Torre Eiffel de fatias em diagonal: o V da base (quadrado em diagonal na lombada) carrega o reticulado da torre inteira
MODELOS.eiffel_fatias={n:"Torre Eiffel de fatias em diagonal (fecha com o livro)",p:function(){var c=novaCena(45);
    // meia largura da seção quadrada em cada altura (cm): pernas, primeira plataforma, segunda plataforma, corpo e agulha
    var perfil=[[0,4.4],[1.4,3.6],[2.8,2.85],[3.1,2.95],[3.4,2.6],[5.5,1.65],[5.8,1.8],[6.1,1.5],[8.5,.95],[11,.55],[12.6,.35],[13.6,.18]];
    var sec=function(w){for(var i=0;i<perfil.length-1;i++){var a=perfil[i],b=perfil[i+1];if(w>=a[0]&&w<=b[0])return a[1]+(b[1]-a[1])*(w-a[0])/(b[0]-a[0]);}return 0;};
    vFatias(c,{nome:"Torre (V da base + fatias)",y0:-6,base:[[0,-4.8],[0,4.8],[.6,4.8],[.6,-4.8]],cor:0xdc2626,cor2:0xb91c1c,corBase:0xdc2626,d:.88,n:5,c:4.4,secao:sec,w0:.0,w1:13.6,amostras:56});
    return c.L;}};
MODELOS.esfera_fatias={n:"Esfera de fatias sobre um V (fecha com o livro)",p:function(){var c=novaCena(45),R=5.2,h=1.2,cw=h+R;
    vFatias(c,{nome:"Esfera (V da base + anéis)",y0:-5,base:[[0,-2.6],[0,2.6],[h,1.2],[h,-1.2]],cor:0xf8fafc,cor2:0xe2e8f0,corBase:0xe5e7eb,tipo:"circulo",d:.91,n:5,c:3.64,anel:.32,
        secao:function(w){var q=R*R-(w-cw)*(w-cw);return q>0?Math.sqrt(q):0;},w0:cw-R,w1:cw+R,amostras:48});return c.L;}};
MODELOS.pera_fatias={n:"Pera de fatias em diagonal",p:function(){var c=novaCena(45),perf=function(w){if(w<0)return 0;if(w>11)return w<12.4?.28:0;var u=w/11;return 3.6*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05)),.8)*(u<.55?1:1-.62*(u-.55)/.45)+.25;};
    vFatias(c,{nome:"Pera (V da base + fatias)",y0:-4,base:[[0,-2.4],[0,2.4],[.8,1.2],[.8,-1.2]],cor:0xa3c94a,cor2:0x8fb03a,corBase:0x7c9a2e,tipo:"circulo",d:.7,n:6,c:2.8,secao:function(w){return perf(w-.6);},w0:.6,w1:13,amostras:52});return c.L;}};
// ================================================================ geometria aplicada (pedidos do Douglas, 09/11 à tarde)
// --- X de dois V: um V grande perto da ponta da folha deita para o lado oposto quando fecha; um segundo V colado no cume dele é
// puxado para cima no sentido contrário. Achado por busca no próprio motor (2.500 sorteios + 1.500 ajustes), com a regra de fechar
// dentro do livro e nenhuma peça atravessando outra: a estrutura aberta tem 31 cm de altura numa página de 20 × 28 cm.
MODELOS.x_dois_v={n:"Torre em X de dois V (31 cm numa página de 20 cm)",p:function(){var c=novaCena(51);
    var a=c.add({nome:"V grande (perto da ponta da folha)",y0:11.4,a:51.3,phi:88.5,forma:[[0,-2.5],[18.6,-2.5],[18.6,2.5],[0,2.5]],cor:0x1d4ed8});
    c.add({nome:"V oposto (puxado pelo cume)",pai:a,y0:17.4,a:37.2,phi:45.9,forma:[[0,-2],[13.6,-2],[13.6,2],[0,2]],cor:0x60a5fa});return c.L;}};
MODELOS.x_torre={n:"Arranha-céu em X (dois V, passa da folha)",p:function(){var c=novaCena(51);
    var sil=function(h,w,jan){var p=[[0,-w/2]];for(var x=1;x<h;x+=1.6)p.push([x,-w/2],[x+.8,-w/2+.35],[x+.8,-w/2]);p.push([h,-w/2],[h+1,0],[h,w/2]);for(var x2=h-1.6;x2>0;x2-=1.6)p.push([x2+.8,w/2],[x2+.8,w/2-.35],[x2,w/2]);p.push([0,w/2]);return p;};
    var a=c.add({nome:"Prédio de baixo (V grande)",y0:11.4,a:51.3,phi:88.5,forma:sil(18.6,5),cor:0x334155});
    c.add({nome:"Prédio de cima (V oposto)",pai:a,y0:17.4,a:37.2,phi:45.9,forma:sil(12.6,4),cor:0x64748b});return c.L;}};
// --- alavanca: um V pequeno com uma das pernas enorme; tudo que estiver colado nessa perna sobe junto, longe da lombada
MODELOS.alavanca={n:"Alavanca: V pequeno com a perna gigante",p:function(){var c=novaCena(60);
    var braco=[[0,-1.2],[0,1.2],[2.2,1.2],[2.6,.4],[3.2,.4]];for(var y=.4;y<=15.6;y+=1.2)braco.push([3.2+(Math.round(y/1.2)%2?0:.6),y]);
    var forma=[[0,-4.2],[0,4.2],[3,4.2],[3,15.8],[9,15.8],[9,15],[10,15],[10,14],[13,12.5],[10,11],[10,10],[9,10],[9,5],[4.6,2],[2.4,-4.2]]; /* aba de cola de 8,4 cm: com 1,2 cm a perna de 18 cm balançava */
    c.add({nome:"Alavanca (V com a perna esquerda longa)",y0:-4,a:60,phi:88,forma:forma,cor:0x7c3aed});return c.L;}};
// --- rotação: V assimétrico (cola e vinco diferentes em cada página). Para fechar achatado o papel exige aE + phiE = aD + phiD
// (medido: fora disso a peça passa por baixo da página quando o livro fecha). Com aE=47,3°, aD=9°, phiE=50,3°, phiD=88,6° a peça
// gira cerca de 20° em volta da vertical enquanto o livro abre de 40° a 180°, sem atravessar nada.
var ROT={aE:47.3,aD:9,phiE:50.3,phiD:88.6};
function vRot(c,opc){var o={nome:opc.nome,pai:opc.pai||null,y0:opc.y0||0,a:(ROT.aE+ROT.aD)/2,aE:ROT.aE,aD:ROT.aD,phi:ROT.phiD,phiE:ROT.phiE,phiD:ROT.phiD,forma:opc.forma,cor:opc.cor};var id=c.add(o);var p=c.L[c.L.length-1];p.a=o.a;p.aE=ROT.aE;p.aD=ROT.aD;p.phi=ROT.phiD;p.phiE=ROT.phiE;p.phiD=ROT.phiD;return id;}
function discoV(r,cx,n){var p=[[0,-1.2],[0,1.2]];for(var i=0;i<=n;i++){var t=Math.PI*i/n;p.push([cx+r*Math.sin(t-Math.PI/2)*-1*0+cx-cx+ (cx-r*Math.cos(t)) ,r*Math.sin(t)*0+ (i<=n/2?1:1)* (Math.sin(t)>=0? r*Math.sin(t+Math.PI/2)*0 : 0)]);}return p;}
function rosaBase(r,cx,np,amp){var p=[[0,-2.6],[0,2.6],[1.8,2.6]],N=150;for(var i=0;i<=N;i++){var f=(150-300*i/N)*Math.PI/180,rr=r*(1-amp+amp*Math.abs(Math.cos(np*f/2)));p.push([cx+rr*Math.cos(f),rr*Math.sin(f)]);}p.push([1.8,-2.6]);return p.map(function(q){return [Math.max(0,q[0]),q[1]];});} /* disco com haste: as duas metades encostam na dobra */
function rosa(r,cx,np,amp){var p=[[0,-1],[0,1]],N=120;for(var i=0;i<=N;i++){var t=Math.PI/2-Math.PI*i/N,rr=r*(1-amp+amp*Math.abs(Math.cos(np*(t-Math.PI/2)/2)));p.push([cx+rr*Math.sin(t),rr*Math.cos(t)]);}return p.map(function(q){return [Math.max(.3,q[0]),q[1]];});}
MODELOS.giro_disco={n:"Disco que gira ao abrir (180° com rotação)",p:function(){var c=novaCena(30);
    vRot(c,{nome:"Disco do sol (V assimétrico)",y0:-4,forma:rosaBase(5.2,7,12,.18),cor:0xf59e0b});return c.L;}};
MODELOS.giro_caixa={n:"Torre que gira ao abrir (180° com rotação)",p:function(){var c=novaCena(30);var t=[[0,-2.6],[0,2.6]];
    for(var x=1;x<=12;x+=1.5)t.push([x,2.6],[x+.6,2.9],[x+1.2,2.6]);t.push([13.2,2.6],[15.5,0],[13.2,-2.6]);for(var x2=12;x2>=1;x2-=1.5)t.push([x2+1.2,-2.6],[x2+.6,-2.9],[x2,-2.6]);
    vRot(c,{nome:"Torre (V assimétrico)",y0:-5,forma:t,cor:0x0f766e});return c.L;}};
// --- flores em diagonal, multifacetadas: camadas de quadrados de dois V encaixados (lados a 45° da lombada), cada camada com o contorno
// de pétalas. Fechando, cada V deita para o seu lado sem atravessar o outro (a mesma conta do castelo); abertas, as camadas de dentro,
// mais altas, formam a corola. "folhas" é a camada de fora, verde.
function petalas(np,h0,amp,ponta){return function(d,w){var u=d/w,k=Math.abs(Math.sin(Math.PI*np*u));return h0+amp*(ponta?Math.pow(k,.45):Math.sqrt(k));};}
function flor(opc){return function(){var c=novaCena(45);opc.camadas.forEach(function(k,i){quadradoV(c,{nome:k.nome||("Camada "+(i+1)),yc:opc.yc||0,S:k.S,cor:k.cor,silhueta:k.sil});});
    ajustar(c.L,{largura:20,altura:28});return c.L;};}
var FLORES={
 flor_rosa_vermelha:["Rosa vermelha em diagonal (camadas)",[[6.2,0x15803d,petalas(3,2.2,1.4,1),"Folhas"],[5,0xb91c1c,petalas(2,4.6,1.2)],[3.9,0xdc2626,petalas(2,6,1)],[2.8,0xef4444,petalas(1,7.1,.9)],[1.7,0xb91c1c,petalas(1,7.9,.6)]]],
 flor_rosa_branca:["Rosa branca em diagonal (camadas)",[[6.2,0x166534,petalas(3,2.2,1.4,1),"Folhas"],[5,0xe5e7eb,petalas(2,4.6,1.2)],[3.9,0xf8fafc,petalas(2,6,1)],[2.8,0xf1f5f9,petalas(1,7.1,.9)],[1.7,0xe2e8f0,petalas(1,7.9,.6)]]],
 flor_lirio_rosa:["Lírio rosa em estrela (camadas)",[[6.4,0x16a34a,petalas(4,1.5,3.2,1),"Folhas"],[4.6,0xf472b6,petalas(2,3.6,3.2,1)],[3,0xec4899,petalas(1,5.2,2.6,1)],[1,0xfde047,function(){return 7.6;},"Estames"]]],
 flor_lirio_laranja:["Lírio laranja em estrela (camadas)",[[6.4,0x16a34a,petalas(4,1.5,3.2,1),"Folhas"],[4.6,0xf97316,petalas(2,3.6,3.2,1)],[3,0xea580c,petalas(1,5.2,2.6,1)],[1,0x7c2d12,function(){return 7.6;},"Estames"]]],
 flor_margarida:["Margarida (anel de pétalas)",[[5.6,0xf8fafc,petalas(7,2.4,1.6),"Pétalas"],[4.2,0xffffff,petalas(6,3.3,1.3)],[2.2,0xeab308,function(d,w){return 4.4+.25*Math.sin(d*6);},"Miolo"],[1.2,0x854d0e,function(){return 4.9;},"Centro"]]],
 flor_gerbera:["Gérbera rosa (anel de pétalas)",[[5.8,0xf9a8d4,petalas(8,2.2,1.8),"Pétalas"],[4.4,0xec4899,petalas(7,3.1,1.5)],[2.4,0xdb2777,petalas(5,4.1,.6)],[1.2,0x4d7c0f,function(){return 4.8;},"Centro"]]],
 flor_cravo:["Cravo vermelho (pétalas franjadas)",[[5.6,0x16a34a,petalas(5,2,1.6,1),"Cálice"],[4.4,0xdc2626,function(d,w){return 4.4+.9*Math.abs(Math.sin(d*5))+.35*Math.abs(Math.sin(d*17));}],[3,0xb91c1c,function(d,w){return 5.6+.7*Math.abs(Math.sin(d*6))+.3*Math.abs(Math.sin(d*19));}],[1.6,0xef4444,function(d,w){return 6.4+.4*Math.abs(Math.sin(d*21));}]]],
 flor_tulipa:["Tulipa (taça de pétalas)",[[5,0x22c55e,petalas(1,2,5.2,1),"Folhas"],[3.4,0xf59e0b,petalas(1,6.2,1.4)],[2.2,0xfbbf24,petalas(1,6.9,1.2)]]],
 flor_narciso:["Narciso (estrela e trombeta)",[[5.6,0xfacc15,petalas(3,2.4,2.6,1),"Pétalas"],[2.2,0xf59e0b,function(d,w){return 6.2+.4*Math.abs(Math.sin(d*9));},"Trombeta"],[1,0xea580c,function(){return 6.6;},"Centro"]]],
 flor_orquidea:["Orquídea branca (pétalas largas)",[[5.4,0xf8fafc,petalas(2,3,2.4)],[3.6,0xffffff,petalas(2,4.6,1.8)],[1.6,0xbe123c,petalas(1,5.8,1.2),"Labelo"]]],
 flor_orquidea_roxa:["Orquídea roxa (pétalas largas)",[[5.4,0x9d174d,petalas(2,3,2.4)],[3.6,0xbe185d,petalas(2,4.6,1.8)],[1.6,0xf472b6,petalas(1,5.8,1.2),"Labelo"]]]};
Object.keys(FLORES).forEach(function(k){var f=FLORES[k];MODELOS[k]={n:f[0],p:flor({camadas:f[1].map(function(c){return {S:c[0],cor:c[1],sil:c[2],nome:c[3]};})})};});
// frésia: flores pequenas em fila na diagonal (vários quadrados de dois V ao longo da lombada, de tamanhos diferentes)
MODELOS.flor_fresia={n:"Frésia em diagonal (flores em fila)",p:function(){var c=novaCena(45);[[-9,1.4,4.4],[0,1.7,5.6],[9,1.4,4.4]].forEach(function(x,i){
    quadradoV(c,{nome:"Flor "+(i+1),yc:x[0],S:x[1],cor:[0xfbbf24,0xf59e0b,0xfacc15][i],silhueta:petalas(2,x[2]-1.2,1.2,1)});});return c.L;}};
// ================================================================ castelo da foto do Douglas, refeito "mecanismo primeiro" (09/11 noite)
// Ordem pedida: (1) só a engenharia — páginas, V principal, três degraus e as ligações, em cores simples; (2) testar 0°, 45°, 90°,
// 135° e 180°; (3) só depois as torres. Cada peça tem uma ligação física explícita: "cola" = linha de cola na página (pai nulo) ou
// no painel do V pai (pai = id). Os degraus são quadrados de dois V encaixados com o MESMO centro: cada um é mais alto e menor que o
// anterior, então de frente aparecem três níveis de terreno subindo até o pátio do castelo (é a conta medida do castelo de quadrados).
function degrauV(c,nome,S,h,cor,borda){return quadradoV(c,{nome:nome,yc:0,S:S,cor:cor,silhueta:borda||function(){return h;}});}
function rocha(h,amp,k){return function(d,w){return h+amp*Math.abs(Math.sin(d*k))+.35*Math.abs(Math.sin(d*k*2.7));};}
MODELOS.castelo_mecanismo={n:"Castelo · etapa 1: só o mecanismo (V principal e 3 degraus)",p:function(){var c=novaCena(45);
    degrauV(c,"Degrau 1 (V principal, terreno da frente)",7.2,1.6,0x94a3b8);
    degrauV(c,"Degrau 2",5.8,3.2,0x64748b);
    degrauV(c,"Degrau 3 (pátio do castelo)",4.4,4.8,0x475569);
    return c.L;}};
// ================================================================ Castelo da foto, versão 2 (10/11), pela descrição do Douglas:
//  - página ESQUERDA: três camadas de rocha levantadas, uma apoiada na outra (cada uma é um V colado no painel da anterior);
//    a terceira é a "mesinha": uma caixa de dois V (3D) que fica DE LADO, para a esquerda (não no meio da lombada como os quadrados)
//  - sobre a mesinha, o castelo (salão e torres de telhado cônico) — chapas planas; só a mesinha é volume
//  - lado DIREITO: a ala do castelo em outro ângulo, em W: um V grande e um V oposto puxado pelo cume (o cruzamento da torre Eiffel,
//    numa linha só), com a torre do relógio e as torres de trás
//  - na ponta da página direita, pequenininha, a "abinha" de 90°: o fim da perna longa de um V-alavanca, que fica em pé (90°) com o
//    livro aberto, inclinada em outro ângulo, com o dragão e o cartão de texto
//  Cada peça tem ligação explícita: aba na página ou aba no painel do V pai (conferido: nenhuma peça solta).
function perfil(yMin,yMax,h,passo){passo=passo||.25;var pts=[[0,yMin],[0,yMax]];for(var y=yMax;y>=yMin-1e-9;y-=passo)pts.push([Math.max(.4,+h(y).toFixed(3)),+y.toFixed(3)]);return pts;}
function pedra(base,amp,k,fase){return function(y){return base+amp*Math.abs(Math.sin(y*k+fase))+.4*Math.abs(Math.sin(y*k*2.3+fase*1.7));};}
function cone(c,w,hParede,hCone){return function(y){var d=Math.abs(y-c);if(d>w/2)return 0;return d>w*.42?hParede:hParede+hCone*(1-d/(w*.42));};}
function maxDe(fs){return function(y){var m=0;fs.forEach(function(f){m=Math.max(m,f(y)||0);});return m;};}
MODELOS.castelo_foto={n:"Castelo da foto (3 camadas à esquerda, mesinha, ala em W, abinha de 90°)",p:function(){var c=novaCena(50),add=c.add;
    // 1ª camada: rochas da frente, larga para a ESQUERDA (y > 0 = metade esquerda)
    var r1=add({nome:"Camada 1: rochas da frente",y0:-6.5,a:55,phi:86,forma:perfil(-2.2,9.5,pedra(1.6,.9,.9,.3)),cor:0x8b5e34});
    // 2ª camada: apoiada na 1ª (colada nos painéis dela), mais alta e ainda puxada para a esquerda
    var r2=add({nome:"Camada 2: rochas do meio (apoiada na 1ª)",pai:r1,y0:.6,a:80,phi:88,forma:perfil(-1.8,7.8,pedra(2.8,.8,1.1,1.2)),cor:0x7a5230});
    // 3ª camada: a mesinha — dois V colados no cume da 2ª, um abrindo para a frente e o outro para trás: uma caixa em pé, de lado
    var m1=add({nome:"Camada 3: mesinha (frente)",pai:r2,y0:2.2,a:45,phi:88,dir:1,forma:perfil(-2.4,2.4,function(y){return 3.2+(Math.floor((y+2.4)/.8)%2?0:.5);}),cor:0x6b6257});
    var m2=add({nome:"Camada 3: mesinha (trás)",pai:r2,y0:5.6,a:45,phi:88,dir:-1,forma:perfil(-2.4,2.4,function(){return 3.2;}),cor:0x5d554d});
    // castelo sobre a mesinha: salão de telhado azul-acinzentado e as torres de telhado cônico (chapas planas coladas na mesinha de trás)
    // a bandeira é recortada na própria chapa, na ponta da torre (mesma folha: sobe junto, não fica solta no ar como antes)
    var bandeira=function(y){var d=y-4.2;if(Math.abs(d)<.12)return 10.6;if(d>0&&d<1.3)return 10.6-d*.55;return 0;};
    var salao=add({nome:"Salão e torre grande (com a bandeira)",pai:m2,y0:1.4,a:40,phi:50,forma:perfil(-2.2,5.8,maxDe([caixa(2.2,6.8,3.4),cone(4.2,2.2,4.8,4.2),cone(.2,1.4,4.2,2.4),bandeira])),cor:0x64748b});
    // ala direita em W: V grande do lado direito (metade direita larga, y < 0) e um V oposto puxado pelo cume
    var ala=add({nome:"Ala direita (V grande, outro ângulo)",y0:3.2,a:58,phi:86,forma:perfil(-9.5,2.2,maxDe([caixa(-4,10,5.2),cone(-7.6,1.8,6.6,3),cone(-1.6,1.6,7.2,2.6),cone(-4.6,1.4,6.2,2.2)])),cor:0x57534e});
    add({nome:"Torre do relógio (V oposto, o W)",pai:ala,y0:5.6,a:36,phi:46,dir:-1,forma:perfil(-2.6,1.6,maxDe([caixa(-.4,3.2,5.4),cone(-.4,1.6,6.4,3)])),cor:0x78716c});
    // abinha de 90° na ponta da página direita: V-alavanca de perna direita longa; no fim da perna, o cartão e o dragão
    // o cartão no fim da perna tem o dragão recortado na borda de cima (mesma folha, sobe junto)
    add({nome:"Abinha de 90° (cartão com o dragão)",y0:-12,a:72,phi:89,forma:[[0,-1],[0,1],[1.6,1],[1.6,-6],[4.2,-6],[4.6,-7.2],[5.8,-7.6],[6.6,-8.8],[5.6,-9.4],[6.8,-10.6],[5.4,-11],[4.6,-12.1],[4.2,-12.6],[.9,-12.6],[.9,-1]],cor:0x0f766e});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.sistema_solar={n:"Sistema solar: órbitas em pé em volta do Sol",p:function(){var c=novaCena(78),add=c.add;
    // cada órbita é um anel em pé, quase de frente para o leitor (cola a 78°), segurado pelas duas abas, uma em cada página;
    // os anéis ficam em planos paralelos, 0,6 cm um atrás do outro, com raios diferentes: flutuam separados e nunca se tocam.
    var H=8;
    add({nome:"Órbita de Netuno",y0:2,forma:anel(H,7.3,.9,4,Math.PI/2+2.3),cor:0x93c5fd});
    add({nome:"Órbita de Saturno",y0:1.4,forma:anel(H,6.1,.8,3.6,Math.PI/2-1.1),cor:0xcbd5e1});
    add({nome:"Órbita de Júpiter",y0:.8,forma:anel(H,4.9,.55,3.4,Math.PI/2+1.5),cor:0xa5b4fc});
    add({nome:"Órbita de Marte",y0:.2,forma:anel(H,3.7,.5,3,Math.PI/2-2.4),cor:0xfca5a5});
    add({nome:"Órbita da Terra",y0:-.4,forma:anel(H,2.6,.5,2.8,Math.PI/2+.7),cor:0x60a5fa});
    add({nome:"Sol",y0:-1,forma:discoAlto(H,1.5,2.6),cor:0xfbbf24});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.galaxia={n:"Galáxia espiral em pé com telescópio",p:function(){var c=novaCena(78),add=c.add;
    add({nome:"Céu estrelado do fundo",y0:11,forma:horizonte([rajada(14,12,10,7.5),caixa(0,24,7)],12),cor:0x1e1b4b});
    add({nome:"Lua",y0:7,forma:discoAlto(11.5,2.2,3.6),cor:0xfde68a});
    add({nome:"Galáxia espiral (em pé, de frente)",y0:4,forma:galaxia(7,3.6),cor:0xa855f7});
    add({nome:"Telescópio no tripé",y0:-5,forma:comVao([[0,-3.4],[0,3.4],[1,3],[4,.7],[4.6,1.4],[5.6,1.4],[5.8,.8],[8.2,.9],[8.4,1.6],[9.4,1.6],[9.4,-1.6],[8.4,-1.6],[8.2,-.9],[5.8,-.8],[5.6,-1.4],[4.6,-1.4],[4,-.7],[1,-3]],0,5.4,2),cor:0x94a3b8});
    add({nome:"Estrelas da frente",y0:-10,forma:horizonte([pico(-8,2,3.4),pico(-5,1.6,2.6),pico(5,1.6,2.8),pico(8,2,3.6),caixa(0,18,.8)],9),cor:0xfde68a});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.gigante={n:"Gigante de capa com a espada erguida",p:function(){var c=novaCena(66),add=c.add;
    add({nome:"Cidade ao fundo",y0:11,forma:horizonte([caixa(-6,2.4,10),caixa(-3.6,2,14),caixa(-1.2,2.4,9),caixa(1.2,2.4,11),caixa(3.6,2,15),caixa(6,2.4,9),caixa(0,14,2)],7),cor:0x334155});
    add({nome:"Capa",y0:6,forma:[[0,-3],[0,3],[3,8],[8,10],[12,9],[14,6],[15,3],[15,-3],[14,-6],[12,-9],[8,-10],[3,-8]],cor:0xb91c1c});
    // corpo de uma peça só: perna de apoio, tronco, braço com a espada erguida à esquerda e a outra perna chutando para o lado direito
    var corpo=add({nome:"Gigante (braço e perna saem pelos lados)",y0:1,forma:[[0,-2.8],[0,2.8],[5,2.6],[6.5,3.6],[9,4],[9.6,6],[12.5,12.2],[13.6,12.4],[11.2,6],[11,3.4],[12.4,2.1],[13.4,2.2],[14.6,1.7],[15.4,.9],[15.8,0],[15.4,-.9],[14.6,-1.7],[13.4,-2.2],[12.4,-2.1],[11,-3.4],[11.2,-6],[11,-7.5],[10.2,-7.6],[9.8,-4.2],[9,-4],[6.5,-3.6],[5,-3.6],[4.2,-8],[2.4,-12],[2.4,-13],[3.8,-13],[5.6,-8.4],[6.4,-4.6],[5.2,-3.2]],cor:0x1d4ed8});
    add({nome:"Elmo",pai:corpo,y0:13.4,a:40,phi:70,forma:[[0,-.4],[0,.4],[1.4,1.7],[2.4,1.2],[3,0],[2.4,-1.2],[1.4,-1.7]],cor:0xfacc15});
    add({nome:"Pedras da frente",y0:-9,forma:horizonte([oval(-6,5,2.4,1),oval(5,6,2.8,1),caixa(0,16,1)],8),cor:0x6b7280});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.heroina={n:"Heroína do chute (braços abertos, perna saindo pelo lado)",p:function(){var c=novaCena(66),add=c.add;
    add({nome:"Explosão de estrelas ao fundo",y0:10,forma:horizonte([rajada(9,8,11,7),caixa(0,16,3)],8),cor:0x93c5fd});
    // uma peça só, da mesma cor: tronco no cume, braços bem abertos passando das laterais da página, cabeça no alto e a perna
    // do chute esticada para o lado direito (sai pela lateral da página)
    var corpo=add({nome:"Heroína de braços abertos",y0:2,forma:[[0,-2.5],[0,2.5],[2,1.7],[6,1.6],[7.5,2.6],[9.5,2.3],[11.5,2.6],[12,4.5],[12.4,11.5],[13.4,11.7],[13.6,10.5],[13.2,5],[13.8,3],[14.6,1.6],[15.6,2.2],[16.8,1.9],[17.6,.8],[17.8,0],[17.6,-.8],[16.8,-1.9],[15.6,-2.2],[14.6,-1.6],[13.8,-3],[13.2,-5],[13.6,-10.5],[13.4,-11.7],[12.4,-11.5],[12,-4.5],[11.5,-2.6],[9.5,-2.3],[7.5,-2.6],[6,-2.2],[5.6,-4],[4.4,-9],[3.2,-12.4],[3.4,-13.4],[4.8,-13.2],[6.4,-9.2],[7.4,-4.4],[7.2,-2.4],[6,-1.6],[2,-1.7]],cor:0xb91c1c});
    add({nome:"Tiara com estrela",pai:corpo,y0:16.4,a:40,phi:70,forma:[[0,-.3],[0,.3],[.9,1.4],[1.7,.5],[2.6,0],[1.7,-.5],[.9,-1.4]],cor:0xfacc15});
    add({nome:"Nuvens da frente",y0:-8,forma:horizonte([arco(-7,6,3),arco(-3,5,2.4),arco(3,5,2.6),arco(7,6,3.2),caixa(0,18,1)],9),cor:0xe2e8f0});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.louva_deus={n:"Louva-a-deus na folhagem",p:function(){var c=novaCena(78),add=c.add;
    add({nome:"Folhas grandes do fundo",y0:11,forma:horizonte([oval(-9,8,10),oval(-2,7,12),oval(5,7,11),oval(10,6,8),caixa(0,24,2)],12),cor:0x15803d});
    add({nome:"Flores",y0:7,forma:horizonte([oval(-9,3.4,8.5,5),caixa(-9,1.4,6),oval(9,3.4,9.5,6),caixa(9,1.4,7),caixa(0,20,1.8)],10),cor:0xf59e0b});
    add({nome:"Louva-a-deus de patas erguidas",y0:1,forma:[[0,-2.4],[0,2.4],[3,3.1],[6,2.6],[7.5,1.2],[8.4,1.6],[9.8,3.4],[12.6,5.2],[13.2,4.6],[11,2.4],[10.8,1],[12.5,.8],[13.3,2.2],[14.6,2.4],[15.2,1.2],[15,0],[15.2,-1.2],[14.6,-2.4],[13.3,-2.2],[12.5,-.8],[10.8,-1],[11,-2.4],[13.2,-4.6],[12.6,-5.2],[9.8,-3.4],[8.4,-1.6],[7.5,-1.2],[6,-2.6],[3,-3.1]],cor:0x65a30d});
    add({nome:"Patas de apoio",y0:-3,forma:horizonte([caixa(-4,.5,4.6),caixa(4,.5,4.6),caixa(-2,.5,5.4),caixa(2,.5,5.4),caixa(0,8.6,.6)],4.3),cor:0x4d7c0f});
    add({nome:"Folhas da frente",y0:-8,forma:horizonte([oval(-9,4,4.6),oval(-5,4,3.6),oval(5,4,4),oval(9,4,5),caixa(0,20,1)],10),cor:0x166534});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.oceano={n:"Fundo do mar com tubarão de boca aberta",p:function(){var c=novaCena(78),add=c.add;
    add({nome:"Água e algas do fundo",y0:11,forma:horizonte([rajada(12,12,11,8),caixa(0,24,7)],12),cor:0x0e7490});
    add({nome:"Recife de corais",y0:7,forma:horizonte([oval(-9,5,7),pico(-5,3,9),oval(-1,4,6),pico(3,3,8),oval(7,5,7.5),pico(10,3,9.5),caixa(0,22,2.5)],11),cor:0xf97316});
    add({nome:"Tartaruga",y0:3,forma:[[0,-1.5],[0,1.5],[2,1.3],[2.5,3.6],[3.4,3.6],[3.6,2.4],[6,3],[8,2.6],[9.6,1.6],[10.6,.8],[11.4,0],[10.6,-.8],[9.6,-1.6],[8,-2.6],[6,-3],[3.6,-2.4],[3.4,-3.6],[2.5,-3.6],[2,-1.3]],cor:0x16a34a});
    add({nome:"Tubarão de boca aberta",y0:-2,forma:[[0,-2.2],[0,2.2],[3,3.2],[5.5,4.8],[6.6,6.4],[7.2,4.8],[9,4.2],[10.4,2.8],[10.8,1.6],[9.4,1.4],[9.6,.6],[10.6,.3],[10.8,0],[10.6,-.3],[9.6,-.6],[9.4,-1.4],[10.8,-1.6],[10.4,-2.8],[9,-4.2],[7.2,-4.8],[6.6,-6.4],[5.5,-4.8],[3,-3.2]],cor:0x64748b});
    add({nome:"Corais da frente",y0:-9,forma:horizonte([pico(-9,3,4),oval(-6,4,3),pico(6,3,3.6),oval(9,4,3.4),caixa(0,20,1.2)],10),cor:0xec4899});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
// ---------------------------------------------------------------- FESTAS (07/12, doug: "mais origamis e pop-ups natalino e de ano novo, pelo menos uns 10 de cada")
// 10 cenas de Natal e 10 de Ano Novo no livro de 180°. Cada uma é feita de camadas (fundo → frente) iguais às outras cenas do site;
// forma = [altura a partir do vinco, posição para o lado] em cm. Peça com "pai" nasce em cima de outra (estrela na árvore, cartola no boneco).
(function(){
    function estrela(c,R,r,n,haste){n=n||5;r=r||R*.42;var w=haste||.5,P=[[0,-w],[0,w],[c-r*.95,w]],a0=270+180/n;for(var i=0;i<2*n-1;i++){var g=(a0+180/n*i)*Math.PI/180,rr=i%2?r:R;P.push([+(c+rr*Math.sin(g)).toFixed(3),+(rr*Math.cos(g)).toFixed(3)]);}P.push([c-r*.95,-w]);return P;}
    function bola(c,R,w,n){n=n||14;var P=[[0,-w],[0,w]];for(var i=0;i<=n;i++){var g=-Math.PI/2+Math.asin(Math.min(1,w/R))+(2*Math.PI-2*Math.asin(Math.min(1,w/R)))*i/n;P.push([+(c+R*Math.sin(g)).toFixed(3),+(R*Math.cos(g)).toFixed(3)]);}return P;}
    function sino(h,w){return [[0,-w*.18],[0,w*.18],[h*.12,w*.18],[h*.12,w*.5],[h*.22,w*.48],[h*.55,w*.34],[h*.8,w*.26],[h*.92,w*.14],[h,0],[h*.92,-w*.14],[h*.8,-w*.26],[h*.55,-w*.34],[h*.22,-w*.48],[h*.12,-w*.5],[h*.12,-w*.18]];}
    function pinheiro(c,w,h){return function(y){var d=Math.abs(y-c);if(d>w/2)return 0;var t=1-d/(w/2);return h*(t>.66?t:t>.33?t*.9:t*.8)+(d<w*.06?0:0);};}
    function taca(h,w){return [[0,-w*.4],[0,w*.4],[h*.05,w*.4],[h*.07,w*.08],[h*.45,w*.06],[h*.5,w*.28],[h*.62,w*.42],[h,w*.5],[h,-w*.5],[h*.62,-w*.42],[h*.5,-w*.28],[h*.45,-w*.06],[h*.07,-w*.08],[h*.05,-w*.4]];}
    // rastro: a base do fogo fica no meio da dobra (as duas metades colam) e a estrela sobe inclinada para o lado, como o rastro do foguete
    function rastro(P,off){return P.map(function(q,i){return i<2?q:[q[0],+(q[1]+off).toFixed(3)];});}
    function garrafa(h,w){return [[0,-w/2],[0,w/2],[h*.55,w/2],[h*.68,w*.3],[h*.72,w*.16],[h*.95,w*.16],[h,w*.2],[h,-w*.2],[h*.95,-w*.16],[h*.72,-w*.16],[h*.68,-w*.3],[h*.55,-w/2]];}
    function dig(d,h,w){var t=w*.28,E=w/2,P={"2":[[0,-E],[0,E],[t,E],[t,-E+1.5*t],[h*.62,E],[h*.85,E],[h,E*.45],[h,-E*.45],[h*.85,-E],[h*.68,-E],[h*.7,-E+t],[h-t,-E*.3],[h-t,E*.3],[h*.85-t*.3,E-t],[h*.64,E-t],[t*1.05,-E]],
        "0":[[0,-E*.5],[0,E*.5],[h*.12,E],[h*.88,E],[h,E*.5],[h,-E*.5],[h*.88,-E],[h*.12,-E]],"7":[[0,-E*.2],[0,E*.4],[h-t,E],[h,E],[h,-E],[h-t,-E],[h-t,E*.35],[t*.5,-E*.2]]};return P[d];}
    function natal(id,n,fn){MODELOS[id]={n:n,festa:"Natal",p:fn};}function ano(id,n,fn){MODELOS[id]={n:n,festa:"Ano Novo",p:fn};}
    // ---------- NATAL
    natal("natal_arvore","Natal · Árvore com estrela e presentes",function(){var c=novaCena(78),add=c.add;
        add({nome:"Céu estrelado",y0:11,forma:horizonte([rajada(16,12,10,8.5),caixa(0,24,7)],12),cor:0x1e3a5f});
        var arv=add({nome:"Árvore de Natal (três andares)",y0:5,forma:horizonte([pinheiro(0,16,15),caixa(0,2.4,1.5)],8.5),cor:0x166534});
        add({nome:"Estrela da ponta",pai:arv,y0:14,a:30,phi:62,forma:estrela(3,2.6,1.1,5,.35),cor:0xeab308});
        add({nome:"Presentes da frente",y0:-6,forma:horizonte([caixa(-6,4,4),caixa(-6,.7,5.2),caixa(-1.5,3.5,3),caixa(4,5,5),caixa(4,.8,6.4),caixa(8,3,2.6),caixa(0,20,.6)],10),cor:0xb91c1c});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_presepio","Natal · Presépio com a estrela guia",function(){var c=novaCena(78),add=c.add;
        add({nome:"Morros ao fundo",y0:11,forma:horizonte([oval(-6,14,7),oval(6,14,8),caixa(0,24,4)],12),cor:0x57534e});
        var est=add({nome:"Estábulo (telhado em V)",y0:5,forma:horizonte([torre(0,14,9,4),caixa(0,16,2)],8.5),cor:0x92400e});
        add({nome:"Estrela guia",pai:est,y0:12,a:30,phi:62,forma:estrela(3.4,3,1.1,5,.3),cor:0xfacc15});
        add({nome:"Maria, José e a manjedoura",y0:0,forma:horizonte([oval(-4,3,7,0),oval(-4,1.6,9.2,0),oval(4,3,7.6,0),oval(4,1.6,9.8,0),caixa(0,4,2.2),oval(0,2.4,3,0)],8),cor:0x1d4ed8});
        add({nome:"Palha e ovelhinhas",y0:-7,forma:horizonte([oval(-7,4,3),oval(-3,3,2.4),oval(6,4,3.2),caixa(0,20,.8)],10),cor:0xd6c39a});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_treno","Natal · Trenó do Papai Noel na lua",function(){var c=novaCena(78),add=c.add;
        var lua=add({nome:"Lua cheia",y0:11,forma:horizonte([oval(2,15,14,0),caixa(0,20,1)],11),cor:0xfef3c7});
        add({nome:"Trenó e renas voando",pai:lua,y0:7,a:30,phi:60,forma:[[0,-.5],[0,.5],[1.5,1],[2,4],[3,4.6],[3.4,3.2],[2.8,1.6],[3.6,.8],[4.6,1.4],[4.4,-.2],[3.6,-1.6],[3.2,-3.8],[2.4,-5.4],[1.6,-5.2],[2,-3.6],[1.4,-1.8]],cor:0x7f1d1d});
        add({nome:"Casas com neve",y0:0,forma:horizonte([torre(-6,5,6,3),torre(0,4,8,3),torre(6,5,5,2.6),caixa(0,18,2.5)],9),cor:0x7c2d12});
        add({nome:"Neve da frente",y0:-8,forma:horizonte([oval(-6,8,2.4),oval(3,10,3),oval(9,4,1.6),caixa(0,20,.6)],10),cor:0xf8fafc});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_boneco","Natal · Boneco de neve com cartola",function(){var c=novaCena(78),add=c.add;
        add({nome:"Pinheiros ao fundo",y0:11,forma:horizonte([pinheiro(-7,7,11),pinheiro(-2,6,9),pinheiro(4,7,12),pinheiro(9,5,8),caixa(0,24,3)],12),cor:0x14532d});
        var bn=add({nome:"Boneco de neve (três bolas)",y0:4,forma:horizonte([oval(0,9,6,0),oval(0,7,5.2,5),oval(0,5,4,10)],6),cor:0xf8fafc});
        add({nome:"Cartola",pai:bn,y0:13,a:30,phi:62,forma:[[0,-1.4],[0,1.4],[.5,2.6],[.9,2.6],[.9,1.6],[3.4,1.6],[3.4,-1.6],[.9,-1.6],[.9,-2.6],[.5,-2.6]],cor:0x111827});
        add({nome:"Cachecol e nariz de cenoura",pai:bn,y0:8.5,a:28,phi:58,forma:[[0,-2.2],[0,2.2],[1,2.4],[1.2,.6],[1.6,.4],[2.2,3.6],[2.6,3.4],[1.4,0],[1,-2.4]],cor:0xdc2626});
        add({nome:"Neve fofa da frente",y0:-7,forma:horizonte([oval(-5,10,2.6),oval(5,10,3),caixa(0,20,.8)],10),cor:0xe2e8f0});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_lareira","Natal · Lareira com meias penduradas",function(){var c=novaCena(78),add=c.add;
        add({nome:"Parede de tijolos e lareira",y0:11,forma:horizonte([caixa(0,16,13),caixa(0,20,14.5)],10),cor:0x9a3412});
        add({nome:"Meias penduradas",y0:6,forma:horizonte([caixa(-5,2.4,7),caixa(0,2.4,7),caixa(5,2.4,7),oval(-4.2,3.6,2,5),oval(.8,3.6,2,5),oval(5.8,3.6,2,5)],8),cor:0xdc2626});
        add({nome:"Fogo",y0:1,forma:horizonte([pico(-2,3,5),pico(0,3,6.5),pico(2,3,5),caixa(0,7,1.5)],5),cor:0xf97316});
        add({nome:"Presentes no tapete",y0:-7,forma:horizonte([caixa(-7,3.6,3.6),caixa(-7,.6,4.6),caixa(6.5,4.4,4.4),caixa(6.5,.6,5.6),caixa(0,20,.6)],10),cor:0x15803d});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_sinos","Natal · Sinos com laço",function(){var c=novaCena(70),add=c.add;
        var la=add({nome:"Laço e folhas de azevinho",y0:6,forma:horizonte([oval(-3,6,7,4),oval(3,6,7,4),caixa(0,2,11.5),oval(-7,5,4,2),oval(7,5,4,2)],9),cor:0xb91c1c});
        add({nome:"Sino da esquerda",y0:1,forma:sino(10,9).map(function(p){return [p[0],p[1]-3];}),cor:0xca8a04});
        add({nome:"Sino da direita",y0:-3,forma:sino(9,8).map(function(p){return [p[0],p[1]+3.4];}),cor:0xeab308});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_guirlanda","Natal · Guirlanda na porta",function(){var c=novaCena(78),add=c.add;
        add({nome:"Porta de madeira",y0:11,forma:horizonte([caixa(0,14,17),oval(0,14,3,17)],8),cor:0x78350f});
        add({nome:"Guirlanda (anel de folhas)",y0:6,forma:horizonte([rajada(18,6.5,11,9),oval(0,13,11.5,0)],7),cor:0x166534});
        add({nome:"Laço vermelho",y0:2,forma:[[0,-.6],[0,.6],[2,2.8],[3.4,3.6],[3.8,1],[3,.6],[3.8,-1],[3.4,-3.6],[2,-2.8]],cor:0xdc2626});
        add({nome:"Tapete de boas-vindas",y0:-8,forma:horizonte([caixa(0,14,1.6),caixa(0,20,.5)],10),cor:0x57534e});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_vila","Natal · Vila com neve e igrejinha",function(){var c=novaCena(78),add=c.add;
        add({nome:"Montanhas nevadas",y0:11,forma:horizonte([pico(-6,14,11),pico(5,16,13),caixa(0,24,4)],12),cor:0xcbd5e1});
        var ig=add({nome:"Igrejinha com torre",y0:5,forma:horizonte([torre(0,4,12,4),torre(0,10,6,3.2),caixa(0,12,1.6)],7),cor:0xf5f5f4});
        add({nome:"Sino da torre",pai:ig,y0:10,a:28,phi:58,forma:sino(2.6,2.4),cor:0xca8a04});
        add({nome:"Casinhas",y0:0,forma:horizonte([torre(-7,5,5,2.6),torre(7,5,5.4,2.8),torre(-2.5,3.6,3.6,2),caixa(0,20,1.4)],10),cor:0x9a3412});
        add({nome:"Neve e cerquinha",y0:-8,forma:horizonte([rajada(20,10,1.8,1.2),caixa(0,20,.8)],10),cor:0xf8fafc});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_anjo","Natal · Anjo de asas abertas",function(){var c=novaCena(70),add=c.add;
        add({nome:"Nuvens e estrelas",y0:11,forma:horizonte([oval(-6,10,6),oval(5,12,7),rajada(10,12,9,7.4),caixa(0,24,4)],12),cor:0xe0e7ff});
        add({nome:"Asas abertas (passam das laterais)",y0:5,forma:[[0,-1.6],[0,1.6],[3,5],[6,9],[8,10.6],[8.8,8.4],[7.6,6],[8.4,4.6],[6.8,2.6],[7.6,0],[6.8,-2.6],[8.4,-4.6],[7.6,-6],[8.8,-8.4],[8,-10.6],[6,-9],[3,-5]],cor:0xf8fafc});
        var an=add({nome:"Anjo (túnica)",y0:1,forma:[[0,-4],[0,4],[7,1.8],[8.4,1.4],[9.4,1.8],[10.6,1.2],[11,0],[10.6,-1.2],[9.4,-1.8],[8.4,-1.4],[7,-1.8]],cor:0xfde68a});
        add({nome:"Auréola",pai:an,y0:10.6,a:26,phi:56,forma:[[0,-.4],[0,.4],[.6,1.6],[1.2,1.8],[1.4,0],[1.2,-1.8],[.6,-1.6]],cor:0xeab308});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    natal("natal_renas","Natal · Renas na floresta",function(){var c=novaCena(78),add=c.add;
        add({nome:"Floresta de pinheiros",y0:11,forma:horizonte([pinheiro(-8,6,10),pinheiro(-3,7,13),pinheiro(3,6,11),pinheiro(8,7,12),caixa(0,24,3)],12),cor:0x14532d});
        var re=add({nome:"Rena grande",y0:4,forma:[[0,-4],[0,-3.2],[3.6,-3],[3.8,2.4],[0,2.8],[0,3.6],[4,4],[5.6,4.6],[7,5.6],[8,5.4],[7.6,4.4],[6.6,3.4],[5.6,2.4],[5.6,-3.4],[4,-4]],cor:0x92400e});
        add({nome:"Galhada",pai:re,y0:7.4,a:28,phi:58,forma:[[0,-.5],[0,.5],[1.4,1.4],[2.6,1],[2.2,2.4],[3.4,2.6],[2.2,.4],[2.2,-.4],[3.4,-2.6],[2.2,-2.4],[2.6,-1],[1.4,-1.4]],cor:0xd6c39a});
        add({nome:"Neve e trilhas",y0:-7,forma:horizonte([oval(-5,10,2.2),oval(6,8,2.6),caixa(0,20,.8)],10),cor:0xf1f5f9});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    // ---------- ANO NOVO
    ano("ano_fogos","Ano Novo · Fogos sobre a cidade",function(){var c=novaCena(78),add=c.add;
        add({nome:"Fogos grandes ao fundo",y0:11,forma:horizonte([rajada(22,12,15,10),caixa(0,24,9)],12),cor:0x312e81});
        var f1=add({nome:"Fogo dourado (com o rastro subindo)",y0:6,forma:rastro(estrela(9,4.6,1.4,8,2),-4),cor:0xeab308});
        add({nome:"Fogo vermelho (com o rastro subindo)",y0:4,forma:rastro(estrela(7,3.6,1.1,7,1.8),5),cor:0xdc2626});
        add({nome:"Prédios da cidade",y0:-2,forma:horizonte([caixa(-7,3,7),caixa(-4,2.4,10),torre(-1,2.6,8,3),caixa(2.4,3,11),caixa(6,2.4,8),caixa(8.6,2.4,6),caixa(0,20,3)],10),cor:0x1e293b});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_brinde","Ano Novo · Brinde com taças e garrafa",function(){var c=novaCena(70),add=c.add;
        add({nome:"Bolhas e confete",y0:11,forma:horizonte([rajada(14,11,12,10),caixa(0,22,9)],11),cor:0xfef3c7});
        add({nome:"Garrafa",y0:6,forma:garrafa(14,4.2).map(function(p){return [p[0],p[1]+5];}),cor:0x14532d});
        add({nome:"Taça da esquerda",y0:1,forma:taca(10,5.2).map(function(p){return [p[0],p[1]-3];}),cor:0xfacc15});
        add({nome:"Taça da direita",y0:-2,forma:taca(9.4,5).map(function(p){return [p[0],p[1]+1.6];}),cor:0xfde047});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_relogio","Ano Novo · Relógio da meia-noite",function(){var c=novaCena(70),add=c.add;
        add({nome:"Raios de luz",y0:11,forma:horizonte([rajada(18,12,15,11),caixa(0,24,10)],12),cor:0x1e3a8a});
        var rl=add({nome:"Relógio",y0:5,forma:bola(7,6.4,1.6,18),cor:0xf5f5f4});
        add({nome:"Ponteiros na meia-noite",pai:rl,y0:6.6,a:26,phi:56,forma:[[0,-.5],[0,.5],[4.6,.35],[5.4,0],[4.6,-.35]],cor:0x111827});
        add({nome:"Confete da frente",y0:-7,forma:horizonte([rajada(24,10,2.4,.8),caixa(0,20,.6)],10),cor:0xdb2777});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_2027","Ano Novo · 2027 em pé",function(){var c=novaCena(70),add=c.add;
        add({nome:"Fogos ao fundo",y0:11,forma:horizonte([rajada(20,12,14,10),caixa(0,24,8)],12),cor:0x4c1d95});
        [["2",-6.3,0xeab308,6],["0",-2.1,0xf8fafc,4],["2",2.1,0xeab308,2],["7",6.3,0xf8fafc,0]].forEach(function(d){add({nome:"Algarismo "+d[0],y0:d[3],forma:dig(d[0],8,3.6).map(function(p){return [p[0],p[1]+d[1]];}),cor:d[2]});});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_praia","Ano Novo · Praia com oferenda e lua",function(){var c=novaCena(78),add=c.add;
        add({nome:"Lua e céu",y0:11,forma:horizonte([oval(5,8,15,0),caixa(0,24,8)],12),cor:0x1e3a5f});
        add({nome:"Ondas do mar",y0:5,forma:horizonte([rajada(10,11,6,4),caixa(0,22,3.6)],11),cor:0x0e7490});
        add({nome:"Barquinho de flores",y0:1,forma:[[0,-3],[0,3],[1.6,4.6],[2.2,3],[3,3.4],[3.6,1.8],[3,.6],[4,0],[3,-.6],[3.6,-1.8],[3,-3.4],[2.2,-3],[1.6,-4.6]],cor:0xf8fafc});
        add({nome:"Areia e velas",y0:-7,forma:horizonte([oval(-6,6,1.6),caixa(-6,.6,4),caixa(-4.4,.6,3.2),oval(6,7,1.8),caixa(5,.6,3.6),caixa(0,20,.8)],10),cor:0xe7d7b8});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_champanhe","Ano Novo · Champanhe estourando",function(){var c=novaCena(70),add=c.add;
        add({nome:"Espuma subindo",y0:11,forma:horizonte([oval(0,8,17,0),rajada(12,5,18,15),caixa(0,22,6)],11),cor:0xfefce8});
        var gf=add({nome:"Garrafa de champanhe",y0:5,forma:garrafa(13,5),cor:0x166534});
        add({nome:"Rolha voando",pai:gf,y0:12.6,a:26,phi:56,forma:[[0,-.6],[0,.6],[1.6,.9],[1.8,0],[1.6,-.9]],cor:0xd6c39a});
        add({nome:"Taça da esquerda",y0:-3,forma:taca(8,4.6).map(function(p){return [p[0],p[1]-3.4];}),cor:0xfacc15});
        add({nome:"Taça da direita",y0:-5,forma:taca(7.6,4.4).map(function(p){return [p[0],p[1]+3.4];}),cor:0xfde047});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_baloes","Ano Novo · Balões e serpentinas",function(){var c=novaCena(78),add=c.add;
        add({nome:"Serpentinas ao fundo",y0:11,forma:horizonte([rajada(16,12,13,9),caixa(0,24,8)],12),cor:0x0f766e});
        add({nome:"Balão dourado",y0:6,forma:bola(11,3.4,.25,14).map(function(p){return [p[0],p[1]-4];}),cor:0xeab308});
        add({nome:"Balão prata",y0:3,forma:bola(9.6,3.2,.25,14).map(function(p){return [p[0],p[1]+3.6];}),cor:0xcbd5e1});
        add({nome:"Balão vermelho",y0:0,forma:bola(8,3,.25,14).map(function(p){return [p[0],p[1]-.4];}),cor:0xdc2626});
        add({nome:"Confete da frente",y0:-7,forma:horizonte([rajada(26,10,2.4,.8),caixa(0,20,.6)],10),cor:0x7c3aed});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_chapeus","Ano Novo · Chapéus de festa e língua de sogra",function(){var c=novaCena(70),add=c.add;
        add({nome:"Bandeirolas",y0:11,forma:horizonte([rajada(12,12,14,11),caixa(0,24,10)],12),cor:0xf59e0b});
        add({nome:"Chapéu grande",y0:5,forma:horizonte([pico(-3,8,12),caixa(-3,9,1)],8),cor:0x2563eb});
        add({nome:"Chapéu pequeno",y0:1,forma:horizonte([pico(4.4,6,9),caixa(4.4,7,.8)],8),cor:0xdb2777});
        add({nome:"Língua de sogra",y0:-5,forma:[[0,-.5],[0,.5],[2,1],[3.6,2.8],[4.6,5],[5.6,6],[6,5.2],[5,4.4],[4.2,2.2],[2.6,-.2],[1.4,-.6]],cor:0x16a34a});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_estrela_cadente","Ano Novo · Estrela cadente do desejo",function(){var c=novaCena(70),add=c.add;
        add({nome:"Céu com estrelinhas",y0:11,forma:horizonte([rajada(30,12,13,11.6),caixa(0,24,11)],12),cor:0x1e1b4b});
        add({nome:"Rastro da estrela",y0:6,forma:[[0,-.8],[0,.8],[6,3],[10,5.6],[10.6,4.4],[7,1.4],[4,-.4]],cor:0x93c5fd});
        add({nome:"Estrela cadente",y0:2,forma:estrela(10,4,1.6,5,.4).map(function(p){return [p[0],p[1]-2];}),cor:0xfacc15});
        add({nome:"Morros da frente",y0:-7,forma:horizonte([oval(-5,12,3),oval(6,10,2.4),caixa(0,20,.8)],10),cor:0x14532d});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
    ano("ano_calendario","Ano Novo · Calendário virando a folha",function(){var c=novaCena(70),add=c.add;
        add({nome:"Folha de 31 de dezembro (fundo)",y0:11,forma:horizonte([caixa(0,14,14),caixa(0,16,1)],8),cor:0xe7e5e4});
        var cal=add({nome:"Folha de 1º de janeiro",y0:5,forma:horizonte([caixa(0,12,12),caixa(0,13,.8)],7),cor:0xfafaf9});
        add({nome:"Número 1 da folha nova",pai:cal,y0:3,a:26,phi:56,forma:[[0,-1.4],[0,1.4],[.8,1.4],[.8,.5],[6,.6],[5.2,-1.2],[4.6,-1],[5.2,-.4],[.8,-.4],[.8,-1.4]],cor:0xdc2626});
        add({nome:"Relógio e ampulheta",y0:-5,forma:horizonte([oval(-6,4,4,0),caixa(6,3,5),oval(6,3,1.4,5),caixa(0,20,.6)],10),cor:0x0f766e});
        ajustar(c.L,{largura:20,altura:28});return c.L;});
})();
MODELOS.dragao_tabuleiro={n:"Dragão gigante de asas abertas sobre o castelo",p:function(){var c=novaCena(66),add=c.add;
    add({nome:"Torres do castelo ao fundo",y0:11,forma:horizonte([torre(-5,2.4,12,3.4),torre(-1.6,2,9.5,3),torre(1.8,2.4,13,3.6),torre(5,2,10.5,3),muralha(0,14,6,1.2)],7),cor:0x475569});
    add({nome:"Asas abertas (passam das laterais)",y0:6,forma:[[0,-1.9],[0,1.9],[2.4,4],[7,9.5],[8.6,11.5],[7.4,8],[8.2,7.2],[6.6,5],[7.4,4],[5.4,2],[5.6,-2],[7.4,-4],[6.6,-5],[8.2,-7.2],[7.4,-8],[8.6,-11.5],[7,-9.5],[2.4,-4]],cor:0xb91c1c});
    var corpo=add({nome:"Corpo do dragão",y0:1,forma:[[0,-2.6],[0,2.6],[5,2.4],[9,1.8],[12,1.6],[13.6,2.6],[15.4,2.2],[16,1.2],[16.2,0],[16,-1.2],[15.4,-2.2],[13.6,-2.6],[12,-1.6],[9,-1.8],[5,-2.4]],cor:0x7f1d1d});
    add({nome:"Cabeça com chifres",pai:corpo,y0:14.2,a:35,phi:68,forma:[[0,-.8],[0,.8],[2,1.6],[3,2.6],[2.9,1],[4.2,.6],[4.6,0],[4.2,-.6],[2.9,-1],[3,-2.6],[2,-1.6]],cor:0x991b1b});
    add({nome:"Cauda enrolada",y0:-3,forma:horizonte([oval(0,16,4.6,0),caixa(0,16,.8)],8),cor:0x7f1d1d});
    add({nome:"Peças do tabuleiro",y0:-9,forma:horizonte([torre(-8,1.6,3.6,1),caixa(-4,1.4,3),pico(-4,2,4.2),torre(5,1.6,4,1.2),caixa(9,1.4,2.8),pico(9,2,3.8),caixa(0,20,.6)],10),cor:0xe7e5e4});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.heroi_cidade={n:"Herói de capa aberta sobre a cidade",p:function(){var c=novaCena(66),add=c.add;
    add({nome:"Prédios da cidade",y0:11,forma:horizonte([caixa(-6,2.4,11),caixa(-3.6,2,14),torre(-1.2,2.2,12,3),caixa(1.2,2.4,13),caixa(3.6,2,15),caixa(6,2.4,10),caixa(0,14,5)],7),cor:0x1e293b});
    var lua=add({nome:"Lua com o símbolo",y0:7,forma:horizonte([oval(0,13,12,0),caixa(0,18,1)],9),cor:0xfde68a});
    add({nome:"Símbolo na lua",pai:lua,y0:8,a:30,phi:60,forma:[[0,-.4],[0,.4],[1.2,2.4],[1.6,4.2],[2.2,2.6],[2.8,3],[2.4,1.2],[3,0],[2.4,-1.2],[2.8,-3],[2.2,-2.6],[1.6,-4.2],[1.2,-2.4]],cor:0x111827});
    add({nome:"Capa aberta (passa das laterais)",y0:3,forma:[[0,-1.9],[0,1.9],[3,6],[6.6,11],[7.4,9],[8.6,8.6],[8.8,6],[10.2,5],[9.6,2.4],[10.4,0],[9.6,-2.4],[10.2,-5],[8.8,-6],[8.6,-8.6],[7.4,-9],[6.6,-11],[3,-6]],cor:0x0f172a});
    add({nome:"Herói mascarado",y0:-1,forma:[[0,-2.2],[0,2.2],[6,2.4],[9.5,3.4],[10.4,2],[11.4,1.6],[11.8,2.4],[12.4,1.4],[12.8,0],[12.4,-1.4],[11.8,-2.4],[11.4,-1.6],[10.4,-2],[9.5,-3.4],[6,-2.4]],cor:0x334155});
    add({nome:"Carros e rua da frente",y0:-9,forma:horizonte([oval(-7,6,2.4,1),oval(6.5,6,2.2,1),caixa(-7,4,1.6),caixa(6.5,4,1.6),caixa(0,20,.8)],10),cor:0xdc2626});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.cidade_grande={n:"Cidade em volta",p:function(){var c=novaCena(78),add=c.add;
    add({nome:"Arranha-céus do fundo",y0:11,forma:horizonte([caixa(-10,3,14),caixa(-7.2,3.2,18),torre(-4.4,3,16,4),caixa(-1.6,3,20),torre(1.6,2.6,22,5),caixa(4.4,3.2,17),caixa(7.2,3,19),caixa(10,3,13),caixa(0,22,6)],11),cor:0x334155});
    add({nome:"Prédios de trás",y0:7,forma:horizonte([caixa(-9,4,10),caixa(-5,3.6,13),torre(-1,3,12,3),caixa(3,4,11),caixa(7,3.6,14),caixa(0,22,4)],11),cor:0x64748b});
    var meio=add({nome:"Prédios do meio",y0:3,forma:horizonte([caixa(-7,3.6,9),caixa(-3,3,11.5),caixa(1,3.4,8.5),caixa(5,3,12),caixa(0,18,3)],9),cor:0x94a3b8});
    add({nome:"Relógio da torre",pai:meio,y0:10,a:35,phi:66,forma:disco(1.2,24),cor:0xfde68a});
    add({nome:"Prédios da frente",y0:-1,forma:horizonte([caixa(-8,3.4,7),caixa(-4.5,3,8.5),caixa(4.5,3,8),caixa(8,3.4,6.5),caixa(0,20,2.5)],10),cor:0xb45309});
    add({nome:"Casas com telhado",y0:-4,forma:horizonte([torre(-7,4,4,2.5),torre(-2.5,3.6,3.6,2.2),torre(2.5,3.6,4,2.5),torre(7,4,3.6,2.2),caixa(0,18,1.8)],9),cor:0xdc2626});
    add({nome:"Árvores da praça",y0:-7,forma:horizonte([pico(-9,3.4,5),pico(-6,3,4.2),pico(6,3,4.6),pico(9,3.4,5.2),caixa(0,20,1.8)],10),cor:0x15803d});
    add({nome:"Ônibus e carros",y0:-10,forma:horizonte([caixa(-5,6,3),oval(4,5,2.4,1),caixa(4,4,1.6),caixa(0,16,1.4)],8),cor:0xfacc15});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.floresta_grande={n:"Floresta encantada",p:function(){var c=novaCena(78),add=c.add;
    add({nome:"Lua cheia",y0:12,forma:horizonte([oval(3,9,9,3),caixa(3,1.6,5),caixa(0,18,1.8)],9),cor:0xfde68a});
    add({nome:"Pinheiros do fundo",y0:9,forma:horizonte([pico(-10,5,15),pico(-5.5,5,18),pico(-1,4.6,14),pico(3.5,5,17),pico(8,4.6,15),pico(11,3.6,11),caixa(0,24,4)],12),cor:0x14532d});
    add({nome:"Árvores do meio",y0:5,forma:horizonte([oval(-8,6,7,4),caixa(-8,1.2,5),oval(-1,6,8,5),caixa(-1,1.2,6),oval(6,6,7.5,4.5),caixa(6,1.2,5),caixa(0,20,2.5)],10),cor:0x166534});
    var casa=add({nome:"Casinha na floresta",y0:2,forma:horizonte([torre(0,8,6,4),caixa(0,10,3)],5),cor:0xb45309});
    add({nome:"Janela acesa",pai:casa,y0:4,a:35,phi:66,forma:horizonte([caixa(-1.4,1.4,1.4),caixa(1.4,1.4,1.4),caixa(0,4.2,.4)],2.2),cor:0xfde047});
    add({nome:"Cervo",y0:-2,forma:[[0,-2.2],[0,2.2],[4.4,2.4],[5.4,3.6],[7.2,2.6],[8.8,3.4],[9.4,4.4],[9,2.4],[8,1.4],[8.6,.6],[8.8,0],[8.6,-.6],[8,-1.4],[9,-2.4],[9.4,-4.4],[8.8,-3.4],[7.2,-2.6],[5.4,-3.6],[4.4,-2.4]],cor:0xa16207});
    add({nome:"Cogumelos",y0:-5,forma:horizonte([oval(-6,4,2.6,3),caixa(-6,1,3.2),oval(-2,3,2,2.2),caixa(-2,.8,2.4),oval(4,4.4,2.8,3.4),caixa(4,1,3.6),caixa(0,16,1.6)],8),cor:0xdc2626});
    add({nome:"Samambaias",y0:-8,forma:horizonte([rajada(10,11,4.5,1.6),caixa(0,22,1.6)],11),cor:0x22c55e});
    add({nome:"Flores e pedras",y0:-10.5,forma:horizonte([oval(-9,3,2.2,1.6),caixa(-9,.6,2.2),oval(-5,3.4,1.4),oval(5,3.4,1.6),oval(9,3,2.4,1.6),caixa(9,.6,2.4),caixa(0,20,1.2)],10),cor:0xf472b6});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
// Floresta que explode (Claude, 17/11, pedido do doug: "abre e sai uma floresta inteira... explode de plantas"). Receitas usadas
// (js/popup_receitas.js): camadas na lombada com o mesmo a e φ (não se cruzam), de borda a borda; V sobre V em 3 gerações
// (árvore -> galhos -> folhas; arbustos -> flores -> miolos), filhas de um mesmo pai com o mesmo a e φ.
MODELOS.floresta_explode={n:"Floresta que explode (borda a borda, 3 gerações)",p:function(){var c=novaCena(76),add=c.add;
    add({nome:"Copas do fundo",y0:12,forma:horizonte([oval(-14,10,13,4),oval(-5,10,16,5),oval(4,10,15,5),oval(13,10,13,4),caixa(0,32,4)],16),cor:0x14532d});
    add({nome:"Pinheiros altos",y0:9.5,forma:horizonte([pico(-15,5,13),pico(-11,5,16),pico(-7,5,14),pico(-3,4.5,17),pico(1,5,15),pico(5,5,18),pico(9,5,14),pico(13,5,16),pico(16,4,12),caixa(0,34,3.5)],17),cor:0x166534});
    var carv=add({nome:"Carvalho gigante",y0:6.5,forma:horizonte([oval(0,14,9,6),caixa(0,2.4,7)],7),cor:0x15803d});
    var galhos=add({nome:"Galhos que abrem",pai:carv,y0:7,a:35,phi:66,forma:horizonte([rajada(8,6,3.4,1.2)],6),cor:0x3f6212});
    add({nome:"Ninho",pai:carv,y0:11,a:35,phi:66,forma:horizonte([oval(0,3,1.6),caixa(0,4,.5)],2.2),cor:0x92400e});
    add({nome:"Folhas novas",pai:galhos,y0:1.6,a:30,phi:60,forma:horizonte([rajada(6,3.4,1.6,.6)],3.4),cor:0x84cc16});
    add({nome:"Bétulas e chorões",y0:3.5,forma:horizonte([oval(-12,6,8,4),caixa(-12,2,5),oval(-6,5,9,4),caixa(-6,1.8,5),oval(7,5,9,4),caixa(7,1.8,5),oval(12,6,8,4),caixa(12,2,5),caixa(0,32,2.6)],16),cor:0x4d7c0f});
    var arb=add({nome:"Arbustos floridos",y0:.5,forma:horizonte([rajada(16,15,5.4,3.8)],15),cor:0x65a30d});
    var flores=add({nome:"Flores que abrem",pai:arb,y0:.2,a:72,phi:84,forma:horizonte([oval(-9,2.4,1.8,2.6),oval(-4,2.4,2,2.6),oval(3,2.4,1.8,2.6),oval(8,2.4,2,2.6),caixa(0,20,3)],10),cor:0xf9a8d4});
    add({nome:"Miolos das flores",pai:flores,y0:.2,a:72,phi:84,forma:horizonte([oval(-8,1.2,.8,.2),oval(-3.6,1.2,.8,.2),oval(2.8,1.2,.8,.2),oval(7.2,1.2,.8,.2),caixa(0,17,.25)],8.5),cor:0xfde047});
    add({nome:"Cogumelos gigantes",y0:-3.4,forma:horizonte([oval(-10,5,3,3.2),caixa(-10,1.2,3.6),oval(-4,3.6,2.4,2.4),caixa(-4,.9,2.6),oval(5,5.4,3.2,3.4),caixa(5,1.2,3.8),oval(11,3.6,2.4,2.2),caixa(11,.9,2.4),caixa(0,28,1.2)],14),cor:0xdc2626});
    var sam=add({nome:"Samambaias da frente",y0:-6.2,forma:horizonte([rajada(14,15,4.4,2.6)],15),cor:0x22c55e});
    add({nome:"Brotos",pai:sam,y0:.2,a:76,phi:86,forma:horizonte([rajada(10,9,1.8,.6)],9),cor:0x4ade80});
    add({nome:"Flores do chão",y0:-9.2,forma:horizonte([oval(-13,2.6,2,.6),oval(-8,2.6,2.4,.6),oval(-3,2.6,2,.6),oval(3,2.6,2.4,.6),oval(8,2.6,2,.6),oval(13,2.6,2.4,.6),caixa(0,30,.8)],15),cor:0xf472b6});
    add({nome:"Pedras e musgo",y0:-12,forma:horizonte([oval(-9,4,1.6),oval(-3,3,1.2),oval(4,4,1.8),oval(10,3.4,1.4),caixa(0,26,.8)],13),cor:0x78716c});
    // de borda a borda: as camadas largas (sem pai, exceto o carvalho) esticam de lado até 19,5 cm de cada lado da lombada
    c.L.forEach(function(p){if(p.pai!=null||p.id===carv)return;var m=0;p.forma.forEach(function(q){m=Math.max(m,Math.abs(q[1]));});var k=19.5/m;p.forma=p.forma.map(function(q){return [q[0],q[1]*k];});});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
MODELOS.navio_pirata={n:"Navio pirata saindo do livro",p:function(){var c=novaCena(72),add=c.add;
    add({nome:"Céu e nuvens",y0:11,forma:horizonte([arco(-6,7,9),arco(0,7,10),arco(6,7,9),caixa(0,18,5)],9),cor:0xbfdbfe});
    add({nome:"Ondas de trás",y0:8,forma:horizonte([rajada(10,11,5,2.4),caixa(0,22,2.4)],11),cor:0x0369a1});
    var vela=add({nome:"Velas grandes",y0:3,forma:horizonte([caixa(0,.8,16.5),caixa(-4.5,7,14),caixa(4.5,7,12),pico(0,4,17.5),caixa(0,16,3)],8),cor:0xf8fafc});
    add({nome:"Bandeira",pai:vela,y0:15.6,a:45,phi:72,forma:bandeirola(2.4),cor:0x111827});
    add({nome:"Casco do navio",y0:-2,forma:[[0,-9],[0,9],[1.5,9.4],[3,8.6],[5.2,8.8],[6.4,7.2],[6.6,-7.2],[5.2,-8.8],[3,-8.6],[1.5,-9.4]],cor:0x7c2d12});
    add({nome:"Canhões",y0:-5,forma:horizonte([caixa(-5,1,3.2),caixa(-2,1,3.2),caixa(2,1,3.2),caixa(5,1,3.2),caixa(0,12,1.6)],6),cor:0x1f2937});
    add({nome:"Ondas da frente",y0:-9,forma:horizonte([rajada(8,11,4,1.8),caixa(0,22,1.8)],11),cor:0x0284c7});
    ajustar(c.L,{largura:20,altura:28});return c.L;}};
// ---------------------------------------------------------------- abas de cola (pedido do Douglas, 10/11): toda metade de V é colada
// por uma aba de papel a mais, dobrada sobre o suporte (a página ou o painel do V pai). A aba é um trapézio de largura ABA180 cm ao
// longo do trecho da borda que fica na linha de cola; no 3D ela fica deitada no suporte, do lado de fora da linha de cola.
var ABA180=1.2; /* 10/11: 1 cm de cola + 2 mm de folga sem cola junto do vinco */
function trechoCola(meia,phi,lado){var d=[Math.cos(phi*RAD),Math.sin(phi*RAD)*lado],s0=1e9,s1=-1e9;meia.forEach(function(q){var ao=q[0]*d[0]+q[1]*d[1],fora=Math.abs((q[0]*d[1]-q[1]*d[0]));if(fora<1e-6){s0=Math.min(s0,ao);s1=Math.max(s1,ao);}});return s1>s0+.2?[Math.max(0,s0),s1]:null;}
function abaForma(t,w){var L=t[1]-t[0],k=Math.min(w*.7,L*.25);return [[t[0],0],[t[1],0],[t[1]-k,w],[t[0]+k,w]];} /* (ao longo da linha, para fora) */
function abasPolis(pecas,theta,opc){opc=opc||{};var w=opc.aba||ABA180,c=resolverCena(pecas,theta),pg=c.pg,out=[];
    pecas.forEach(function(p){if(p.fatias&&!p.forma)return;var V=c.V[p.id];if(!V)return;var m=metades(p.forma),pai=p.pai!=null&&c.V[p.pai]?c.V[p.pai]:null;
        ["E","D"].forEach(function(l){var meia=m[l];if(!meia)return;var phi=l==="E"?(p.phiE!=null?p.phiE:p.phi):(p.phiD!=null?p.phiD:p.phi),vis=cortaCola(meia,phi,l==="E"?1:-1);if(!vis)return;var t=trechoCola(vis,phi,l==="E"?1:-1);if(!t)return;
            var S=pai?(l==="E"?{u:pai.eE,v:pai.R}:{u:pai.eD,v:pai.R}):pg[l],g=l==="E"?V.gE:V.gD,nrm=cross(S.u,S.v),wv=unit(cross(nrm,g));
            if(dot(wv,S.u)<0)wv=mul(wv,-1); /* a aba deita do lado de fora da linha de cola (longe do vinco do suporte) */
            var lift=mul(unit(nrm),l==="E"?.02:-.02),pts=abaForma(t,w).map(function(q){return add(add(V.O,add(mul(g,q[0]),mul(wv,q[1]))),lift);});
            out.push({id:p.id,lado:l,aba:true,cor:p.cor,pts:pts,comp:t[1]-t[0],pai:p.pai});});});
    return out;}
// molde para imprimir (cm): cada peça aberta, com o vinco do meio, as linhas de dobra das abas e as abas; e a página com as linhas de cola
function moldeSVG180(pecas,livro,opc){opc=opc||{};var w=ABA180,blocos=[],x=1,y=2,linhaH=0,W=Math.max(20,livro.largura,2+Math.max.apply(0,pecas.map(function(p){var y0=1e9,y1=-1e9;(p.forma||[]).forEach(function(q){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});return y1-y0;}))),mg=1.2,txt=[],ids={};pecas.forEach(function(p,i){ids[p.id]=i+1;});
    pecas.forEach(function(p,i){var m=metades(p.forma),parts=[],abas=[],folgas=[],x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
        ["E","D"].forEach(function(l){var meia=m[l];if(!meia)return;var sg=l==="E"?1:-1,phi=l==="E"?(p.phiE!=null?p.phiE:p.phi):(p.phiD!=null?p.phiD:p.phi),vis=cortaCola(meia,phi,sg);if(!vis)return;parts.push(vis);
            var t=trechoCola(vis,phi,sg);if(t){var d=[Math.cos(phi*RAD),Math.sin(phi*RAD)*sg],n=[d[1]*sg*-1*-1,-d[0]*sg*-1*-1];n=[sg*Math.sin(phi*RAD)*0+(-d[1]),d[0]];if(sg<0)n=[d[1],-d[0]];
                var M2=function(q){return [d[0]*q[0]+n[0]*q[1],d[1]*q[0]+n[1]*q[1]];},kk=Math.min(w*.7,(t[1]-t[0])*.25)*.2/w;abas.push(abaForma(t,w).map(M2));abas[abas.length-1].lado=l;folgas.push([M2([t[0]+kk,.2]),M2([t[1]-kk,.2])]);}});
        parts.concat(abas).forEach(function(P){P.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});});
        var bw=y1-y0,bh=x1-x0;if(x+bw>W-1){x=1;y+=linhaH+mg+1;linhaH=0;}var T=function(q){return [(x+(q[1]-y0)).toFixed(2),(y+(x1-q[0])).toFixed(2)];},g=[];
        parts.forEach(function(P){g.push('<path d="M'+P.map(function(q){return T(q).join(" ");}).join("L")+'Z" fill="#'+("000000"+(p.cor||0xcccccc).toString(16)).slice(-6)+'" fill-opacity=".25" stroke="#111" stroke-width=".05"/>');});
        abas.forEach(function(P){g.push('<path d="M'+P.map(function(q){return T(q).join(" ");}).join("L")+'Z" fill="#e5e7eb" stroke="#111" stroke-width=".05"/>');var a0=T(P[0]),a1=T(P[1]);g.push('<line x1="'+a0[0]+'" y1="'+a0[1]+'" x2="'+a1[0]+'" y2="'+a1[1]+'" stroke="#2563eb" stroke-width=".05" stroke-dasharray=".3 .2"/>');var c=T([(P[0][0]+P[2][0])/2,(P[0][1]+P[2][1])/2]);g.push(opc.rotulos&&P.lado?(function(){var mx=x+bw/2,my=y+bh/2,dx=c[0]-mx,dy=c[1]-my,dl=Math.hypot(dx,dy)||1,sx=P.lado==="E"?1:-1,lx=+c[0]+sx*Math.max(2.1,Math.abs(dx/dl)*1.6),ly=+c[1]+dy/dl*1.6; /* 07/12: aba A sempre para fora do lado dela, aba B para o outro: em peça pequena os nomes não se encostam */return '<line x1="'+c[0]+'" y1="'+c[1]+'" x2="'+(+c[0]+(lx-c[0])*.55).toFixed(2)+'" y2="'+(+c[1]+(ly-c[1])*.55).toFixed(2)+'" stroke="#7c2d12" stroke-width=".06"/><text x="'+lx.toFixed(2)+'" y="'+(ly+.35).toFixed(2)+'" font-size=".95" font-weight="700" text-anchor="middle" fill="#7c2d12" stroke="#fff" stroke-width=".25" paint-order="stroke" font-family="sans-serif">aba '+(P.lado==="E"?"A":"B")+'</text>';})():'<text x="'+c[0]+'" y="'+c[1]+'" font-size=".35" text-anchor="middle" fill="#334155">cola</text>');}); /* 07/12: no livro "Como montar" a aba da esquerda é a A (vai no lado A da folha) e a da direita é a B */
        folgas.forEach(function(F){var f0=T(F[0]),f1=T(F[1]);g.push('<line x1="'+f0[0]+'" y1="'+f0[1]+'" x2="'+f1[0]+'" y2="'+f1[1]+'" stroke="#94a3b8" stroke-width=".03" stroke-dasharray=".1 .1"/>');});
        var r0=T([x0,0]),r1=T([x1,0]);g.push('<line x1="'+r0[0]+'" y1="'+r0[1]+'" x2="'+r1[0]+'" y2="'+r1[1]+'" stroke="'+((p.dir||1)>0?"#c2410c":"#2563eb")+'" stroke-width=".06" stroke-dasharray=".5 .2 .1 .2"/>');
        g.push('<text x="'+x.toFixed(2)+'" y="'+(y-.3).toFixed(2)+'" font-size=".45" fill="#111">'+(i+1)+". "+String(p.nome||("Peça "+(i+1))).replace(/[<&]/g,"")+'</text>');blocos.push(g.join(""));x+=bw+mg;linhaH=Math.max(linhaH,bh);});
    var H=y+linhaH+2;var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'cm" height="'+H.toFixed(1)+'cm" viewBox="0 0 '+W+" "+H.toFixed(1)+'"><rect width="100%" height="100%" fill="#fff"/><text x="1" y="1" font-size=".45" fill="#475569">Molde do pop-up de 180° · recorte as peças e as abas cinza · vinco do meio: laranja traço-ponto (montanha) · dobra da aba: azul tracejado · passe cola só nas abas, a partir da linha pontilhada (2 mm sem cola junto ao vinco) · espere secar antes de fechar</text>'+blocos.join("")+"</svg>";
    return svg;}
// medidas também em polegadas (pedido do Douglas, 10/11)
function polTxt(t){function fr(cm){var p=Math.abs(cm)/2.54,i=Math.floor(p),f=Math.round((p-i)*16);if(f===16){i++;f=0;}var g=f,d=16;while(g&&g%2===0){g/=2;d/=2;}return (i||!f?i:"")+(f?(i?" ":"")+g+"/"+d:"")+" in";}
    return t.replace(/(-?\d+(?:,\d+)?) (mm|cm)(?! \()/g,function(m,n,u){var v=parseFloat(n.replace(",","."));if(isNaN(v))return m;return m+" ("+fr(u==="mm"?v/10:v)+")";});}
function passosColagem(pecas){var r=[],nome={};pecas.forEach(function(p,i){nome[p.id]=(i+1)+". "+(p.nome||"Peça "+(i+1));});
    r.push("Recorte a página dupla (o livro) e marque o vinco no meio (caneta sem tinta e régua): é a lombada. Recorte cada peça do molde junto com as abas cinza: elas são o papel a mais que vai ser colado.");
    r.push("Com um lápis, marque na página as linhas de cola de cada peça (distância da lombada e ângulo estão nos passos abaixo).");
    pecas.forEach(function(p,i){var ond=p.pai==null?"na página":"no V \u201c"+nome[p.pai]+"\u201d";var aE=(p.aE!=null?p.aE:p.a),aD=(p.aD!=null?p.aD:p.a);
        var xs=[],ys=[];(p.forma||[]).forEach(function(q){xs.push(q[0]);ys.push(q[1]);});if(xs.length){var lw=Math.max.apply(0,ys)-Math.min.apply(0,ys),lh=Math.max.apply(0,xs)-Math.min.apply(0,xs);
            r.push("Peça "+nome[p.id]+": aberta ela mede "+lw.toFixed(1).replace(".",",")+" cm de largura por "+lh.toFixed(1).replace(".",",")+" cm de altura, mais as duas abas de "+ABA180.toFixed(1).replace(".",",")+" cm (1 cm de cola e 2 mm de folga).");}
        r.push("Peça "+nome[p.id]+": marque o vinco da linha do meio ("+((p.dir||1)>0?"montanha: o cume aponta para você":"vale")+") e dobre as duas abas para trás na linha azul, antes de passar cola.");
        r.push("Peça "+nome[p.id]+": passe cola na aba esquerda (da linha pontilhada para fora) e cole "+ond+" na linha que sai "+(p.pai==null?"da lombada":"do vinco do V")+" a "+(+p.y0).toFixed(1).replace(".",",")+" cm do meio, com "+(+aE).toFixed(0)+"° de inclinação. Espere secar com o livro aberto.");
        r.push("Peça "+nome[p.id]+": com a peça dobrada no vinco do meio, passe cola na aba direita e cole na linha do espelho ("+(+aD).toFixed(0)+"°). Espere secar de novo com o livro aberto, sem fechar.");});
    r.push("Só com tudo seco, feche o livro devagar e abra de novo: tudo tem de subir junto e fechar sem dobrar o papel fora dos vincos.");
    r=r.map(polTxt);
    var RC=(typeof REGRAS_COLA!=="undefined"?REGRAS_COLA:(typeof require!=="undefined"?require("./regras_cola.js"):null));return RC?RC.aplicarTextos(r):r;}
// peça solta (pedido do Douglas, 10/11: "a bandeira vermelha está flutuando no ar, não está conectada na estrutura"): a aba de cola de
// cada metade de uma peça presa noutro V tem de cair DENTRO do papel do painel do pai. Mede a fração da aba que está sobre o pai.
function dentroPoli2D(P,q){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if(((a[1]>q[1])!==(b[1]>q[1]))&&(q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
function soltas(pecas){var porId={},out=[];pecas.forEach(function(p){porId[p.id]=p;});
    pecas.forEach(function(p){if(p.pai==null||!porId[p.pai]||p.fatias)return;var pai=porId[p.pai],mp=metades(pai.forma),m=metades(p.forma),dir=p.dir||1;
        ["E","D"].forEach(function(l){var meia=m[l];if(!meia)return;var sg=l==="E"?1:-1,phi=l==="E"?(p.phiE!=null?p.phiE:p.phi):(p.phiD!=null?p.phiD:p.phi),a=(l==="E"?(p.aE!=null?p.aE:p.a):(p.aD!=null?p.aD:p.a))*RAD,vis=cortaCola(meia,phi,sg);if(!vis)return;var t=trechoCola(vis,phi,sg);if(!t){out.push({id:p.id,nome:p.nome,lado:l,dentro:0,motivo:"sem aba"});return;}
            var ph=mp[l];if(!ph){out.push({id:p.id,nome:p.nome,lado:l,dentro:0,motivo:"o pai não tem esse lado"});return;}var phiP=l==="E"?(pai.phiE!=null?pai.phiE:pai.phi):(pai.phiD!=null?pai.phiD:pai.phi),visP=cortaCola(ph,phiP,sg)||ph,ok=0,n=21;
            for(var k=0;k<n;k++){var s0=t[0]+(t[1]-t[0])*k/(n-1),q=[p.y0+s0*Math.cos(a)*dir,sg*s0*Math.sin(a)];if(dentroPoli2D(visP,q))ok++;}
            if(ok/n<.9)out.push({id:p.id,nome:p.nome,lado:l,dentro:ok/n,pai:pai.nome});});});
    return out;}
// Desenhos impressos sobre peças e páginas. Vieram da versão de trabalho do E sem substituir
// a geometria, os validadores ou os modelos aprovados desta versão.
function enfeite2D(e){var r=e.r||.3,f=e.forma||"circulo",P=[],i,g=(e.giro||0)*RAD;
    if(f==="quadrado"){P=[[[-r,-r*.6],[r,-r*.6],[r,r*.6],[-r,r*.6]]];}
    else if(f==="estrela"){var Q=[];for(i=0;i<10;i++){var a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;Q.push([rr*Math.cos(a),rr*Math.sin(a)]);}P=[Q];}
    else if(f==="fogo"){var n=e.raios||12;for(i=0;i<n;i++){var a2=2*Math.PI*i/n,c=Math.cos(a2),s=Math.sin(a2),k=r*.22,l=r*(i%2?.75:1),w=r*.05;P.push([[c*k-s*w,s*k+c*w],[c*l,s*l],[c*k+s*w,s*k-c*w]]);}}
    else if(f==="fita"){var Q2=[],Q3=[],m=12;for(i=0;i<=m;i++){var t=i/m,x=(t-.5)*r*2,y=Math.sin(t*Math.PI*3)*r*.35;Q2.push([x,y-r*.07]);Q3.unshift([x,y+r*.07]);}P=[Q2.concat(Q3)];}
    else{var Q4=[];for(i=0;i<12;i++){var a3=2*Math.PI*i/12;Q4.push([r*Math.cos(a3),r*Math.sin(a3)]);}P=[Q4];}
    return P.map(function(Q){return Q.map(function(q){return [q[0]*Math.cos(g)-q[1]*Math.sin(g),q[0]*Math.sin(g)+q[1]*Math.cos(g)];});});}
function enfeitesPolis(pecas,theta){var c=resolverCena(pecas,theta),pg=c.pg||paginas(theta),out=[];
    pecas.forEach(function(p){var V=c.V[p.id];
        if(V&&p.pintas&&!p.tipo)p.pintas.forEach(function(e){var lado=e.s>=0?1:-1,eix=lado>0?V.eE:V.eD,nrm=unit(cross(V.R,eix));enfeite2D(e).forEach(function(Q){[1,-1].forEach(function(sg){out.push({id:p.id,cor:e.cor,enfeite:1,pts:Q.map(function(q){return add(ponto(V,[e.h+q[1],e.s+q[0]*lado]),mul(nrm,.02*sg));})});});});});
        if(p.pagina)p.pagina.forEach(function(e){var S=pg[e.pag==="D"?"D":"E"],nrm=unit(cross(S.u,S.v));if(nrm[2]<0)nrm=mul(nrm,-1);enfeite2D(e).forEach(function(Q){out.push({id:p.id,cor:e.cor,enfeite:1,pts:Q.map(function(q){return add(noSuporte(S,Math.max(.05,e.x+q[0]),e.y+q[1]),mul(nrm,.015));})});});});});
    return out;}
function espalhar(n,area,cores,opc){opc=opc||{};var out=[],sd=opc.semente||7,rnd=function(){sd=(sd*16807)%2147483647;return sd/2147483647;},formas=opc.formas||["circulo","quadrado","estrela"];
    for(var i=0;i<n;i++){var e={r:(opc.r||.3)*(.6+.8*rnd()),cor:cores[i%cores.length],forma:formas[i%formas.length],giro:Math.round(rnd()*180)};if(area.pag){e.pag=area.pag;e.x=area.x0+(area.x1-area.x0)*rnd();e.y=area.y0+(area.y1-area.y0)*rnd();}else{e.h=area.h0+(area.h1-area.h0)*rnd();e.s=area.s0+(area.s1-area.s0)*rnd();}out.push(e);}return out;}
var API={enfeitesPolis:enfeitesPolis,espalhar:espalhar,enfeite2D:enfeite2D,paginaNecessaria:paginaNecessaria,soltas:soltas,abasPolis:abasPolis,moldeSVG180:moldeSVG180,passosColagem:passosColagem,fatiasPolis:fatiasPolis,cruzamentos:cruzamentos,abaixoDaPagina:abaixoDaPagina,cortaCola:cortaCola,paginas:paginas,resolverV:resolverV,resolverCena:resolverCena,poligonos3D:poligonos3D,conferir:conferir,ajustar:ajustar,MODELOS:MODELOS,deContorno:deContorno,globoDe:globoDe,metades:metades,ponto:ponto};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else raiz.popup180=API;
}(typeof window!=="undefined"?window:this));

