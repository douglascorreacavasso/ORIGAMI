// Node.js: install jpeg-js@0.4.4 in a temporary environment, then set NODE_PATH to its node_modules.
// The published evaluation used the decoder at commit 1031ccd7a63c641c16afb2430279d1598530a85c, not necessarily the npm version.
// Run: node tests/mesa_mimetismo_v08_catalog.cjs > result.json
const fs=require('node:fs'),path=require('node:path'),jpeg=require('jpeg-js');
const root=path.join(__dirname,'../mesa_mimetismo/src'),app=fs.readFileSync(path.join(root,'app.js'),'utf8'),refs=JSON.parse(fs.readFileSync(path.join(root,'references.json'),'utf8'));
const M=new Function(app.slice(app.indexOf('const MesaPhoto08='),app.indexOf('let detectSerial08='))+';return MesaPhoto08;')();
function grayscale(im){let w=240,h=Math.max(1,Math.round(w*im.height/im.width));if(h>340){w=Math.max(1,Math.round(w*340/h));h=340}let g=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=(Math.min(im.height-1,Math.floor((y+.5)*im.height/h))*im.width+Math.min(im.width-1,Math.floor((x+.5)*im.width/w)))*4;g[y*w+x]=.2126*im.data[j]+.7152*im.data[j+1]+.0722*im.data[j+2]}return {w,h,g}}
const variants={original:(v,i)=>v,dim:(v,i)=>v*.45,bright:(v,i)=>Math.min(255,v*1.25+35),lowContrast:(v,i)=>100+v*.25,noise:(v,i)=>Math.max(0,Math.min(255,v+((i*7919%31)-15)))};
const records=refs.map(r=>{const im=jpeg.decode(Buffer.from(r.photo.split(',')[1],'base64'),{useTArray:true,tolerantDecoding:false,maxResolutionInMP:10}),{w,h,g}=grayscale(im),segments=r.paths.flatMap(p=>p.slice(1).map((b,i)=>[p[i].map((x,j)=>x*(j?h:w)),b.map((x,j)=>x*(j?h:w))]));return {id:r.id,name:r.name,variants:Object.fromEntries(Object.entries(variants).map(([name,fn])=>[name,Object.fromEntries(['baseline','adaptive'].map(mode=>{const a=M.analyze(Float32Array.from(g,fn),w,h,mode);return [mode,{...M.compare(a.mask,w,h,segments),quality:a.quality}]}))]))}});
console.log(JSON.stringify(records,null,2));
