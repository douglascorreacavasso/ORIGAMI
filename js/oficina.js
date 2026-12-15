
// Oficina de Origami (Claude, 30/10). Motor de dobra por camadas: cada passo divide as faces na linha da dobra e gira um lado;
// as faces movidas vão para camadas acima (vale) ou abaixo (montanha), então superfícies não se atravessam nem se sobrepõem.
(function(){
"use strict";
var $=function(i){return document.getElementById(i);};
function api(c){return fetch("/api/origami",{method:"POST",body:JSON.stringify(c)}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.erro);return j.r;});}
// --- geometria: motor separado (js/dobra_motor.js), o mesmo que é conferido no Node
var MO=window.dobraMotor,lado=MO.lado,refletir=MO.refletir,cortar=MO.cortar,area=MO.area,papel=MO.papel,copiar=MO.copiar,resolver=MO.resolver;
function dobrar(faces,s){return MO.dobrar(faces,s);}
// --- receitas (mover/“leva” em coordenadas do papel atual, 1 = lado da folha)
var R=1.414;
// avião pronto: quilha em pé (dobra do meio embaixo) e as duas asas abertas com 12° de diedro. Regiões no papel dobrado (xy):
// corpo x 0,34-0,50 (camadas -8 a 4), asa de cima x 0,34-0,68 (camadas 5 a 10), asa de baixo (camadas -14 a -9). Medido no Node.
function poseAviao(u){var R=1.414,d=8*Math.PI/180 /* 30/11: com 12° as raízes das duas asas (pilhas grossas) se cruzavam no fim; com 8° nada atravessa, nem na espessura 3,3× da auditoria */,tb=u*Math.PI/2,db=[-Math.cos(tb),0,Math.sin(tb)],a1=u*d,d1=[Math.cos(a1),0,Math.sin(a1)],a2=-u*(Math.PI+d),d2=[Math.cos(a2),0,Math.sin(a2)]; /* 10/11 (100 mil simulações): a asa de baixo girava para cima e atravessava a de cima e o corpo; agora gira para baixo, por fora do corpo, até o mesmo lugar final */
    var K=function(y){return [.5,y,0];},S=function(P,v,k){return [P[0]+v[0]*k,P[1]+v[1]*k,P[2]+v[2]*k];},C0=S(K(0),db,.16),CR=S(K(R),db,.16);
    return {regioes:[{poli:[[.34,0],[.5,0],[.5,R],[.34,R]],de:[[.5,0],[.34,0],[.5,R]],para:[K(0),C0,K(R)],cmin:-8,cmax:4},
        {poli:[[.34,0],[.68,0],[.68,R],[.34,R]],de:[[.34,0],[.68,0],[.34,R]],para:[C0,S(C0,d1,.34),CR],cmin:5},
        {poli:[[.34,0],[.68,0],[.68,R],[.34,R]],de:[[.34,0],[.68,0],[.34,R]],para:[C0,S(C0,d2,.34),CR],cmax:-9}]};}
var RECEITAS={
 aviao:{nome:"Avião de papel",w:1,h:R,passos:[
   {t:"Dobre o canto superior esquerdo até o centro.",leva:[[0,R],[.5,R-.5]]},
   {t:"Dobre o canto superior direito até o centro.",leva:[[1,R],[.5,R-.5]]},
   {t:"Leve a nova borda esquerda até o centro.",p:[.5,R],q:[0,.207],mover:[.05,.7]},
   {t:"Leve a nova borda direita até o centro.",p:[.5,R],q:[1,.207],mover:[.95,.7]},
   {t:"Dobre tudo ao meio para trás, em montanha.",p:[.5,0],q:[.5,R],mover:[.9,.2],tipo:"montanha"},
   {t:"Dobre a primeira asa para o lado do bico (só as camadas de cima).",p:[.34,0],q:[.34,R],mover:[.1,.5],camadas:"cima"},
   {t:"Dobre a outra asa para trás, espelhando a primeira (só as camadas de baixo).",p:[.34,0],q:[.34,R],mover:[.1,.5],camadas:"baixo",tipo:"montanha"},
   {t:"Abra as asas: a quilha fica em pé e as duas asas abrem iguais, levemente em V. O avião está pronto.",pose3d:function(u){return poseAviao(u);}}]},
 copo:{nome:"Copo",w:1,h:1,passos:[
   {t:"Dobre na diagonal, formando um triângulo.",leva:[[1,1],[0,0]]},
   {t:"Leve a ponta direita até a borda esquerda.",leva:[[1,0],[0,.586]]},
   {t:"Leve a ponta de cima até a borda de baixo.",leva:[[0,1],[.586,0]]},
   {t:"Dobre a ponta da frente para baixo, sobre o copo.",leva:[[0,0],[.586,.586]],camadas:"cima"}]},
 sonobe:{nome:"Módulo Sonobe",w:1,h:1,passos:[
   {t:"Leve a borda de baixo até o centro.",p:[0,.25],q:[1,.25],mover:[.5,.05]},
   {t:"Leve a borda de cima até o centro.",p:[0,.75],q:[1,.75],mover:[.5,.95]},
   {t:"Leve o canto de baixo à esquerda até a borda de cima: a folha vira um paralelogramo.",leva:[[0,.25],[.5,.75]]},
   {t:"Leve o canto de cima à direita até a borda de baixo.",leva:[[1,.75],[.5,.25]]},
   // 07/12 (doug + beta tester + análise do GPT): antes as pontas eram dobradas só pela metade (linha x=0,25 e x=0,75), o que o GPT chamou
   // de SONOBE-003 (ponta parcial). No Sonobe clássico (SONOBE-001) a ponta INTEIRA vai até a borda oposta, formando o triângulo da aba
   // (vinco de (0,25;0,5) a (0,5;0,75)); vinca e desdobra; depois o quadrado do meio dobra em vale pela diagonal (x=0,5) até 90°.
   {t:"Leve a ponta da esquerda até a borda de baixo: forma o triângulo da aba. Vinque bem e desdobre.",leva:[[0,.75],[.5,.25]],vinco:true},
   {t:"Leve a ponta da direita até a borda de cima. Vinque bem e desdobre: as duas abas ficam marcadas e o quadrado do meio aparece.",leva:[[1,.25],[.5,.75]],vinco:true},
   {t:"Dobre o quadrado do meio ao meio pela diagonal (vale, 90°). O módulo está pronto: as duas pontas são as abas e as dobras do meio são os bolsos, onde entram as abas dos vizinhos.",
    pose3d:function(u){var t=u*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return {regioes:[{poli:[[-1,-1],[.5,-1],[.5,2],[-1,2]],de:[[0,0],[.5,0],[0,1]],para:[[0,0,0],[.5,0,0],[0,1,0]]},
        {poli:[[.5,-1],[2,-1],[2,2],[.5,2]],de:[[.5,0],[1,0],[.5,1]],para:[[.5,0,0],[.5+.5*c,0,.5*s],[.5,1,0]]}]};}}]},
 tulipa:{nome:"Tulipa",w:1,h:1,passos:[
   {t:"Dobre na diagonal, formando um triângulo.",leva:[[1,1],[0,0]]},
   {t:"Leve a ponta direita para cima, passando do centro: é a primeira pétala.",leva:[[1,0],[.2,.72]]},
   {t:"Leve a ponta de cima para o outro lado: é a segunda pétala.",leva:[[0,1],[.72,.2]]},
   {t:"Vire a pontinha de baixo para trás para arredondar a flor.",leva:[[0,0],[.16,.16]],tipo:"montanha"}]},
 raposa:{nome:"Rosto de raposa",w:1,h:1,passos:[
   {t:"Dobre na diagonal, formando um triângulo.",leva:[[1,1],[0,0]]},
   {t:"Leve a ponta direita para cima: é a primeira orelha.",leva:[[1,0],[.86,.55]]},
   {t:"Leve a ponta de cima para o lado: é a segunda orelha.",leva:[[0,1],[.55,.86]]},
   {t:"Dobre a ponta do focinho para dentro.",leva:[[.05,.05],[.14,.14]]}]}, /* 10/11: a ponta do focinho fica em (0,05; 0,05) depois das orelhas; antes a linha não pegava papel e o passo não fazia nada */
 cachorro:{nome:"Rosto de cachorro",w:1,h:1,passos:[
   {t:"Dobre na diagonal, formando um triângulo.",leva:[[1,1],[0,0]]},
   {t:"Dobre a orelha direita para baixo.",leva:[[1,0],[.55,-.22]]},
   {t:"Dobre a orelha esquerda para baixo.",leva:[[0,1],[-.22,.55]]},
   {t:"Dobre a ponta do queixo para trás.",leva:[[0,0],[.1,.1]],tipo:"montanha"}]},
 chapeu:{nome:"Chapéu de papel",w:1,h:.7,passos:[
   {t:"Dobre o canto de cima à esquerda até o meio.",leva:[[0,.7],[.5,.2]]},{t:"Dobre o canto de cima à direita até o meio.",leva:[[1,.7],[.5,.2]]},{t:"Dobre a aba de baixo para cima.",p:[0,.12],q:[1,.12],mover:[.5,.02]}]},
 casa:{nome:"Casinha",w:1,h:1,passos:[
   {t:"Dobre a folha ao meio, de cima para baixo.",p:[0,.5],q:[1,.5],mover:[.5,.9]},{t:"Dobre o canto esquerdo de cima para formar o telhado.",leva:[[0,.5],[.3,.2]]},{t:"Dobre o canto direito de cima para formar o telhado.",leva:[[1,.5],[.7,.2]]}]},
 pinheiro:{nome:"Pinheiro",w:1,h:1,passos:[
   {t:"Dobre na diagonal.",leva:[[1,1],[0,0]]},{t:"Dobre a ponta direita para dentro.",leva:[[1,0],[.45,.1]]},{t:"Dobre a ponta de cima para dentro.",leva:[[0,1],[.1,.45]]}]},
 peixe:{nome:"Peixe",w:1,h:1,passos:[
   {t:"Dobre na diagonal.",leva:[[1,1],[0,0]]},{t:"Dobre a ponta de cima, formando a cauda.",leva:[[0,1],[.3,.5]]},{t:"Dobre a ponta do outro lado para a frente.",leva:[[1,0],[.7,.15]]}]},
 baleia:{nome:"Baleia",w:1,h:1,passos:[
   {t:"Dobre na diagonal.",leva:[[1,1],[0,0]]},{t:"Dobre a ponta de cima até a borda.",leva:[[0,1],[.4,.4]]},{t:"Dobre a ponta direita, formando a cauda.",leva:[[1,0],[.55,.25]]},{t:"Dobre a pontinha para trás.",leva:[[0,0],[.12,.12]],tipo:"montanha"}]},
 envelope:{nome:"Envelope",w:1,h:1,passos:[
   {t:"Leve o canto de baixo até o centro.",leva:[[.5,0],[.5,.5]]},{t:"Leve o canto de cima até o centro.",leva:[[.5,1],[.5,.5]]},{t:"Leve o canto esquerdo até o centro.",leva:[[0,.5],[.5,.5]]},{t:"Leve o canto direito até o centro.",leva:[[1,.5],[.5,.5]]}].slice(0,4)},
 coracao:{nome:"Coração",w:1,h:1,passos:[
   {t:"Dobre na diagonal.",leva:[[1,1],[0,0]]},{t:"Leve a ponta direita para cima.",leva:[[1,0],[.5,.5]]},{t:"Leve a ponta de cima para o lado.",leva:[[0,1],[.5,.5]]},{t:"Arredonde virando a ponta de cima para trás.",leva:[[.5,.5],[.36,.36]],tipo:"montanha"}]},
 livre:{nome:"Folha livre (crie suas dobras)",w:1,h:1,passos:[]}
};
// 07/12: a receita antiga do módulo fica guardada como variante SONOBE-003 ("ponta parcialmente dobrada", a validar), fora do menu,
// para comparar com o clássico; não é usada pelo site.
var RECEITAS_VARIANTES={sonobe_003:{nome:"Módulo Sonobe, variante SONOBE-003 (ponta parcial, a validar)",w:1,h:1,passos:[
   {t:"Leve a borda de baixo até o centro.",p:[0,.25],q:[1,.25],mover:[.5,.05]},
   {t:"Leve a borda de cima até o centro.",p:[0,.75],q:[1,.75],mover:[.5,.95]},
   {t:"Leve o canto de baixo à esquerda até a borda de cima.",leva:[[0,.25],[.5,.75]]},
   {t:"Leve o canto de cima à direita até a borda de baixo.",leva:[[1,.75],[.5,.25]]},
   {t:"Dobre a ponta esquerda (só a metade dela).",leva:[[0,.75],[.5,.75]]},
   {t:"Dobre a ponta direita (só a metade dela).",leva:[[1,.25],[.5,.25]]}]}};
