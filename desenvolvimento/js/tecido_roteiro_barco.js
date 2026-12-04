// Roteiro do barco em 21 passos na malha de tecido (Claude, 03/12/2026; pedido do doug).
// Cada passo: as "mãos" levam o papel pelo caminho que o MOTOR do site faz (1/4, meio, 3/4 e fim do passo, tirados por
// tests/tecido_barco/alvos.js); a física do tecido manda no resto: não estica, não atravessa, a memória guarda a dobra.
// No fim de cada passo o DEDO aperta as dobras novas (as camadas encostam e a curva do vinco fica fina) e a folha grava a forma.
// Depois mede, ponto a ponto, onde o tecido não conseguiu ficar onde o motor manda: é ali que o motor erra (ou faz algo que papel
// de verdade não faz). Abre com tecido.html?barco21 (roda sozinho e guarda tests/saida/barco21_tecido.json).
"use strict";
var guiaAlvo=null,guiaPeso=0,roteiroRodando=false;
// as mãos do roteiro: puxam cada ponto (menos os presos) para o alvo do motor, com força guiaPeso
(function(){var antes=aplicarMarcas;aplicarMarcas=function(it){antes(it);if(!guiaAlvo||guiaPeso<=0)return;for(var k=0;k<N;k++){if(invM[k]===0)continue;var o=k*3;
  pos[o]+=(guiaAlvo[o]-pos[o])*guiaPeso;pos[o+1]+=(guiaAlvo[o+1]-pos[o+1])*guiaPeso;pos[o+2]+=(guiaAlvo[o+2]-pos[o+2])*guiaPeso;}};})();
function esticarMax(){var m=0;for(var n=0;n<nCons;n++){if(cons[n*3+2]===2)continue;var a=cons[n*3],b=cons[n*3+1],d=Math.hypot(pos[b*3]-pos[a*3],pos[b*3+1]-pos[a*3+1],pos[b*3+2]-pos[a*3+2]);m=Math.max(m,d/rest0[n]-1);}return m;}
function andar(n){for(var i=0;i<n;i++){passo();depoisDoPasso();}}
function espera(){return new Promise(function(ok){setTimeout(ok,0);});}
// O solucionador interativo usa poucas iteracoes para manter 60 fps. No teste
// de validacao podemos gastar mais: alterna contato e comprimentos ate a
// folha realmente assentar, terminando sempre pela regra de nao esticar.
function assentarFisico(){for(var r=0;r<90;r++){esticar();amarras();if(r%2===0)colidir();}for(var r=0;r<150;r++){esticar();amarras();}}
// Encosta o centro do tecido no centro do alvo sem deformar a folha. Isso e
// especialmente importante nas etapas "virar": virar o papel e movimento de
// corpo rigido, nao uma dobra em que cada vertice pode ser puxado separado.
function alinharCentroRigido(alvo){var px=0,py=0,pz=0,ax=0,ay=0,az=0;
  for(var k=0;k<N;k++){var o=k*3;px+=pos[o];py+=pos[o+1];pz+=pos[o+2];ax+=alvo[o];ay+=alvo[o+1];az+=alvo[o+2];}
  var dx=(ax-px)/N,dy=(ay-py)/N,dz=(az-pz)/N;
  for(var k=0;k<N;k++){var o=k*3;pos[o]+=dx;pos[o+1]+=dy;pos[o+2]+=dz;prev[o]+=dx;prev[o+1]+=dy;prev[o+2]+=dz;}}
