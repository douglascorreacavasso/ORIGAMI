// Node: node tests/mesa_mimetismo_v091_axial.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../mesa_mimetismo/src/app.js'),'utf8');
const line=p=>app.split('\n').find(l=>l.startsWith(p)),extract=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const E=new Function(line('const sub=')+'\n'+line('function solidify(')+'\n'+extract('const MesaIntegrity09=','function audit06(){')+'\n'+line('function solidifyAxial09(')+'\nconst key=(a,b)=>a<b?a+":"+b:b+":"+a; return {solidifyAxial09,audit:MesaIntegrity09.audit};')();
let wedge={vertices:[[0,0,0],[10,0,4],[0,10,6],[10,10,10]],triangles:[[0,1,2],[1,3,2]]};
let m=E.solidifyAxial09(wedge,1.2);assert.equal(E.audit(m,{closed:true}).status,'pass');assert(m.vertices.slice(4).every((v,i)=>Math.abs(wedge.vertices[i][2]-v[2]-1.2)<1e-9));
assert.equal(E.audit(E.solidifyAxial09({...wedge,triangles:wedge.triangles.map(f=>f.slice().reverse())},1.2),{closed:true}).status,'pass');
assert.throws(()=>E.solidifyAxial09({vertices:wedge.vertices.concat(wedge.vertices.map(v=>[v[0],v[1],v[2]+10])),triangles:wedge.triangles.concat(wedge.triangles.map(f=>f.map(i=>i+4)))},1));
assert.throws(()=>E.solidifyAxial09({vertices:[[0,0,0],[0,0,5],[0,10,0]],triangles:[[0,1,2]]},1));
assert.throws(()=>E.solidifyAxial09(wedge,0));console.log('5 axial checks passed');
