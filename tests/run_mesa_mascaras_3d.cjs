// Regressão focal: executa cada suíte em processo Node separado.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const files=fs.readdirSync(__dirname).filter(n=>/^mesa_mascaras_3d_.*\.test\.cjs$/.test(n)).sort(),suites=[];
if(!files.length)throw Error('Nenhuma suíte encontrada');
for(const file of files){const p=spawnSync(process.execPath,[path.join(__dirname,file)],{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});if(p.status!==0||p.error){console.error(file,p.stderr,p.error);process.exit(1);}const result=JSON.parse(p.stdout);if(!Number.isInteger(result.passed)||result.passed<=0||Object.values(result.rows||{}).some(x=>x!=='pass'))throw Error('Resultado inválido: '+file);suites.push({file,...result});}
const report={suites,total:suites.reduce((s,x)=>s+x.passed,0),stress:suites.reduce((s,x)=>s+(x.stress||0),0),scope:'Regressão focal das suítes Mesa de Máscaras 3D; não homologa fabricação nem motores externos.'};
fs.mkdirSync(path.join(__dirname,'..','evidencias-ci'),{recursive:true});fs.writeFileSync(path.join(__dirname,'..','evidencias-ci','regressao.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({suites:suites.length,total:report.total,stress:report.stress}));