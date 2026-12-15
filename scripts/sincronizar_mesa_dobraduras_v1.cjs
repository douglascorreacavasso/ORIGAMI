'use strict';
const fs=require('node:fs'),path=require('node:path');
const legacy="$(\"fazer\").onclick=function(){\n    if(marca.length<2){$(\"aviso\").textContent=\"Marque dois pontos primeiro.\";return;}\n    if(atual!==\"livre\"){RECEITAS.livre.passos=receita().passos.slice(0,passo).map(function(x){return x;});RECEITAS.livre.w=receita().w;RECEITAS.livre.h=receita().h;atual=\"livre\";$(\"receita\").value=\"livre\";calcular();}\n    var f=estados[estados.length-1],mv=moverPadrao(f,marca[0],marca[1]);\n    if(!mv){$(\"aviso\").textContent=\"Essa linha não cruza o papel.\";return;}\n    RECEITAS.livre.passos.push({t:($(\"tipo\").value===\"vale\"?\"Dobre em vale\":\"Dobre em montanha\")+\" na linha marcada\"+($(\"camadas\").value===\"cima\"?\", só nas camadas de cima.\":\".\"),p:marca[0],q:marca[1],mover:mv,tipo:$(\"tipo\").value,camadas:$(\"camadas\").value});\n    calcular();lista();ir(RECEITAS.livre.passos.length);marca=[];var c=camadas(estados[passo]);\n    $(\"aviso\").textContent=c+\" camadas no ponto mais grosso.\";};\n";
function sincronizar(html,source){
 const tag="<script>/* js/oficina.js */",a=html.indexOf(tag),b=html.indexOf("</script>",a+tag.length);
 if(a<0||b<0||html.indexOf(tag,a+tag.length)>=0)throw Error("Bloco oficina ausente ou duplicado");
 const start='$("fazer").onclick=function(){',end='$("desfaz").onclick=';
 const recorte=s=>{const i=s.indexOf(start),j=s.indexOf(end,i);if(i<0||j<0||s.indexOf(start,i+start.length)>=0)throw Error("Limite do manipulador inválido");return [i,j,s.slice(i,j)];};
 const bloco=html.slice(a+tag.length,b),[i,j,atual]=recorte(bloco),novo=recorte(source)[2];
 if(!novo.includes("Só altera o projeto")||/<\/script\b/i.test(novo))throw Error("Candidato inesperado");
 if(atual===novo)return html;
 if(atual!==legacy)throw Error("Manipulador embutido divergiu; revise manualmente, sem sobrescrever mudanças.");
 const atualizado=bloco.slice(0,i)+novo+bloco.slice(j);
 new Function(atualizado);
 return html.slice(0,a+tag.length)+atualizado+html.slice(b);
}
module.exports={sincronizar};
if(require.main===module){
 const args=process.argv.slice(2);if(args.some(x=>x!=="--check"))throw Error("Use --check ou nenhum argumento");
 const file=path.join(__dirname,"../index.html"),source=fs.readFileSync(path.join(__dirname,"../js/oficina.js"),"utf8"),html=fs.readFileSync(file,"utf8"),next=sincronizar(html,source);
 if(next===html){console.log("Oficina sincronizada");}
 else if(args.includes("--check")){console.error("Sincronização pendente");process.exitCode=1;}
 else {const tmp=file+".mesa-v1-"+process.pid+".tmp";try{fs.writeFileSync(tmp,next,{encoding:"utf8",flag:"wx"});fs.renameSync(tmp,file);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}console.log("Manipulador sincronizado; demais blocos preservados.");}
}
