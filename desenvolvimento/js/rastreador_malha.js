// Rastreamento visual e estrutural da malha 3D (02/12/2026).
// Mede sem alterar a fisica: deformacao das ligacoes, vincos conectados e
// aproximacao de camadas encostadas. Funciona no navegador e em testes Node.
(function(raiz, fabrica){
  var api=fabrica();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  raiz.TecidoRastreadorCalculos=api;
  if(raiz.document)instalar(raiz,api);

  function instalar(w,calc){
    var d=w.document,aberto=false,historico=[],pontos3d=null,ultimoN=0;
    var css=d.createElement("style");css.textContent=
      "#rastreioMalha{position:fixed;right:10px;top:10px;width:292px;z-index:9;background:var(--painel);color:var(--texto);border:1px solid var(--borda);border-radius:11px;padding:10px;box-shadow:0 4px 18px rgba(0,0,0,.16);font:12.5px/1.35 system-ui,Segoe UI,sans-serif;display:none}"+
      "#rastreioMalha h2{font-size:15px;margin:0 0 6px}#rastreioMalha .rg{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0}"+
      "#rastreioMalha .rm{background:var(--fundo);border-radius:7px;padding:6px}#rastreioMalha .rm b{display:block;font-size:16px}"+
      "#rastreioMalha .rok{color:var(--ok)}#rastreioMalha .rav{color:#b7791f}#rastreioMalha .rruim{color:var(--perigo)}"+
      "#rastreioMalha canvas{width:100%;height:62px;background:var(--fundo);border-radius:6px;display:block}#rastreioMalha label{font-size:12px}"+
      "@media(max-width:700px){#rastreioMalha{top:auto;bottom:8px;right:8px;width:calc(100vw - 16px);max-height:42vh;overflow:auto}}";
    d.head.appendChild(css);
    var painel=d.createElement("div");painel.id="rastreioMalha";painel.innerHTML=
      '<button id="rfchar" style="float:right">Fechar</button><h2>Rastreamento estrutural</h2><div id="restado"></div>'+
      '<div class="rg"><div class="rm">Dobras conectadas<b id="rdobras">0</b></div><div class="rm">Vinco mais forte<b id="rangulo">0\u00b0</b></div>'+
      '<div class="rm">Deforma\u00e7\u00e3o p95<b id="rp95">0%</b></div><div class="rm">Pior ponto<b id="rmax">0%</b></div>'+
      '<div class="rm">Pilha estimada<b id="rcamadas">1 camada</b></div><div class="rm">Contatos de camada<b id="rcontatos">0</b></div></div>'+
      '<canvas id="rhist" width="540" height="116"></canvas><div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-top:6px">'+
      '<label><input id="rrealce" type="checkbox" checked> Real\u00e7ar tens\u00e3o/vincos no 3D</label><button id="rexportar">Baixar relat\u00f3rio</button></div>'+
      '<div style="color:var(--fraco);margin-top:5px">Vermelho = deforma\u00e7\u00e3o. Roxo = vinco. Camadas s\u00e3o uma estimativa por proximidade 3D de pontos distantes na folha.</div>';
    d.body.appendChild(painel);
    var grupo=d.getElementById("nova")&&d.getElementById("nova").parentNode,botao=d.createElement("button");
    botao.id="abrirRastreio";botao.textContent="\ud83e\uddec Rastrear dobras";botao.title="Mostra a estrutura, as camadas e a tens\u00e3o da malha 3D";
    if(grupo)grupo.appendChild(botao);

    function entrada(){return {pos:w.pos,cons:w.cons,rest0:w.rest0,curvaturas:typeof w.curvaturas==="function"?w.curvaturas():null,NX:w.NX,NZ:w.NZ,uv:w.uvA,h:w.h,espessura:w.ESP,limiarVinco:w.LIMV};}
    function classe(v,a,b){return v>b?"rruim":v>a?"rav":"rok";}
    function textoPct(v){return (v*100).toFixed(v<.01?2:1).replace(".",",")+"%";}
    function analisar(){return calc.analisar(entrada());}
    function foto(){var r=analisar();return {dobras:r.dobras,vincos:r.pontosVinco,angulo_max_graus:+r.anguloMaxGraus.toFixed(1),deformacao_p95:+r.deformacaoP95.toFixed(5),deformacao_max:+r.deformacaoMax.toFixed(5),camadas_estimadas:r.camadasEstimadas,contatos_camadas:r.contatosCamadas,estado:r.estado};}
    function atualizar3d(r){
      if(!w.THREE||!w.cena)return;if(!pontos3d){var g=new THREE.BufferGeometry();g.addAttribute("position",new THREE.BufferAttribute(new Float32Array(0),3));g.addAttribute("color",new THREE.BufferAttribute(new Float32Array(0),3));pontos3d=new THREE.Points(g,new THREE.PointsMaterial({size:.30,vertexColors:THREE.VertexColors,depthTest:false,transparent:true,opacity:.9}));pontos3d.renderOrder=12;w.cena.add(pontos3d);}
      pontos3d.visible=!!d.getElementById("rrealce").checked;if(!pontos3d.visible)return;
      var pp=[],cc=[],cv=typeof w.curvaturas==="function"?w.curvaturas():null;
      for(var k=0;k<w.N;k++){var e=r.deformacaoPorNo[k]||0,v=cv&&cv[k]||0;if(e<.015&&v<w.LIMV)continue;pp.push(w.pos[k*3],w.pos[k*3+1]+.10,w.pos[k*3+2]);if(e>=.015)cc.push(1,.08,.02);else cc.push(.62,.08,.9);}
      pontos3d.geometry.addAttribute("position",new THREE.BufferAttribute(new Float32Array(pp),3));pontos3d.geometry.addAttribute("color",new THREE.BufferAttribute(new Float32Array(cc),3));pontos3d.geometry.computeBoundingSphere();
    }
    function grafico(){var c=d.getElementById("rhist"),g=c.getContext("2d"),W=c.width,H=c.height;g.clearRect(0,0,W,H);g.strokeStyle=getComputedStyle(d.documentElement).getPropertyValue("--borda");g.beginPath();g.moveTo(0,H-18);g.lineTo(W,H-18);g.stroke();if(historico.length<2)return;
      function linha(cor,fn,max){g.strokeStyle=cor;g.lineWidth=3;g.beginPath();historico.forEach(function(x,i){var px=i/(historico.length-1)*W,py=H-18-Math.min(1,fn(x)/max)*(H-26);if(i)g.lineTo(px,py);else g.moveTo(px,py);});g.stroke();}
      linha("#d23b2f",function(x){return x.deformacaoP95;},.08);linha("#7b2cbf",function(x){return x.anguloMaxGraus;},180);g.fillStyle="#697386";g.font="18px system-ui";g.fillText("vermelho: deforma\u00e7\u00e3o   roxo: vinco",8,H-2);
    }
    function atualizar(){if(!aberto)return;var r;try{r=analisar();}catch(e){d.getElementById("restado").textContent="N\u00e3o consegui medir: "+e.message;return;}
      if(ultimoN!==w.N){historico=[];ultimoN=w.N;}historico.push(r);if(historico.length>120)historico.shift();
      var furando=(d.getElementById("solido")||{}).textContent||"",ruim=furando.indexOf("Atravessando")>=0;r.estado=ruim?"Papel atravessando":r.deformacaoP95>.03?"Deforma\u00e7\u00e3o alta":r.deformacaoP95>.015?"Aten\u00e7\u00e3o":"Estrutura est\u00e1vel";
      var es=d.getElementById("restado");es.textContent=r.estado;es.className=ruim?"rruim":classe(r.deformacaoP95,.015,.03);
      d.getElementById("rdobras").textContent=r.dobras;d.getElementById("rangulo").textContent=Math.round(r.anguloMaxGraus)+"\u00b0";
      d.getElementById("rp95").textContent=textoPct(r.deformacaoP95);d.getElementById("rp95").className=classe(r.deformacaoP95,.015,.03);
      d.getElementById("rmax").textContent=textoPct(r.deformacaoMax);d.getElementById("rmax").className=classe(r.deformacaoMax,.04,.08);
      d.getElementById("rcamadas").textContent=r.camadasEstimadas+(r.camadasEstimadas===1?" camada":" camadas");d.getElementById("rcontatos").textContent=r.contatosCamadas;
      grafico();atualizar3d(r);
    }
    botao.onclick=function(){aberto=!aberto;painel.style.display=aberto?"block":"none";botao.classList.toggle("ativo",aberto);if(aberto)atualizar();};
    d.getElementById("rfchar").onclick=function(){aberto=false;painel.style.display="none";botao.classList.remove("ativo");if(pontos3d)pontos3d.visible=false;};
    d.getElementById("rrealce").onchange=function(){if(pontos3d)pontos3d.visible=this.checked;};
    d.getElementById("rexportar").onclick=function(){var pacote={o_que:"rastreamento estrutural da malha 3D",data:new Date().toISOString(),folha:{largura_cm:w.LW,comprimento_cm:w.LH,espaco_cm:w.h,NX:w.NX,NZ:w.NZ},atual:foto(),historico:historico.map(function(x){return {t:x.t,dobras:x.dobras,angulo_max_graus:x.anguloMaxGraus,deformacao_p95:x.deformacaoP95,deformacao_max:x.deformacaoMax,camadas_estimadas:x.camadasEstimadas,contatos_camadas:x.contatosCamadas};})};var a=d.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(pacote,null,2)],{type:"application/json"}));a.download="rastreamento_dobras_"+Date.now()+".json";a.click();};
    setInterval(atualizar,500);w.tecidoRastreador={foto:foto,atualizar:atualizar,get historico(){return historico;}};
  }
})(typeof window!=="undefined"?window:globalThis,function(){
  function percentil(v,p){if(!v.length)return 0;v.sort(function(a,b){return a-b;});return v[Math.min(v.length-1,Math.floor((v.length-1)*p))];}
  function analisar(d){
    if(!d||!d.pos||!d.cons||!d.rest0)throw new Error("dados da malha incompletos");
    var n=d.pos.length/3|0,nc=d.rest0.length,deforms=[],porNo=new Float32Array(n),max=0;
    for(var q=0;q<nc;q++){if(d.cons[q*3+2]===2)continue;var a=d.cons[q*3],b=d.cons[q*3+1],dx=d.pos[b*3]-d.pos[a*3],dy=d.pos[b*3+1]-d.pos[a*3+1],dz=d.pos[b*3+2]-d.pos[a*3+2],r=d.rest0[q]||1,e=Math.abs(Math.sqrt(dx*dx+dy*dy+dz*dz)/r-1);deforms.push(e);if(e>porNo[a])porNo[a]=e;if(e>porNo[b])porNo[b]=e;if(e>max)max=e;}
    var cv=d.curvaturas||new Float32Array(n),lim=d.limiarVinco||1.2,vistos=new Uint8Array(n),dobras=0,pontosVinco=0,angMax=0,NX=d.NX||n,NZ=d.NZ||1;
    for(var k=0;k<n;k++){if(cv[k]<lim)continue;pontosVinco++;if(cv[k]>angMax)angMax=cv[k];if(vistos[k])continue;dobras++;var fila=[k];vistos[k]=1;while(fila.length){var x=fila.pop(),i=x%NX,j=x/NX|0;for(var dj=-1;dj<=1;dj++)for(var di=-1;di<=1;di++){if(!di&&!dj)continue;var ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NZ)continue;var y=jj*NX+ii;if(!vistos[y]&&cv[y]>=lim){vistos[y]=1;fila.push(y);}}}}
    var contato=contatos(d,n,NX),p95=percentil(deforms,.95);
    return {t:Date.now(),dobras:dobras,pontosVinco:pontosVinco,anguloMaxGraus:angMax*180/Math.PI,deformacaoP95:p95,deformacaoMax:max,deformacaoPorNo:porNo,camadasEstimadas:contato.camadas,contatosCamadas:contato.pares,estado:p95>.03?"alto":p95>.015?"atencao":"ok"};
  }
  function contatos(d,n,NX){var P=d.pos,uv=d.uv,h=d.h||1,R=Math.max((d.espessura||.18)*2.5,h*.9),R2=R*R,cel=R,mapa={},grade=new Int32Array(n*3),vizinhos=new Uint16Array(n),pares=0;
    function chave(x,y,z){return x+"|"+y+"|"+z;}for(var k=0;k<n;k++){var x=Math.floor(P[k*3]/cel),y=Math.floor(P[k*3+1]/cel),z=Math.floor(P[k*3+2]/cel);grade[k*3]=x;grade[k*3+1]=y;grade[k*3+2]=z;(mapa[chave(x,y,z)]||(mapa[chave(x,y,z)]=[])).push(k);}
    for(var k=0;k<n;k++){var gx=grade[k*3],gy=grade[k*3+1],gz=grade[k*3+2],ik=k%NX,jk=k/NX|0;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++)for(var c=-1;c<=1;c++){var lista=mapa[chave(gx+a,gy+b,gz+c)]||[];for(var z=0;z<lista.length;z++){var m=lista[z];if(m<=k)continue;var longe=uv?Math.hypot((uv[k*2]-uv[m*2])*(d.NX||1),(uv[k*2+1]-uv[m*2+1])*(d.NZ||1))>3:Math.abs(m%NX-ik)>3||Math.abs((m/NX|0)-jk)>3;if(!longe)continue;var dx=P[m*3]-P[k*3],dy=P[m*3+1]-P[k*3+1],dz=P[m*3+2]-P[k*3+2];if(dx*dx+dy*dy+dz*dz<=R2){pares++;vizinhos[k]++;vizinhos[m]++;}}}}
    var camadas=1;for(var k=0;k<n;k++)if(vizinhos[k]+1>camadas)camadas=vizinhos[k]+1;return {pares:pares,camadas:camadas};
  }
  return {analisar:analisar,percentil:percentil};
});
