
// Motor da enciclopédia de máscaras (Claude, 06/12, pedido do doug: "acrescenta só ali e ajusta os motores para eles ficarem de
// acordo, até para a gente, na hora de criar novas máscaras"). Lê dados/mascaras_enciclopedia.json (240 famílias × 5 variações, texto
// de outra IA que o doug mandou) e gera cada máscara pelas regras do próprio documento:
//  - grade humanoide da seção 02: 7 faixas (Topo, Testa, Sobrancelhas, Olhos, Maçãs, Maxilar, Queixo) com x/W, y/H e z (cm);
//    as bases animal, reptiliana, aviária, faixa orbital, anéis elipsoidais e faixa inferior ajustam essa grade
//  - olhos: abertura retangular 3,5 × 2,5 cm (adulto) centrada em ±E/2 (E = 6,3 cm). Regra do doug: olho sempre quadrado ou retangular
//  - portas: M focinho/bico/nariz (0; portaM.y), E orelhas (±0,32W; +0,38H), C chifres (±0,24W; +0,38H), L laterais, J mandíbula, T topo
//  - módulos: anéis de 6–8 lados com afunilamento, placa terminal (rombo, com narinas) ou ponta (bico); orelha pirâmide, leque,
//    folha ou longa; chifres e antenas em tubo curvo; cristas e penas em leque; mandíbula em faixa U; dentes e presas
//  - variações: V1 plana (camadas coladas, sem dobra), V2 relevo frontal, V3 low poly pronunciada, V4 cabeça envolvente, V5 capacete
//  - cada módulo tem aba de base com letra (cola na máscara) e o molde do rosto tem a marca roxa de mesma letra mostrando onde colar
// Também gera as máscaras de porco com as regras que o doug passou (orelha em folha nos lados, focinho redondo com 2 furos, bochecha
// larga, gordo/magro, focinho longo, versão plana infantil em camadas) e refaz raposa, coelho, caveira e médico da peste.
(function(){
"use strict";
var pronto=setInterval(function(){if(!window.mascaras||!window.mascaras.geo||!window.geoCalculos||!window.THREE)return;clearInterval(pronto);iniciar();},200);
function iniciar(){
var MS=window.mascaras,Gm=MS.geo,M=MS.M,add=Gm.add,sub=Gm.sub,mul=Gm.mul,cruz=Gm.cruz,dot=Gm.dot,unit=Gm.unit;
function lerp(a,b,t){return a+(b-a)*t;}function cl(x,a,b){return Math.max(a,Math.min(b,x));}function chave(a,b){return a<b?a+"-"+b:b+"-"+a;}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
// ------------------------------------------------------------ grade da base (seção 02 da enciclopédia)
// [faixa, y/H, x interno/W, x externo/W, z centro, z interno, z externo] (z em cm para W = 23)
var TAB=[["Topo",.48,.22,.36,.5,0,-1],["Testa",.32,.25,.46,2,1,-2],["Sobrancelhas",.10,.25,.48,2.5,2,-2],["Olhos",0,.25,.50,2,1,-3],["Maçãs",-.13,.28,.47,3,3,-2],["Maxilar",-.30,.23,.42,3,2,-2],["Queixo",-.49,.15,.26,2,1,-1]];
function tabela(sp){var T=TAB.map(function(r){return r.slice();}),b=sp.base,tx=sp.texto;
    if(b==="animal"){T[0][3]=.34;T[1][3]=.47;T[4][3]=.50;T[4][5]=3.4;T[5][3]=.40;T[6][3]=.20;}
    else if(b==="reptiliana"){T.forEach(function(r){r[4]*=.7;r[5]*=.7;});T[2][5]=2.6;T[0][3]=.40;T[6][3]=.30;T[5][3]=.45;}
    else if(b==="aviária"){T[0][3]=.34;T[5][3]=.36;T[6][3]=.13;T[6][1]=-.46;}
    else if(b==="anéis elipsoidais"){T[0][3]=.42;T[5][3]=.46;T[6][3]=.32;T.forEach(function(r){r[6]-=1;});}
    // casca: muda a grade conforme o nome das peças
    if(/cúpula|crân|cran|domo|cabeça alta|testa alta|coroa/.test(tx)){T[0][1]+=.06;T[0][4]+=1.5;T[1][4]+=1.2;}
    if(/bochech|maçã|face larga|tufos/.test(tx)&&!/estreit/.test(tx)){T[4][3]+=.04;T[4][4]+=.6;T[4][5]+=1;}
    if(/bochechas estreitas/.test(tx)){T[4][3]-=.03;}
    if(/sobrancelhas (grossas|fortes|altas)|testa (larga|multifacetada)|placas/.test(tx)){T[2][4]+=.8;T[2][5]+=1;}
    if(/queixo (estreito|pontiag)|focinho fino/.test(tx)){T[6][3]*=.7;}
    if(/mandíbula (larga|robusta)|quadrad/.test(tx)){T[5][3]+=.04;T[6][3]+=.04;}
    if(sp.ajuste)sp.ajuste(T);
    if(b==="faixa orbital")T=[["Sobrancelhas",.12,.25,.53,2.5,2,-2],["Olhos",0,.25,.53,2,1,-3],["Maçãs",-.10,.28,.50,2.6,2.4,-2]];
    if(b==="faixa inferior")T=[["Nariz",-.04,.25,.48,2.5,2,-2],T[4],T[5],T[6]];
    return T;}
// ------------------------------------------------------------ leitura da família: que peças, de que jeito
function analisar(fam,opt){opt=opt||{};var texto=fam.pecas.map(function(p){return p.nome;}).join(" ; ").toLowerCase()+" "+fam.nome.toLowerCase(),mods=[],temM=false;
    fam.pecas.forEach(function(p){var n=p.nome.toLowerCase(),t=p.tipo,k=null;
        if(/orelh/.test(n))k="orelha";else if(/chifre|corno|galhad|antena|tentácul|tentacul|haste/.test(n))k="chifre";
        else if(/tromba/.test(n))k="tromba";else if(/bico/.test(n))k="bico";else if(/nariz/.test(n))k="nariz";else if(/focinho|boca de|lábio|labio/.test(n))k="focinho";
        else if(/presa|incisiv/.test(n))k="presas";else if(/dente/.test(n))k="dentes";else if(/mandíbul|mandibul|maxilar|barba|queixo/.test(n)&&t==="J")k="mandibula";
        else if(/cavidade nasal/.test(n))k="nasal";
        else if(/crista|pena|coroa|juba|crina|espinho|chama|cabelo|topete|barbatana|nadadeira|asa|leque|folha|pétal|petal/.test(n))k=/lateral|bochecha|guelra|asa|barbatana|nadadeira|juba|barba|crina/.test(n)?"lateral":"crista";
        else if(t==="E")k="orelha";else if(t==="M")k="focinho";else if(t==="J")k="mandibula";else if(t==="T/L")k=/later/.test(n)?"lateral":"crista";else if(/C\/T/.test(t))k="chifre";
        if(k==="nariz"&&temM)k="narizNaPonta";if(k==="focinho"||k==="tromba"||k==="bico")temM=true;
        if(k)mods.push({k:k,nome:p.nome,n:n});});
    if(opt.mods)mods=opt.mods;
    var narina=null;if(/narina/.test(texto))narina=/retang/.test(texto)?"retangular":"redonda";if(opt.narina)narina=opt.narina;
    return {base:opt.base||fam.base,texto:texto,mods:mods,narina:narina,ocular:/órbita|orbita|olhos (ornamentais|grandes|salientes)|sobrancelha/.test(texto),fundo:/órbitas profundas/.test(texto),ajuste:opt.ajuste};}
// ------------------------------------------------------------ geração
var PALETA=[[/porco|leitão/,0xf4a6c6],[/raposa|kitsune/,0xf0904f],[/lobo|husky|coiote|chacal/,0x9aa5b4],[/gato|leão|leoa|tigre|onça|lince|jaguar|guepardo/,0xf2c46d],[/caveira|esquelet|crânio|zumbi|fantasma|múmia/,0xf1eee6],
    [/coelho|lebre|ovelha|cordeiro|panda|cabra|bode|alpaca|lhama/,0xf3f1ee],[/urso|castor|esquilo|macaco|gorila|cavalo|vaca|touro|búfalo|bisão|cervo|alce|rena/,0xb08560],[/sapo|rã|crocodilo|jacaré|dragão|lagart|tartaruga|cobra|serpente|dino|rex|raptor|saur|camaleão|iguana/,0x86b884],
    [/peixe|tubarão|golfinho|baleia|polvo|lula|orca|arraia|cavalo-marinho/,0x82aecb],[/corvo|morcego|demônio|diabo|vampiro|bruxa|ninja|gárgula/,0x6b6475],[/abóbora/,0xf0a23a],[/peste/,0xd8d0c2],[/coruja|águia|falcão|gavião|pássaro|papagaio|arara|tucano|galo|pato|ganso|pinguim|flamingo|pavão/,0xd9b48a]];
function corDe(fam){for(var i=0;i<PALETA.length;i++)if(PALETA[i][0].test(fam.nome.toLowerCase()))return PALETA[i][1];var h=((parseInt(fam.n,10)||1)*47)%360,c=new THREE.Color();c.setHSL(h/360,.42,.72);return c.getHex();}
function escurece(c,k){var x=new THREE.Color(c);return x.multiplyScalar(k).getHex();}
// V04: original anatomical profiles, not copies of third-party commercial templates.
var PERFIS_V04={
 "001":{focinhoComp:.54,focinhoLarg:.78,orelha:"pontuda",ajuste:function(T){T[2][5]+=0.7;T[4][3]*=1.08;T[6][3]*=.73;}},
 "004":{focinhoComp:.58,focinhoLarg:.78,orelha:"longa",orelhaEsc:1.25,ajuste:function(T){T[0][3]*=.84;T[4][3]*=1.08;T[6][3]*=.85;}},
 "021":{focinhoComp:1.35,focinhoLarg:.66,orelha:"pontuda",ajuste:function(T){T[1][3]*=.86;T[4][3]*=1.04;T[5][3]*=.84;T[6][3]*=.73;}},
 "022":{focinhoComp:1.14,focinhoLarg:.87,orelha:"pontuda",ajuste:function(T){T[2][4]+=.8;T[4][5]+=.7;T[5][3]*=.93;}},
 "023":{focinhoComp:.75,focinhoLarg:1.08,ajuste:function(T){T[1][3]*=1.03;T[2][5]+=.8;T[4][3]*=1.04;T[6][3]*=1.1;}},
 "024":{focinhoComp:.73,focinhoLarg:1.10,ajuste:function(T){T[0][3]*=1.10;T[2][4]+=.8;T[4][5]+=.9;T[6][3]*=1.08;}},
 "025":{focinhoComp:.82,focinhoLarg:1.10,ajuste:function(T){T[0][3]*=1.16;T[1][3]*=1.04;T[5][3]*=1.08;T[6][3]*=1.13;}},
 "026":{focinhoComp:.62,focinhoLarg:1.08,ajuste:function(T){T[0][3]*=1.12;T[4][3]*=1.04;T[6][3]*=1.12;}},
 "027":{focinhoComp:1.13,focinhoLarg:.77,orelha:"folha",ajuste:function(T){T[0][3]*=.92;T[5][3]*=.86;T[6][3]*=.78;}},
 "031":{focinhoComp:.95,focinhoLarg:1.15,ajuste:function(T){T[2][4]+=1.4;T[4][3]*=1.05;T[6][3]*=1.16;}},

 "009":{focinhoComp:1.12,focinhoLarg:.83,orelha:"folha",orelhaEsc:.95,ajuste:function(T){T[1][3]*=.86;T[4][3]*=.82;T[5][3]*=.79;T[6][3]*=.9;}},
 "019":{focinhoComp:.78,focinhoLarg:1.16,orelha:"pontuda",ajuste:function(T){T[2][4]+=1.0;T[4][3]*=1.08;T[5][3]*=1.08;}},
 "030":{orelha:"leque",orelhaLado:true,orelhaEsc:1.85,focinhoComp:1.18,ajuste:function(T){T[0][3]*=1.12;T[1][3]*=1.06;T[4][3]*=1.06;}},
 "099":{orelha:"leque",orelhaLado:true,orelhaEsc:.70,focinhoComp:1.3,ajuste:function(T){T[0][1]+=.05;T[0][4]+=1.6;T[1][4]+=1.2;}},
 "115":{focinhoLarg:.40,focinhoComp:2.4,ajuste:function(T){T[0][3]*=.84;T[4][3]*=.85;T[6][3]*=.65;T[2][5]+=1.1;}},
 "150":{focinhoComp:1.08,ajuste:function(T){T[0][3]*=.91;T[5][3]*=.85;T[6][3]*=.9;T[2][4]+=.65;}}
};
function gerar(fam,vi,opt){opt=Object.assign({},PERFIS_V04[fam.n]||{},opt||{});var vv=fam.var[vi-1]||fam.var[2],sp=analisar(fam,opt),W=(opt.W||vv.W),H=(opt.H||vv.H),Pv=opt.P!=null?opt.P:vv.P,plano=vi===1||opt.plano,
        sW=W/23,sE=cl(W/23,.8,1.2),zk=plano?0:(vi===2?.6:vi===3?1.15:1)*sW,ex=3.15*sE,ew=(opt.olhoForma==="quadrado"?(opt.olhoFino?.62:1.25):1.75)*sE,eh=(opt.olhoFino?.62:1.25)*sE,semOlho=sp.base==="faixa inferior",
        escM=W/fam.W,pm={w:fam.portaM.w*escM*(opt.focinhoLarg||1),h:fam.portaM.h*escM*(opt.focinhoLarg||1),y:fam.portaM.y*(H/fam.H)},cor=opt.cor||corDe(fam),corMod=escurece(cor,.86),
        m=Gm.Malha();m.colaBase={};m.marcas=[];m.pecasNomes=[];m.avisosGeometria=[];var cont={};
    // ---- linhas da grade
    var T=tabela(sp),rows=[];T.forEach(function(r){var o=r[3]*W,fi=r[2]/r[3];if(r[0]==="Olhos"&&!semOlho){[eh,-eh].forEach(function(y,q){rows.push({nome:q?"OlhoBaixo":"OlhoTopo",y:y,o:o,fi:fi,z:[r[4],r[5]+(sp.ocular?.8:0)*(sp.fundo?-1:1),r[6]]});});}else rows.push({nome:r[0],y:r[1]*H,o:o,fi:fi,z:[r[4],r[5],r[6]]});});
    var oE=(T.filter(function(r){return r[0]==="Olhos";})[0]||[0,0,0,.5])[3]*W,f=semOlho?[0,.2,.45,.72,1]:[0,(ex-ew)/oE,(ex+ew)/oE,((ex+ew)/oE+1)/2,1];
    if(opt.contorno){rows.forEach(function(r){r.o*=opt.contorno(r.y/H);});}
    // a linha de cima do olho e a de baixo ficam sempre a pelo menos 1,2 cm da abertura (máscara baixa, como a faixa do Zorro)
    for(var ri0=rows.length-2;ri0>=0;ri0--)if(rows[ri0].y<=rows[ri0+1].y+.8)rows[ri0].y=rows[ri0+1].y+.8;var io=-1;rows.forEach(function(r,i){if(r.nome==="OlhoTopo")io=i;});
    if(io>0&&rows[io-1].y<eh+1.2*sE)for(var q0=io-1,dy=eh+1.2*sE-rows[io-1].y;q0>=0;q0--)rows[q0].y+=dy;if(io>=0&&rows[io+2]&&rows[io+2].y>-eh-1.2*sE)for(var q1=io+2,dy2=rows[io+2].y+eh+1.2*sE;q1<rows.length;q1++)rows[q1].y-=dy2;
    function zRow(r,ax){var a=Math.min(1,ax/r.o),u=(a-r.fi)/(1-r.fi);return (a<r.fi?lerp(r.z[0],r.z[1],a/r.fi):lerp(r.z[1],r.z[2]*1.5,u*(.35+.65*u)))*zk;}
    // contorno redondo: a linha do topo desce nos lados e a do queixo sobe (antes a máscara ficava com cara de caixa)
    function yDe(r,x){var a=Math.min(1,Math.abs(x)/r.o);return r.y-(r.nome==="Topo"?.07*H:r.nome==="Testa"?.02*H:0)*a*a+(r.nome==="Queixo"?.05*H:0)*a*a;}
    rows.forEach(function(r){r.xs=[];r.id=[];for(var k=-4;k<=4;k++){var x=(k<0?-1:1)*f[Math.abs(k)]*r.o;if(!semOlho&&/^Olho/.test(r.nome)&&Math.abs(k)>=1&&Math.abs(k)<=2)x=(k<0?-1:1)*(Math.abs(k)===1?ex-ew:ex+ew);r.xs.push(x);r.id.push(m.V.length);m.V.push([x,yDe(r,x),zRow(r,Math.abs(x))]);}});
    function sup(x,y){var i=0;while(i<rows.length-2&&y<rows[i+1].y)i++;var a=rows[i],b=rows[i+1],t=cl((a.y-y)/(a.y-b.y),0,1);function zr(r){var ax=Math.min(Math.abs(x),r.o);return zRow(r,ax);}return [x,y,lerp(zr(a),zr(b),t)];}
    var F=[],fura=function(r,k){var A=rows[r],B=rows[r+1],kk=k>=0?k:-k-1;if(!semOlho&&A.nome==="OlhoTopo"&&B.nome==="OlhoBaixo"&&kk===1)return true;if(sp.mods.some(function(md){return md.k==="nasal";})&&A.nome==="Maçãs"&&kk===0)return true;return false;};
    if(plano){ // V1: rosto é uma placa só, contorno da grade e olhos retangulares vazados
        var cont2=[];rows.slice().reverse().forEach(function(r){cont2.push([-r.o,yDe(r,r.o)]);});var tp=rows[0];for(var k=-3;k<=3;k++)cont2.push([tp.xs[k+4],yDe(tp,tp.xs[k+4])]);rows.forEach(function(r){cont2.push([r.o,yDe(r,r.o)]);});var bt=rows[rows.length-1];for(k=3;k>=-3;k--)cont2.push([bt.xs[k+4],yDe(bt,bt.xs[k+4])]);
        if(opt.contornoPlano)cont2=opt.contornoPlano(W,H);
        var furos=semOlho?[]:[-ex,ex].map(x=>window.origamiV02.eye(x,0,ew,eh,opt.olhoForma));
        var pl=placa(cont2,furos,function(p){return [p[0],p[1],0];});m.V=pl.V;m.F=pl.F;if(pl.avisoTriangulacao)m.avisosGeometria.push({parte:"rosto",...pl.avisoTriangulacao});m.grupos=[{de:0,ate:pl.F.length,cor:cor}];}
    else{
        for(var r=0;r<rows.length-1;r++)for(var k2=-4;k2<4;k2++){var A=rows[r].id[k2+4],B=rows[r].id[k2+5],C=rows[r+1].id[k2+5],D=rows[r+1].id[k2+4];if(fura(r,k2)){if((opt.olhoForma==="triangulo"||opt.olhoForma==="oval"||opt.olhoForma==="o")&&rows[r].nome==="OlhoTopo"&&rows[r+1].nome==="OlhoBaixo"){var cx=(m.V[A][0]+m.V[B][0])/2,cont=[A,B,C,D],h=window.origamiV02.eye(cx,0,ew*.84,eh*.84,opt.olhoForma),pc=placa(cont.map(i=>m.V[i].slice(0,2)),[h],p=>sup(p[0],p[1])),ids=cont.concat(h.map(p=>{var i=m.V.length;m.V.push(sup(p[0],p[1]));return i;}));pc.F.forEach(f=>F.push(f.map(i=>ids[i])));}continue;}var mm=k2>=0?k2:-k2-1,d=((r+mm)%2===0);if(k2<0)d=!d;
            if(d)F.push([A,B,C],[A,C,D]);else F.push([A,B,D],[B,C,D]);}
        // V4/V5: têmporas e nuca (setores em volta da cabeça); V5 fecha atrás. Topo fechado em leque
        var envolve=vi>=4&&!opt.semEnvolver,ext=[];if(envolve){var nS=vi===5?4:3,tMax=(vi===5?180:150)*Math.PI/180,Rb=9.5*sE;var tras=null;
            rows.forEach(function(rw,ri){var zO=zRow(rw,rw.o),Rh=Math.max(rw.o*1.05,Rb*Math.sqrt(Math.max(.4,1-Math.pow(Math.max(0,rw.y)/(.62*H),2)))),zc=zO-Math.sqrt(Math.max(0,Rh*Rh-rw.o*rw.o)),t0=Math.atan2(rw.o,zO-zc);rw.zc=zc;rw.Rh=Rh;
                rw.ext=[[],[]];[-1,1].forEach(function(s,si){for(var q=1;q<=nS;q++){var th=t0+(tMax-t0)*q/nS;if(vi===5&&q===nS){if(si===1){rw.ext[1].push(rw.ext[0][nS-1]);continue;}}rw.ext[si].push(m.V.length);m.V.push([s*Rh*Math.sin(th),yDe(rw,rw.o),zc+Rh*Math.cos(th)]);}});});
            for(r=0;r<rows.length-1;r++)[0,1].forEach(function(si){var a=rows[r],b=rows[r+1],ca=[si?a.id[8]:a.id[0]].concat(a.ext[si]),cb=[si?b.id[8]:b.id[0]].concat(b.ext[si]);for(var q=0;q<ca.length-1;q++){if(ca[q+1]===ca[q])continue;F.push([ca[q],ca[q+1],cb[q+1]],[ca[q],cb[q+1],cb[q]]);}});
            var tp2=rows[0],laco=tp2.ext[0].slice().reverse().concat(tp2.id).concat(tp2.ext[1]),ap=m.V.length;m.V.push([0,tp2.y+.13*H,tp2.zc]);for(var q2=0;q2<laco.length-1;q2++)if(laco[q2]!==laco[q2+1])F.push([laco[q2],laco[q2+1],ap]);}
        F=F.filter(function(t){return t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2];});m.F=F;var zcH=-(rows[0].Rh||W*.45);
        Gm.orientar(m,function(c){return [0,c[1]*.6,envolve?(rows[0].zc||-9):-W*.5];});m.grupos=[{de:0,ate:F.length,cor:cor}];
        var K=window.origamiV02,det=K.refine({V:m.V,F:m.F},vi===2?1:2,function(v,l){if(v[2]>-W*.12&&Math.abs(v[0])<W*.42&&v[1]<rows[0].y&&v[1]>rows[rows.length-1].y){var x=v[0]/W,y=v[1]/H,detail=(Math.exp(-Math.pow((Math.abs(x)-.24)/.11,2)-Math.pow((y+.13)/.13,2))*.45+Math.exp(-Math.pow(x/.13,2)-Math.pow((y-.22)/.12,2))*.32)*sW;v[2]=v[2]*.72+sup(v[0],v[1])[2]*.28+detail/(l+1);}return v;});K.orientConsistent(det);m.V=det.V;m.F=det.F;m.grupos=[{de:0,ate:m.F.length,cor:cor}];}
    // ---- projeção de um ponto no rosto (para a marca roxa de onde colar)
    function projeta(P){var g=m.grupos[0],best=null,bd=1e9;for(var fi=g.de;fi<g.ate;fi++){var t=m.F[fi],a=m.V[t[0]],b=m.V[t[1]],c=m.V[t[2]],n=unit(cruz(sub(b,a),sub(c,a))),dd=dot(sub(P,a),n),Q=sub(P,mul(n,dd)),
            v0=sub(b,a),v1=sub(c,a),v2=sub(Q,a),d00=dot(v0,v0),d01=dot(v0,v1),d11=dot(v1,v1),d20=dot(v2,v0),d21=dot(v2,v1),den=d00*d11-d01*d01;if(Math.abs(den)<1e-12)continue;var bv=(d11*d20-d01*d21)/den,bw=(d00*d21-d01*d20)/den,bu=1-bv-bw;
            if(bu<-.03||bv<-.03||bw<-.03)continue;if(Math.abs(dd)<bd){bd=Math.abs(dd);var s=Math.max(0,bu)+Math.max(0,bv)+Math.max(0,bw);best={f:fi,b:[Math.max(0,bu)/s,Math.max(0,bv)/s,Math.max(0,bw)/s]};}}return bd<2.5*Math.max(1,sW)?best:null;}
    function poe(p,corP,letra,nome){var repair=window.origamiV02.repairTopology(p);if(!repair.audit.ok)m.avisosGeometria.push({parte:nome,topologia:repair.audit});if(p.avisoTriangulacao)m.avisosGeometria.push({parte:nome,...p.avisoTriangulacao});var o=m.V.length;Gm.juntar(m,p,corP);var rot=letra+((cont[letra]=(cont[letra]||0)+1));m.pecasNomes.push({rot:rot,nome:nome});
        if(p.base&&p.base.length>1&&!plano){var nb=p.base.length;for(var i=0;i<(p.aberta?nb-1:nb);i++)m.colaBase[chave(o+p.base[i],o+p.base[(i+1)%nb])]=rot;}
        var contorno=p.marca||(p.base?p.base.map(function(i){return p.V[i];}):null);if(contorno){var pts=contorno.map(projeta);if(pts.filter(Boolean).length>1)m.marcas.push({rot:rot,pts:pts,aberta:!!p.aberta});}return rot;}
    // ---- módulos
    var raiz=function(s){return s;},SNOUT=null;
    sp.mods.forEach(function(md){var k=md.k,n=md.n;
        if(k==="focinho"||k==="tromba"||k==="bico"){var longo=/long|alongad|comprid|projetad/.test(n)||opt.focinhoLongo,curto=/curt|achatad|pequen/.test(n),fino=/fino|estreit|pontud/.test(n),
                L=Pv*(longo?1.35:curto?.6:1)*(opt.focinhoComp||1),bicoK=k==="bico",q=bicoK?.2:k==="tromba"?.92:fino?.5:curto?.85:.7,lados=bicoK?(/curv|adunc/.test(n)?6:4):(vi===2?6:8),
                droop=bicoK?(/curv|adunc|peste/.test(n+" "+sp.texto)?.45:.12)*L:0,ponta=bicoK||(fino&&!/rombo/.test(n));if(opt.lados)lados=opt.lados;
            if(plano){var pts2=[];if(bicoK){pts2=[[-pm.w/2,pm.y+pm.h/2],[pm.w/2,pm.y+pm.h/2],[0,pm.y-pm.h/2-Math.min(L*.5,H*.3)]];}else for(var i=0;i<lados;i++){var a=Math.PI/2-Math.PI/lados+2*Math.PI*i/lados;pts2.push([pm.w/2*Math.cos(a),pm.y+pm.h/2*Math.sin(a)]);}
                var fr=(!bicoK&&(sp.narina||k==="tromba"))?narinas(sp.narina||"redonda",0,pm.y,pm.w*.9,pm.h*.9):[];var pp=placa(pts2,fr,function(p){return [p[0],p[1],.08];});pp.marca=pts2.map(function(p){return [p[0],p[1],0];});poe(pp,corMod,"M",md.nome);return;}
            if(k==="tromba"&&(fam.n==="030"||fam.n==="099"||fam.n==="115")){var insect=fam.n==="115",b0=sup(0,pm.y),path=Gm.curva(b0,insect?[0,-.35,1]:[0,-.95,.35],insect?H*.52:H*(fam.n==="099"?.88:.78),insect?[0,.12,.10]:[0,.20,.62],insect?7:12),rs=path.map(function(_,i){var u=i/(path.length-1);return (insect?.045:.14)*W*(1-(insect?.92:.63)*u);}),tr=Gm.tubo(path,rs,insect?6:10);tr.base=Array.from({length:insect?6:10},function(_,i){return i;});poe(tr,corMod,"M",md.nome);return;}
            if((k==="focinho"||k==="tromba"&&fam.n==="019")&&!opt.focinhoTubo&&!semOlho){var cz=cunha({ex:ex,ew:ew,eh:eh,sE:sE,W:W,H:H,rows:rows,L:Math.max(1.5,L),longo:longo,curto:curto,fino:fino,lados:lados,narina:sp.narina||(/porco|javali/.test(sp.texto)?"redonda":null),
                    pm:pm,dentes:/dent|rex|saur|raptor|crocod|jacar|tubar|dragão|dragao/.test(n+" "+sp.texto)},sup);SNOUT=cz.info;poe(cz.p,corMod,"M",md.nome);return;}
            poe(focinho({c:[0,pm.y],w:pm.w,h:pm.h,L:Math.max(1,L),q:q,lados:lados,aneis:vi===2?1:2,droop:droop,ponta:ponta,narina:(!ponta&&(sp.narina||k==="tromba"))?(sp.narina||"redonda"):null},sup),corMod,"M",md.nome);return;}
        if(k==="nariz"||k==="narizNaPonta"){if(k==="narizNaPonta")return; /* o nariz da ponta do focinho fica na placa do focinho (cor da placa) */
            var nw=Math.min(pm.w*.55,5*sW),nh=Math.min(pm.h,6.5*sW),ny0=Math.min(pm.y+nh*.35,-1.4*sE);
            if(plano){var t3=[[0,ny0+nh*.5],[-nw/2,ny0-nh*.5],[nw/2,ny0-nh*.5]],p3=placa(t3,[],function(p){return [p[0],p[1],.08];});p3.marca=t3.map(function(p){return [p[0],p[1],0];});poe(p3,corMod,"N",md.nome);return;}
            var b0=sup(0,ny0+nh*.5),b1=sup(-nw/2,ny0-nh*.5),b2=sup(nw/2,ny0-nh*.5),tip=add(sup(0,ny0-nh*.3),[0,0,Math.max(1.5,Pv*.6)]),pn=Gm.piramide([b0,b1,b2],tip);pn.base=[0,1,2];poe(pn,corMod,"N",md.nome);return;}
        if(k==="orelha"){var tipo=opt.orelha||(/leque|arredond|redond|grande|larga|abanad/.test(n)?"leque":/caíd|caid|pendent|cachorro|cão/.test(n+" "+sp.texto)?"caida":/long|comprid/.test(n)?"longa":/folha/.test(n)?"folha":"pontuda"),
                alta=/alta/.test(n),peq=/pequen|curta/.test(n);[-1,1].forEach(function(s){poe(orelha(tipo,s,{W:W,H:H,alta:alta,peq:peq,vi:vi,plano:plano,lado:opt.orelhaLado,escala:opt.orelhaEsc||1},sup),corMod,"E",md.nome+(s<0?" (esquerda)":" (direita)"));});return;}
        if(k==="chifre"){var ant=/antena/.test(n),tent=/tentácul|tentacul/.test(n),galh=/galhad/.test(n),centro=/central/.test(n),esp=/espira|curv/.test(n),curtoC=/curt/.test(n);
            (centro?[0]:[-1,1]).forEach(function(s){var bx=centro?0:s*.24*W,by=tent?-.2*H:.38*H,base=sup(bx,by),comp=(ant?.55:tent?.4:galh?.6:curtoC?.22:.42)*H*(vi===2?.7:1),raio=(ant?.022:tent?.05:galh?.04:.07)*W,lados=ant?3:tent?6:(vi===2?4:5),
                    dir=tent?[s*.35,-1,.35]:centro?[0,1,.35]:[s*(galh?.8:.55),1,-.25],cv=tent?[s*.6,.2,.5]:esp?[s*.5,-1.6,-.9]:galh?[s*.3,.2,-.2]:[s*.5,-.3,-.6];
                if(plano){var cam=Gm.curva(base,dir,comp,cv,5),esq=[],dirP=[];cam.forEach(function(p,ci){var rr=raio*(1-ci/cam.length),nx=ci<cam.length-1?sub(cam[ci+1],p):sub(p,cam[ci-1]),pp=unit([-nx[1],nx[0],0]);esq.push([p[0]+pp[0]*rr,p[1]+pp[1]*rr]);dirP.unshift([p[0]-pp[0]*rr,p[1]-pp[1]*rr]);});
                    var pc=placa(esq.concat(dirP),[],function(p){return [p[0],p[1],-.08];});pc.marca=esq.concat(dirP).map(function(p){return [p[0],p[1],0];});poe(pc,corMod,"C",md.nome);return;}
                var cam2=Gm.curva(add(base,[0,0,-raio*.4]),dir,comp,cv,galh?4:6),rs=cam2.map(function(_,ci){return raio*(1-ci/cam2.length*.85);}),tb=Gm.tubo(cam2,rs,lados);tb.base=[];for(var q=0;q<lados;q++)tb.base.push(q);poe(tb,corMod,"C",md.nome);
                if(galh){[.45,.75].forEach(function(tt){var pt=cam2[Math.round(tt*(cam2.length-1))],c3=Gm.curva(pt,[s*.2,1,.3],comp*.35,[0,0,0],2),t2=Gm.tubo(c3,c3.map(function(_,ci){return raio*.6*(1-ci/3);}),3);t2.base=[0,1,2];poe(t2,corMod,"C",md.nome+" (ramo)");});}});return;}
        if(k==="crista"||k==="lateral"){var nP=vi===2?3:5,lat=k==="lateral";if(lat){[-1,1].forEach(function(s){var rr=rows.filter(function(rw){return rw.y<.36*H&&rw.y>-.32*H;});for(var q=0;q<rr.length-1;q++){var A=[s*rr[q].o,rr[q].y],B=[s*rr[q+1].o,rr[q+1].y],
                    tip=[s*(Math.max(rr[q].o,rr[q+1].o)+.13*W),(A[1]+B[1])/2+.02*H];aleta([A,B],tip,s,md.nome,"L");}});return;}
            var tp3=rows[0],ks=nP===3?[-2,0,2]:[-3,-1.5,0,1.5,3];ks.forEach(function(kk){var x0=tp3.o*kk/4.2,wd=tp3.o/4.5,A=[x0-wd,sup(x0-wd,tp3.y)[1]],B=[x0+wd,tp3.y],alt=(/alta|coroa|chama/.test(n)?.2:.13)*H*(1-Math.abs(kk)*.08);aleta([[x0-wd,tp3.y],[x0+wd,tp3.y]],[x0*1.15,tp3.y+alt],kk<0?-1:1,md.nome,"T");});return;}
        if(k==="mandibula"){var lw=rows.filter(function(rw){return rw.y<-.2*H;});if(!lw.length)return;var bt2=rows[rows.length-1],mx=rows[rows.length-2],ins=[[-mx.o,mx.y]];for(var q3=-3;q3<=3;q3++)ins.push([bt2.xs[q3+4],bt2.y]);ins.push([mx.o,mx.y]);
            var dz=(/segment|dentad/.test(n)?.09:.06)*H,inn=ins.map(function(p){return sup(p[0],p[1]);}),out=ins.map(function(p,qi){var e=qi===0||qi===ins.length-1;return [p[0]*.97,p[1]-(e?.02:.07)*H,sup(p[0],p[1])[2]+(e?0:dz*.6)];});
            if(plano){var pj=placa(ins.concat(out.slice().reverse().map(function(p){return [p[0],p[1]];})),[],function(p){return [p[0],p[1],.08];});pj.marca=ins.map(function(p){return [p[0],p[1],0];});pj.aberta=true;poe(pj,corMod,"J",md.nome);return;}
            var pjv={V:inn.concat(out),F:[]},nI=inn.length;for(var q4=0;q4<nI-1;q4++)pjv.F.push([q4,q4+1,nI+q4+1],[q4,nI+q4+1,nI+q4]);Gm.orientar(pjv,function(c){return [0,c[1]+3,c[2]-6];});pjv.base=[];for(q4=0;q4<nI;q4++)pjv.base.push(q4);pjv.aberta=true;poe(pjv,corMod,"J",md.nome);return;}
        if((k==="presas"||k==="dentes")&&SNOUT&&!plano){var Sn=SNOUT,nDe=k==="presas"?1:(vi===2?3:5);[-1,1].forEach(function(sd){for(var q6=0;q6<nDe;q6++){var tq=(q6+.5)/nDe*.9+.05,A=Sn.borda(sd,tq-.4/nDe),B=Sn.borda(sd,tq+.4/nDe),C=add(mul(add(A,B),.5),[-sd*.6*sW,.25*sW,0]),
                    tipD=add(mul(add(A,B),.5),[0,-(k==="presas"?.1:.06)*H*(1-.35*tq),0]),pdv=Gm.piramide([A,B,C],tipD);pdv.base=[0,1,2];pdv.marca=[];poe(pdv,0xfafaf9,"D",md.nome);}});return;}
        if(k==="presas"||k==="dentes"){var nD=k==="presas"?2:(vi===2?4:6),yD=k==="presas"?pm.y-pm.h*.5:rows[rows.length-2].y+.02*H,larg=k==="presas"?pm.w*.5:Math.min(pm.w,.3*W);for(var q5=0;q5<nD;q5++){var x1=nD===1?0:-larg/2+larg*q5/(nD-1),wd2=k==="presas"?.9*sW:larg/nD*.45,
                comp2=(k==="presas"?.12:.05)*H;if(plano){var tt3=[[x1-wd2,yD],[x1+wd2,yD],[x1,yD-comp2]],pd=placa(tt3,[],function(p){return [p[0],p[1],.1];});pd.marca=tt3.map(function(p){return [p[0],p[1],0];});poe(pd,0xfafaf9,"D",md.nome);continue;}
            var a1=sup(x1-wd2,yD),a2=sup(x1+wd2,yD),a3=add(sup(x1,yD+.3*sW),[0,0,-.3]),tipD=add(sup(x1,yD-comp2),[0,0,.8*sW]),pdv=Gm.piramide([a1,a2,a3],tipD);pdv.base=[0,1,2];poe(pdv,0xfafaf9,"D",md.nome);}return;}
    });
    // bochechas redondas da versão infantil (camadas)
    if(opt.bochechas&&plano)[-1,1].forEach(function(s){var c=[s*(ex+.5*sE),-3.6*sE],pts=[];for(var i=0;i<10;i++){var a=2*Math.PI*i/10;pts.push([c[0]+2*sE*Math.cos(a),c[1]+1.5*sE*Math.sin(a)]);}var pb=placa(pts,[],function(p){return [p[0],p[1],.08];});pb.marca=pts.map(function(p){return [p[0],p[1],0];});poe(pb,escurece(cor,.93),"B","Bochecha");});
    function aleta(baseXY,tipXY,s,nome,letra){if(plano){var A=baseXY[0],B=baseXY[1],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,sg=(dx*(tipXY[1]-my)-dy*(tipXY[0]-mx))>=0?1:-1,back=[mx+sg*dy/L*.03*H,my-sg*dx/L*.03*H],t4=[A,back,B,tipXY],pa=placa(t4,[],function(p){return [p[0],p[1],-.08];});pa.marca=[baseXY[0],baseXY[1]].map(function(p){return [p[0],p[1],0];});pa.aberta=true;poe(pa,corMod,letra,nome);return;}
        var A=sup(baseXY[0][0],baseXY[0][1]),B=sup(baseXY[1][0],baseXY[1][1]),Bk=add(mul(add(A,B),.5),[0,0,-1.4*sW]),tip=add(sup(tipXY[0],Math.min(tipXY[1],rows[0].y)),[0,tipXY[1]>rows[0].y?tipXY[1]-rows[0].y:0,-1.2*sW]),pv=Gm.piramide([A,B,Bk],tip);pv.base=[0,1,2];poe(pv,corMod,letra,nome);}
    return m;}
// furos das narinas (doug: quadrado, triângulo, pedra ou redondo), em 2D, centrados em (cx,cy)
function narinas(forma,cx,cy,w,h){var r=Math.min(w,h)*.16,out=[];[-1,1].forEach(function(s){var c=[cx+s*w*.21,cy],p=[];
        if(forma==="quadrada")[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){p.push([c[0]+q[0]*r*.8,c[1]+q[1]*r*.8]);});
        else if(forma==="retangular")[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){p.push([c[0]+q[0]*r*.55,c[1]+q[1]*r*1.05]);});
        else if(forma==="triangulo")[0,1,2].forEach(function(i){var a=-Math.PI/2+2*Math.PI*i/3;p.push([c[0]+r*1.1*Math.cos(a)*s,c[1]-r*1.1*Math.sin(a)]);});
        else if(forma==="pedra")[[1,.1],[.75,.85],[-.2,1],[-.95,.35],[-.7,-.8],[.35,-.95]].forEach(function(q){p.push([c[0]+q[0]*r*s,c[1]+q[1]*r*.9]);});
        else for(var i=0;i<8;i++){var a=2*Math.PI*i/8+Math.PI/8;p.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]);}
        out.push(p);});return out;}