(function(){var RB=window.RECEITAS_BASICAS;if(!RB)return;var livre=RECEITAS.livre;delete RECEITAS.livre;Object.keys(RB.receitas).forEach(function(k){RECEITAS[k]=RB.receitas[k];});RECEITAS.livre=livre;}());
// --- 3D
var cena=new THREE.Scene(),cv=$("c3d"),rend=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});
rend.setClearColor(0x0b1324);rend.setPixelRatio(window.devicePixelRatio||1);
var cam=new THREE.PerspectiveCamera(40,1,.01,100);cam.position.set(.6,-1.6,1.6);cam.up.set(0,0,1);
var ctl=new THREE.OrbitControls(cam,cv);ctl.target.set(.5,.6,0);
// cores: "realista" (luz do céu + luz principal quente + luz de preenchimento fria, papel fosco com brilho leve, correção de gama)
// ou "simples" (o jeito antigo, mais leve). "auto" escolhe a melhor que o computador aguenta.
var QUAL=(function(){try{return localStorage.getItem("origami_cores")||"auto";}catch(e){return "auto";}})(),LUZES=[];
function qualidadeEfetiva(){if(QUAL!=="auto")return QUAL;var gl=rend.getContext(),fraco=(navigator.hardwareConcurrency||4)<=2;try{var dbg=gl.getExtension("WEBGL_debug_renderer_info"),nome=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):"";if(/SwiftShader|llvmpipe|Software/i.test(nome))fraco=true;}catch(e){}return fraco?"simples":"realista";}
function montarLuzes(){LUZES.forEach(function(l){cena.remove(l);});LUZES=[];var q=qualidadeEfetiva();
    if(q==="realista"){var h=new THREE.HemisphereLight(0xe8f0ff,0x5a4a3a,.62),k=new THREE.DirectionalLight(0xfff1dc,.78),f=new THREE.DirectionalLight(0xd6e4ff,.32);k.position.set(1.2,-1,2.2);f.position.set(-1.6,1.2,1);LUZES=[h,k,f];rend.gammaOutput=true;rend.gammaFactor=2.2;}
    else{var a=new THREE.AmbientLight(0xffffff,.65),d=new THREE.DirectionalLight(0xffffff,.65);d.position.set(1,-1,2);LUZES=[a,d];rend.gammaOutput=false;}
    LUZES.forEach(function(l){cena.add(l);});aplicarFundo();}
// fundo das imagens (Claude, 09/11): antes era um azul-marinho liso. Agora um fundo de estúdio com luz no meio, céu, sala de aula (parede e mesa) ou o escuro antigo.
// Vale para a tela, as miniaturas do catálogo, as fotos e os vídeos exportados.
var FUNDO=(function(){try{return localStorage.getItem("origami_fundo")||"estudio";}catch(e){return "estudio";}})(),FUNDOS={estudio:"Estúdio (luz no meio)",ceu:"Céu",aula:"Sala de aula (parede e mesa)",papel:"Papel claro",escuro:"Escuro (o antigo)"},texCache={};
function texFundo(k){if(texCache[k])return texCache[k];var c=document.createElement("canvas");c.width=c.height=512;var g=c.getContext("2d"),gr;
    if(k==="ceu"){gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,"#5fb0ea");gr.addColorStop(.55,"#bfe3fb");gr.addColorStop(1,"#fdf3dc");g.fillStyle=gr;g.fillRect(0,0,512,512);
        g.fillStyle="rgba(255,255,255,.55)";[[90,110,38],[130,100,30],[60,118,26],[390,70,32],[425,80,24],[360,82,22]].forEach(function(n){g.beginPath();g.arc(n[0],n[1],n[2],0,7);g.fill();});}
    else if(k==="aula"){gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,"#f3e6c8");gr.addColorStop(.66,"#e9d6ae");g.fillStyle=gr;g.fillRect(0,0,512,340);
        g.fillStyle="#2f5d50";g.fillRect(70,40,372,170);g.fillStyle="#3d7263";g.fillRect(80,50,352,150);g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=3;g.beginPath();g.moveTo(110,90);g.lineTo(230,90);g.moveTo(110,125);g.lineTo(300,125);g.moveTo(110,160);g.lineTo(200,160);g.stroke();
        gr=g.createLinearGradient(0,340,0,512);gr.addColorStop(0,"#b07b4f");gr.addColorStop(1,"#7a5030");g.fillStyle=gr;g.fillRect(0,340,512,172);g.fillStyle="rgba(0,0,0,.18)";g.fillRect(0,340,512,6);
        g.strokeStyle="rgba(60,30,10,.18)";g.lineWidth=2;for(var i=0;i<9;i++){g.beginPath();g.moveTo(0,360+i*18);g.bezierCurveTo(170,352+i*18,340,372+i*18,512,358+i*18);g.stroke();}}
    else if(k==="papel"){gr=g.createRadialGradient(256,230,40,256,256,380);gr.addColorStop(0,"#fbf8f1");gr.addColorStop(1,"#d9d2c3");g.fillStyle=gr;g.fillRect(0,0,512,512);}
    else{gr=g.createRadialGradient(256,210,30,256,256,400);gr.addColorStop(0,"#5a6c8c");gr.addColorStop(.55,"#2c3a55");gr.addColorStop(1,"#121a2b");g.fillStyle=gr;g.fillRect(0,0,512,512);
        gr=g.createLinearGradient(0,330,0,512);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(1,"rgba(255,255,255,.07)");g.fillStyle=gr;g.fillRect(0,330,512,182);}
    var t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return texCache[k]=t;}
function aplicarFundo(){if(!FUNDOS[FUNDO])FUNDO="estudio";if(FUNDO==="escuro"){cena.background=null;rend.setClearColor(0x0b1324);return;}var t=texFundo(FUNDO);t.encoding=rend.gammaOutput?THREE.sRGBEncoding:THREE.LinearEncoding;t.needsUpdate=true;cena.background=t;}
montarLuzes();
function material(cor,lado_){var o={side:lado_,wireframe:ARAME,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1};
    if(qualidadeEfetiva()==="realista"){o.color=new THREE.Color(cor).convertGammaToLinear(2.2);o.shininess=7;o.specular=new THREE.Color(0x141414);return new THREE.MeshPhongMaterial(o);}o.color=cor;return new THREE.MeshLambertMaterial(o);}
var grupo=new THREE.Group();cena.add(grupo);
function limparGrupo(){while(grupo.children.length){var c=grupo.children.pop();if(c.geometry)c.geometry.dispose();if(c.material&&c.material.dispose&&(!c.material.map||c.isSprite))c.material.dispose();}} // material também: cada quadro de animação cria materiais novos
function malha(pos,cor,lado_){var g=new THREE.BufferGeometry();g.setAttribute?g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)):g.addAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    return new THREE.Mesh(g,material(cor,lado_));}
var ARAME=false,EXPLODE=0; // aramado (wireframe) e vista explodida dos modulares
function linhas(pos){var g=new THREE.BufferGeometry();g.setAttribute?g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)):g.addAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    return new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x33414f}));}
var GAP=.0012;
function zOf(c){return c*GAP;}
var ultimaFolhaV08=null;
function desenharPolis(ps){ ultimaFolhaV08=ps; // ps: [{pts:[[x,y,z]...], virada}] (estado parado ou quadro de animação)
    limparGrupo();var fr=[],tras=[],ln=[];
    if(window.PONTES_DOBRA===true&&MO.pontes)try{ps=ps.concat(MO.pontes(ps));}catch(e){} /* 18/11: faixa mole contínua na linha de toda dobra (pedido do doug) */
    ps.forEach(function(q){var pts3=q.pts,a=q.virada?tras:fr,b=q.virada?fr:tras;
        for(var i=1;i<pts3.length-1;i++){[pts3[0],pts3[i],pts3[i+1]].forEach(function(v){a.push(v[0],v[1],v[2]);});[pts3[0],pts3[i+1],pts3[i]].forEach(function(v){b.push(v[0],v[1],v[2]);});}
        if(!q.sub)for(var k=0;k<pts3.length;k++){var w=pts3[(k+1)%pts3.length];ln.push(pts3[k][0],pts3[k][1],pts3[k][2]+.0002,w[0],w[1],w[2]+.0002);}});
    grupo.add(malha(fr,corF,THREE.FrontSide));grupo.add(malha(tras,0xf7f4ee,THREE.FrontSide));grupo.add(linhas(ln));
}
function desenhar(est){desenharPolis(MO.poligonos(est,GAP));}
var corF=0x2563eb,atual="aviao",estados=[],passo=0,marca=[],marcando=false,invertido=false,matInfo={},MATS={};
function receita(){return RECEITAS[atual];}
function calcular(){estados=MO.estados(receita(),GAP);}
function pos(){var r=receita(),b=Math.max(r.w,r.h);ctl.target.set(r.w/2,r.h/2,0);return b;}
function ver(v){var pg=document.querySelector("main").className;if(pg.indexOf("p-popup")===0&&window.popup3d)return window.popup3d.ver(v);if(pg.indexOf("p-fisica")===0&&window.sim3d)return window.sim3d.ver(v);var r=receita(),b=pos();if(v==="topo"){cam.position.set(r.w/2,r.h/2-.001,2.6*b);}else if(v==="lado"){cam.position.set(r.w/2,-2.4*b,.25);}else{cam.position.set(r.w/2+.5,-1.5*b,1.5*b);}ctl.update();}
function mostrar(){
    var r=receita(),n=r.passos.length;
    $("passoTit").textContent=n?("Passo "+passo+" de "+n):"Folha livre";
    $("passoTxt").textContent=passo?r.passos[passo-1].t:(n?"Comece com a folha aberta, com a cor para "+(r.corParaBaixo?"baixo (o lado colorido fica por fora no fim).":"cima."):"Marque uma dobra na folha.");
    if($("passoMed"))try{$("passoMed").textContent=n&&MO.medidas?(passo?MO.medidas(estados,r,passo):MO.medidaFolha(r)):"";}catch(e){$("passoMed").textContent="";}
    Array.prototype.forEach.call($("lista").children,function(li,i){li.className=i===passo-1?"on":"";});
    var aviso4=document.getElementById("avisoFisicaV04");if(!aviso4){aviso4=document.createElement("div");aviso4.id="avisoFisicaV04";aviso4.style.cssText="padding:8px;margin:5px 0;border:1px solid #d97706;border-radius:6px;color:inherit;font-size:12px";$("passoTxt").insertAdjacentElement("afterend",aviso4);}aviso4.replaceChildren();aviso4.hidden=true;
    var critica4=(atual==="barquinho"&&passo>=20)||((atual==="tigela"||atual==="balao"||atual==="caixa_torcao"||atual==="torre_torcao")&&passo>0&&(r.passos[passo-1].pose3d||r.passos[passo-1].inflar));
    if(critica4){aviso4.hidden=false;aviso4.append(document.createTextNode("V07: geometria ainda não certificada como dobra inextensível ou livre de colisões. "));if(atual==="barquinho"&&window.BARCO_V04_CANDIDATO){aviso4.append(document.createTextNode("A malha V06 reduz alguns erros de comprimento, mas teve mais cruzamentos que a original nos 11 estados amostrados pela auditoria V07. Ambas estão reprovadas no contato. "));var b4=document.createElement("button");b4.type="button";b4.textContent=window.BARCO_V04_USAR_CANDIDATO?"Voltar à malha original":"Comparar candidato V06 (experimental)";b4.onclick=function(){window.BARCO_V04_USAR_CANDIDATO=!window.BARCO_V04_USAR_CANDIDATO;calcular();mostrar();};aviso4.appendChild(b4);}if(atual==="tigela"){var bt5=document.createElement("button");bt5.type="button";bt5.textContent=window.TIGELA_V06_EXPERIMENTAL?"Voltar à tigela original":"Comparar malha contínua V06 (experimental)";bt5.onclick=function(){window.TIGELA_V06_EXPERIMENTAL=!window.TIGELA_V06_EXPERIMENTAL;calcular();mostrar();};aviso4.appendChild(bt5);}}
    var painel8=document.getElementById("painelFolhaV08");if(!painel8){painel8=document.createElement("details");painel8.id="painelFolhaV08";painel8.style.cssText="margin:6px 0;padding:6px;border:1px solid #64748b;border-radius:6px;font-size:12px";aviso4.insertAdjacentElement("afterend",painel8);}painel8.replaceChildren();
    var sum8=document.createElement("summary");sum8.textContent="Folha única V08 — regras e auditoria experimental";painel8.appendChild(sum8);
    var txt8=document.createElement("div"),btn8=document.createElement("button"),out8=document.createElement("div");btn8.type="button";btn8.textContent="Auditar quadro atual";out8.setAttribute("role","status");out8.style.whiteSpace="pre-wrap";painel8.append(txt8,btn8,out8);
    var lista8=window.regrasFolhaV08,reg8=lista8&&lista8.recipes.find(function(x){return x.id===atual;}),etapa8=reg8&&reg8.passos[passo-1];txt8.textContent=etapa8?"Operação: "+etapa8.operacao+". Regras: "+etapa8.regras.join(", ")+". "+etapa8.criterios.join(" "):"Um corpo material por folha; contatos não unem vértices de UV diferentes. Auditoria não altera a animação.";
    btn8.onclick=function(){try{var F=window.folhaV08;if(!F)throw Error("Módulo V08 não carregado");var B=window.BARCO_MIOLO,D,S,P,rel,origem="polígonos de visualização (inclui afastamentos visuais)",seam=0;
        if(atual==="barquinho"&&passo>=20&&B&&r.passos[passo-1].pose3d){var pose=r.passos[passo-1].pose3d(u);if(pose.regioes.length===B.tri.length){S=F.create(B.uv,B.tri,{orientMaterial:true});P=new Array(B.uv.length);pose.regioes.forEach(function(g,i){B.tri[i].forEach(function(j,k){var q=g.para[k];if(P[j])seam=Math.max(seam,Math.hypot(q[0]-P[j][0],q[1]-P[j][1],q[2]-P[j][2]));else P[j]=q.slice();});});origem="malha-base indexada do barco";rel={seam:seam,ok:seam<=1e-8};}}
        if(!S){if(!ultimaFolhaV08)throw Error("Não existe quadro para auditar");D=F.fromPolygons(ultimaFolhaV08,{expectedArea:r.w*r.h});S=D.sheet;P=D.P;rel=D.legacy;}
        var m=F.metric(S,P),cont=S.report.ok?F.contact(S,P,P,{stopFirst:true,maxPairs:50000}):null;var aprov=S.report.ok&&rel.ok&&m.ok&&cont&&cont.ok;out8.textContent=(aprov?"Passou nos critérios limitados":"Não aprovado nos critérios limitados")+"\nOrigem: "+origem+"\nComponentes: "+S.report.components+"; vértices: "+S.report.vertices+"; faces: "+S.report.faces+"; topologia material: "+(S.report.ok?"OK":"falha")+"\nDescontinuidade UV: "+rel.seam.toExponential(3)+"; erro dimensional máximo: "+(m.max*100).toFixed(5)+"%; arestas inválidas: "+m.bad+"\nContato: "+(cont?(cont.ok?"sem violação nos pares examinados":"bloqueado ou inconclusivo (primeira ocorrência)"):"não avaliado por topologia inválida")+". Faces vizinhas, atrito, espessura nos vincos e fidelidade visual não estão certificados. Não altera o quadro.";
    }catch(e){out8.textContent="Auditoria não concluída: "+String(e.message||e);}};
    var u=(+$("passoPct").value)/100;
    padrao2D();if(window.studioSalvar&&atual)window.studioSalvar("receita",atual);
    if(passo===0){desenhar(estados[0]);if(n)desenharSetas(estados[0],r.passos[0]);return;}
    if(u>=.999){desenhar(estados[passo]);if(passo<n)desenharSetas(estados[passo],r.passos[passo]);}else{desenharPolis(MO.quadro(estados[passo-1],r.passos[passo-1],passo,u,GAP));if(u<.05)desenharSetas(estados[passo-1],r.passos[passo-1]);}
}
// setas e linhas de dobra no 3D (pedido do Douglas, 10/11): desenhadas um pouco acima da camada de cima
function desenharSetas(f,s){if(!f||!s||!MO.setas)return;var lista=MO.setas(f,s),zt=0;f.forEach(function(x){x.p.forEach(function(v){zt=Math.max(zt,x.d3?v[4]:x.c*GAP);});});zt+=.006;
    var cor={vale:0x2563eb,montanha:0xdc2626,seta:0x111827},pos={vale:[],montanha:[],seta:[]};
    function trac(a,b,arr,passoT,vazio){var L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.floor(L/(passoT+vazio)));for(var i=0;i<n;i++){var t0=i*(passoT+vazio)/L,t1=Math.min(1,t0+passoT/L);arr.push(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0,zt,a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1,zt);}}
    function seta(de,para,alt,duplo,reta){var P=[],N=24,L=Math.hypot(para[0]-de[0],para[1]-de[1]),h=reta?0:Math.max(.03,L*.35);for(var i=0;i<=N;i++){var t=i/N;P.push([de[0]+(para[0]-de[0])*t,de[1]+(para[1]-de[1])*t,zt+h*Math.sin(Math.PI*t)+alt]);}
        for(i=0;i<N;i++)pos.seta.push(P[i][0],P[i][1],P[i][2],P[i+1][0],P[i+1][1],P[i+1][2]);
        function ponta(A,B){var d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(d[0],d[1],d[2])||1,k=Math.max(.025,L*.12);d=[d[0]/l,d[1]/l,d[2]/l];var pp=[-d[1],d[0],0];[1,-1].forEach(function(sg){pos.seta.push(B[0],B[1],B[2],B[0]-d[0]*k+pp[0]*k*.55*sg,B[1]-d[1]*k+pp[1]*k*.55*sg,B[2]-d[2]*k);});}
        ponta(P[N-1],P[N]);if(duplo)ponta(P[1],P[0]);}
    function arco(c,r,a0,a1){var P=[];for(var i=0;i<=28;i++){var a=a0+(a1-a0)*i/28;P.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]);}for(i=0;i<28;i++)pos.seta.push(P[i][0],P[i][1],zt+.02,P[i+1][0],P[i+1][1],zt+.02);var B=P[28],A=P[27];seta(A,B,.02,false,true);}
    lista.forEach(function(x){if(x.tipo==="linha"){if(x.estilo==="montanha")trac(x.a,x.b,pos.montanha,.03,.012);else trac(x.a,x.b,pos.vale,.025,.018);}
        else if(x.tipo==="seta")seta(x.de,x.para,0,x.duplo,x.reta);else if(x.tipo==="virar"||x.tipo==="girar")arco(x.c,x.r,Math.PI*.15,Math.PI*1.55);else if(x.tipo==="abrir"){seta([x.c[0]-x.r*.2,x.c[1]],[x.c[0]-x.r,x.c[1]],0,false,true);seta([x.c[0]+x.r*.2,x.c[1]],[x.c[0]+x.r,x.c[1]],0,false,true);}});
    Object.keys(pos).forEach(function(k){if(!pos[k].length)return;var l=linhas(pos[k]);l.material=new THREE.LineBasicMaterial({color:cor[k],depthTest:false});l.renderOrder=9;grupo.add(l);});}
