'use strict';
// The main HTML is self-contained. Synchronize only audited, explicitly listed sources.
const targets=['origami_v02.js','mascaras_superficie_v14.js'];
const pattern=/<script\b[^>]*>\s*\/\* (?:js|dependencies)\/([^\s]+\.js) \*\/([\s\S]*?)<\/script>/g;
function sync(html,sources){
 const counts=Object.fromEntries(targets.map(n=>[n,0]));
 const next=html.replace(pattern,(whole,n,body)=>{
  if(!targets.includes(n))return whole;
  counts[n]++;
  const s=sources[n];
  if(typeof s!=='string'||!s.trim()||/<\/script/i.test(s))throw Error('Unsafe inline source: '+n);
  return whole.slice(0,whole.indexOf(body))+'\n'+s.trim()+'\n</script>';
 });
 if(targets.some(n=>counts[n]!==1))throw Error('Expected exactly one block per source: '+JSON.stringify(counts));
 return next;
}
module.exports={sync,targets};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),p=path.join(root,'index.html');
 const html=fs.readFileSync(p,'utf8'),sources=Object.fromEntries(targets.map(n=>[n,fs.readFileSync(path.join(root,'js',n),'utf8')]));
 const next=sync(html,sources);
 if(process.argv.includes('--check')){if(next!==html){console.error('FAIL: index.html precisa ser sincronizado');process.exitCode=1;}else console.log('PASS: blocos sincronizados');}
 else if(process.argv.includes('--write')){if(next!==html){const tmp=p+'.sync-tmp';fs.writeFileSync(tmp,next,'utf8');fs.renameSync(tmp,p);}console.log('PASS: blocos sincronizados');}
 else {console.error('Use --check ou --write');process.exitCode=2;}
}