// placa plana com furos (triangulação do three.js); map leva o ponto 2D ao 3D. base = contorno (para aba e marca)
function placa(cont,furos,map){var V2=function(p){return new THREE.Vector2(p[0],p[1]);},c=cont.map(V2),hs=furos.map(function(h){return h.map(V2);}),ci=cont.map(function(_,i){return i;}),hi=[],o=cont.length;
    furos.forEach(function(h){hi.push(h.map(function(_,i){return o+i;}));o+=h.length;});
    if(!THREE.ShapeUtils.isClockWise(c)){c.reverse();ci.reverse();}hs.forEach(function(h,k){if(THREE.ShapeUtils.isClockWise(h)){h.reverse();hi[k].reverse();}});
    var tri=THREE.ShapeUtils.triangulateShape(c,hs),idx=ci.concat.apply(ci,hi),all=cont.concat.apply(cont,furos),V=all.map(map),F=tri.map(function(t){return [idx[t[0]],idx[t[1]],idx[t[2]]];});var polyArea=p=>Math.abs(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2,esperada=polyArea(cont)-furos.reduce((a,h)=>a+polyArea(h),0),medida=F.reduce((a,f)=>a+polyArea(f.map(i=>all[i])),0),aviso=esperada<=0||Math.abs(medida-esperada)>Math.max(1e-6,esperada*.001)?{esperada:esperada,medida:medida}:null;
    F=F.map(function(t){var a=V[t[0]],b=V[t[1]],cc=V[t[2]];return cruz(sub(b,a),sub(cc,a))[2]<0?[t[0],t[2],t[1]]:t;});var p={V:V,F:F,base:cont.map(function(_,i){return i;}),avisoTriangulacao:aviso};window.origamiV02.repairTopology(p);return p;}
// 07/12 (doug: comparar com as fotos dos links do GPT): nas fotos o focinho de bicho é uma CUNHA LARGA que nasce entre os olhos (ponte do nariz)
// e se abre até as bochechas, afinando para a frente e caindo um pouco; antes era um tubo fino abaixo dos olhos. O contorno da base contorna
// os furos dos olhos (não tampa a visão), o topo desce da ponte até a ponta e a ponta é uma placa (com narinas quando a família tem).
function cunha(o,sup){var sE=o.sE,ex=o.ex,ew=o.ew,eh=o.eh,W=o.W,H=o.H,rows=o.rows,yB0=rows[rows.length-2].y,xT=Math.max(.7*sE,(ex-ew)*.78),yT=.55*eh,yE=-eh-.35*sE,bw=Math.min(ex+ew*.5,.38*W)*(o.fino?.8:1),yM=-eh-1.2*sE,
        yB=Math.min(yM-1.2*sE,Math.max(yB0,o.pm.y-o.pm.h*.55)),bb=bw*.72,P0=[[-xT,yT],[xT,yT],[xT*1.08,yE],[bw,yM],[bb,yB],[-bb,yB],[-bw,yM],[-xT*1.08,yE]],n=P0.length,
        cx=0,cy=0;P0.forEach(function(p){cx+=p[0]/n;cy+=p[1]/n;});
    var qx=o.longo?.55:o.curto?.8:.66,qy=o.longo?.5:o.curto?.75:.6,qx2=o.fino?qx*.7:qx,L=Math.min(o.L,H*(o.dentes?.46:o.longo?.36:o.curto?.15:.24)), /* o P da enciclopédia é a fundura da máscara inteira, não do focinho (lobo dava 23 cm) */drop=(o.longo?.18:.1)*(yT-yB),zb=P0.map(function(p){return sup(p[0],p[1])[2];}),z1=Math.max.apply(null,zb)+L,
        tipXY=P0.map(function(p,i){var top=i<2;return [cx+(p[0]-cx)*qx2,cy+(p[1]-cy)*qy-drop*(top?1.6:1)];}),aneis=2,V=[],F=[],an=[];
    for(var j=0;j<=aneis+1;j++){var t=j/(aneis+1),r=[];P0.forEach(function(p,i){var b=sup(p[0],p[1]),e=[tipXY[i][0],tipXY[i][1],z1],u=t*(1.15-.15*t);r.push(V.length);V.push(j===0?b:[lerp(b[0],e[0],u),lerp(b[1],e[1],u),lerp(b[2],e[2],t)+(i<2?Math.sin(Math.PI*t)*.06*L:0)]);});an.push(r);}
    for(j=0;j<an.length-1;j++)for(var i=0;i<n;i++){var a0=an[j][i],a1=an[j][(i+1)%n],b0=an[j+1][i],b1=an[j+1][(i+1)%n];F.push([a0,a1,b1],[a0,b1,b0]);}
    var ult=an[an.length-1],cont=ult.map(function(k){return [V[k][0],V[k][1]];}),tw=Math.abs(cont[3][0]-cont[6][0]),th=Math.abs(cont[0][1]-cont[4][1]),tcx=0,tcy=0;cont.forEach(function(p){tcx+=p[0]/n;tcy+=p[1]/n;});
    var fr=o.narina?narinas(o.narina,tcx,tcy+th*.08,tw*.8,th*.8):[],pl=placa(cont,fr,function(p){return [p[0],p[1],z1];}),off=V.length;pl.V.forEach(function(p,k){if(k>=n)V.push(p);});pl.F.forEach(function(tr){F.push(tr.map(function(k){return k<n?ult[k]:off+k-n;}));});
    var p={V:V,F:F,base:an[0].slice()},c0=[cx,cy,zb.reduce(function(a,b){return a+b;},0)/n-1];Gm.orientar(p,function(c){var e=[tcx,tcy,z1-.01],d=sub(e,c0),L2=dot(d,d)||1,tt=cl(dot(sub(c,c0),d)/L2,0,1);return add(c0,mul(d,tt-.05));});
    // beira de baixo (lado sd = -1 esquerda, +1 direita; t de 0 = rosto até 1 = ponta): ponto entre os anéis, para os dentes
    function borda(sd,t){t=cl(t,0,1);var col=sd<0?5:4,f=t*(an.length-1),j0=Math.min(an.length-2,Math.floor(f)),u=f-j0,A=V[an[j0][col]],B=V[an[j0+1][col]];return [lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)];}
    return {p:p,info:{borda:borda,tip:[tcx,tcy,z1]}};}