function enquadrar(forcar){if(!estados[passo])return;var f=estados[passo],b=MO.caixa(f),z0=0,z1=0;f.forEach(function(x){if(x.d3)x.p.forEach(function(v){z0=Math.min(z0,v[4]);z1=Math.max(z1,v[4]);});});
    // 10/11: nas formas 3D e nos colapsos o papel passa por posições maiores que o resultado (a tigela abrindo em escadinha saía da tela):
    // a câmera enquadra também o meio do movimento
    var sp=passo>0?receita().passos[passo-1]:null;if(sp&&(sp.grupos||typeof sp.pose3d==="function"))try{[.25,.5,.75].forEach(function(uu){MO.quadro(estados[passo-1],sp,passo,uu,GAP).forEach(function(q){q.pts.forEach(function(v){b.x0=Math.min(b.x0,v[0]);b.x1=Math.max(b.x1,v[0]);b.y0=Math.min(b.y0,v[1]);b.y1=Math.max(b.y1,v[1]);z0=Math.min(z0,v[2]);z1=Math.max(z1,v[2]);});});});b.cx=(b.x0+b.x1)/2;b.cy=(b.y0+b.y1)/2;}catch(e){}
    var d=Math.max(b.x1-b.x0,b.y1-b.y0,z1-z0,.3),alvo=new THREE.Vector3(b.cx,b.cy,(z0+z1)/2),off=cam.position.clone().sub(ctl.target),D=off.length(),Dd=2.3*d;
    ctl.target.copy(alvo);if(forcar||D/Dd>1.8||D/Dd<.55)off.multiplyScalar(Dd/D);cam.position.copy(alvo).add(off);ctl.update();}
function ir(i){cancelarMarcaLivre();pararAnimacaoLivre();passo=Math.max(0,Math.min(receita().passos.length,i));$("passoPct").value=100;mostrar();if(document.querySelector("main").className.indexOf("p-dobrar")===0)enquadrar();}
function lista(){var ol=$("lista");ol.innerHTML="";receita().passos.forEach(function(s,i){var li=document.createElement("li");li.textContent=s.t;li.onclick=function(){ir(i+1);};ol.appendChild(li);});}
function escolher(k){cancelarMarcaLivre();pararAnimacaoLivre();atual=k;calcular();lista();passo=receita().passos.length?1:0;$("passoPct").value=100;ver("livre");mostrar();faixaDobra();}
var anim=null,geracaoAnim=0;
function pararAnimacaoDobras(){geracaoAnim++;if(anim!==null)clearInterval(anim);anim=null;$("play").textContent="▶ Animar";}
function animar(){cancelarMarcaLivre();var r=receita();if(!r.passos.length)return;if(anim!==null){pararAnimacaoDobras();return;}
    if(passo>=r.passos.length)passo=0;$("play").textContent="⏸ Pausar";var u0=+$("passoPct").value,u=(passo>=1&&u0>0&&u0<100)?u0/100:0;passo=Math.max(1,passo+(passo?0:1));/* 10/11: pausado no meio, continua dali (antes recomeçava o passo do zero) */enquadrar();
    var token=++geracaoAnim;anim=setInterval(function(){if(token!==geracaoAnim)return;if(receita()!==r||passo<1||passo>r.passos.length){pararAnimacaoDobras();return;}var sp=r.passos[Math.max(0,Math.min(receita().passos.length-1,passo-(u>=1?0:1)))];u+=.025/(MO.duracao&&sp?MO.duracao(sp):1);if(u>=1){u=0;$("passoPct").value=100;mostrar();if(passo>=r.passos.length){enquadrar();pararAnimacaoDobras();return;}passo++;enquadrar();}$("passoPct").value=u*100;mostrar();},30);}
$("ant").onclick=function(){ir(passo-1);};$("prox").onclick=function(){ir(passo+1);};$("play").onclick=animar;$("passoPct").oninput=function(){cancelarMarcaLivre();pararAnimacaoLivre();mostrar();};
$("receita").innerHTML=Object.keys(RECEITAS).map(function(k){return '<option value="'+k+'">'+RECEITAS[k].nome+"</option>";}).join("");
$("receita").onchange=function(){escolher(this.value);};
// criar dobra
function padrao2D(){var c=document.getElementById("padrao");if(!c)return;var r=receita(),g=c.getContext("2d"),e=Math.min((c.width-20)/r.w,(c.height-20)/r.h),ox=(c.width-r.w*e)/2,oy=(c.height+r.h*e)/2;g.clearRect(0,0,c.width,c.height);g.fillStyle="#f8fafc";g.fillRect(ox,oy-r.h*e,r.w*e,r.h*e);g.strokeStyle="#cbd5e1";g.lineWidth=.5;
    for(var i=1;i<10;i++){g.beginPath();g.moveTo(ox+i*r.w*e/10,oy);g.lineTo(ox+i*r.w*e/10,oy-r.h*e);g.moveTo(ox,oy-i*r.h*e/10);g.lineTo(ox+r.w*e,oy-i*r.h*e/10);g.stroke();}
    var nv=0,nm=0;r.passos.slice(0,passo).forEach(function(s,k){MO.vincos(estados[k],s).forEach(function(v){g.strokeStyle=v.m?"#dc2626":"#2563eb";g.lineWidth=2;g.beginPath();g.moveTo(ox+v.a[0]*e,oy-v.a[1]*e);g.lineTo(ox+v.b[0]*e,oy-v.b[1]*e);g.stroke();v.m?nm++:nv++;});});
    g.strokeStyle="#0f172a";g.lineWidth=1.5;g.strokeRect(ox,oy-r.h*e,r.w*e,r.h*e);var t=document.getElementById("padEst");if(t)t.textContent="Vincos: "+(nm+nv)+" ("+nm+" montanha, "+nv+" vale) · Faces: "+estados[passo].length+" · Camadas: "+camadas(estados[passo]);}
