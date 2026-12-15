/* Projetos e Banco de Dados V1 — integração do núcleo, sem alterar a API legada. */
(function(){
"use strict";
var B=window.OrigamiBancoIntegrity,local=false,arquivo="",timer=null,queue=null,blocked=false,disk=null,status="",bad=false;
function show(msg,error){
  status=msg;bad=!!error;
  function render(){
    if(!document.body)return;
    var box=document.getElementById("origamiBancoStatus");
    if(!box){
      box=document.createElement("aside");box.id="origamiBancoStatus";box.setAttribute("role","status");box.setAttribute("aria-live","polite");
      box.style.cssText="position:fixed;bottom:12px;left:12px;max-width:min(520px,90vw);padding:9px 12px;border-radius:8px;z-index:10000;font:13px system-ui;box-shadow:0 2px 12px #0004";
      document.body.appendChild(box);
    }
    box.style.background=bad?"#842e31":"#173b32";box.style.color="#fff";box.textContent=status;box.hidden=!bad;
    if(blocked&&disk){
      var button=document.createElement("button");button.type="button";button.textContent="Exportar cópia do disco";button.style.marginLeft="8px";button.onclick=function(){download(disk,"banco_disco_origami.json");};box.appendChild(button);
    }
  }
  if(document.body)render();else document.addEventListener("DOMContentLoaded",render,{once:true});
}
function read(){return B.snapshot(window.localStorage);}
function download(data,name){
  var blob=new Blob([JSON.stringify({programa:"Origami Studio",schema:"origami-banco/1",quando:new Date().toISOString(),dados:data},null,1)],{type:"application/json"});
  if(window.exportar&&window.exportar.baixar){window.exportar.baixar(blob,name);return;}
  var a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},30000);
}
function send(body){
  return new Promise(function(resolve){
    if(blocked){resolve(false);return;}
    try{
      var x=new XMLHttpRequest();x.open("POST","/api/banco",true);x.timeout=15000;x.setRequestHeader("Content-Type","application/json");
      x.onload=function(){try{resolve(x.status>=200&&x.status<300&&JSON.parse(x.responseText).ok===true);}catch(e){resolve(false);}};
      x.onerror=x.ontimeout=x.onabort=function(){resolve(false);};x.send(body);
    }catch(e){resolve(false);}
  });
}
function schedule(ms){clearTimeout(timer);timer=setTimeout(function(){timer=null;gravar();},ms);}
async function gravar(){
  if(!queue||blocked)return !blocked;
  try{var ok=await queue.flush();if(!ok)schedule(5000);return ok;}
  catch(e){show("Banco local: não foi possível ler ou salvar. Exporte uma cópia antes de fechar.",true);schedule(5000);return false;}
}
try{
  if(!window.ORIGAMI_SITE){
    var x=new XMLHttpRequest();x.open("GET","/api/banco",false);x.send(null);
    if(x.status===200){
      var r=JSON.parse(x.responseText);
      if(r&&r.ok===true){
        arquivo=r.arquivo||"";disk=B.validate(r.dados||{});
        var browser=read();
        if(B.conflicts(browser,disk).length){
          blocked=true;show("Conflito entre navegador e disco. Sincronização suspensa; exporte ambas as cópias antes de resolver.",true);
        }else{
          B.apply(window.localStorage,disk);
          local=true;
          queue=B.createQueue(read,send,disk,function(state){
            if(state==="error")show("Gravação sem confirmação do servidor. Nova tentativa automática; não feche sem exportar.",true);
            if(state==="saved")show("Banco confirmado pelo servidor.",false);
          });
          if(queue.dirty())schedule(1500);
        }
      }else throw Error("Resposta inválida");
    }else throw Error("Servidor indisponível");
  }
}catch(e){blocked=true;show("Banco do computador indisponível ou inválido. Dados do navegador preservados; exporte uma cópia.",true);}
if(local){
  var set0=Storage.prototype.setItem,rem0=Storage.prototype.removeItem;
  Storage.prototype.setItem=function(k,v){set0.apply(this,arguments);if(this===window.localStorage&&/^(studio_|origami_)/.test(k))schedule(1500);};
  Storage.prototype.removeItem=function(k){rem0.apply(this,arguments);if(this===window.localStorage&&/^(studio_|origami_)/.test(k))schedule(1500);};
  window.addEventListener("storage",function(e){if(e.storageArea===window.localStorage&&(e.key===null||/^(studio_|origami_)/.test(e.key)))schedule(1500);});
  window.addEventListener("beforeunload",function(e){try{if(queue.dirty()){e.preventDefault();e.returnValue="";}}catch(_){e.preventDefault();e.returnValue="";}});
}
function exportar(){try{download(read(),"meu_banco_origami.json");}catch(e){show("Não consegui exportar: "+e.message,true);}}
function importar(arq,pronto){
  if(arq.size>16*1024*1024){pronto(Error("Arquivo excede 16 MiB."));return;}
  var reader=new FileReader();
  reader.onerror=reader.onabort=function(){pronto(Error("Leitura do arquivo interrompida."));};
  reader.onload=async function(){
    try{
      if(blocked)throw Error("Sincronização suspensa. Exporte as cópias antes de importar.");
      var d=B.decode(reader.result),old=read(),conf=B.conflicts(old,d);
      if(conf.length){
        if(!window.confirm("O backup altera "+conf.length+" parte(s) existentes. Será oferecida uma cópia do estado atual. Continuar?"))throw Error("Importação cancelada.");
        download(old,"checkpoint_antes_importacao.json");
      }
      var n=B.apply(window.localStorage,d);
      if(local&&!(await gravar()))throw Error("Importação aplicada no navegador, mas ainda não confirmada no disco. Exporte e aguarde a nova tentativa.");
      pronto(null,n);
    }catch(e){pronto(e);}
  };
  reader.readAsText(arq);
}
function resumo(){var o=read(),f=function(k){try{return (JSON.parse(o[k]||"[]")||[]).length||0;}catch(e){return 0;}},livro=0;try{var L=JSON.parse(o.origami_livro_popup_v1||"null");livro=L&&L.paginas?L.paginas.length:0;}catch(e){}return {meus:f("studio_meus"),avioes:f("studio_avioes"),recentes:f("studio_popup_recentes"),paginasLivro:livro,chaves:Object.keys(o).length,bytes:JSON.stringify(o).length};}
window.bancoLocal={local:local,arquivo:function(){return arquivo;},exportar:exportar,importar:importar,resumo:resumo,gravarAgora:gravar};
}());