// focinho / tromba / bico: anel da base em cima do rosto, anéis afunilando, placa (com narinas) ou ponta
function focinho(o,sup){var V=[],F=[],n=o.lados,an=[],base=[],z0=sup(o.c[0],o.c[1])[2],tmax=o.aneis+1;
    for(var i=0;i<n;i++){var a=Math.PI/2-Math.PI/n+2*Math.PI*i/n,x=o.c[0]+o.w/2*Math.cos(a),y=o.c[1]+o.h/2*Math.sin(a);base.push(V.length);V.push(sup(x,y));}an.push(base);
    for(var j=1;j<=o.aneis;j++){var t=j/o.aneis,qj=lerp(1,o.q,t),cy=o.c[1]-o.droop*t*t,cz=z0+o.L*t,r=[];for(i=0;i<n;i++){var a2=Math.PI/2-Math.PI/n+2*Math.PI*i/n;r.push(V.length);V.push([o.c[0]+o.w/2*qj*Math.cos(a2),cy+o.h/2*qj*Math.sin(a2),cz]);}an.push(r);}
    for(j=0;j<an.length-1;j++)for(i=0;i<n;i++){var a0=an[j][i],a1=an[j][(i+1)%n],b0=an[j+1][i],b1=an[j+1][(i+1)%n];F.push([a0,a1,b1],[a0,b1,b0]);}
    var ult=an[an.length-1],cE=[o.c[0],o.c[1]-o.droop,z0+o.L];
    if(o.ponta){var tip=V.length;V.push([cE[0],cE[1]-o.droop*.25,cE[2]+o.L*.18]);for(i=0;i<n;i++)F.push([ult[i],ult[(i+1)%n],tip]);}
    else{var qn=o.q,cont=ult.map(function(k){return [V[k][0],V[k][1]];}),fr=o.narina?narinas(o.narina,cE[0],cE[1],o.w*qn,o.h*qn):[],pl=placa(cont,fr,function(p){return [p[0],p[1],cE[2]];}),off=V.length;
        pl.V.forEach(function(p,k){if(k>=n)V.push(p);});pl.F.forEach(function(t){F.push(t.map(function(k){return k<n?ult[k]:off+k-n;}));});}
    var p={V:V,F:F,base:base};var eixo0=[o.c[0],o.c[1],z0],eixo1=cE;Gm.orientar(p,function(c){var d=sub(eixo1,eixo0),L2=dot(d,d)||1,t=cl(dot(sub(c,eixo0),d)/L2,0,1);return add(eixo0,mul(d,t-.08));});return p;}
