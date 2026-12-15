// Teste de regressão: motor real + DOM mínimo; não equivale a teste WebGL.
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),src=fs.readFileSync(path.join(root,"js/oficina.js"),"utf8");
const MO=require(path.join(root,"js/dobra_motor.js"));
const start='$("fazer").onclick=function(){',end='$("desfaz").onclick=function()';
const marker="// V1 Dobrar você mesmo: validar antes de alterar receita ou histórico.";
const a=src.indexOf(marker),b=src.indexOf(end,a);
if(a<0||b<0)throw Error("Correção não localizada");
const handler=src.slice(a,b);
const mover=src.slice(src.indexOf("function moverPadrao("),a);
const factory=new Function("MO",`var nodes={fazer:{},aviso:{},tipo:{value:"vale"},camadas:{value:"todas"},passoPct:{value:100},receita:{value:"modelo"}};var $=k=>nodes[k],RECEITAS={livre:{nome:"Livre",w:1,h:1,passos:[]},modelo:{nome:"Modelo",w:1,h:1,passos:[{t:"vinco",p:[.5,0],q:[.5,1],mover:[0,0],tipo:"vale",camadas:"todas"}]}},atual="modelo",passo=0,estados=MO.estados(RECEITAS.modelo,.0012),GAP=.0012,anim=null,marca=[],invertido=false,lado=MO.lado,cortar=MO.cortar,area=MO.area;function receita(){return RECEITAS[atual]}function lista(){}function ir(n){passo=n}function camadas(f){return f.length}
${mover}
${handler}
return {nodes,RECEITAS,run:(a,b)=>{marca=[a,b];return nodes.fazer.onclick()},get:()=>({atual,passo,estados}),step:n=>passo=n,setAnim:v=>anim=v};`);
let passed=0;const check=(v,msg)=>{assert.ok(v,msg);passed++};
let h=factory(MO);
check(h.run([2,0],[2,1])===false&&h.get().atual==="modelo"&&h.RECEITAS.livre.passos.length===0,"fora da folha");
check(h.run([0,0],[0,0])===false&&h.get().atual==="modelo","vinco nulo");
check(h.run([NaN,0],[1,1])===false,"NaN");
h.nodes.passoPct.value=50;check(h.run([.5,0],[.5,1])===false,"quadro parcial");h.nodes.passoPct.value=100;
h.setAnim(1);check(h.run([.5,0],[.5,1])===false,"animação");h.setAnim(null);
check(h.run([.5,0],[.5,1])===true&&h.get().atual==="livre"&&h.get().passo===1,"dobra válida");
h.step(0);check(h.run([0,.5],[1,.5])===false&&h.RECEITAS.livre.passos.length===1,"histórico");h.step(1);
h.nodes.tipo.value="bad";check(h.run([0,.5],[1,.5])===false,"tipo");h.nodes.tipo.value="montanha";
check(h.run([0,.5],[1,.5])===true,"segunda dobra");
let accepted=0,rejected=0;
for(let k=0;k<1000;k++){let h=factory(MO),x=(k%99+1)/100,v=k%2===0;
let ok=h.run(v?[x,0]:[2+x,0],v?[x,1]:[2+x,1]);
check(ok===v&&h.RECEITAS.livre.passos.length===(v?1:0),"stress "+k);ok?accepted++:rejected++;}
console.log(JSON.stringify({passed,accepted,rejected,scope:"motor real, DOM mínimo; sem WebGL"}));
// Empacotamento opcional explícito; preserva todos os demais bytes do HTML.
if(process.argv.includes("--sync-index")){
 const file=path.join(root,"index.html"),html=fs.readFileSync(file,"utf8");
 if(html.includes(handler)){console.log("index já sincronizado");}
 else{const p=html.indexOf(start),q=html.indexOf(end,p);
 if(p<0||q<0||html.indexOf(start,p+start.length)>=0||!html.slice(p,q).includes('if(atual!=="livre")'))throw Error("HTML divergente; sincronização recusada");
 const next=html.slice(0,p)+handler+html.slice(q);fs.writeFileSync(file,next);console.log("index sincronizado; teste visual ainda necessário");}
}
