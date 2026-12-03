// Trabalhador da leitura de manual (Claude, 08/11): roda a busca de dobras fora da tela, para a página não travar.
importScripts("dobra_motor.js","visao_origami.js");
onmessage=function(e){var d=e.data;try{var op=Object.assign({},d.opc,{progresso:function(i,n,txt){postMessage({tipo:"progresso",i:i,n:n,txt:txt});}}),r=d.ordens&&d.ordens.length>1?self.visaoOrigami.aprenderEmOrdens(d.mascaras,d.ordens,op):self.visaoOrigami.aprender(d.mascaras,op);postMessage({tipo:"fim",r:r});}
    catch(err){postMessage({tipo:"erro",msg:String(err&&err.message||err)});}};