function camadas(f){if(MO.camadasReais)try{return MO.camadasReais(f);}catch(e){}var cs={};f.forEach(function(x){cs[Math.round(x.c*2)/2]=1;});return Object.keys(cs).length;} // 06/12: folhas no ponto mais grosso (antes: número de alturas diferentes)
function faixaDobra(){$("vaiVoo").hidden=atual!=="aviao";var f=document.getElementById("faixa");if(!f)return;f.innerHTML="";receita().passos.forEach(function(s,i){var d=document.createElement("div");d.className="quadro"+(i===passo-1?" on":"");var c=document.createElement("canvas");c.width=240;c.height=200;d.appendChild(c);var b=document.createElement("small");b.textContent=(i+1)+". "+s.t;d.appendChild(b);d.onclick=function(){ir(i+1);};f.appendChild(d);desenhar2D(c,estados[i+1]);});}
var ray=new THREE.Raycaster(),plano=new THREE.Plane(new THREE.Vector3(0,0,1),0),previa=null;
// Criação livre V1: seleção cancelável e aplicação transacional.
function cancelarMarcaLivre(){
    if(marcando)ctl.enabled=true;
    marca=[];marcando=false;invertido=false;$("marcar").className="";
}
function pararAnimacaoLivre(){
    if(typeof pararAnimacaoDobras==="function")pararAnimacaoDobras();
    else if(anim!==null){clearInterval(anim);anim=null;$("play").textContent="▶ Animar";}
}
function pontoLivre(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);}
function clonarLivre(x){
    if(Array.isArray(x))return x.map(clonarLivre);
    if(x&&typeof x==="object"){var o={};Object.keys(x).forEach(function(k){o[k]=clonarLivre(x[k]);});return o;}
    return x;
}
cv.addEventListener("click",function(e){
    if(!marcando)return;var b=cv.getBoundingClientRect();if(!(b.width>0&&b.height>0))return;
    var m=new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),v=new THREE.Vector3();
    ray.setFromCamera(m,cam);if(!ray.ray.intersectPlane(plano,v)||!pontoLivre([v.x,v.y]))return;
    var p=[v.x,v.y];
    if(marca.length===1&&Math.hypot(p[0]-marca[0][0],p[1]-marca[0][1])<=1e-8*Math.max(receita().w,receita().h)){
        $("aviso").textContent="Escolha um segundo ponto diferente.";return;
    }
    marca.push(p);$("aviso").textContent=marca.length===1?"Agora clique no segundo ponto.":"Dobra marcada. Escolha o lado e clique em Dobrar.";
    if(marca.length>=2){marcando=false;ctl.enabled=true;$("marcar").className="";}
});
$("marcar").onclick=function(){
    var cancelando=marcando;cancelarMarcaLivre();
    if(cancelando){$("aviso").textContent="Marcação cancelada.";return;}
    pararAnimacaoLivre();
    if(Number($("passoPct").value)!==100){$("aviso").textContent="Conclua o passo atual antes de marcar.";return;}
    marcando=true;ctl.enabled=false;this.className="ativo";ver("topo");$("aviso").textContent="Clique no primeiro ponto. Esc cancela.";
};
document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&(marcando||marca.length)){cancelarMarcaLivre();$("aviso").textContent="Marcação cancelada.";}
});
$("trocar").onclick=function(){
    if(marca.length!==2){$("aviso").textContent="Marque a linha primeiro.";return;}
    invertido=!invertido;$("aviso").textContent="Lado trocado.";
};
function moverPadrao(f,a,b){
    if(!pontoLivre(a)||!pontoLivre(b))return null;
    var d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(d[0],d[1]);
    if(!Number.isFinite(L)||L<=1e-8*Math.max(receita().w,receita().h))return null;
    d=[d[0]/L,d[1]/L];var A=0,B=0;
    f.forEach(function(x){var c=cortar(x.p,a,d);if(c[0])A+=area(c[0]);if(c[1])B+=area(c[1]);});
    var tol=1e-9*receita().w*receita().h;if(!(A>tol&&B>tol))return null;
    var todos=[];f.forEach(function(x){todos=todos.concat(x.p);});
    var eps=1e-8*Math.max(receita().w,receita().h),pos_=todos.filter(function(p){return lado(p,a,d)>eps;}),neg=todos.filter(function(p){return lado(p,a,d)<-eps;});
    if(!pos_.length||!neg.length)return null;
    var escolhido=A<=B?pos_:neg;if(invertido)escolhido=escolhido===pos_?neg:pos_;
    return escolhido.reduce(function(m,q){return Math.abs(lado(q,a,d))>Math.abs(lado(m,a,d))?q:m;},escolhido[0]).slice(0,2);
}
function validarEstadoLivre(f,esperada){
    if(!Array.isArray(f)||!f.length||!Number.isFinite(esperada)||esperada<=0)return false;
    var soma=0;
    for(var i=0;i<f.length;i++){var x=f[i];
        if(!x||!Number.isFinite(x.c)||!Array.isArray(x.p)||x.p.length<3||!x.p.every(function(v){return Array.isArray(v)&&v.length>=4&&v.every(Number.isFinite);}))return false;
        var a=MO.areaUV(x.p);if(!Number.isFinite(a)||a<=0)return false;soma+=a;
    }
    if(Math.abs(soma-esperada)>1e-7*esperada||!MO.camadasOk(f).ok)return false;
    var ps=MO.poligonos(f,GAP);
    return ps.length>0&&ps.every(function(p){return Array.isArray(p.pts)&&p.pts.length>=3&&p.pts.every(function(v){return Array.isArray(v)&&v.length>=3&&v.every(Number.isFinite);});});
}
$("fazer").onclick=function(){
    var aviso=$("aviso");
    if(marca.length!==2){aviso.textContent="Marque dois pontos primeiro.";return;}
    if(anim!==null||Number($("passoPct").value)!==100){aviso.textContent="Conclua o passo atual antes de dobrar.";return;}
    var r=receita(),tipo=$("tipo").value,cam=$("camadas").value;
    if((tipo!=="vale"&&tipo!=="montanha")||(cam!=="cima"&&cam!=="todas")){aviso.textContent="Tipo ou camada inválida.";return;}
    var candidato,novos;
    try{
        if(!Number.isInteger(passo)||passo<0||passo>r.passos.length||!estados[passo])throw new Error("Passo inválido.");
        var f=estados[passo],mv=moverPadrao(f,marca[0],marca[1]);
        if(!mv){aviso.textContent="Linha inválida ou não cruza o papel.";return;}
        var s={t:(tipo==="vale"?"Dobre em vale":"Dobre em montanha")+" na linha marcada"+(cam==="cima"?", só nas camadas de cima.":"."),p:marca[0].slice(),q:marca[1].slice(),mover:mv,tipo:tipo,camadas:cam};
        candidato={nome:RECEITAS.livre.nome,w:r.w,h:r.h,passos:clonarLivre(r.passos.slice(0,passo)),corParaBaixo:!!r.corParaBaixo};
        candidato.passos.push(s);
        novos=MO.estados(candidato,GAP);
        if(s._semLugar||!validarEstadoLivre(novos[novos.length-1],r.w*r.h))throw new Error("O motor rejeitou a geometria ou as camadas.");
        var assinatura=function(fs){return JSON.stringify(fs.map(function(x){return [x.p,x.c,x.virada];}));};
        if(assinatura(novos[novos.length-1])===assinatura(f))throw new Error("A operação não modificou o papel.");
    }catch(e){aviso.textContent="Dobra não aplicada: "+(e&&e.message?e.message:"geometria inválida");return;}
    if(atual==="livre"&&passo<r.passos.length&&!window.confirm("Criar uma dobra a partir desta etapa e substituir os passos posteriores?")){aviso.textContent="Edição cancelada. Histórico preservado.";return;}
    RECEITAS.livre=candidato;atual="livre";$("receita").value="livre";estados=novos;
    cancelarMarcaLivre();lista();ir(candidato.passos.length);
    aviso.textContent=camadas(estados[passo])+" camadas no ponto mais grosso.";
};
$("desfaz").onclick=function(){cancelarMarcaLivre();pararAnimacaoLivre();if(RECEITAS.livre.passos.length&&atual==="livre"){RECEITAS.livre.passos.pop();calcular();lista();ir(RECEITAS.livre.passos.length);}};
$("limpar").onclick=function(){cancelarMarcaLivre();pararAnimacaoLivre();RECEITAS.livre.passos=[];RECEITAS.livre.w=RECEITAS.livre.h=1;delete RECEITAS.livre.corParaBaixo;$("receita").value="livre";escolher("livre");};
Array.prototype.forEach.call(document.querySelectorAll("#visoes button"),function(b){b.onclick=function(){ver(b.getAttribute("data-v"));};});
// --- manual em cartões
function desenhar2D(c,faces,s){var r=receita(),e=170/Math.max(r.w,r.h),o=[(c.width-r.w*e)/2,(c.height+r.h*e)/2],g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);var P=function(v){return [o[0]+v[0]*e,o[1]-v[1]*e];};
    faces.slice().sort(function(a,b){return a.c-b.c;}).forEach(function(f){g.beginPath();f.p.forEach(function(v,i){var q=P(v);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();g.fillStyle=f.virada?"#f7f4ee":"#60a5fa";g.fill();g.strokeStyle="#33414f";g.lineWidth=1;g.stroke();});
    if(s&&(s.leva||s.p)){var l=resolver(s),L=Math.hypot(l.d[0],l.d[1]),a=[l.a[0]-l.d[0]/L*2,l.a[1]-l.d[1]/L*2],b=[l.a[0]+l.d[0]/L*2,l.a[1]+l.d[1]/L*2],q=P(a),w=P(b);
        g.save();g.beginPath();g.rect(0,0,c.width,c.height);g.clip();g.setLineDash(s.tipo==="montanha"?[8,3,2,3]:[7,4]);g.strokeStyle="#0b6e99";g.lineWidth=2;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(w[0],w[1]);g.stroke();g.setLineDash([]);
        var de=l.mover,para=refletir(de,l.a,l.d),p1=P(de),p2=P(para),mx=(p1[0]+p2[0])/2+(p2[1]-p1[1])*.25,my=(p1[1]+p2[1])/2-(p2[0]-p1[0])*.25;
        g.strokeStyle="#c2410c";g.beginPath();g.moveTo(p1[0],p1[1]);g.quadraticCurveTo(mx,my,p2[0],p2[1]);g.stroke();var an=Math.atan2(p2[1]-my,p2[0]-mx);g.fillStyle="#c2410c";g.beginPath();g.moveTo(p2[0],p2[1]);g.lineTo(p2[0]-10*Math.cos(an-.4),p2[1]-10*Math.sin(an-.4));g.lineTo(p2[0]-10*Math.cos(an+.4),p2[1]-10*Math.sin(an+.4));g.fill();g.restore();}
}
function manual(){var r=receita(),d=$("cartoes");$("manTit").textContent="Manual: "+r.nome;d.innerHTML="";
    r.passos.forEach(function(s,i){var k=document.createElement("div");k.className="cartao";k.innerHTML="<b>Passo "+(i+1)+"</b>";var c=document.createElement("canvas");c.width=240;c.height=220;k.appendChild(c);var p=document.createElement("p");p.textContent=s.t+(s.tipo==="montanha"?" (dobra para trás)":"");k.appendChild(p);d.appendChild(k);desenhar2D(c,estados[i],s);});
    var k=document.createElement("div");k.className="cartao";k.innerHTML="<b>Pronto</b>";var c=document.createElement("canvas");c.width=240;c.height=220;k.appendChild(c);d.appendChild(k);desenhar2D(c,estados[estados.length-1]);}
$("manImp").onclick=function(){window.print();};
// --- modulares: cada módulo cobre uma aresta do sólido com dois flancos de pirâmide
var CORES=[0xd9480f,0x176b87,0xe0a800,0x2f9e44,0x7048e8];
var SOL={tetra:function(){var a=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];return {v:a,f:[[0,1,2],[0,3,1],[0,2,3],[1,3,2]]};},
 octa:function(){return {v:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]};},
 icosa:function(){var p=(1+Math.sqrt(5))/2,v=[[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]];
   return {v:v,f:[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]};}};
