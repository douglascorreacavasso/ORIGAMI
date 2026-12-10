const c=require('./v04_inspect.cjs'),fs=require('fs'),D=JSON.parse(fs.readFileSync(require('path').join(__dirname,'../dados/mascaras_enciclopedia.json'))),M=c.mascaras,K=c.origamiV02;
let results=[];const test=(id,f)=>{try{let m=f(),a=K.audit(m);results.push({id,faces:m.F.length,...a,warnings:m.avisosGeometria?.length||0});}catch(e){results.push({id,ok:false,error:String(e)});}};
for(let [id,d] of Object.entries(M.M))if(d.grupo==='Máscaras')test(id,()=>M.modelo(id));
for(let f of D.familias){for(let v=1;v<=5;v++)test(f.n+'-v'+v,()=>M.gerarEnciclopediaV02(f,v,{}));if(+f.n%20===0)console.log('Familias',f.n,'testados',results.length,'falhas',results.filter(x=>!x.ok).length);}
for(let [n,opts] of [['009',{focinhoComp:1.25,focinhoLarg:.72,orelha:'folha',olhoForma:'retangulo'}],['019',{focinhoComp:.65,focinhoLarg:1.23,olhoForma:'triangulo'}],['030',{orelhaEsc:2.15,olhoForma:'quadrado'}]])for(let v=1;v<=5;v++)test(n+'-extra-v'+v,()=>M.gerarEnciclopediaV02(D.familias.find(x=>x.n===n),v,opts));
fs.writeFileSync(process.argv[2],JSON.stringify(results,null,2));console.log('Final',results.length,results.filter(x=>!x.ok).map(x=>[x.id,x.error,x.degenerate,x.orientation,x.nonManifold]));
