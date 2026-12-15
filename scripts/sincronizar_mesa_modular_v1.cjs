"use strict";
// Gera a cópia embutida a partir do mesmo bloco da oficina, sem alterar os demais scripts.
const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),file=path.join(root,"index.html");
const src=fs.readFileSync(path.join(root,"js/oficina.js"),"utf8"),html=fs.readFileSync(file,"utf8");
const a="var modDados=null,modTimer=null",b="// --- física (faixa)";
function range(x){const i=x.indexOf(a),j=x.indexOf(b,i);if(i<0||j<i||x.indexOf(a,i+1)>=0)throw Error("bloco ambíguo");return [i,j];}
const [i,j]=range(src),[k,l]=range(html),out=html.slice(0,k)+src.slice(i,j)+html.slice(l);
if(process.argv.includes("--check")){if(out!==html)process.exitCode=1;}else if(out!==html){const tmp=file+".modular.tmp";fs.writeFileSync(tmp,out,{flag:"wx"});fs.renameSync(tmp,file);}