// mais sólidos para os modulares (Claude, 08/11): cada aresta = 1 módulo Sonobe, cada triângulo ganha uma pirâmide.
// bipirâmides (9 e 15 módulos), cubo e dodecaedro "kis" (36 e 90 módulos: a clássica bola de 90 Sonobe) e geodésicas (120 e 270 módulos).
(function(){var N=function(a){var l=Math.hypot(a[0],a[1],a[2]);return [a[0]/l,a[1]/l,a[2]/l];},M=function(a,k){return [a[0]*k,a[1]*k,a[2]*k];};
    function ciclo(V,fs,centro){var c=V[centro]||centro,n=N(c),u=N(Math.abs(n[0])<.9?[0,n[2],-n[1]]:[n[2],0,-n[0]]),w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];return fs.slice().sort(function(a,b){var A=a.c,B=b.c;return Math.atan2(A[0]*w[0]+A[1]*w[1]+A[2]*w[2],A[0]*u[0]+A[1]*u[1]+A[2]*u[2])-Math.atan2(B[0]*w[0]+B[1]*w[1]+B[2]*w[2],B[0]*u[0]+B[1]*u[1]+B[2]*u[2]);});}
    function dodeca(){var I=SOL.icosa(),C=I.f.map(function(f){return N([0,1,2].map(function(k){return (I.v[f[0]][k]+I.v[f[1]][k]+I.v[f[2]][k])/3;}));}),F=I.v.map(function(v,i){var em=[];I.f.forEach(function(f,j){if(f.indexOf(i)>=0)em.push({j:j,c:C[j]});});return ciclo(I.v,em,i).map(function(x){return x.j;});});return {v:C,f:F};}
    function kis(P,alt){var V=P.v.map(function(v){return N(v);}),T=[];P.f.forEach(function(f){var c=[0,0,0];f.forEach(function(i){c=[c[0]+V[i][0],c[1]+V[i][1],c[2]+V[i][2]];});var k=V.length;V.push(M(N(c),alt));for(var e=0;e<f.length;e++)T.push([f[e],f[(e+1)%f.length],k]);});return {v:V,f:T};}
    function geod(n){var I=SOL.icosa(),V=[],idx={},T=[];function pt(p){var q=N(p),k=q.map(function(x){return x.toFixed(5);}).join();if(idx[k]==null){idx[k]=V.length;V.push(q);}return idx[k];}
        I.f.forEach(function(f){var A=I.v[f[0]],B=I.v[f[1]],C=I.v[f[2]],P=function(i,j){var a=(n-i-j)/n,b=i/n,c=j/n;return pt([A[0]*a+B[0]*b+C[0]*c,A[1]*a+B[1]*b+C[1]*c,A[2]*a+B[2]*b+C[2]*c]);};
            for(var i=0;i<n;i++)for(var j=0;j<n-i;j++){T.push([P(i,j),P(i+1,j),P(i,j+1)]);if(i+j<n-1)T.push([P(i+1,j),P(i+1,j+1),P(i,j+1)]);}});return {v:V,f:T};}
    function bipir(n){var V=[[0,0,1.25],[0,0,-1.25]],T=[];for(var i=0;i<n;i++){var a=2*Math.PI*i/n;V.push([Math.cos(a),Math.sin(a),0]);}for(i=0;i<n;i++){var p=2+i,q=2+(i+1)%n;T.push([0,p,q],[1,q,p]);}return {v:V,f:T};}
    var cubo={v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],f:[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]};
    SOL.bipir3=function(){return bipir(3);};SOL.bipir5=function(){return bipir(5);};SOL.kiscubo=function(){return kis(cubo,1.15);};SOL.sonobe90=function(){return kis(dodeca(),1.08);};SOL.geo120=function(){return geod(2);};SOL.geo270=function(){return geod(3);};SOL.bipir6=function(){return bipir(6);};SOL.geo480=function(){return geod(4);};
    // 07/12 (doug: "os outros são origamis modulares"): policubos (os que estavam nas máscaras) feitos de cubos estrelados de Sonobe.
    // Cada quadrado de fora vira 4 triângulos (kis) e cada triângulo ganha a pirâmide do Sonobe; a normal de cada face vai em s.nf
    // porque a forma não é convexa (a direção do centro não serve de "para fora").
    function policubo(cel){var tem={},V=[],idx={},T=[],NF=[],D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],cx=[0,0,0];cel.forEach(function(c){tem[c.join()]=1;cx=[cx[0]+c[0]/cel.length,cx[1]+c[1]/cel.length,cx[2]+c[2]/cel.length];});
        var cr=function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];},pt=function(p){var k=p.map(function(x){return x.toFixed(4);}).join();if(idx[k]==null){idx[k]=V.length;V.push(p);}return idx[k];};
        cel.forEach(function(c){D.forEach(function(d){if(tem[[c[0]+d[0],c[1]+d[1],c[2]+d[2]].join()])return;var u=d[0]?[0,1,0]:[1,0,0],v=cr(d,u),fc=[c[0]+d[0]*.5,c[1]+d[1]*.5,c[2]+d[2]*.5],
            q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(s){return pt([fc[0]+(s[0]*u[0]+s[1]*v[0])*.5,fc[1]+(s[0]*u[1]+s[1]*v[1])*.5,fc[2]+(s[0]*u[2]+s[1]*v[2])*.5]);}),ap=pt([fc[0]+d[0]*.12,fc[1]+d[1]*.12,fc[2]+d[2]*.12]);
            for(var e=0;e<4;e++){T.push([q[e],q[(e+1)%4],ap]);var A=V[q[e]],B=V[q[(e+1)%4]],C=V[ap],n=cr([B[0]-A[0],B[1]-A[1],B[2]-A[2]],[C[0]-A[0],C[1]-A[1],C[2]-A[2]]),l=Math.hypot(n[0],n[1],n[2])||1;NF.push([n[0]/l,n[1]/l,n[2]/l]);}});});
        var R=0;V=V.map(function(p){var q=[p[0]-cx[0],p[1]-cx[1],p[2]-cx[2]];R=Math.max(R,Math.hypot(q[0],q[1],q[2]));return q;});var k=1.4/(R||1);return {v:V.map(function(p){return [p[0]*k,p[1]*k,p[2]*k];}),f:T,nf:NF};}
    SOL.pc_cruz=function(){return policubo([[1,1,1],[0,1,1],[2,1,1],[1,0,1],[1,2,1],[1,1,0],[1,1,2]]);};SOL.pc_L=function(){return policubo([[0,0,0],[1,0,0],[2,0,0],[0,1,0],[0,2,0]]);};
    SOL.pc_zigue=function(){return policubo([[0,0,0],[1,0,0],[1,1,0],[1,1,1],[2,1,1],[2,2,1]]);};SOL.pc_quadro=function(){return policubo([[0,0,0],[1,0,0],[2,0,0],[0,1,0],[2,1,0],[0,2,0],[1,2,0],[2,2,0]]);};
    SOL.pc_escada=function(){return policubo([[0,0,0],[1,0,0],[2,0,0],[1,1,0],[2,1,0],[2,2,0],[0,0,1],[1,0,1],[2,0,1],[1,1,1],[2,1,1],[2,2,1]]);};
    // módulos de tábua ("plank", do livro Modular Origami Polyhedra de Simon, Arnstein e Gurkewitz, no disco D): um módulo por aresta,
    // cada um é uma faixa dobrada ao meio na aresta, e as faces ficam vazadas (moldura). Ângulo do módulo = ângulo da face (60°, 90° ou 108°).
    function tabua(P){P.tipo="tabua";return P;}
    function cubocta(){var V=[],F=[];[[1,1,0],[1,-1,0],[-1,1,0],[-1,-1,0],[1,0,1],[1,0,-1],[-1,0,1],[-1,0,-1],[0,1,1],[0,1,-1],[0,-1,1],[0,-1,-1]].forEach(function(v){V.push(N(v));});
        function perto(i,j){return Math.abs(Math.hypot(V[i][0]-V[j][0],V[i][1]-V[j][1],V[i][2]-V[j][2])-Math.SQRT1_2*Math.SQRT2*1)<.05;}
        var d0=1e9;for(var i=1;i<12;i++)d0=Math.min(d0,Math.hypot(V[0][0]-V[i][0],V[0][1]-V[i][1],V[0][2]-V[i][2]));
        // faces: 8 triângulos e 6 quadrados, achadas pelos ciclos de vizinhos
        var viz=V.map(function(v,i){return V.map(function(w,j){return j;}).filter(function(j){return j!==i&&Math.abs(Math.hypot(v[0]-V[j][0],v[1]-V[j][1],v[2]-V[j][2])-d0)<1e-6;});}),vist={};
        [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(function(n){var f=V.map(function(v,i){return i;}).filter(function(i){return V[i][0]*n[0]+V[i][1]*n[1]+V[i][2]*n[2]>.6;});F.push(ciclo(V,f.map(function(i){return {j:i,c:V[i]};}),n).map(function(x){return x.j;}));});
        [[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]].forEach(function(n){var nn=N(n),f=V.map(function(v,i){return i;}).filter(function(i){return V[i][0]*nn[0]+V[i][1]*nn[1]+V[i][2]*nn[2]>.75;});F.push(ciclo(V,f.map(function(i){return {j:i,c:V[i]};}),nn).map(function(x){return x.j;}));});
        return {v:V,f:F};}
    SOL.tabua_tetra=function(){return tabua(SOL.tetra());};SOL.tabua_octa=function(){return tabua(SOL.octa());};SOL.tabua_icosa=function(){return tabua(SOL.icosa());};
    SOL.tabua_bipir5=function(){return tabua(bipir(5));};SOL.tabua_cubocta=function(){return tabua(cubocta());};SOL.tabua_dodeca=function(){return tabua(dodeca());};
    SOL.tabua_cubo=function(){return tabua({v:cubo.v.map(N),f:cubo.f});};})();
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function cruz(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function nrm(a){var l=Math.hypot(a[0],a[1],a[2]);return [a[0]/l,a[1]/l,a[2]/l];}
var modDados=null,modTimer=null;
function modMontar(soDesenho){soDesenho=soDesenho===true;var sv=$("solido").value;
    if(window.encaixe&&/^enc_/.test(sv)){modDados=window.encaixe.montar(sv,soDesenho);if(!soDesenho){cam.position.set(2.5,-3.5,2.5);ctl.target.set(0,0,0);ctl.update();modVer();}else modDesenhar(modDados.mods.length,1);return;} // peças de encaixe (fendas), js/encaixe.js
    var s=SOL[sv](),arestas={},ap=[];
    var ac=Math.hypot.apply(0,sub(s.v[s.f[0][0]],s.v[s.f[0][1]]));
    s.f.forEach(function(f,i){var c=[0,1,2].map(function(k){var t=0;f.forEach(function(q){t+=s.v[q][k];});return t/f.length;}),n=s.nf?s.nf[i]:nrm(c),h=s.tipo==="tabua"?0:ac/Math.sqrt(6);ap.push([c[0]+n[0]*h,c[1]+n[1]*h,c[2]+n[2]*h]);
        f.forEach(function(_,e){var a=f[e],b=f[(e+1)%f.length],k=Math.min(a,b)+"-"+Math.max(a,b);(arestas[k]=arestas[k]||{a:a,b:b,fs:[]}).fs.push(i);});});
    modDados={s:s,ap:ap,mods:Object.keys(arestas).map(function(k){return arestas[k];})};ordenarSonobe(modDados);
    var n=modDados.mods.length;$("modSl").max=n;$("modSl").value=soDesenho?n:Math.min(1,n); /* 06/12 (doug): abre no 1º módulo, não pronto */
    var ol=$("modLista");ol.innerHTML="";modDados.mods.forEach(function(m,i){var li=document.createElement("li");var viz=[];modDados.mods.slice(0,i).forEach(function(o,j){if(o.fs.some(function(x){return m.fs.indexOf(x)>=0;}))viz.push(j+1);});
        li.textContent=modDados.con?textoModulo(modDados,i):(i?("Peça "+(i+1)+": a ponta dela entra na bolsa da peça "+(viz.length?viz[viz.length-1]:i)+" até encostar no fim da dobra."):"Peça 1: comece com ela na mão, bolsa para cima.");li.onclick=function(){$("modSl").value=i+1;modVer();};ol.appendChild(li);});
    if(soDesenho){modDesenhar(n,1);return;}
    api({op:"modular",faces:s.f.length,arestas:n,vertices:s.v.length,regra:"por_aresta",lado_folha_mm:+$("modL").value,gramatura:+$("modG").value}).then(function(r){if($("solido").value!==sv)return; /* resposta atrasada de outro sólido (ex.: trocou para o encaixe) */$("modBom").innerHTML="<b>"+r.modulos+" módulos</b> = "+r.folhas+" folhas<br>"+r.massa_total_g+" g de papel · "+r.area_papel_m2+" m²<br>Cada módulo tem duas pontas, uma em cada pirâmide vizinha.";}).catch(function(e){$("modBom").textContent=e.message;});
    cam.position.set(2.5,-3.5,2.5);ctl.target.set(0,0,0);ctl.update();modVer();}
// 06/12 (doug + especificação do GPT para o Sonobe): a montagem segue as PIRÂMIDES (a 1ª fecha com 3 módulos, as vizinhas usam
// módulos já colocados) e cada encaixe é uma ABA de um módulo entrando no BOLSO de outro, na mesma pirâmide, em ciclo:
// na face (v0,v1,v2,...) a aba do módulo da aresta v0-v1 entra no bolso do módulo da aresta v1-v2. Octaedro estrelado: 12 módulos,
// 8 pirâmides, 24 abas em 24 bolsos.
function ordenarSonobe(d){var s=d.s;if(!s||!s.f||s.tipo==="tabua"){d.con=null;return;}var K=function(a,b){return Math.min(a,b)+"-"+Math.max(a,b);},mapa={};d.mods.forEach(function(m){mapa[K(m.a,m.b)]=m;});
    var ord=[],usado={},fila=[0],vist={0:1},pir={},np=0;
    while(fila.length){var f=fila.shift();pir[f]=++np;var cy=s.f[f];cy.forEach(function(v,k){var w=cy[(k+1)%cy.length],kk=K(v,w),m=mapa[kk];if(!m)return;if(!usado[kk]){usado[kk]=1;ord.push(m);}m.fs.forEach(function(g){if(!vist[g]){vist[g]=1;fila.push(g);}});});}
    d.mods.forEach(function(m){if(!usado[K(m.a,m.b)])ord.push(m);});s.f.forEach(function(_,f){if(!pir[f])pir[f]=++np;});d.mods=ord;d.pir=pir;
    var idx={};ord.forEach(function(m,i){idx[K(m.a,m.b)]=i;});d.con=[];
    s.f.forEach(function(cy,f){var L=cy.length;cy.forEach(function(v,k){var w=cy[(k+1)%L],x=cy[(k+2)%L],de=idx[K(v,w)],pa=idx[K(w,x)];if(de==null||pa==null)return;d.con.push({f:f,de:de,para:pa,s:w,outro:x});});});}
function modProgresso(k){var d=modDados;if(!d||!d.con)return null;var ab=d.con.filter(function(c){return c.de<k&&c.para<k;}).length,pf={};d.con.forEach(function(c){pf[c.f]=pf[c.f]||[];pf[c.f].push(c);});
    var pir=Object.keys(pf).filter(function(f){return pf[f].every(function(c){return c.de<k&&c.para<k;});}).length;return {mods:k,n:d.mods.length,abas:ab,abasT:d.con.length,pir:pir,pirT:Object.keys(pf).length};}
function textoModulo(d,i){var c=d.con,ps=[];if(!i)return "Módulo 1: segure com os dois bolsos virados para cima; as duas abas (pontas) ficam livres, uma para cada pirâmide.";
    c.forEach(function(x){if(x.de===i&&x.para<i)ps.push("a aba dele entra no bolso do módulo "+(x.para+1)+" (pirâmide "+d.pir[x.f]+")");else if(x.para===i&&x.de<i)ps.push("a aba do módulo "+(x.de+1)+" entra no bolso dele (pirâmide "+d.pir[x.f]+")");});
    var fecha=[],pf={};c.forEach(function(x){(pf[x.f]=pf[x.f]||[]).push(x);});Object.keys(pf).forEach(function(f){var mx=-1,ok=true;pf[f].forEach(function(x){mx=Math.max(mx,x.de,x.para);});if(mx===i)fecha.push(d.pir[f]);});
    return "Módulo "+(i+1)+": "+(ps.length?ps.join("; e "):"encoste no módulo anterior")+" até a ponta tocar o fundo do bolso."+(fecha.length?" Completa as conexões previstas da pirâmide "+fecha.join(" e a ")+".":"")+(ps.length>1?" Sequência de inserção física simultânea ainda não validada.":"");}
var RAIOX=false;
function vizinho(n){var d=modDados,m=d.mods[n-1],v=-1;if(!m||d.enc)return -1; /* troca rápida de sólido: o controle ainda tinha o número de peças do anterior */for(var j=n-2;j>=0;j--){if(d.mods[j].fs.some(function(x){return m.fs.indexOf(x)>=0;})){v=j;break;}}return v;}
function modPeca(m,cor,desl,op){var d=modDados,p=[],ln=[];if(d.s.tipo==="tabua"){m.fs.forEach(function(f){var a=d.s.v[m.a],b=d.s.v[m.b],c=d.ap[f],t=.3,a2=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t],b2=[b[0]+(c[0]-b[0])*t,b[1]+(c[1]-b[1])*t,b[2]+(c[2]-b[2])*t],D=function(q){return [q[0]+desl[0],q[1]+desl[1],q[2]+desl[2]];};
        [a,b,b2,a,b2,a2,b,a,b2,b2,a,a2].forEach(function(q){q=D(q);p.push(q[0],q[1],q[2]);});[[a,b],[b,b2],[b2,a2],[a2,a]].forEach(function(e){var x=D(e[0]),y=D(e[1]);ln.push(x[0],x[1],x[2],y[0],y[1],y[2]);});});grupo.add(malha(p,cor,THREE.DoubleSide));grupo.add(linhas(ln));return;}
    m.fs.forEach(function(f){var a=d.s.v[m.a],b=d.s.v[m.b],c=d.ap[f];[a,b,c,b,a,c].forEach(function(q){p.push(q[0]+desl[0],q[1]+desl[1],q[2]+desl[2]);});[a,b,c].forEach(function(q,k,l){var w=l[(k+1)%3];ln.push(q[0]+desl[0],q[1]+desl[1],q[2]+desl[2],w[0]+desl[0],w[1]+desl[1],w[2]+desl[2]);});});var mm=malha(p,cor,THREE.FrontSide);
    if(RAIOX){mm.material=mm.material.clone();mm.material.transparent=true;mm.material.opacity=.32;mm.material.depthWrite=false;}grupo.add(mm);grupo.add(linhas(ln));
    // 06/12: as ABAS do módulo (meia face da pirâmide, por baixo da face do vizinho, um pouco para dentro) e, no encaixe, o BOLSO em azul
    if(d.con&&op){d.con.forEach(function(x){var V=d.s.v,c=d.ap[x.f],sv=V[x.s],o=V[x.outro],mid=[(sv[0]+o[0])/2,(sv[1]+o[1])/2,(sv[2]+o[2])/2],cen=[(c[0]+sv[0]+mid[0])/3,(c[1]+sv[1]+mid[1])/3,(c[2]+sv[2]+mid[2])/3],nn=nrm(cen),
        tri=function(e,dd){var q=[];[c,sv,mid].forEach(function(r){q.push(r[0]+dd[0]+nn[0]*e,r[1]+dd[1]+nn[1]*e,r[2]+dd[2]*1+nn[2]*e);});return q;};
        if(x.de===op.i){var t=malha(tri(-.018,desl),op.realce?0xfacc15:cor,THREE.DoubleSide);if(op.realce||RAIOX){t.material=t.material.clone();t.material.transparent=true;t.material.opacity=op.realce?(op.pulso||.95):.85;}grupo.add(t);
            var l2=[];[c,sv,mid].forEach(function(r,k,l){var w=l[(k+1)%3];l2.push(r[0]+desl[0]-nn[0]*.018,r[1]+desl[1]-nn[1]*.018,r[2]+desl[2]-nn[2]*.018,w[0]+desl[0]-nn[0]*.018,w[1]+desl[1]-nn[1]*.018,w[2]+desl[2]-nn[2]*.018);});grupo.add(linhas(l2));}
        if(op.bolso&&x.para===op.i&&x.de===op.bolso.de){var bm=malha(tri(.012,desl),0x3b82f6,THREE.DoubleSide);bm.material=bm.material.clone();bm.material.transparent=true;bm.material.opacity=.55;bm.material.depthWrite=false;grupo.add(bm);}});}}
