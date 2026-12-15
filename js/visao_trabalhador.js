// Leitura de manual em worker. Validação de entradas antes de calcular.
// Limites explícitos: a interface atual produz máscaras de até 220px.
importScripts("dobra_motor.js","visao_origami.js");
(function(){
"use strict";
function validarMascara(q, rotulo){
    if(!q || !Number.isInteger(q.w) || !Number.isInteger(q.h) ||
       q.w<1 || q.h<1 || q.w>512 || q.h>512 ||
       !q.m || q.m.length!==q.w*q.h)
        throw new Error(rotulo+": dimensões ou pixels inválidos.");
    var area=0;
    for(var i=0;i<q.m.length;i++){
        var p=q.m[i];
        if(!Number.isInteger(p)||p<0||p>3)throw new Error(rotulo+": classe de pixel inválida.");
        if(p)area++;
    }
    if(area<4 || q.area!==area)throw new Error(rotulo+": máscara vazia, pequena ou área inconsistente.");
}
function validar(d){
    if(!d||!Array.isArray(d.mascaras)||d.mascaras.length<2||d.mascaras.length>128)
        throw new Error("Envie entre 2 e 128 quadros válidos por manual.");
    d.mascaras.forEach(function(q,i){validarMascara(q,"Quadro "+(i+1));});
    if(d.opc!=null && (typeof d.opc!=="object"||Array.isArray(d.opc)))
        throw new Error("Opções inválidas.");
    if(d.opc&&d.opc.final!=null)validarMascara(d.opc.final,"Modelo final");
    if(d.ordens!=null){
        if(!Array.isArray(d.ordens)||d.ordens.length<1||d.ordens.length>8)
            throw new Error("Envie de 1 a 8 ordens candidatas.");
        d.ordens.forEach(function(o){
            if(!Array.isArray(o)||o.length!==d.mascaras.length||
               new Set(o).size!==o.length||o.some(function(i){return !Number.isInteger(i)||i<0||i>=d.mascaras.length;}))
                throw new Error("Ordem de leitura deve ser uma permutação dos quadros.");
        });
    }
}
self.onmessage=function(e){
    try{
        var d=e.data;validar(d);
        var op=Object.assign({},d.opc,{progresso:function(i,n,txt){postMessage({tipo:"progresso",i:i,n:n,txt:txt});}});
        // Uma única ordem explícita também deve ser respeitada.
        var ord=d.ordens, ms=d.mascaras, r;
        if(ord&&ord.length>1)r=self.visaoOrigami.aprenderEmOrdens(ms,ord,op);
        else r=self.visaoOrigami.aprender(ord?ord[0].map(function(i){return ms[i];}):ms,op);
        postMessage({tipo:"fim",r:r});
    }catch(err){postMessage({tipo:"erro",msg:String(err&&err.message||err)});}
};
}());
