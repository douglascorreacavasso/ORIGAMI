/* ORIGAMI: núcleo de integridade V1. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OrigamiBancoIntegrity=api;})(typeof globalThis!=='undefined'?globalThis:this,function factory(){
  "use strict";
  const allowed=k=>/^(studio_|origami_)/.test(k)&&k.length<=256;
  const listKeys=new Set(["studio_meus","studio_avioes","studio_formas","studio_popup_recentes","studio_favoritos"]);
  const objectKeys=new Set(["studio_popup2","origami_livro_popup_v1"]);
  const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  function snapshot(storage){
    const out=Object.create(null);
    for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&allowed(k)){const v=storage.getItem(k);if(typeof v!=="string")throw Error("Leitura incompleta do banco");out[k]=v;}}
    return out;
  }
  function canonical(data){const sorted=Object.create(null);Object.keys(data).sort().forEach(k=>sorted[k]=data[k]);return JSON.stringify(sorted);}
  function validate(data){
    if(!plain(data))throw Error("Banco inválido: esperado objeto");
    const out=Object.create(null);
    for(const k of Object.keys(data)){
      if(!allowed(k)||typeof data[k]!=="string")throw Error("Chave ou valor incompatível: "+k.slice(0,80));
      if(listKeys.has(k)||objectKeys.has(k)){
        let v;try{v=JSON.parse(data[k]);}catch(e){throw Error("JSON interno inválido: "+k);}
        if(listKeys.has(k)&&!Array.isArray(v)||objectKeys.has(k)&&!plain(v))throw Error("Estrutura incompatível: "+k);
      }
      out[k]=data[k];
    }
    return out;
  }
  function decode(raw){
    if(typeof raw!=="string"||raw.length>16*1024*1024)throw Error("Backup excede o limite de 16 Mi de caracteres");
    const v=JSON.parse(raw);
    if(!plain(v))throw Error("Formato de backup inválido");
    if(Object.prototype.hasOwnProperty.call(v,"dados")){
      if(v.programa&&v.programa!=="Origami Studio")throw Error("Programa incompatível");
      if(v.schema&&v.schema!=="origami-banco/1")throw Error("Versão de backup incompatível");
      return validate(v.dados);
    }
    return validate(v);
  }
  function conflicts(a,b){return Object.keys(b).filter(k=>Object.prototype.hasOwnProperty.call(a,k)&&a[k]!==b[k]);}
  function apply(storage,data){
    const incoming=validate(data),old=snapshot(storage),changed=Object.keys(incoming).filter(k=>old[k]!==incoming[k]),done=[];
    try{
      for(const k of changed){storage.setItem(k,incoming[k]);done.push(k);}
      for(const k of changed)if(storage.getItem(k)!==incoming[k])throw Error("Verificação após escrita falhou");
    }catch(e){
      let failed=false;
      for(const k of done.reverse()){try{if(Object.prototype.hasOwnProperty.call(old,k))storage.setItem(k,old[k]);else storage.removeItem(k);}catch(_){failed=true;}}
      try{if(canonical(snapshot(storage))!==canonical(old))failed=true;}catch(_){failed=true;}
      if(failed)throw Error("Falha de gravação e reversão incompleta; preserve o backup anterior.");
      throw Error("Importação revertida: "+e.message);
    }
    return changed.length;
  }
  function createQueue(read,send,ack,notify=()=>{}){
    let last=canonical(ack),inFlight=null;
    const dirty=()=>canonical(read())!==last;
    async function flush(){
      if(inFlight)return inFlight;
      inFlight=(async()=>{
        for(;;){
          const data=read(),s=canonical(data);
          if(s===last)return true;
          notify("pending");
          try{if(await send(s)!==true)throw Error("Sem confirmação positiva");}
          catch(e){notify("error");return false;}
          last=s;notify("saved");
        }
      })();
      try{return await inFlight;}finally{inFlight=null;}
    }
    return {dirty,flush};
  }
  return {snapshot,canonical,validate,decode,conflicts,apply,createQueue};
});
