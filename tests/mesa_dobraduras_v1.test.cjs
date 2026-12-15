'use strict';
const fs=require('node:fs'),path=require('node:path');
const testFn=function(source,M){
const a=source.indexOf("function moverPadrao("),b=source.indexOf('$("desfaz").onclick=',a);
if(a<0||b<0)throw Error("boundary");
const harness=`const MO=M,lado=M.lado,cortar=M.cortar,area=M.area,GAP=.0012;let atual,passo,estados,marca,marcando,invertido=false;let ctl={enabled:true};let RECEITAS;let elements={fazer:{}};const $=id=>elements[id];const receita=()=>RECEITAS[atual],calcular=()=>{estados=MO.estados(receita(),GAP);},lista=()=>{},ir=i=>{passo=i;},camadas=f=>f.length,pararAnimacaoDobras=()=>{};`;
const scenarios=`let total=0,fail=0,by={};function check(name,fn){by[name]??={pass:0,fail:0};total++;try{if(!fn())throw Error("assert");by[name].pass++}catch(e){fail++;by[name].fail++;}}function reset(k="base"){RECEITAS={base:{w:1,h:1,passos:[{p:[.5,0],q:[.5,1],mover:[0,.5]}]},livre:{w:1,h:1,passos:[]}};atual=k;passo=0;elements={aviso:{},fazer:elements.fazer,receita:{value:k},tipo:{value:"vale"},camadas:{value:"todas"},marcar:{},passoPct:{value:100}};marca=[];marcando=false;calcular();}function snap(){return JSON.stringify({atual,passo,RECEITAS,estados})}
for(let i=0;i<512;i++){const t=.05+.9*i/511;reset();marca=[[2,t],[3,t+1]];let before=snap();check("linha_externa_preserva",()=>{$("fazer").onclick();return before===snap()});reset();marca=[[t,t],[t,t]];before=snap();check("pontos_iguais_preservam",()=>{$("fazer").onclick();return before===snap()});reset();marca=[[t,0],[t,1]];const original=JSON.stringify(RECEITAS.base);check("vinco_valido",()=>{$("fazer").onclick();return atual==="livre"&&passo===1&&RECEITAS.livre.passos.length===1&&JSON.stringify(RECEITAS.base)===original&&estados[1].every(f=>f.p.every(p=>p.every(Number.isFinite)))});}
reset("livre");RECEITAS.livre.passos=[{p:[.5,0],q:[.5,1],mover:[0,.5]}];calcular();marca=[[0,.5],[1,.5]];let before=snap();check("historico_posterior_preservado",()=>{$("fazer").onclick();return snap()===before});
reset();passo=1;elements.passoPct.value=50;marca=[[0,.5],[1,.5]];before=snap();check("quadro_parcial_preservado",()=>{$("fazer").onclick();return snap()===before});
reset();marca=[[NaN,0],[1,1]];before=snap();check("nan_preservado",()=>{$("fazer").onclick();return snap()===before});
reset();marca=[[.3,0],[.3,1]];before=snap();const originalMotor=MO.estados;MO.estados=()=>{throw Error("falha simulada")};try{check("falha_motor_preserva",()=>{$("fazer").onclick();return snap()===before});}finally{MO.estados=originalMotor;}
return {total,fail,by};`;
return new Function("M",harness+source.slice(a,b)+scenarios)(M);
};
const source=fs.readFileSync(path.join(__dirname,'../js/oficina.js'),'utf8'),M=require('../js/dobra_motor.js');
const report=testFn(source,M);console.log(JSON.stringify({source:report},null,2));if(report.fail)process.exitCode=1;
if(process.argv.includes("--embedded")){const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");function block(name){const tag="<script>/* js/"+name+" */",a=html.indexOf(tag),b=html.indexOf("</script>",a+tag.length);if(a<0||b<0)throw Error("Missing "+name);return html.slice(a+tag.length,b);}const w={};new Function("window",block("dobra_motor.js"))(w);const e=testFn(block("oficina.js"),w.dobraMotor);console.log(JSON.stringify({embedded:e},null,2));if(e.fail)process.exitCode=1;}

