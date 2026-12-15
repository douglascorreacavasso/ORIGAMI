// node --test tests/voo_v1.test.cjs
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
let html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
if(!html.includes('function amostra(){var gx=aj*'))html=require('../scripts/aplicar_voo_v1.cjs')(html);
const src=html.split('<script>/* js/voo_fisica.js */')[1].split('</script>')[0];
const VF=new Function('module',src+'\nreturn module.exports;')({exports:{}});
const models=new Function('return '+html.match(/var AVIOES=(\{[\s\S]*?\});\s*var VF=window.vooFisica/)[1])();
for(const [id,a] of Object.entries(models))test(id+' — 108 combinações',()=>{
 for(const v of [1,8,15])for(const gsm of [50,80,200])for(const dir of ['nenhum','contra','favor','lado','cima','baixo'])for(const env of [{alt:.5,ang:-10,T:-5,raj:0,g:25},{alt:30,ang:50,T:45,raj:100,g:1.6}]){
 const p={...env,v,gsm,dir,w:dir==='nenhum'?0:8};
 const n=VF.voar(a,p),first=n.tr[0],last=n.tr.at(-1);
 assert.equal(first.t,0);assert.equal(first.p[2],p.alt);
 assert.ok(Math.abs(last.t-n.tempo)<1e-8);
 assert.ok(last.p[2]===0||n.tempo>=40-1e-8);
 assert.ok(Math.abs(last.p[0]-n.x)<1e-9&&Math.abs(last.p[1]-n.y)<1e-9);
 assert.ok([n.dist,n.tempo,n.massa,n.alt,n.vmax,n.estol].every(Number.isFinite)&&n.massa>0&&n.estol>=0&&n.estol<=1+1e-9);
 n.tr.forEach((s,i)=>{assert.ok([s.t,s.V,s.al,...s.p,...s.v,...s.q].every(Number.isFinite)&&s.p[2]>=0);assert.ok(Math.abs(Math.hypot(...s.q)-1)<1e-9);if(i)assert.ok(s.t>n.tr[i-1].t);});
 }
 const p={alt:30,v:15,ang:50,g:1.6,dir:'favor',w:8,raj:100,T:45,gsm:80};
 assert.ok(Math.abs(VF.voar(a,p).dist-VF.voarNoMundo(a,p).dist)<1e-8);
});