// orelhas: pontuda (pirâmide A,B,C,D), folha (base larga, ponta, nervura no meio), leque, longa (coelho), caída
function orelha(tipo,s,o,sup){var W=o.W,H=o.H,k=o.escala,lado=o.lado||tipo==="folha",xe=lado?s*.40*W:s*.32*W,ye=lado?.34*H:.38*H,L=(tipo==="longa"?.55:tipo==="leque"?.30:tipo==="folha"?.34:o.alta?.36:o.peq?.2:.28)*H*k*(o.vi===2?.75:1),
        bw=(tipo==="leque"?.2:tipo==="folha"?.2:tipo==="longa"?.12:.15)*W*k,wd=(tipo==="leque"?.42:tipo==="folha"?.3:tipo==="longa"?.17:.15)*W*k,
        dirA=unit(tipo==="caida"?[s*.75,-.55,.15]:lado?[s*.62,.8,-.05]:tipo==="longa"?[s*.12,1,-.12]:[s*.3,1,-.25]);
    if(o.plano){var b0=[xe-bw/2,ye-.03*H],b1=[xe+bw/2,ye-.03*H],mB=[xe,ye],d2=[dirA[0],dirA[1]],pS=[-d2[1],d2[0]],tp=[mB[0]+d2[0]*L,mB[1]+d2[1]*L],q0=[mB[0]+d2[0]*L*.38-pS[0]*wd*.5,mB[1]+d2[1]*L*.38-pS[1]*wd*.5],q1=[mB[0]+d2[0]*L*.38+pS[0]*wd*.5,mB[1]+d2[1]*L*.38+pS[1]*wd*.5],
            bl=[mB[0]-d2[0]*.06*H,mB[1]-d2[1]*.06*H],pts=tipo==="pontuda"?[b0,bl,b1,tp]:(function(){ /* 07/12 (doug: "a orelha da infantil ficou deformada"): folha plana simétrica no próprio eixo, base entrando atrás do rosto para colar, sem bico torto */
                var dl=Math.hypot(d2[0],d2[1])||1,ax=[d2[0]/dl,d2[1]/dl],pr=[-ax[1],ax[0]],E=[],D=[],N=10,t0=-.2;for(var i=0;i<=N;i++){var t=t0+(1-t0)*i/N,tc=Math.max(0,t),h=(tipo==="longa"?.32:tipo==="leque"?.55:.5)*wd*Math.pow(Math.sin(Math.PI*(.22+.78*tc)),.85)*Math.pow(1-tc,.3),c=[mB[0]+ax[0]*L*t,mB[1]+ax[1]*L*t];
                    if(i===N){E.push(c);break;}E.push([c[0]+pr[0]*h,c[1]+pr[1]*h]);D.unshift([c[0]-pr[0]*h,c[1]-pr[1]*h]);}return E.concat(D);})();var pp=placa(pts,[],function(p){return [p[0],p[1],-.08];});pp.marca=pts.map(function(p){return [p[0],p[1],0];});return pp;}
    var B0=sup(xe-bw/2,ye),B1=sup(xe+bw/2,ye),MB=sup(xe,ye),dS=unit(sub(B1,B0)),dN=unit(cruz(dS,dirA));if(dN[2]<0)dN=mul(dN,-1);var p;
    if(tipo==="pontuda"){var C=sup(xe,ye+.05*H),tip=add(MB,add(mul(dirA,L),mul(dN,-.05*L)));p=Gm.piramide([B0,B1,C],tip);p.base=[0,1,2];return p;}
    if(tipo==="leque"){var V=[B0,MB,B1],F=[],ar=[];for(var i=0;i<=5;i++){var ph=(.1+.8*i/5)*Math.PI,pt=add(MB,add(add(mul(dS,-Math.cos(ph)*wd/2),mul(dirA,Math.sin(ph)*L)),mul(dN,(i%2?.07:-.04)*L)));ar.push(V.length);V.push(pt);}
        F.push([0,1,ar[0]]);for(i=0;i<5;i++)F.push([1,ar[i+1],ar[i]]);F.push([1,2,ar[5]]);p={V:V,F:F};Gm.orientar(p,add(MB,mul(dN,-5)));p.base=[0,1,2];p.aberta=true;return p;}
    // folha / longa / caída: nervura central dá o volume (a dobra do meio)
    var mM=add(MB,add(mul(dirA,L*.45),mul(dN,wd*.18))),Q0=add(MB,add(mul(dirA,L*.36),mul(dS,-wd*.5))),Q1=add(MB,add(mul(dirA,L*.36),mul(dS,wd*.5))),TP=add(MB,add(mul(dirA,L),mul(dN,-.06*L)));
    p={V:[B0,MB,B1,Q0,mM,Q1,TP],F:[[0,1,4],[0,4,3],[3,4,6],[1,2,4],[2,5,4],[4,5,6]]};Gm.orientar(p,add(MB,mul(dN,-6)));p.base=[0,1,2];p.aberta=true;return p;}
