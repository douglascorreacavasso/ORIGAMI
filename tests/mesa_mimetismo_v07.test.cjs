// Run: node tests/mesa_mimetismo_v07.test.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'../mesa_mimetismo/src');
const app=fs.readFileSync(path.join(base,'app.js'),'utf8');
const refs=JSON.parse(fs.readFileSync(path.join(base,'references.json'),'utf8'));
const pure=app.slice(app.indexOf('const MesaGeo06='),app.indexOf('if(typeof module'));
const helpers=app.split('\n').find(l=>l.startsWith('const clone='))+'\n'+app.split('\n').find(l=>l.startsWith('function nearest('))+'\n'+app.split('\n').find(l=>l.startsWith('function pointIn('));
const geom=app.slice(app.indexOf('function planarize('),app.indexOf('function generate()'));
const ev=app.slice(app.indexOf('function evidence07('),app.indexOf('function exportJSON('));
const G=new Function(pure+'\n'+helpers+'\n'+geom+'\n'+ev+'\nreturn {MesaGeo06,planarize,prepareSurface,triangulate,evidence07};')();
for(const r of refs){let N=[],E=[];for(const p of r.paths){let ids=p.map(([x,y])=>{x=r.box.x+x*r.box.w;y=r.box.y+y*r.box.h;let i=N.findIndex(n=>Math.hypot(n.x-x,n.y-y)<=5);if(i<0){i=N.length;N.push({x,y,z:0})}return i});for(let j=1;j<ids.length;j++){let a=ids[j-1],b=ids[j];if(a!==b&&!E.some(e=>e.includes(a)&&e.includes(b)))E.push([a,b])}}let p=G.planarize(N,E,.25),f=G.prepareSurface(p.nodes,p.edges);assert(f.faces.length,r.name);for(const face of f.faces)assert.equal(G.triangulate(face,p.nodes).length,face.length-2,r.name)}
for(let i=0;i<2000;i++){const p={x:i%37-18,y:i%29-14,z:i%19-9},yaw=i%131-65,pitch=i%91-45,a=yaw*Math.PI/180,b=pitch*Math.PI/180,k=.25+(i%30)/10,rx=p.x*k,ry=-p.y*k,X=Math.cos(a)*rx+Math.sin(a)*p.z,Z=-Math.sin(a)*rx+Math.cos(a)*p.z,Y=Math.cos(b)*ry-Math.sin(b)*Z,q=G.MesaGeo06.frontal([{x:X/k,y:-Y/k,z:p.z}],yaw,pitch,k,0,0)[0];assert(Math.hypot(q.x-p.x,q.y-p.y)<1e-8);let t=G.MesaGeo06.axis({x:0,y:0},{x:3,y:4}),m=t.reflect(t.reflect(p));assert(Math.hypot(m.x-p.x,m.y-p.y)<1e-8&&m.z===p.z)}
for(const k of [0,-1,NaN,Infinity])assert.throws(()=>G.MesaGeo06.frontal([{x:0,y:0,z:0}],0,0,k,0,0));
assert.equal(G.evidence07({mode:'photo',approval:'Aprovado'}).photoFidelityVerified,false);
console.log(refs.length+' referências; 4005 verificações sintéticas; sem teste DOM.');