// 07/12 (doug + beta tester: "a dobra não mostra onde vai enfiar na aba, elas só se conectam"): o módulo novo chega em duas fases.
// 1ª (até 35%): aproxima de fora, já alinhado. 2ª: a ABA desliza no plano da face e entra no BOLSO pela boca (linha vermelha),
// seguindo a seta laranja; a aba pisca em amarelo e o bolso fica azul transparente. No fim a aba some dentro do bolso.
function suave(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function modConexoes(n){var d=modDados;if(!d||!d.con||n<2)return [];var i=n-1;return d.con.filter(x=>(x.de===i&&x.para<i)||(x.para===i&&x.de<i));}
function modInsercao(n,pc){var d=modDados;if(!d||!d.con||n<2)return null;var i=n-1;pc=pc||modConexoes(n)[0];if(!pc)return null;var sg=pc.de===i?1:-1;
    var V=d.s.v,c=d.ap[pc.f],s=V[pc.s],o=V[pc.outro],M=function(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];},mso=M(s,o),mcs=M(c,s),v=sub(mso,mcs),
        L=Math.hypot(v[0],v[1],v[2])*.85,nn=nrm(cruz(sub(s,c),sub(o,c))),cen=[(c[0]+s[0]+mso[0])/3,(c[1]+s[1]+mso[1])/3,(c[2]+s[2]+mso[2])/3];
    if(nn[0]*cen[0]+nn[1]*cen[1]+nn[2]*cen[2]<0)nn=[-nn[0],-nn[1],-nn[2]];return {pc:pc,sg:sg,din:nrm(v),L:L,nn:nn,c:c,s:s,mso:mso,mcs:mcs,cen:cen};}
function faixa3d(P,Q,nn,larg,cor,op){var ax=sub(Q,P),sd=nrm(cruz(nn,ax)),h=larg/2,A=[P[0]+sd[0]*h,P[1]+sd[1]*h,P[2]+sd[2]*h],B=[P[0]-sd[0]*h,P[1]-sd[1]*h,P[2]-sd[2]*h],C=[Q[0]-sd[0]*h,Q[1]-sd[1]*h,Q[2]-sd[2]*h],D=[Q[0]+sd[0]*h,Q[1]+sd[1]*h,Q[2]+sd[2]*h],p=[];
    [A,B,C,A,C,D].forEach(function(q){p.push(q[0],q[1],q[2]);});var m=malha(p,cor,THREE.DoubleSide);m.material=m.material.clone();m.material.transparent=true;m.material.opacity=op||1;m.material.depthTest=false;m.renderOrder=9;grupo.add(m);}
function seta3d(P,Q,nn,cor){var ax=sub(Q,P),l=Math.hypot(ax[0],ax[1],ax[2]),dd=[ax[0]/l,ax[1]/l,ax[2]/l],k=Math.min(.16,l*.4),B=[Q[0]-dd[0]*k,Q[1]-dd[1]*k,Q[2]-dd[2]*k],sd=nrm(cruz(nn,dd)),w=k*.55,p=[];
    faixa3d(P,B,nn,.04,cor,1);[[B[0]+sd[0]*w,B[1]+sd[1]*w,B[2]+sd[2]*w],[B[0]-sd[0]*w,B[1]-sd[1]*w,B[2]-sd[2]*w],Q].forEach(function(q){p.push(q[0],q[1],q[2]);});
    var m=malha(p,cor,THREE.DoubleSide);m.material=m.material.clone();m.material.transparent=true;m.material.opacity=1;m.material.depthTest=false;m.renderOrder=10;grupo.add(m);}
var MOD_MINI=false,BOLSO_PULSO=.6;
// 07/12 (doug): escrever no 3D a palavra ABA na superfície onde a ponta entra (piscando) e o texto "enfiando dentro da aba" na seta.
// A aba é a bolsa de papel do módulo que recebe; a ponta é a parte do módulo novo que entra nela.
var ROT3D={};function rotulo3d(txt,pos,cor,larg){var k=txt+"|"+cor,t=ROT3D[k];if(!t){var c=document.createElement("canvas"),g=c.getContext("2d");g.font="bold 44px Segoe UI, sans-serif";var w=Math.ceil(g.measureText(txt).width)+36;c.width=w;c.height=70;g.font="bold 44px Segoe UI, sans-serif";
        g.fillStyle="rgba(255,255,255,.92)";g.strokeStyle=cor;g.lineWidth=6;var r=16;g.beginPath();g.moveTo(r,3);g.lineTo(w-r,3);g.quadraticCurveTo(w-3,3,w-3,r);g.lineTo(w-3,67-r);g.quadraticCurveTo(w-3,67,w-r,67);g.lineTo(r,67);g.quadraticCurveTo(3,67,3,67-r);g.lineTo(3,r);g.quadraticCurveTo(3,3,r,3);g.closePath();g.fill();g.stroke();
        g.fillStyle=cor;g.textBaseline="middle";g.fillText(txt,18,37);t=ROT3D[k]={tex:new THREE.CanvasTexture(c),ar:w/70};}
    var m=new THREE.SpriteMaterial({map:t.tex,depthTest:false,transparent:true}),s=new THREE.Sprite(m),L=larg||.42;s.scale.set(L,L/t.ar,1);s.position.set(pos[0],pos[1],pos[2]);s.renderOrder=12;grupo.add(s);return s;}