// ------------------------------------------------------------ registro no site
var VN=["","V1 Plana","V2 Relevo","V3 Low Poly","V4 Envolvente","V5 Capacete"],DADOS=null;
var REFERENCIAS_V04={"009":"https://www.smagapaperwood.com/product/horse-head-mask/","019":"https://www.papercraftplaza.com/category/animals/mammal/","030":"https://wintercroft.com/collections/masks/products/elephant-mask","099":"https://www.papercraftplaza.com/category/animals/mammal/","150":"https://paper-replika.com/index.php/celebration/plague-doctor-wearable-mask-paper-craft"};
function receitaHTML(fam,vi,extra){var vv=fam.var[vi-1],ml=null;try{ml=MS.modelo(ID(fam,vi,extra&&extra.sufixo));}catch(e){}
    var pecas=(ml&&ml.pecasNomes||[]).map(function(p){return "<b>"+esc(p.rot)+"</b> "+esc(p.nome);}).join(" · ");
    return (extra&&extra.topo?'<div class="rcP">'+extra.topo+"</div>":"")+"<b>Família "+esc(fam.n)+" · "+esc(fam.nome)+"</b><br>"+esc(fam.cat)+" · base "+esc(fam.base)+"<br><b>"+esc(VN[vi])+" ("+esc(vv.nome)+")</b>: "+esc(vv.texto)+
        "<br><b>Peças do documento</b>"+fam.pecas.map(function(p){return '<div class="rcP"><b>'+esc(p.nome)+"</b> ("+esc(p.tipo)+"): "+esc(p.texto)+"</div>";}).join("")+
        (pecas?"<b>Peças deste molde</b> (a letra está na aba e na marca roxa do rosto): "+pecas+"<br>":"")+"<b>Montagem</b>: "+esc(fam.montagem)+
        "<br><b>Fidelidade V04:</b> desenho original, não homologado visualmente. "+(REFERENCIAS_V04[fam.n]?'<a target="_blank" rel="noopener noreferrer" href="'+REFERENCIAS_V04[fam.n]+'">Referência externa consultada</a>':'Referência individual ainda pendente.')+"<br><b>Regras</b>: olhos retangulares de "+(3.5*cl(vv.W/23,.8,1.2)).toFixed(1).replace(".",",")+" × "+(2.5*cl(vv.W/23,.8,1.2)).toFixed(1).replace(".",",")+" cm em ±E/2; aba T = mín(12, máx(4; 0,15·L)) mm; corte linha cheia, montanha laranja, vale azul; aba com letra cola na máscara dentro da linha roxa de mesma letra."+
        (fam.nota?"<br><b>Atenção</b>: "+esc(fam.nota):"")+'<br><i>Fonte: Enciclopédia de máscaras de papel (texto de outra IA que o doug mandou em 06/12). Medidas propostas, sem teste físico.</i>';}
