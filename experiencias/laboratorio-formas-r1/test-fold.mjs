import assert from 'node:assert/strict';
import {Lab,LEVELS,foldFaces,rectangle,score,unionArea,paperArea} from './fold-lab.mjs';
let passed=0,failures=[];const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<=t,`${a} != ${b}`);
const test=(name,fn)=>{try{fn();passed++;}catch(e){failures.push({name,error:e.message});}};
const square=rectangle(0,0,100,100);
for(let i=0;i<LEVELS.length;i++){
 test('solucao '+i,()=>{const a=new Lab(i); for(const [f,t] of a.level.example)assert(a.move(f,t).ok);near(a.result.iou,1);assert(a.solved);assert.equal(a.remaining,0);near(paperArea(a.faces),10000);});
 test('desfazer_'+i,()=>{const a=new Lab(i);const init=JSON.stringify(a.faces);for(const [f,t] of a.level.example)a.move(f,t);for(let j=0;j<a.level.example.length;j++)assert(a.undo());assert.equal(JSON.stringify(a.faces),init);assert.equal(a.remaining,a.level.budget);assert.equal(a.last,null);});
}
test('mesmo ponto sem consumo',()=>{const a=new Lab();assert(!a.move([0,0],[0,0]).ok);assert.equal(a.remaining,1);});
test('origem fora',()=>{assert(!foldFaces([square],[-1,0],[0,0]).ok);});
test('coordenada invalida',()=>{assert(!foldFaces([square],[NaN,0],[0,0]).ok);assert(!foldFaces([square],[0,0],[Infinity,0]).ok);});
test('vinco sem corte',()=>{assert(!foldFaces([square],[0,0],[-200,0]).ok);});
test('limite',()=>{const a=new Lab();assert(a.move([100,0],[0,0]).ok);assert(!a.move([50,0],[0,0]).ok);assert.equal(a.history.length,1);});
test('reinicio e niveis',()=>{const a=new Lab();a.move([100,0],[0,0]);a.select(3);near(a.result.iou,.25);assert.equal(a.history.length,0);assert.throws(()=>a.select(9));});
test('uniao de sobreposicao',()=>near(unionArea([rectangle(0,0,4,4),rectangle(2,2,6,6)]),28));
test('uniao separada',()=>near(unionArea([rectangle(0,0,4,4),rectangle(5,5,7,7)]),20));
test('uniao duplicada',()=>near(unionArea([square,square]),10000));
test('triangulos cruzados',()=>near(unionArea([[[0,0],[4,0],[0,4]],[[0,0],[4,4],[0,4]]]),12));
test('score penaliza falta e sobra',()=>{const s=score([rectangle(0,0,4,4)],[rectangle(2,2,6,6)]);near(s.overlap,4);near(s.extra,12);near(s.missing,12);near(s.iou,1/7);});
let state=246813579;const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2**32;};
// Independent rectangle oracle by discrete unit cells, exact because all edges integer.
for(let k=0;k<100;k++)test('oracle_ret_'+k,()=>{const rects=Array.from({length:5},()=>{const x=Math.floor(rng()*14),y=Math.floor(rng()*14);return rectangle(x,y,x+1+Math.floor(rng()*7),y+1+Math.floor(rng()*7));});const cells=new Set();for(const p of rects)for(let x=p[0][0];x<p[2][0];x++)for(let y=p[0][1];y<p[2][1];y++)cells.add(x+','+y);near(unionArea(rects),cells.size);});
let maxErr=0;
for(let k=0;k<120;k++)test('vinco_orientado_'+k,()=>{
 const angle=rng()*Math.PI*2,n=[Math.cos(angle),Math.sin(angle)],from=[50+n[0]*30,50+n[1]*30],to=[50-n[0]*30,50-n[1]*30],r=foldFaces([square],from,to);
 assert(r.ok);const err=Math.abs(paperArea(r.faces)-10000);maxErr=Math.max(maxErr,err);near(err,0);
 // Every through-centre cut of a centrally symmetric square covers half after reflection
 // only for symmetry axes; arbitrary angles need not coincide exactly. Use bounds.
 const u=unionArea(r.faces);assert(u>=5000-1e-6&&u<=10000+1e-6);
 for(const p of r.faces)for(const v of p)assert((v[0]-50)*n[0]+(v[1]-50)*n[1]<=1e-6);
});
// More than one arbitrary fold, deterministic through a point of the current material
let validSecond=0;
for(let k=0;k<40;k++)test('multi_'+k,()=>{
 let f=[square];for(let j=0;j<3;j++){
 const p=f[Math.floor(rng()*f.length)],m=p.reduce((s,v)=>[s[0]+v[0]/p.length,s[1]+v[1]/p.length],[0,0]),v=p[Math.floor(rng()*p.length)],scale=.8+.4*rng(),other=[m[0]+scale*(m[0]-v[0]),m[1]+scale*(m[1]-v[1])];
 const r=foldFaces(f,v,other);if(r.ok){f=r.faces;validSecond++;near(paperArea(f),10000,1e-5);assert(unionArea(f)<=10000+1e-6);}
 }
 assert(f.length>1);
});
const report={suite:'ORIGAMI formas R1',passed,failed:failures.length,failures,independentRectangleCases:100,randomOrientedFolds:120,multistepCases:40,validMultistepFolds:validSecond,maxMaterialAreaError:maxErr,scope:'geometria planar, sem validacao fisica'};
console.log(JSON.stringify(report,null,2));if(failures.length)process.exitCode=1;
