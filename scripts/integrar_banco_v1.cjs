/* Uso: node scripts/integrar_banco_v1.cjs [--check]. Execute na raiz. */
const fs=require("node:fs");
function patchIndex(source){
 const startToken="<script>/* js/banco_local.js */", endToken="</script>";
 const replacement='<script src="js/banco_integridade.js"></script>\n<script src="js/banco_local_v1.js"></script>';
 if(source.includes(replacement)){if(source.includes(startToken))throw Error("Integração ambígua");return source;}
 const start=source.indexOf(startToken),end=source.indexOf(endToken,start);
 if(start<0||end<0||source.indexOf(startToken,start+1)>=0||!source.slice(start,end).includes("window.bancoLocal="))throw Error("Bloco legado não reconhecido; não alterar.");
 return source.slice(0,start)+replacement+source.slice(end+endToken.length);
}
const path="index.html", original=fs.readFileSync(path,"utf8"), patched=patchIndex(original);
if(patchIndex(patched)!==patched)throw Error("Integração não idempotente");
if(process.argv.includes("--check")){console.log("Integração possível; nenhum arquivo escrito.");}else if(original===patched){console.log("Integração já aplicada.");}else{const temp=path+".banco-v1.tmp";fs.writeFileSync(temp,patched,{flag:"wx"});fs.renameSync(temp,path);console.log("Integração aplicada; revise git diff antes do commit.");}