function ID(fam,vi,suf){return "enc"+fam.n+(suf||"")+"_v"+vi;}
function registrar(fam,opt,cfg){cfg=cfg||{};var suf=cfg.sufixo||"",grupo=cfg.grupo||("Enciclopédia · "+fam.cat),vis=cfg.vis||3,cache={};
    for(var vi=1;vi<=5;vi++)(function(vi){var id=ID(fam,vi,suf),d={id:id,n:(cfg.nome||fam.nome)+(vi===vis?"":" · "+VN[vi]),grupo:grupo,fn:function(forma){var op=Object.assign({},typeof opt==="function"?opt(vi):opt);if(forma&&forma!=="auto")op.olhoForma=forma;return gerar(fam,vi,op);},info:(cfg.info||"")+(cfg.info?" ":"")+"Enciclopédia "+fam.n+": "+fam.nome+", "+VN[vi]+".",
            fam:fam,v:vi,oculto:vi!==vis,base:ID(fam,vis,suf),variantes:function(){return [1,2,3,4,5].map(function(k){return {id:ID(fam,k,suf),rot:VN[k],dica:fam.var[k-1].nome};});},receita:function(){return receitaHTML(fam,vi,cfg);}};
        Object.defineProperty(d,"larg",{get:function(){if(cache.l)return cache.l;var m=d.fn(),x0=1e9,x1=-1e9,g=m.grupos[0];for(var f=g.de;f<g.ate;f++)m.F[f].forEach(function(i){x0=Math.min(x0,m.V[i][0]);x1=Math.max(x1,m.V[i][0]);});return (cache.l=Math.round((x1-x0)*10)/10);}});
        M[id]=d;})(vi);
    return ID(fam,vis,suf);}
