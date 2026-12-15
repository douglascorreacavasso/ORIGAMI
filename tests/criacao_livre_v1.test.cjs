"use strict";
const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const {sincronizar}=require("../sincronizar_criacao_livre_v1.js");
function loadMotor(code){const m={exports:{}};new Function("module",code)(m);return m.exports;}
function blocoHtml(html,file){const tag="<script>/* "+file+" */",i=html.indexOf(tag)+tag.length;return html.slice(i,html.indexOf("</script>",i));}
function run(MO,source){
 const st=source.indexOf('var ray=new THREE.Raycaster()'),en=source.indexOf('Array.prototype.forEach.call(document.querySelectorAll("#visoes button")',st);
 const h=new Function("MO",String.raw`
 var nodes={},$=function(id){return nodes[id]||(nodes[id]={value:"",className:"",textContent:""});};
 var ctl={enabled:true},handlers={},cv={addEventListener:function(k,f){handlers[k]=f;},getBoundingClientRect:function(){return {width:100,height:100,left:0,top:0};}};
 var document={addEventListener:function(k,f){handlers[k]=f;}},window={confirm:function(){return false;}};
 var THREE={Raycaster:function(){this.setFromCamera=function(){};this.ray={intersectPlane:function(_,v){v.x=0;v.y=0;return v;}};},Plane:function(){},Vector2:function(){},Vector3:function(){}};
 var cam={},GAP=.0012,anim=null,marca=[],marcando=false,invertido=false,atual="livre",passo=0,estados=[],RECEITAS,lado=MO.lado,cortar=MO.cortar,area=MO.area;
 function receita(){return RECEITAS[atual];}function calcular(){estados=MO.estados(receita(),GAP);}
 function pararAnimacaoDobras(){anim=null;}function ver(){}function lista(){}function camadas(f){return f.length;}
 function ir(i){passo=i;cancelarMarcaLivre();$("passoPct").value=100;}
 function escolher(k){cancelarMarcaLivre();atual=k;calcular();passo=0;}
 `+source.slice(st,en)+String.raw`
 return {init:function(r,k){RECEITAS={livre:{nome:"Livre",w:1,h:1,passos:[]},catalogo:r};atual=k||"catalogo";calcular();passo=receita().passos.length;cancelarMarcaLivre();anim=null;$("passoPct").value=100;$("tipo").value="vale";$("camadas").value="todas";window.confirm=function(){return false;};},
 mark:function(a,b){marca=[a,b];invertido=false;},setStep:function(i){passo=i;},node:$,act:function(k){$(k).onclick.call($(k));},
 state:function(){return {atual:atual,passo:passo,receitas:RECEITAS,estados:estados,marca:marca,marcando:marcando,enabled:ctl.enabled};},
 key:function(){handlers.keydown({key:"Escape"});},invert:function(){invertido=true;},confirm:function(v){window.confirm=function(){return v;};}};`)(MO);
 let checks=0,accepted=0,rejected=0,random=20261215,maxFaces=0;
 function assert(ok,msg){checks++;if(!ok)throw Error(msg);}
 function rand(){random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296;}
 function snap(){const x=h.state();return JSON.stringify([x.atual,x.passo,x.receitas,x.estados]);}
 const cat=()=>({nome:"Catálogo",w:1,h:1,corParaBaixo:true,passos:[{p:[.5,0],q:[.5,1],mover:[0,0],tipo:"vale",camadas:"todas",t:"teste"}]});
 for(const [a,b] of [[[0,0],[0,0]],[[Infinity,0],[1,1]],[[NaN,0],[1,1]],[[2,0],[2,1]],[[0,0],[0,1]],[[0,0],[1e-12,1e-12]]]){
 h.init(cat());h.mark(a,b);let old=snap();h.act("fazer");assert(snap()===old,"entrada inválida alterou o projeto");
 }
 h.init(cat());h.mark([.2,0],[.2,1]);h.node("passoPct").value=50;let old=snap();h.act("fazer");assert(snap()===old,"quadro parcial alterou projeto");
 h.node("passoPct").value=100;h.node("tipo").value="x";h.act("fazer");assert(snap()===old,"tipo inválido alterou projeto");
 h.node("tipo").value="vale";h.node("camadas").value="x";h.act("fazer");assert(snap()===old,"camada inválida alterou projeto");
 h.init(cat());h.setStep(0);h.mark([.3,0],[.3,1]);let original=JSON.stringify(h.state().receitas.catalogo);h.act("fazer");let x=h.state();assert(x.atual==="livre"&&x.passo===1&&x.receitas.livre.passos.length===1&&x.receitas.livre.corParaBaixo,"ramificação da etapa zero falhou");assert(JSON.stringify(x.receitas.catalogo)===original,"receita aprovada modificada");
 h.setStep(0);h.mark([.7,0],[.7,1]);old=snap();h.act("fazer");assert(snap()===old,"histórico substituído sem confirmação");h.confirm(true);h.act("fazer");assert(h.state().passo===1&&h.state().receitas.livre.passos[0].p[0]===.7,"substituição confirmada falhou");
 h.act("desfaz");assert(h.state().passo===0,"desfazer falhou");h.act("marcar");assert(!h.state().enabled,"câmera não bloqueada");h.key();assert(h.state().enabled&&!h.state().marcando,"Escape não liberou câmera");h.act("marcar");h.act("marcar");assert(h.state().enabled,"cancelamento por botão falhou");
 h.act("limpar");assert(h.state().receitas.livre.passos.length===0&&!h.state().receitas.livre.corParaBaixo,"limpeza não restaurou folha");
 for(let seq=0;seq<40;seq++){
 h.init(cat(),"livre");
 for(let n=0;n<8;n++){
 const state=h.state(),f=state.estados[state.passo],vs=f.flatMap(p=>p.p),axis=n%2,vals=vs.map(v=>v[axis]),lo=Math.min(...vals),hi=Math.max(...vals),k=lo+(hi-lo)*(.15+.7*rand());
 let a=axis===0?[k,-2]:[-2,k],b=axis===0?[k,2]:[2,k];if(n===7&&seq%2===0)b=a.slice();
 h.mark(a,b);h.node("tipo").value=rand()<.5?"vale":"montanha";h.node("camadas").value=rand()<.4?"cima":"todas";if(rand()<.5)h.invert();
 const before=snap(),p0=state.passo;h.act("fazer");const after=h.state();
 if(after.passo===p0+1){accepted++;const fs=after.estados[after.passo];maxFaces=Math.max(maxFaces,fs.length);assert(Math.abs(fs.reduce((s,p)=>s+MO.areaUV(p.p),0)-1)<1e-7,"perda material");assert(fs.every(p=>p.p.every(v=>v.every(Number.isFinite))),"vértice inválido");assert(MO.camadasOk(fs).ok,"camadas inválidas");}
 else{rejected++;assert(snap()===before,"rejeição deixou mutação");}
 }}
 assert(accepted>100&&rejected>=20,"cobertura insuficiente");
 return {checks,accepted,rejected,operations:accepted+rejected,seed:20261215,sequences:40,maxFaces};
}
const source=fs.readFileSync(path.join(root,"js/oficina.js"),"utf8"),engine=fs.readFileSync(path.join(root,"js/dobra_motor.js"),"utf8"),html=fs.readFileSync(path.join(root,"index.html"),"utf8"),updated=sincronizar(html,source);
if(sincronizar(updated,source)!==updated)throw Error("Sincronização não idempotente");
console.log(JSON.stringify({source:run(loadMotor(engine),source),embeddedCandidate:run(loadMotor(blocoHtml(updated,"js/dobra_motor.js")),blocoHtml(updated,"js/oficina.js")),indexAlreadySynchronized:updated===html},null,2));
