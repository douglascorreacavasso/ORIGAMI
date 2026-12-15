'use strict';
const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'..','index.html');
const motor=fs.readFileSync(path.join(__dirname,'..','js','popup180.js'),'utf8');
const html=fs.readFileSync(file,'utf8'),marker='/* js/popup180.js */',start=html.indexOf(marker),end=html.indexOf('</script>',start);
if(start<0||end<0||html.indexOf(marker,start+marker.length)>=0||/<\/script\b/i.test(motor)||!motor.includes('raiz.popup180=API'))throw Error('Bloco inválido: nenhuma alteração.');
const next=html.slice(0,start+marker.length)+'\n'+motor.trim()+'\n'+html.slice(end);
if(process.argv.includes('--check')){if(next!==html){console.error('Motor popup180 divergente do HTML');process.exitCode=1;}else console.log('Sincronizado');}
else if(next!==html){const tmp=file+'.popup-sync-'+process.pid;try{fs.writeFileSync(tmp,next,{flag:'wx'});fs.renameSync(tmp,file);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}}