function modDesenhar(n,u){var d=modDados;if(d&&d.enc){window.encaixe.desenhar(n,u);return;}limparGrupo();BOLSO_PULSO=u<1?.3+.55*Math.abs(Math.sin(u*Math.PI*6)):.6;var viz=n?vizinho(n):-1,I=!MOD_MINI&&u<1?modInsercao(n):null,deslNovo=[0,0,0],w=1;
    d.mods.slice(0,n).forEach(function(m,i){var cor=CORES[i%CORES.length],deslo=[0,0,0];if(i===viz)cor=0xffffff;
        if(EXPLODE){var md=nrm([0,1,2].map(function(k){return (d.s.v[m.a][k]+d.s.v[m.b][k])/2;}));deslo=[md[0]*EXPLODE,md[1]*EXPLODE,md[2]*EXPLODE];}
        if(i===n-1&&u<1){var mm=nrm([0,1,2].map(function(k){return (d.s.v[m.a][k]+d.s.v[m.b][k])/2;}));
            if(I){var a=suave(u/.35);w=suave((u-.35)/.65);var R=.9*(1-a),T=-I.sg*I.L*(1-w);deslo=[mm[0]*R+I.din[0]*T,mm[1]*R+I.din[1]*T,mm[2]*R+I.din[2]*T];}
            else if(viz>=0){var f=m.fs.filter(function(x){return d.mods[viz].fs.indexOf(x)>=0;})[0],c=d.ap[f],mid=[0,1,2].map(function(k){return (d.s.v[m.a][k]+d.s.v[m.b][k])/2;}),dir=nrm(sub(mid,c)),k=(1-u)*1.1;deslo=[dir[0]*k,dir[1]*k,dir[2]*k];}
            else{var k1=(1-suave(u))*.9;deslo=[mm[0]*k1,mm[1]*k1,mm[2]*k1];}deslNovo=deslo;}
        var novo=i===n-1&&!MOD_MINI&&n>0;modPeca(m,cor,deslo,d.con?{i:i,n:n,realce:novo,pulso:u<1?.55+.4*Math.abs(Math.sin(u*Math.PI*5)):.95,tudo:n>=d.mods.length}:null);
        // no encaixe: o bolso de quem recebe a aba do módulo novo fica azul; a aba de quem entra no bolso do novo fica amarela
        if(novo&&d.con)d.con.forEach(function(x){if(x.de===n-1&&x.para<n-1)modBolso(x,0x3b82f6);if(x.para===n-1&&x.de<n-1){modBolso(x,0x3b82f6,deslo);modBolso(x,0xfacc15);}});});
    if(I&&w<1){var conexoes=modConexoes(n);conexoes.forEach(function(pc,ci){var I=modInsercao(n,pc);var D=I.sg>0?[0,0,0]:deslNovo,lev=function(q,e){return [q[0]+D[0]+I.nn[0]*e,q[1]+D[1]+I.nn[1]*e,q[2]+D[2]+I.nn[2]*e];};
        faixa3d(lev(I.c,.025),lev(I.s,.025),I.nn,.045,0xdc2626,.95); /* a boca do bolso: por aqui a aba entra */
        var M0=[(I.c[0]+I.s[0])/2,(I.c[1]+I.s[1])/2,(I.c[2]+I.s[2])/2],ini=[M0[0]-I.din[0]*I.L*.75,M0[1]-I.din[1]*I.L*.75,M0[2]-I.din[2]*I.L*.75],fim=[M0[0]+I.din[0]*I.L*.6,M0[1]+I.din[1]*I.L*.6,M0[2]+I.din[2]*I.L*.6];
        seta3d(lev(ini,.05),lev(fim,.05),I.nn,0xf97316);
        var ab=lev(I.cen,.16),pz=I.sg>0?deslNovo:[0,0,0];rotulo3d("ABA",ab,"#1d4ed8",.34).material.opacity=.45+.55*Math.abs(Math.sin(u*Math.PI*6)); /* a superfície da aba (bolsa) pisca com o nome */
        rotulo3d("Encaixe "+(ci+1)+"/"+conexoes.length,lev(ini,.22),"#c2410c",.65);});if(conexoes.length>1)rotulo3d("Multiencaixe: trajetória não validada",[0,2.2,0],"#b45309",1.5);}}
function modBolso(x,cor,desl){var d=modDados,V=d.s.v,c=d.ap[x.f],sv=V[x.s],o=V[x.outro],mid=[(sv[0]+o[0])/2,(sv[1]+o[1])/2,(sv[2]+o[2])/2],cen=[(c[0]+sv[0]+mid[0])/3,(c[1]+sv[1]+mid[1])/3,(c[2]+sv[2]+mid[2])/3],nn=nrm(cen),e=cor===0x3b82f6?.014:-.018,D=desl&&cor===0x3b82f6?desl:[0,0,0],p=[];
    [c,sv,mid].forEach(function(r){p.push(r[0]+D[0]+nn[0]*e,r[1]+D[1]+nn[1]*e,r[2]+D[2]+nn[2]*e);});var bm=malha(p,cor,THREE.DoubleSide);bm.material=bm.material.clone();bm.material.transparent=true;bm.material.opacity=cor===0x3b82f6?BOLSO_PULSO:.6;bm.material.depthWrite=false;grupo.add(bm);}
function miniModular(n,cb){var sw=[cam.position.clone(),ctl.target.clone()],g0=grupo.children.slice();g0.forEach(function(c){grupo.remove(c);});rend.setSize(240,180,false);cam.aspect=4/3;cam.updateProjectionMatrix();var r=null;
    try{if(!modDados)modMontar(true);MOD_MINI=true;modDesenhar(n,1);cam.position.set(2.5,-3.5,2.5);cam.lookAt(new THREE.Vector3(0,0,0));cam.updateMatrixWorld();rend.render(cena,cam);r=cv.toDataURL("image/png");}finally{MOD_MINI=false;limparGrupo();g0.forEach(function(c){grupo.add(c);});cam.position.copy(sw[0]);ctl.target.copy(sw[1]);tamanho();}cb(r);}
function modDetalhe(n,u){if(modDados&&modDados.enc){window.encaixe.detalhe(n,u);return;}var c=$("modDet"),g=c.getContext("2d"),W=c.width,H=c.height;g.clearRect(0,0,W,H);g.fillStyle="#f8fafc";g.fillRect(0,0,W,H);
    var par=function(x,y,cor,rot,nome){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(-70,18);g.lineTo(-20,-22);g.lineTo(70,-22);g.lineTo(20,18);g.closePath();g.fillStyle=cor;g.fill();g.strokeStyle="#1f2933";g.stroke();g.setLineDash([4,3]);g.beginPath();g.moveTo(-20,-22);g.lineTo(20,18);g.stroke();g.setLineDash([]);g.restore();g.fillStyle="#1f2933";g.font="11px Segoe UI";g.fillText(nome,x-22,y+40);};
    var cor=function(i){return "#"+("000000"+CORES[i%CORES.length].toString(16)).slice(-6);},viz=n?vizinho(n):-1;
    if(viz<0){g.fillStyle="#1f2933";g.font="13px Segoe UI";g.fillText("Primeira peça: segure com a bolsa virada para cima.",12,H/2);return;}
    par(90,95,"#ffffff",0,"Peça "+(viz+1));var bx=108,by=78;g.strokeStyle="#dc2626";g.lineWidth=3;g.beginPath();g.moveTo(bx-14,by-4);g.lineTo(bx+22,by-4);g.stroke();g.lineWidth=1;g.fillStyle="#dc2626";g.fillText("bolsa",bx-8,by-10);
    var x=250-(1-u)*0-(u*104),y=62+u*14;par(x,y,cor(n-1),.5,"Peça "+n);g.strokeStyle="#c2410c";g.beginPath();g.moveTo(286,40);g.lineTo(bx+30,by-4);g.stroke();g.fillStyle="#c2410c";g.fillText("a ponta entra até o fim",170,24);}
var modAnimT=null;
// 07/12: legenda do que está acontecendo agora no encaixe (fica em cima da vista 3D da página Modulares)
function modFase(n,u){var el=document.getElementById("mdFase"),d=modDados;if(!el||!d)return;if(d.enc||!n){el.textContent="";el.className="mdFase";return;}
    var I=modInsercao(n),t,cl="mdFase";if(n===1)t=u<1?"Módulo 1 chegando: segure com os bolsos virados para cima.":"Módulo 1 na mão: os dois bolsos para cima, as duas abas livres.";
    else if(!I)t=u<1?"Módulo "+n+" chegando.":"Módulo "+n+" no lugar.";
    else{var outro=(I.sg>0?I.pc.para:I.pc.de)+1;if(u<.35)t="1 · Aproxime o módulo "+n+" do módulo "+outro+".";
        else if(u<1){t=I.sg>0?"2 · Enfiando a ponta amarela do módulo "+n+" dentro da ABA azul do módulo "+outro+" (a bolsa de papel que pisca), pela boca vermelha, no sentido da seta.":"2 · A ponta amarela do módulo "+outro+" entra dentro da ABA azul do módulo "+n+" (a bolsa de papel que pisca), pela boca vermelha, no sentido da seta.";cl+=" mexendo";}
        else{t="Módulo "+n+" na posição prevista: inserção física e retenção ainda não validadas.";var P=modProgresso(n),P0=modProgresso(n-1);if(P&&P0&&P.pir>P0.pir)t+=" Grafo: "+(P.pir-P0.pir===1?"uma pirâmide prevista":(P.pir-P0.pir)+" pirâmides previstas")+".";cl+=" pronto";}}
    if(n>1&&d.con){var C=modConexoes(n);if(C.length)t+=" Conexões previstas: "+C.map(function(x){return "aba M"+(x.de+1)+" → bolso M"+(x.para+1);}).join("; ")+".";}el.textContent=t;el.className=cl;}
function modVer(){var n=+$("modSl").value,d=modDados;$("modN").textContent=n+" de "+d.mods.length;var t=$("modLista").children;Array.prototype.forEach.call(t,function(li,i){li.className=i===n-1?"on":"";});
    $("modTxt").textContent=n?t[n-1].textContent:"Sem módulos: vá encaixando um a um.";if(modAnimT)clearInterval(modAnimT);
    try{document.dispatchEvent(new CustomEvent("modulo",{detail:n}));}catch(e){} /* 07/12: a página acende o quadradinho do passo */
    if(!n){modDesenhar(n,1);modDetalhe(n,1);modFase(n,1);return;}var u=0,vc=modCameraEncaixe(n);modAnimT=setInterval(function(){u+=n===1?.03:.012;if(u>=1){u=1;clearInterval(modAnimT);}if(vc)vc(u);modDesenhar(n,u);modDetalhe(n,u);modFase(n,u);},30);}
// 07/12: no começo de cada encaixe a câmera vai, devagar, para a frente da face onde a aba entra no bolso (olhando de frente para a
// face, um pouco de fora), para dar para ver a aba deslizar; a pessoa pode girar de novo quando quiser. Não mexe na Vista 360°.
function modCameraEncaixe(n){var I=modInsercao(n);if(!I||EXPLODE||ctl.autoRotate||(modDados&&modDados.enc))return null;var V=function(v){return [v.x,v.y,v.z];},p0=V(cam.position),t0=V(ctl.target),
    d0=sub(p0,t0),l0=Math.hypot(d0[0],d0[1],d0[2]),u0=[d0[0]/l0,d0[1]/l0,d0[2]/l0],rad=nrm(I.cen),t1=[I.cen[0]*.55,I.cen[1]*.55,I.cen[2]*.55],
    u1=nrm([I.nn[0]*.9+rad[0]*.45,I.nn[1]*.9+rad[1]*.45,I.nn[2]*.9+rad[2]*.45]),l1=Math.max(3.6,l0);
    if(u0[0]*u1[0]+u0[1]*u1[1]+u0[2]*u1[2]>.995&&Math.hypot(t0[0]-t1[0],t0[1]-t1[1],t0[2]-t1[2])<.05)return null;
    return function(u){var k=suave(u/.3),dd=nrm([u0[0]+(u1[0]-u0[0])*k+1e-4,u0[1]+(u1[1]-u0[1])*k,u0[2]+(u1[2]-u0[2])*k]),l=l0+(l1-l0)*k,t=[t0[0]+(t1[0]-t0[0])*k,t0[1]+(t1[1]-t0[1])*k,t0[2]+(t1[2]-t0[2])*k];
        ctl.target.set(t[0],t[1],t[2]);cam.position.set(t[0]+dd[0]*l,t[1]+dd[1]*l,t[2]+dd[2]*l);ctl.update();};} // 07/12: 2,5 s por encaixe (antes 1,4 s), dá para ver a aba entrar