MS.gerarEnciclopediaV02=gerar;
(window.MASCARAS_DADOS_V14?Promise.resolve(window.MASCARAS_DADOS_V14):fetch("dados/mascaras_enciclopedia.json?v=0612a").then(function(r){return r.json();})).then(function(D){var esp=setInterval(function(){var S=window.studio;if(!S||!S.catalogoLista||!window.oficina||!window.oficina.abrir)return;clearInterval(esp);carregar(D);},300);}).catch(function(e){console.warn("enciclopédia de máscaras não carregou",e);});
function carregar(D){DADOS=D;var fams={};D.familias.forEach(function(f){fams[f.n]=f;});
    // ---- porco com as regras do doug (06/12): orelha em folha nos lados (base larga, ponta), focinho redondo com 2 furos, bochecha larga,
    // focinho longo, gordo e magro, olhos retangulares (normais ou finos) e a versão plana infantil em camadas, sem dobra
    var P=fams["003"],GP="Máscaras · Porco (regras do doug)",gordo=function(T){T[4][3]=.56;T[4][4]+=1.2;T[4][5]+=1.4;T[5][3]=.48;T[6][3]=.30;T[3][3]=.53;},magro=function(T){T[4][3]=.44;T[5][3]=.36;T[6][3]=.19;},
        topo='Regras do doug: orelha em folha nos lados (base larga, ponta fina), focinho redondo com 2 furos (quadrado, triângulo, pedra ou redondo), bochecha larga, focinho comprido, versões gorda e magra, olhos retangulares.';
    [["gordo","Porco gordo · narinas redondas",{ajuste:gordo,narina:"redonda",W:27}],["magro","Porco magro · narinas quadradas",{ajuste:magro,narina:"quadrada",W:21,H:27}],["longo","Porco de focinho longo · narinas triangulares",{ajuste:gordo,narina:"triangulo",focinhoLongo:true,focinhoComp:1.15}],
     ["pedra","Porco gordo · narinas de pedra · olhos finos",{ajuste:gordo,narina:"pedra",olhoFino:true,W:27}]].forEach(function(q){
        var o=q[2];o.orelha="folha";o.orelhaLado=true;o.lados=10;o.mods=[{k:"orelha",nome:"Orelha em folha (lado)",n:"orelha folha"},{k:"tromba",nome:"Focinho redondo com 2 furos",n:"tromba redonda"}];
        registrar(P,o,{sufixo:"_"+q[0],nome:q[1],grupo:GP,topo:topo,info:"Porco com as regras do doug."});});
    var infantil=registrar(P,function(vi){return {orelha:"folha",orelhaLado:true,narina:"redonda",lados:12,bochechas:true,plano:true,W:20,H:20,mods:[{k:"orelha",nome:"Orelha em folha",n:"orelha folha"},{k:"tromba",nome:"Focinho redondo com 2 furos",n:"tromba redonda"}],
            contornoPlano:function(W,H){var p=[];for(var i=0;i<18;i++){var a=2*Math.PI*i/18;p.push([W/2*Math.cos(a),H/2*.95*Math.sin(a)+.6]);}return p;}};},{sufixo:"_infantil",nome:"Porco infantil plano (camadas, sem dobra)",grupo:GP,vis:1,topo:topo+" Versão infantil: redonda e plana, feita de camadas coladas (rosto, focinho, bochechas e orelhas atrás), nenhuma dobra.",info:"Porco plano para criança."});
    // o "porco" antigo passa a ser o porco gordo novo (o id continua o mesmo para o catálogo)
    if(M.porco){var pg=M[ID(P,3,"_gordo")];M.porco.fn=pg.fn;M.porco.info="Refeito em 06/12 com as regras do doug: orelha em folha nos lados, focinho redondo com 2 furos, bochecha larga.";M.porco.larg=27;M.porco.receita=pg.receita;delete MS.miniaturas.porco;}
    // ---- refeitas com o motor novo (doug 06/12): raposa (low poly feia), coelho (ponta da orelha curta), caveira (perspectiva ruim), médico da peste (olhos fora do padrão)
    var refazer={raposa:["021",{}],coelho:["004",{orelhaEsc:1.15}],caveira:["121",{}],medico_peste:["150",{}]};
    Object.keys(refazer).forEach(function(k){var fam=fams[refazer[k][0]];if(!fam||!M[k])return;var o=refazer[k][1],idn=registrar(fam,o,{sufixo:"_r",nome:M[k].n,grupo:"Enciclopédia · "+fam.cat});M[idn].oculto=true;
        M[k].fn=function(forma){return gerar(fam,3,Object.assign({},o,forma&&forma!=="auto"?{olhoForma:forma}:{}));};M[k].larg=fam.var[2].W;M[k].info="Refeita em 06/12 pelo motor da enciclopédia (olhos retangulares, grade de 7 faixas).";M[k].receita=function(){return receitaHTML(fam,3,{sufixo:"_r"});};
        delete MS.miniaturas[k];M[k].variantes=function(){return [{id:k,rot:"V3 Low Poly"}].concat([1,2,4,5].map(function(v){return {id:ID(fam,v,"_r"),rot:VN[v]};}));};});
    // ---- as 240 famílias
    D.familias.forEach(function(f){registrar(f,{});});
    // V04: variants beyond the five standard types; same physical net/assembly engine.
    [["009","_v04_cabeca","Cavalo — cabeça alongada",{focinhoComp:1.25,focinhoLarg:.72,orelha:"folha",olhoForma:"retangulo"}],["019","_v04_javali","Javali — focinho largo e presas",{focinhoComp:.65,focinhoLarg:1.23,olhoForma:"triangulo"}],["030","_v04_africano","Elefante — orelhas amplas",{orelhaEsc:2.15,olhoForma:"quadrado"}]].forEach(function(a){registrar(fams[a[0]],a[3],{sufixo:a[1],nome:a[2],grupo:"Enciclopédia · Laboratório V04",vis:3,info:"Design experimental original, sem homologação visual ou física."});});
    // V14: recuperação fiel à geometria HISTÓRICA local (não afirma ser arquivo comercial importado).
    var historical=window.PORCOS_HISTORICOS_V14;
    if(historical&&Array.isArray(historical.records))historical.records.forEach(function(r){
        var id=r.id,d=M[id],group="Máscaras · Porco (regras do doug)";
        if(d){var copy=Object.assign({},d,{id:id+"_revisao_v13",n:d.n+" · revisão procedural V13",grupo:"Enciclopédia · Revisões preservadas",oculto:false,base:null,variantes:null});M[copy.id]=copy;}
        else d={id:id,n:r.nome,grupo:group};
        d=Object.assign({},d);
        // Keep the four known visible IDs. Restore all metadata used by the original planifier.
        var oldRecipe=d.receita;d.fn=function(){return JSON.parse(JSON.stringify(r.mesh));};
        Object.defineProperty(d,"larg",{value:r.larg,writable:true,enumerable:true,configurable:true});
        d.n=r.nome;d.grupo=group;d.oculto=false;d.historico=true;d.sourceHash=r.sha256;
        d.info="Geometria histórica recuperada da V01 (preservada, sem redesenho). A origem comercial original não foi localizada. Formas dos olhos fixas nesta versão histórica.";
        d.receita=function(){return "<b>Geometria histórica preservada.</b> Não é um clone confirmado de um molde externo. "+(oldRecipe?oldRecipe():"");};
        M[id]=d;delete MS.miniaturas[id];
    });
    var fontes=window.PAPERCRAFT_FONTES_V14;
    if(fontes)Object.keys(fontes.masks).forEach(function(id){var d=M[id],f=fontes.masks[id];if(!d)return;var old=d.receita;d.receita=function(){return (old?old():"")+"<div class='rcP'><b>Molde externo para estudo:</b> <a href='"+esc(f.page)+"' target='_blank' rel='noopener noreferrer'>"+esc(f.name)+"</a> · "+esc(f.format)+" · "+esc(f.license)+". "+esc(f.status)+".</div>";};});
    // catálogo do site
    var S=window.studio;if(S&&S.catalogoLista){var L=S.catalogoLista();Object.keys(M).forEach(function(k){var d=M[k];if((!d.fam&&!d.historico)||d.oculto||L.some(function(x){return x.id==="masc_"+k;}))return;L.push({id:"masc_"+k,mid:k,n:"Máscara: "+d.n,cat:d.grupo,dif:"Intermediário",p:1,tipo:"masc",recursos:"Papercraft · enciclopédia · planificação calculada · abas com letra"});});if(window.telas&&window.telas.recatalogo)window.telas.recatalogo();}
    MS.enciclopedia={dados:D,gerar:gerar,registrar:registrar,familias:fams};MS.lista();
}
}
}());

