"use strict";
const fs=require("node:fs"),path=require("node:path");
function sincronizar(html,source){
 const st='var ray=new THREE.Raycaster(),plano=new THREE.Plane(new THREE.Vector3(0,0,1),0),previa=null;',en='Array.prototype.forEach.call(document.querySelectorAll("#visoes button")',tag="<script>/* js/oficina.js */";
 function bounds(s){let i=s.indexOf(st),j=s.indexOf(en,i);if(i<0||j<i||s.indexOf(st,i+st.length)>=0)throw Error("Bloco de criação livre ausente ou duplicado");return [i,j];}
 function rep(s,a,b){if(s.split(a).length!==2)throw Error("Âncora ausente ou duplicada: "+a);return s.replace(a,b);}
 if(html.split(tag).length!==2)throw Error("Oficina embutida ausente ou duplicada");
 const a=html.indexOf(tag)+tag.length,b=html.indexOf("</script>",a);if(b<a)throw Error("Fim da oficina não encontrado");
 let emb=html.slice(a,b),[x,y]=bounds(source),[u,v]=bounds(emb),block=source.slice(x,y);
 if(!block.includes("function validarEstadoLivre")||!block.includes("window.confirm(")||/<\/script\b/i.test(block))throw Error("Fonte não validada");
 emb=emb.slice(0,u)+block+emb.slice(v);
 for(const [old,next] of [
 ["function escolher(k){","function escolher(k){cancelarMarcaLivre();pararAnimacaoLivre();"],
 ["function ir(i){","function ir(i){cancelarMarcaLivre();pararAnimacaoLivre();"],
 ['$("passoPct").oninput=mostrar;','$("passoPct").oninput=function(){cancelarMarcaLivre();pararAnimacaoLivre();mostrar();};'],
 ['function animar(){var r=receita();','function animar(){cancelarMarcaLivre();var r=receita();']]){
 if(!emb.includes(next))emb=rep(emb,old,next);
 }
 new Function(emb);
 return html.slice(0,a)+emb+html.slice(b);
}
module.exports={sincronizar};
if(require.main===module){
 const args=process.argv.slice(2);if(args.some(a=>a!=="--check"))throw Error("Uso: node sincronizar_criacao_livre_v1.js [--check]");
 const p=path.join(__dirname,"index.html"),s=fs.readFileSync(path.join(__dirname,"js","oficina.js"),"utf8"),old=fs.readFileSync(p,"utf8"),novo=sincronizar(old,s);
 if(novo===old){console.log("OK: criação livre sincronizada");}
 else if(args.includes("--check")){console.error("ERRO: index não sincronizado");process.exitCode=1;}
 else{const tmp=p+".livre-v1-"+process.pid+".tmp";try{fs.writeFileSync(tmp,novo,{encoding:"utf8",flag:"wx"});fs.renameSync(tmp,p);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}console.log("OK: bloco de criação livre atualizado");}
}
