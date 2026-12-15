// node tests/mesa_mimetismo_v10.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../mesa_mimetismo/src/app.js'),'utf8');
const line=p=>app.split('\n').find(l=>l.startsWith(p)),extract=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const E=new Function(line('const sub=')+'\n'+line('function solidify(')+'\n'+extract('const MesaIntegrity09=','function audit06(){')+'\n'+extract('function solidifyAdjusted10(','function exportSTL()')+'\nconst key=(a,b)=>a<b?a+":"+b:b+":"+a;return {solidifyAdjusted10,audit:MesaIntegrity09.audit,shellMetricGate10,shellMethod10};')();
const plane={"vertices":[[0,0,0],[10,0,0],[0,10,0],[10,10,0]],"triangles":[[0,1,2],[1,3,2]]},hinge={"vertices":[[0,0,0],[10,0,0],[0,10,0],[0,0,10]],"triangles":[[0,1,2],[1,0,3]]};
let p=E.solidifyAdjusted10(plane,1);assert(p.offsetMetrics.maxRelativeError<.0001);assert.equal(E.audit(p,{closed:true}).status,'pass');
p=E.solidifyAdjusted10(hinge,1);assert(p.offsetMetrics.maxRelativeError<.0001&&E.shellMetricGate10(p));assert.throws(()=>E.solidifyAdjusted10(plane,0));assert.equal(E.shellMethod10({axialSTL:true,adjustedSTL:true}),'conflict');assert(!E.shellMetricGate10({offsetMetrics:{nonPositiveSamples:0,maxRelativeError:.251}}));assert(!E.shellMetricGate10({offsetMetrics:{nonPositiveSamples:1,maxRelativeError:0}}));
assert.equal(E.audit({vertices:[[0,0,0],[10,0,0],[0,10,0],[1,1,0],[2,1,0],[1,2,0]],triangles:[[0,1,2],[3,4,5]]},{maxExamples:0}).problemFaces.length,2);
for(let i=0;i<600;i++){let a=i*.137,c=Math.cos(a),sn=Math.sin(a),k=.5+i%12*.2,t=.1+k*.2,m=E.solidifyAdjusted10({vertices:plane.vertices.map(([x,y,z])=>[(x*c-y*sn)*k+4,(x*sn+y*c)*k-7,z+3]),triangles:plane.triangles},t);assert(E.shellMetricGate10(m));assert.equal(E.audit(m,{closed:true}).status,'pass')}
console.log('7 fixtures + 600 stress cases passed');
