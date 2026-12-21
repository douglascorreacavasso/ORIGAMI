// Candidato PTSA Manuais V1; Node.js 18+. Sem dependências. Por padrão, não altera arquivos.
function patch(src){
 const block=(s,n)=>s.split("<script>/* js/"+n+".js */")[1].split("</script>")[0];
 function once(s,a,b){if(s.split(a).length!==2)throw Error("Âncora ausente ou ambígua: "+a.slice(0,80));return s.replace(a,()=>b)}
 const p0=block(src,"pdf_manual");let p=p0;
 p=once(p,'function pdf(canvases,opc){opc=opc||{};',`async function pdf(canvases,opc){opc=opc||{};
    if(!Array.isArray(canvases)||!canvases.length)throw new Error("Manual sem páginas.");
    if(opc.papel&&!Object.prototype.hasOwnProperty.call(PAPEL,opc.papel))throw new Error("Formato de papel inválido.");`);
 p=once(p,`    return Promise.all(canvases.map(function(c){return new Promise(function(ok){c.toBlob(function(b){b.arrayBuffer().then(function(ab){ok({w:c.width,h:c.height,d:new Uint8Array(ab)});});},"image/jpeg",opc.qualidade||.9);});})).then(function(imgs){`,`    var imgs=[];
    for(var j=0;j<canvases.length;j++){
        var factory=typeof canvases[j]==="function",c;
        try{
            c=factory?await canvases[j]():canvases[j];
            if(!c||!Number.isFinite(c.width)||!Number.isFinite(c.height)||c.width<=0||c.height<=0)throw new Error("Canvas inválido");
            var blob=await new Promise(function(ok,fail){c.toBlob(function(b){b?ok(b):fail(new Error("Codificação JPEG retornou vazio"));},"image/jpeg",opc.qualidade||.9);});
            var d=new Uint8Array(await blob.arrayBuffer());
            if(d.length<4||d[0]!==255||d[1]!==216||d[d.length-2]!==255||d[d.length-1]!==217)throw new Error("JPEG inválido");
            imgs.push({w:c.width,h:c.height,d:d});
        }catch(e){throw new Error("Página "+(j+1)+": "+e.message);}
        finally{if(factory&&c){c.width=0;c.height=0;}}
        if(opc.progresso)opc.progresso(j+1,canvases.length);
    }
    {`);
 p=once(p,'var total=3+n*3,xref=tam,linhas=',`var info=3+n*3,title="FEFF",raw=String(opc.titulo||"Manual");
        for(var t=0;t<raw.length;t++)title+=raw.charCodeAt(t).toString(16).padStart(4,"0");
        obj(info,function(){add("<< /Producer (Origami Studio) /Title <"+title+"> >>");});
        var total=info+1,xref=tam,linhas=`);
 const tail=p.split('add(linhas.join("\\n")')[1].split('\n')[0];
 p=once(p,'add(linhas.join("\\n")'+tail,`add(linhas.join("\\n")+"\\ntrailer\\n<< /Size "+total+" /Root 1 0 R /Info "+info+" 0 R >>\\nstartxref\\n"+xref+"\\n%%EOF\\n");`);
 p=once(p,'return new Blob(partes,{type:"application/pdf"});});}','return new Blob(partes,{type:"application/pdf"});}}');
 p=once(p,'document.body.appendChild(caixa);var pg=div.cloneNode(true);','document.body.appendChild(caixa);try{var pg=div.cloneNode(true);');
 p=once(p,'document.body.removeChild(caixa);return c;}','return c;}finally{caixa.remove();}}');
 const m0=block(src,"telas_manual");let m=m0;
 m=once(m,'function render(p,i,dest){var d=el("div","mpPag "+cfg.estilo+" "+cfg.ori);','function render(p,i,dest){var d=el("div","mpPag "+cfg.estilo+" "+cfg.ori+(cfg.papel==="carta"?" carta":""));');
 const a=m.indexOf('function exportarPdf(){'),b=m.indexOf('function exportar(){',a);if(a<0||b<0)throw Error("Âncoras exportação");
 m=m.slice(0,a)+`var exportando=false;
async function exportarPdf(){
    if(exportando)return;
    var bt=$("mgExp"),txt=bt.textContent,tmp=null;
    exportando=true;bt.disabled=true;
    try{
        gerar();if(!paginas.length)throw new Error("Este modelo não tem passos de dobra para virar manual.");
        var lista=paginas.slice(),chave=modeloId,config=JSON.stringify(cfg),nome=receita().nome||"origami";
        var largura=cfg.papel==="carta"?(cfg.ori==="paisagem"?1056:816):(cfg.ori==="paisagem"?1123:794);
        tmp=el("div");tmp.style.cssText="position:fixed;left:-30000px;top:0;width:"+largura+"px";document.body.appendChild(tmp);
        var b=await window.pdfManual.pdf(lista.map(function(pg,i){return async function(){
            if(modeloId!==chave||JSON.stringify(cfg)!==config)throw new Error("Configuração mudou durante a exportação. Tente novamente.");
            tmp.replaceChildren();
            var d=render(pg,i,tmp);d.style.boxShadow="none";d.style.borderRadius="0";
            await Promise.all(Array.from(d.querySelectorAll("img")).map(function(im){return im.decode();}));
            if(modeloId!==chave||JSON.stringify(cfg)!==config)throw new Error("Configuração mudou durante a exportação.");
            return window.pdfManual.paginaParaCanvas(d,largura,cfg.qual==="alta"?2:1.6);
        };}),{papel:cfg.papel,paisagem:cfg.ori==="paisagem",titulo:"Manual - "+nome,progresso:function(i,n){bt.textContent="Gerando PDF "+i+"/"+n+"…";}});
        window.exportar.baixar(b,window.exportar.nomeArq("manual_"+nome,"pdf"));
        window.exportar.aviso("Manual em PDF com "+lista.length+" páginas salvo ("+(b.size/1048576).toFixed(1).replace(".",",")+" MB).");
    }catch(e){window.exportar.aviso("Não consegui gerar o PDF: "+e.message);}
    finally{if(tmp)tmp.remove();exportando=false;bt.disabled=false;bt.textContent=txt;}
}
`+m.slice(b);
 m=once(m,'function exportar(){if(!$("mgFmt")','function exportar(){if(exportando)return;if(!$("mgFmt")');
 m=once(m,`var css=Array.prototype.map.call(document.querySelectorAll('link[rel=stylesheet]'),function(l){return '<link rel="stylesheet" href="'+l.href+'">';}).join("");`,`var css=Array.prototype.map.call(document.querySelectorAll('head style,head link[rel=stylesheet]'),function(l){return l.tagName==="STYLE"?l.outerHTML:'<link rel="stylesheet" href="'+l.href+'">';}).join("");`);
 m=once(m,'$("mgPapel").onchange=function(){cfg.papel=this.value;};','$("mgPapel").onchange=function(){cfg.papel=this.value;livro();};');
 m=once(m,'modeloId=O.atualId()&&O.RECEITAS[O.atualId()]&&O.RECEITAS[O.atualId()].passos.length?O.atualId():"balao";pag=0;cab();livro();','var novo=O.atualId()&&O.RECEITAS[O.atualId()]&&O.RECEITAS[O.atualId()].passos.length?O.atualId():"balao";if(novo!==modeloId){removidas={};brancos=0;cfg.branco=false;$("mgBranco").checked=false;}modeloId=novo;pag=0;cab();livro();');
 m=once(m,'modeloId=this.value;pag=0;removidas={};brancos=0;cab();livro();','modeloId=this.value;pag=0;removidas={};brancos=0;cfg.branco=false;$("mgBranco").checked=false;cab();livro();');
 m=once(m,'display:none}.mgMini:hover .mgApaga{display:block}','display:none}.mgMini:hover .mgApaga,.mgMini:focus-within .mgApaga{display:block}');
 new Function(p);new Function(m);
 src=once(src,p0,p);src=once(src,m0,m);
 return once(src,'.mpPag.paisagem{aspect-ratio:297/210}', '.mpPag.paisagem{aspect-ratio:297/210}.mpPag.carta{aspect-ratio:216/279}.mpPag.carta.paisagem{aspect-ratio:279/216}');
}
async function test(oldSrc,newSrc,TE,B){
 const code=s=>s.split("<script>/* js/pdf_manual.js */")[1].split("</script>")[0];
 const load=s=>{let w={};new Function("window","TextEncoder","Blob",code(s))(w,TE,B);return w.pdfManual.pdf};
 const old=load(oldSrc),candidate=load(newSrc);let active=0,peak=0,released=0;
 function canvas(mode){let w=100,h=140;return {get width(){return w},set width(v){w=v;if(v===0)released++},get height(){return h},set height(v){h=v},toBlob(cb){active++;peak=Math.max(active,peak);Promise.resolve().then(()=>{active--;cb(mode==="null"?null:{arrayBuffer:async()=>Uint8Array.from(mode==="bad"?[1,2,3,4]:[255,216,255,217]).buffer})})}}}
 const decode=async b=>Array.from(new Uint8Array(await b.arrayBuffer()),x=>String.fromCharCode(x)).join("");
 const base=await decode(await old(Array.from({length:30},()=>canvas()),{papel:"A4"}));const baseline={pages:30,peak,inlineInfo:base.includes("/Info <<")};
 const tests=[];function check(name,ok,extra={}){tests.push({name,ok,...extra});if(!ok)throw Error(name)}
 for(const [paper,land,n,w,h] of [["A4",false,1,595.28,841.89],["A4",true,100,841.89,595.28],["carta",false,500,612,792],["carta",true,1000,792,612]]){
  active=peak=released=0;let progress=0;const b=await candidate(Array.from({length:n},()=>()=>canvas()),{papel:paper,paisagem:land,titulo:"Papel (ação)",progresso:i=>progress=i});
  const s=await decode(b),xref=Number(s.match(/startxref\n(\d+)/)[1]),rows=s.slice(xref).split("\n"),count=Number(rows[1].split(" ")[1]);let valid=rows[0]==="xref";
  for(let i=1;i<count;i++){const off=Number(rows[i+2].slice(0,10));valid=valid&&s.slice(off,off+String(i).length+6)===i+" 0 obj";}
  check(paper+" "+land+" "+n,valid&&s.includes("/Count "+n+" >>")&&s.includes("/MediaBox [0 0 "+w+" "+h+"]")&&s.includes("/Info "+(3+n*3)+" 0 R")&&s.includes("<FEFF0050006100700065006c00200028006100e700e3006f0029>")&&progress===n&&peak===1&&released===n,{pages:n,peak,released,bytes:b.size});
 }
 for(const [label,pages,opts,match] of [["vazio",[],{},"sem páginas"],["papel",[()=>canvas()],{papel:"A7"},"Formato"],["jpeg nulo",[()=>canvas("null")],{},"Página 1"],["jpeg inválido",[()=>canvas("bad")],{},"JPEG inválido"],["falha de render",[()=>{throw Error("render")}],{},"Página 1"]]){let msg="";try{await candidate(pages,opts)}catch(e){msg=e.message}check(label,msg.includes(match),{message:msg})}
 return {baseline,tests,scope:"Mocks de canvas/JPEG; não são imagens decodificáveis nem testes de renderização, navegador ou impressão."}
}
(async()=>{const fs=require("node:fs"),path=require("node:path"),file=path.resolve(process.argv[2]||"index.html");const before=fs.readFileSync(file,"utf8"),after=patch(before);const report=await test(before,after,TextEncoder,Blob);console.log(JSON.stringify(report,null,2));if(process.argv.includes("--apply")){const backup=file+".manuais-v1.bak";fs.writeFileSync(backup,before,{flag:"wx"});fs.writeFileSync(file,after);console.log("Candidato aplicado; backup: "+backup);}})().catch(e=>{console.error(e);process.exitCode=1});
