// Run with Node.js: node tests/mesa_mimetismo_v08.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const app=fs.readFileSync(path.join(__dirname,'../mesa_mimetismo/src/app.js'),'utf8');
const src=app.slice(app.indexOf('const MesaPhoto08='),app.indexOf('let detectSerial08='));
const M=new Function(src+';return MesaPhoto08;')();
assert.equal(M.analyze(new Float32Array(64).fill(120),8,8).points.length,0);
assert.equal(M.analyze(new Float32Array(20),1,20).points.length,0);
const mask=new Uint8Array(100);for(let x=1;x<9;x++)mask[50+x]=1;
assert.equal(M.compare(mask,10,10,[[[1,5],[8,5]]],1).f1,1);
assert.equal(M.compare(new Uint8Array(100),10,10,[]).f1,null);
assert.throws(()=>M.analyze(new Float32Array(3),10,10));
assert(M.analyze(new Float32Array(100).fill(120),10,10).quality.lowContrast);
console.log('6 synthetic photo analysis checks passed');
