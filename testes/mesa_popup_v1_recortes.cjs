// Auditoria determinística de recortes retangulares (não é validação 3D).
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
const a=source.indexOf('function retangulosFace('),b=source.indexOf('// --- contorno:',a);
assert(a>=0&&b>a);
const before=new Function("function retangulosFace(p,xa,xb){var fs=(p.furos||[]).filter(function(u){return p.x+u.x<xb-.01&&p.x+u.x+u.w>xa+.01;});if(!fs.length)return [[xa,xb,0,p.h]];\n    var ys=[0,p.h];fs.forEach(function(u){var v1=u.v+u.h;if(u.arco){var r=u.w/2,yb=v1-r;ys.push(u.v,yb);for(var k=1;k<=16;k++)ys.push(yb+r*k/16);}else ys.push(u.v,v1);});\n    ys=ys.filter(function(y){return y>-1e-9&&y<p.h+1e-9;}).sort(function(a,b){return a-b;});var out=[];\n    for(var b=0;b<ys.length-1;b++){var y0=ys[b],y1=ys[b+1];if(y1-y0<.01)continue;var ym=(y0+y1)/2,xs=[xa,xb];\n        fs.forEach(function(u){if(ym<u.v||ym>u.v+u.h)return;var cx=p.x+u.x+u.w/2,hw=u.w/2;if(u.arco){var r=u.w/2,yb=u.v+u.h-r;if(ym>yb)hw=Math.sqrt(Math.max(0,r*r-(ym-yb)*(ym-yb)));}var l=Math.max(xa,cx-hw),rr=Math.min(xb,cx+hw);if(rr>l)xs.push(l,rr);});\n        xs.sort(function(a,b){return a-b;});for(var c=0;c<xs.length-1;c+=2)if(xs[c+1]-xs[c]>.01)out.push([xs[c],xs[c+1],y0,y1]);}\n    return out;}\n"+';return retangulosFace')();
const after=new Function(source.slice(a,b)+';return retangulosFace')();
const area=rs=>rs.reduce((s,r)=>s+(r[1]-r[0])*(r[3]-r[2]),0);
const example={x:0,h:10,furos:[{x:10,w:30,v:0,h:10},{x:30,w:30,v:0,h:10}]};
assert.equal(area(before(example,0,100)),600);
assert.equal(area(after(example,0,100)),500);
let seed=20261215;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const groups={};
for(const k of [1,4,16,64]){let bo=0,af=0;for(let i=0;i<250;i++){
const p={x:0,h:40,furos:Array.from({length:k},()=>({x:rng(100)-10,w:1+rng(35),v:rng(40)-5,h:1+rng(20)}))};
let expected=0;for(let x=0;x<100;x++)for(let y=0;y<40;y++){if(!p.furos.some(h=>x+.5>=h.x&&x+.5<h.x+h.w&&y+.5>=h.v&&y+.5<h.v+h.h))expected++;}
if(Math.abs(area(before(p,0,100))-expected)>1e-7)bo++;
if(Math.abs(area(after(p,0,100))-expected)>1e-7)af++;
}groups[k]={cases:250,oldFailures:bo,newFailures:af};assert.equal(af,0);}
console.log(JSON.stringify(groups,null,2));