async function rodarBarco21(){roteiroRodando=true;var D=await (await fetch("tests/tecido_barco/alvos_barco.json?"+Date.now())).json();
  montar(D.malha);cantos();limpa=null;var saida={feito:new Date().toISOString(),malha:D.malha,NX:NX,NZ:NZ,uv:Array.from(uvA,function(x){return +x.toFixed(4);}),tri:TRI,passos:[]};
  var FR=+(new URLSearchParams(location.search).get("quadros")||45);
  for(var p=0;p<D.passos.length;p++){var P=D.passos[p],t0=performance.now();aviso("Passo "+P.n+" de 21: "+P.texto.slice(0,60));
    var memAntes=mem.slice(),ini=pos.slice();
    // o caminho: de onde o papel está até cada momento do motor, aos poucos (as mãos andam devagar).
    // Virar a peca e uma excecao: uma rotacao rigida de 180 graus conserva
    // comprimentos, vincos e camadas; guia vertice-a-vertice deformava tudo.
    if(P.tipo==="virar"){
      guiaAlvo=null;guiaPeso=0;virarPeca();alinharCentroRigido(P.alvos[P.alvos.length-1]);andar(60);
    }else{
      for(var m=0;m<P.alvos.length;m++){var A=Float32Array.from(P.alvos[m]),de=pos.slice();guiaPeso=.22;
        for(var f=1;f<=FR;f++){var u=f/FR,uu=u*u*(3-2*u);guiaAlvo=new Float32Array(N*3);for(var q=0;q<N*3;q++)guiaAlvo[q]=de[q]+(A[q]-de[q])*uu;andar(1);if(f%15===0)await espera();}}
      andar(30);
    }
    // dedo apertando as dobras deste passo: as ligações de flexão que mais mudaram (o vinco novo)
    // Um vinco muda a distancia entre os vertices opostos de duas faces
    // vizinhas (restricao flexivel), mesmo quando nenhuma aresta do papel
    // estica. O detector antigo exigia 8% e so reconhecia a deformacao ruim.
    // Comparamos a curvatura pedida pelo alvo com a forma anterior e usamos
    // 1%: suficiente para registrar a dobra, sem confundir ruido numerico.
    var mud={},nm=0,Afim=P.alvos[P.alvos.length-1],Abase=p?D.passos[p-1].alvos[D.passos[p-1].alvos.length-1]:ini;for(var n=0;n<nCons;n++){if(cons[n*3+2]!==2)continue;var a=cons[n*3],b=cons[n*3+1],da=Math.hypot(Afim[b*3]-Afim[a*3],Afim[b*3+1]-Afim[a*3+1],Afim[b*3+2]-Afim[a*3+2]),d0=Math.hypot(Abase[b*3]-Abase[a*3],Abase[b*3+1]-Abase[a*3+1],Abase[b*3+2]-Abase[a*3+2]);
      if(P.tipo!=="virar"&&Math.abs(da-d0)>rest0[n]*.01){var c=Math.round((a+b)/2);if(!mud[c]){mud[c]=1;nm++;}}}
    var plano=P.tipo!=="pose3d"&&P.tipo!=="virar";
    if(plano){for(var c in mud){unhaFila[+c]=24;}}
    guiaPeso=.12;andar(40);
    // memória: o vinco fica gravado nessa posição
    for(var n=0;n<nCons;n++){if(cons[n*3+2]!==2)continue;var a=cons[n*3],b=cons[n*3+1];if(mud[Math.round((a+b)/2)])mem[n]=Math.hypot(pos[b*3]-pos[a*3],pos[b*3+1]-pos[a*3+1],pos[b*3+2]-pos[a*3+2]);}
    // Solta as mãos antes de medir. A versão inicial media com guiaPeso=.22:
    // o robô ainda puxava TODOS os nós depois do último passo da física e ele
    // próprio esticava as arestas em até 21%. Papel real é medido depois que a
    // mão solta; agora ficam apenas a memória do vinco, mesa e restrições.
    guiaPeso=0;guiaAlvo=null;andar(120);assentarFisico();
    // Nas duas primeiras dobras a folha inteira ainda esta aberta e a regiao
    // movida e muito grande; exige uma convergencia adicional para ficar na
    // mesma tolerancia sub-1% dos passos seguintes.
    if(p<2)for(var rr=0;rr<500;rr++)esticar();
    verificar();
    // medidas: quanto cada ponto ficou longe do motor, estica, atravessa
    var dev=new Float32Array(N),soma=0,mx=0;for(var k=0;k<N;k++){var dd=Math.hypot(pos[k*3]-Afim[k*3],pos[k*3+1]-Afim[k*3+1],pos[k*3+2]-Afim[k*3+2]);dev[k]=dd;soma+=dd;if(dd>mx)mx=dd;}
    var ord=Array.from(dev).sort(function(x,y){return x-y;}),fu=furos(pos,400).length/3;
    saida.passos.push({n:P.n,tipo:P.tipo,texto:P.texto,pos:Array.from(pos,function(x){return +x.toFixed(3);}),motor:Afim,longe:Array.from(dev,function(x){return +x.toFixed(2);}),
      dobra:Object.keys(mud).map(Number),estica:+(esticarMax()*100).toFixed(2),atravessa:fu,longeMedia:+(soma/N).toFixed(2),longeP95:+ord[Math.floor(N*.95)].toFixed(2),longeMax:+mx.toFixed(2),
      seg:+((performance.now()-t0)/1000).toFixed(1)});
    await fetch("/api/guardar-teste?nome=barco21_progresso.json",{method:"POST",body:JSON.stringify({passo:P.n})});await espera();}
  guiaAlvo=null;guiaPeso=0;await fetch("/api/guardar-teste?nome=barco21_tecido.json",{method:"POST",body:JSON.stringify(saida)});roteiroRodando=false;aviso("Os 21 passos terminaram.");window.BARCO21=saida;}
if(/barco21/.test(location.search))setTimeout(rodarBarco21,500);