$("solido").onchange=modMontar;$("modL").onchange=modMontar;$("modG").onchange=modMontar;$("modSl").oninput=modVer;
$("modAnt").onclick=function(){$("modSl").value=+$("modSl").value-1;modVer();};$("modProx").onclick=function(){$("modSl").value=+$("modSl").value+1;modVer();};
$("modPlay").onclick=function(){if(modTimer){clearInterval(modTimer);modTimer=null;return;}$("modSl").value=0;modTimer=setInterval(function(){var v=+$("modSl").value;if(v>=+$("modSl").max){clearInterval(modTimer);modTimer=null;return;}$("modSl").value=v+1;modVer();},3300);}; /* 07/12: 3,3 s por módulo: 2,5 s de encaixe + pausa para ver */
$("modVer").onclick=function(){abrir("dobrar");$("receita").value="sonobe";escolher("sonobe");};
// --- física (faixa)
function fCmd(){var n=+$("fN").value,w=$("fW").value/1000,L=[];for(var i=0;i<n;i++)L.push(w);var c={larguras_m:L,altura_m:$("fH").value/1000,perfil:$("fMat").value};if(+$("fC").value>0)c.cargas=[[Math.min(+$("fP").value,n-1),$("fC").value/1000,1]];if(+$("fV").value>0){c.vento_ms=+$("fV").value;c.vento_dir=$("fD").value.split(",").map(Number);}return c;}
$("fSim").onclick=function(){var c=fCmd();c.op="simular";api(c).then(function(r){$("fSaida").textContent="Papel: "+r.massa_total_g.toFixed(3)+" g, "+(r.estavel?"estável":"instável")+"\nDobras: "+r.angulos_graus.map(function(x){return x.toFixed(1)+"°";}).join("  ")+"\nPonta: "+(r.ponta_xz_m[0]*1000).toFixed(1)+" mm, "+(r.ponta_xz_m[1]*1000).toFixed(1)+" mm"+(r.folga.contato?"\nPainéis encostando.":"")+"\nRigidez estimada.";}).catch(function(e){$("fSaida").textContent=e.message;});};
$("fCap").onclick=function(){var c=fCmd();c.op="capacidade";delete c.cargas;c.painel=Math.min(+$("fP").value,+$("fN").value-1);c.deflexao_max_m=$("fL").value/1000;$("fSaida").textContent="Procurando o limite...";api(c).then(function(r){$("fSaida").textContent="Aguenta até "+(r.massa_max_kg*1000).toFixed(3)+" g na ponta, com limite de "+$("fL").value+" mm.\n"+r.observacao;}).catch(function(e){$("fSaida").textContent=e.message;});};
// --- abas
function abrir(a,soMan){Array.prototype.forEach.call(document.querySelectorAll("#abas button"),function(b){b.className=b.getAttribute("data-a")===a?"on":"";});
    Array.prototype.forEach.call(document.querySelectorAll(".pag"),function(p){p.hidden=p.getAttribute("data-a")!==a;});
    var man=a==="manual",cat=a==="catalogo",sim=a==="sim3d",masc=a==="mascaras",im=a==="imagem"||masc,main=document.querySelector("main");$("sim3d").hidden=!sim;if($("imagem"))$("imagem").hidden=a!=="imagem";if($("mascaras"))$("mascaras").hidden=!masc; /* Máscaras (js/mascaras.js): página própria, como a Imagem */
    $("manual").hidden=!man;$("catalogo").hidden=!cat;$("palco").hidden=man||cat||sim||im;$("lado").hidden=man||cat||sim||im;$("esq").hidden=a!=="dobrar";var semF=a==="fisica"||a==="modular"||a==="aviao";if(a!=="voo"){ctl.maxDistance=Infinity;ctl.maxPolarAngle=Math.PI;}$("faixa").hidden=man||cat||sim||im||semF;$("vaiVoo").hidden=atual!=="aviao";$("hudVoo").hidden=a!=="voo";main.className="p-"+a+(semF?" cheio":"");
    if(window.studioSalvar)window.studioSalvar("pagina",a);$("faixa").innerHTML="";
    if(!soMan&&man)manual();if(a==="dobrar"){ver("livre");mostrar();faixaDobra();}if(a==="modular")modMontar();if(a==="popup"&&window.popup3d)window.popup3d.abrir();if(a==="aviao"&&window.aviaoEd)window.aviaoEd.abrir();
    if(a==="fisica"){tamanho();if(window.sim3d)window.sim3d.abrir();}tamanho();if(a==="manual"&&window.studio)window.studio.manualNovo();if(a==="voo"&&window.studio)window.studio.montarVoo();if(a==="catalogo"&&window.studio)window.studio.catalogo();if(a==="imagem"&&window.abaImagem)window.abaImagem.abrir();if(masc&&window.mascaras)window.mascaras.abrir();}
document.querySelector("main").id="main_";
Array.prototype.forEach.call(document.querySelectorAll("#abas button"),function(b){b.onclick=function(){abrir(b.getAttribute("data-a"));};});
function tamanho(){var p=$("palco"),w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;rend.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
window.addEventListener("resize",tamanho);
api({op:"materiais"}).then(function(r){var g={};r.materiais.forEach(function(m){MATS[m.id]=m;(g[m.grupo]=g[m.grupo]||[]).push(m);});var h=Object.keys(g).map(function(k){return '<optgroup label="'+k+'">'+g[k].map(function(m){return '<option value="'+m.id+'">'+m.nome+"</option>";}).join("")+"</optgroup>";}).join("");
    ["material","popMat","fMat"].forEach(function(i){$(i).innerHTML=h;});$("material").value="kami_70";$("popMat").value="cartolina_180";$("fMat").value="sulfite_75";$("material").onchange();}).catch(function(e){$("matInfo").textContent=e.message;});
$("material").onchange=function(){var m=MATS[this.value];if(!m)return;GAP=Math.max(.0012,m.espessura_um/1000/40/2) /* 18/11: pilha mais fina no desenho (a faixa mole da dobra fica natural, não um rolo) */;calcular();$("matInfo").textContent=m.gramatura+" g/m² · "+m.espessura_um+" µm · "+m.textura+(m.camadas?" · "+m.camadas.join(" / "):"");mostrar();};
var palco=$("palco");(function laco(){requestAnimationFrame(laco);if(palco.hidden||document.hidden)return;ctl.update();rend.render(cena,cam);})();
tamanho();atual="aviao";calcular();lista();
function modeloSim(nome){var w=$("simFrame").contentWindow,m=w&&w.globals&&w.globals.model;if(!m)return null;var P=m.getPositionsArray(),F=m.getFaces(),x=[1e9,-1e9],y=[1e9,-1e9],z=[1e9,-1e9],i;if(!P||!F||!F.length)return null;for(i=0;i<P.length;i+=3){x=[Math.min(x[0],P[i]),Math.max(x[1],P[i])];y=[Math.min(y[0],P[i+2]),Math.max(y[1],P[i+2])];z=[Math.min(z[0],P[i+1]),Math.max(z[1],P[i+1])];}
    var e=1/Math.max(x[1]-x[0],y[1]-y[0],.001),arr=[];F.forEach(function(f){[f[0],f[1],f[2]].forEach(function(k){arr.push((P[3*k]-x[0])*e,(P[3*k+2]-y[0])*e,(P[3*k+1]-z[0])*e);});});grupo.add(malha(arr,0xf1f5f9,THREE.DoubleSide));return {nome:nome,cx:(x[1]-x[0])*e/2,cy:(y[1]-y[0])*e/2,topo:(z[1]-z[0])*e};}
function modeloProjeto(){var nome=window.studio&&window.studio.proj.modelo;limparGrupo();if(!nome)return null;if(window.studio.proj.sim)return modeloSim(nome);var r=receita();if(!r||!estados.length){return null;}var f=estados[estados.length-1];desenhar(f);var xs=[],ys=[];f.forEach(function(x){x.p.forEach(function(v){xs.push(v[0]);ys.push(v[1]);});});return {nome:nome,cx:(Math.min.apply(0,xs)+Math.max.apply(0,xs))/2,cy:(Math.min.apply(0,ys)+Math.max.apply(0,ys))/2};}
function miniatura(m,cb){var sw=[cam.position.clone(),ctl.target.clone()],guarda={atual:atual,passo:passo,estados:estados},r=null,cena0=grupo.children.slice();cena0.forEach(function(c){grupo.remove(c);});/* a página aberta continua intacta enquanto as miniaturas são desenhadas */rend.setSize(320,240,false);cam.aspect=4/3;cam.updateProjectionMatrix();
    try{
    if(m.tipo==="dobra"){atual=m.id;calcular();desenhar(estados[estados.length-1]);var R_=receita(),bb=MO.caixa(estados[estados.length-1]),zz=[0,0],z3=false;estados[estados.length-1].forEach(function(f){if(f.d3){z3=true;f.p.forEach(function(v){zz[0]=Math.min(zz[0],v[4]);zz[1]=Math.max(zz[1],v[4]);});}});var b=Math.max(Math.max(bb.x1-bb.x0,bb.y1-bb.y0,.3)*(zz[1]-zz[0]>.2?1.6:1),(zz[1]-zz[0])*.9); // formas altas (tigela, torre): câmera mais longe para não deformar (tigela) entram inteiras na miniatura
        cam.position.set(bb.cx+.25*b,bb.cy-1.25*b,(z3?1.1:1.7)*b+(zz[0]+zz[1])/2);cam.lookAt(new THREE.Vector3(bb.cx,bb.cy,z3?Math.max(.08,(zz[0]+zz[1])/2):0));}
    else if(m.tipo==="mod"){var sv=$("solido").value,md=modDados,mx=$("modSl").max,mv=$("modSl").value,ml=$("modLista").innerHTML;$("solido").value=m.id;modMontar(true);$("solido").value=sv;modDados=md;$("modSl").max=mx;$("modSl").value=mv;$("modLista").innerHTML=ml;if(/^enc_/.test(m.id))cam.position.set(1.5,-2.1,.9);else cam.position.set(2.5,-3.5,2.5);cam.lookAt(new THREE.Vector3(0,0,0));}
    else if(m.tipo==="pop"){if(window.popup3d&&window.popup3d.miniatura)window.popup3d.miniatura(m.modelo||"castelo");cam.position.set(1,3.9,2.6);cam.lookAt(new THREE.Vector3(1,.55,.45));}
    else{limparGrupo();var a=window.studio.AVIOES[m.id],e=a.envergadura*6,c=a.comprimento*6;grupo.add(malha([c/2,0,0,-c/2,e/2,0,-c/2,0,.02,c/2,0,0,-c/2,0,.02,-c/2,-e/2,0],0xf1f5f9,THREE.DoubleSide));grupo.add(malha([c/2,0,0,-c/2,0,-.3,-c/2,0,.02],0x2563eb,THREE.DoubleSide));cam.position.set(-1.6,-1.8,1.4);cam.lookAt(new THREE.Vector3(0,0,0));}
    cam.updateMatrixWorld();rend.render(cena,cam);r=cv.toDataURL("image/png");
    }finally{atual=guarda.atual;passo=guarda.passo;estados=guarda.estados;cam.position.copy(sw[0]);ctl.target.copy(sw[1]);limparGrupo();cena0.forEach(function(c){grupo.add(c);});tamanho();}
    cb(r);}
window.oficina={modVer:function(){modVer();},modDesenhar:function(n,u){modDesenhar(n,u);},modFase:function(n,u){modFase(n,u);},modCamera:function(n,u){var f=modCameraEncaixe(n);if(f)f(u);},fundo:function(k){if(k===undefined)return {escolhido:FUNDO,opcoes:FUNDOS};FUNDO=k;try{localStorage.setItem("origami_fundo",k);}catch(e){}aplicarFundo();},qualidade:function(q){if(q===undefined)return {escolhida:QUAL,usada:qualidadeEfetiva()};QUAL=q;try{localStorage.setItem("origami_cores",q);}catch(e){}montarLuzes();},material:function(c,l){return material(c,l);},marcarLinha:function(p,q,tipo,cam_){marca=[p,q];$("tipo").value=tipo||"vale";if(cam_)$("camadas").value=cam_;$("fazer").onclick();},desfazerDobra:function(){$("desfaz").onclick();},estadoAtual:function(){return estados[passo];},estadosTodos:function(){return estados;},GAP:function(){return GAP;},arame:function(b){ARAME=!!b;var pg=document.querySelector("main").className;if(pg.indexOf("p-modular")===0)modVer();else if(pg.indexOf("p-dobrar")===0)mostrar();else if(pg.indexOf("p-popup")===0&&window.popup3d)window.popup3d.tudo();},explodir:function(v){EXPLODE=v;if(modDados)modDesenhar(+$("modSl").value,1);},modular:function(){return modDados;},modProgresso:modProgresso,raioX:function(b){RAIOX=!!b;if(modDados)modDesenhar(+$("modSl").value,1);},CORES_MOD:CORES,miniModular:miniModular,modVer:function(){modVer();},renderizador:function(){return rend;},cena:function(){return cena;},cor:function(h){if(h===undefined)return corF;corF=h;if(document.querySelector("main").className.indexOf("p-dobrar")===0)mostrar();},passo:function(){return passo;},receita:function(){return receita();},atualId:function(){return atual;},modeloProjeto:modeloProjeto,materialProjeto:function(){return $("material").value||"sulfite_75";},abrir:abrir,atual:function(){return atual;},adicionarReceita:function(k,r){RECEITAS[k]=r;$("receita").innerHTML=Object.keys(RECEITAS).map(function(q){return '<option value="'+q+'">'+RECEITAS[q].nome+"</option>";}).join("");},miniatura:miniatura,grupo:function(){return grupo;},limparGrupo:limparGrupo,malha:malha,linhas:linhas,geo:function(p){var g=new THREE.BufferGeometry();g.setAttribute?g.setAttribute("position",new THREE.Float32BufferAttribute(p,3)):g.addAttribute("position",new THREE.Float32BufferAttribute(p,3));return g;},cam:function(){return cam;},ctl:function(){return ctl;},RECEITAS:RECEITAS,estados:function(){return estados;},escolher:escolher,ir:ir,abrir:abrir,sobreposicao:function(i){var f=estados[i],n=0;for(var a=0;a<f.length;a++)for(var b=a+1;b<f.length;b++)if(f[a].c===f[b].c){var pa=f[a].p,pb=f[b].p,cx=[0,0];pa.forEach(function(v){cx[0]+=v[0]/pa.length;cx[1]+=v[1]/pa.length;});var dentro=pb.every(function(v,k){var w=pb[(k+1)%pb.length];return lado(cx,v,[w[0]-v[0],w[1]-v[1]])>1e-6;})||pb.every(function(v,k){var w=pb[(k+1)%pb.length];return lado(cx,v,[w[0]-v[0],w[1]-v[1]])<-1e-6;});if(dentro)n++;}return n;}};
}());

