// Aplicação local explícita do candidato. Sem --apply, apenas verifica e não escreve.
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
function aplicar(html,mascaras,helper,pairs){
  function patch(a,b){if(html.split(a).length!==2)throw Error("Âncora inválida: "+a.slice(0,100));html=html.replace(a,()=>b);}
  const marker="<script>/* js/mascaras.js */", a=html.indexOf(marker),b=html.indexOf("</script>",a);
  if(a<0||b<0)throw Error("Bloco máscaras ausente");
  html=html.slice(0,a+marker.length)+"\n"+mascaras.trim()+"\n"+html.slice(b);
  if(!html.includes("<script>/* js/catalogo_v1.js */")){
    patch("<script>/* js/simples.js */","<script>/* js/catalogo_v1.js */\n"+helper+"\n</script>\n<script>/* js/simples.js */");
    for(const [a,b] of pairs)patch(a,b);
  }
  for(const name of ["js/mascaras.js","js/catalogo_v1.js","js/simples.js"]){const a=html.indexOf("<script>/* "+name+" */"),b=html.indexOf("</script>",a);if(a<0||b<0)throw Error(name);new Function(html.slice(a+"<script>".length,b));}
  return html;
}
const pairs=[
  [
    "estado={grupo:\"todos\",busca:\"\",pagina:0,rolagem:0}",
    "estado={grupo:\"todos\",categoria:\"\",busca:\"\",pagina:0,rolagem:0}"
  ],
  [
    "estado.grupo=b.getAttribute(\"data-g\");estado.pagina=0;",
    "estado.grupo=b.getAttribute(\"data-g\");estado.categoria=\"\";estado.pagina=0;"
  ],
  [
    "function catalogo(p){var L=lista(),g=estado.grupo,b=estado.busca.toLowerCase();\n    var F=L.filter(function(m){return (g===\"todos\"||grupoDe(m)===g)&&(!b||String(m.n).toLowerCase().indexOf(b)>=0);}),tot=Math.max(1,Math.ceil(F.length/POR));estado.pagina=Math.min(estado.pagina,tot-1);",
    "function catalogo(p){var L=lista(),g=estado.grupo,V=window.catalogoV1,seq=(catalogo.seq=(catalogo.seq||0)+1),cats=V.categorias(L,g,grupoDe),M=window.mascaras&&window.mascaras.M;\n    if(cats.indexOf(estado.categoria)<0)estado.categoria=\"\";var F=V.filtrar(L,estado.busca,g,estado.categoria,grupoDe,M),tot=Math.max(1,Math.ceil(F.length/POR));estado.pagina=Math.max(0,Math.min(estado.pagina,tot-1));"
  ],
  [
    "<input class=\"sBusca\" placeholder=\"🔎 Procurar pelo nome (ex.: barco, castelo, tsuru)\"",
    "<input class=\"sBusca\" aria-label=\"Pesquisar catálogo\" placeholder=\"🔎 Nome, categoria, variação ou recurso\""
  ],
  [
    "'<div class=\"sGrade\"></div><div class=\"sPag2\"></div>';",
    "'<div class=\"sTopo\"><label>Categoria <select class=\"sCategoria\"><option value=\"\">Todas as categorias</option>'+cats.map(function(cat){return '<option value=\"'+esc(cat)+'\"'+(cat===estado.categoria?' selected':'')+'>'+esc(cat)+'</option>';}).join('')+'</select></label><span role=\"status\">'+F.length+' modelos encontrados</span></div><div class=\"sGrade\"></div><div class=\"sPag2\"></div>';"
  ],
  [
    "var grade=p.querySelector(\".sGrade\");F.slice(estado.pagina*POR,(estado.pagina+1)*POR).forEach(function(m){",
    "var grade=p.querySelector(\".sGrade\"),fila=[];F.slice(estado.pagina*POR,(estado.pagina+1)*POR).forEach(function(m){"
  ],
  [
    "c.onclick=function(){abrir(m);};grade.appendChild(c);});",
    "c.onclick=function(){abrir(m);};grade.appendChild(c);if(m.tipo===\"masc\"&&!m.foto&&!(S.miniaturas&&S.miniaturas[m.id]))fila.push({m:m,card:c});});\n    (function prox(){if(seq!==catalogo.seq||!p.isConnected||!fila.length)return;var item=fila.shift(),m=item.m,im=item.card.querySelector(\".im\");if(item.card.isConnected&&im){try{var MS=window.mascaras;if(!MS||!MS.M[m.mid])throw Error(\"Modelo ainda não disponível\");var u=MS.miniaturas[m.mid]||(MS.miniaturas[m.mid]=MS.miniatura(m.mid));if(!u||u===\"data:,\")throw Error(\"Miniatura vazia\");if(S.miniaturas)S.miniaturas[m.id]=u;var pic=document.createElement(\"img\");pic.alt=m.n;pic.src=u;pic.decoding=\"async\";im.replaceChildren(pic);}catch(e){im.title=\"Miniatura indisponível; abra o modelo para tentar novamente.\";im.textContent=\"Miniatura indisponível\";}}setTimeout(prox,25);})();"
  ],
  [
    "estado.grupo=x.getAttribute(\"data-c\");estado.pagina=0;",
    "estado.grupo=x.getAttribute(\"data-c\");estado.categoria=\"\";estado.pagina=0;"
  ],
  [
    "var bi=p.querySelector(\".sBusca\"),t0;bi.oninput=function(){clearTimeout(t0);t0=setTimeout(function(){estado.busca=bi.value;",
    "p.querySelector(\".sCategoria\").onchange=function(){estado.categoria=this.value;estado.pagina=0;estado.rolagem=0;catalogo(p);};\n    var bi=p.querySelector(\".sBusca\"),t0;bi.oninput=function(){clearTimeout(t0);t0=setTimeout(function(){if(seq!==catalogo.seq)return;estado.busca=bi.value;"
  ],
  [
    "var lista_=CAT.filter(function(m){return (filtro===\"Todos\"||m.cat===filtro)&&(!busca||m.n.toLowerCase().indexOf(busca)>=0);}),",
    "var lista_=window.catalogoV1.filtrar(CAT,busca,\"todos\",filtro===\"Todos\"?\"\":filtro,function(){return \"todos\";},window.mascaras&&window.mascaras.M),"
  ]
];
const target=path.join(root,"index.html"),orig=fs.readFileSync(target,"utf8"),mascaras=fs.readFileSync(path.join(root,"js/mascaras.js"),"utf8"),helper=fs.readFileSync(path.join(root,"js/catalogo_v1.js"),"utf8");
const next=aplicar(orig,mascaras,helper,pairs);
if(aplicar(next,mascaras,helper,pairs)!==next)throw Error("Patch não idempotente");
if(process.argv.includes("--apply")&&next!==orig){fs.writeFileSync(target+".catalogo-v1.tmp",next);fs.renameSync(target+".catalogo-v1.tmp",target);}
console.log(JSON.stringify({syntax:"ok",idempotent:true,changed:next!==orig,applied:process.argv.includes("--apply"),bytes:Buffer.byteLength(next)}));
