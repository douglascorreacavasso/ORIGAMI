'use strict';const assert=require('node:assert/strict'),fs=require('fs'),K=require('../js/mascaras_superficie_v14'),tests=[];function test(name,f){try{f();tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}}
const quad='v 0 0 0\nv 2 0 0\nv 2 1 0\nv 0 1 0\nf 1 2 3 4';const tet='v 0 0 0\nv 1 0 0\nv 0 1 0\nv 0 0 1\nf 1 3 2\nf 1 2 4\nf 2 3 4\nf 3 1 4';
test('convex polygon preserves source positions',()=>{let m=K.parseOBJ(quad);assert.deepEqual(m.V,[[0,0,0],[2,0,0],[2,1,0],[0,1,0]]);assert.deepEqual(m.sourcePolygons,[[0,1,2,3]]);assert(K.check(m,'mask').ok)});
test('closed object separate from mask',()=>{let m=K.parseOBJ(tet);assert(!K.check(m,'mask').ok);assert(K.check(m,'object').ok)});
test('concave polygon refused rather than redrawn',()=>assert.throws(()=>K.parseOBJ('v 0 0 0\nv 2 0 0\nv 1 .5 0\nv 2 1 0\nv 0 1 0\nf 1 2 3 4 5')));
test('nonplanar quad refused',()=>assert.throws(()=>K.parseOBJ(quad.replace('v 0 1 0','v 0 1 1'))));
test('negative indices',()=>assert.deepEqual(K.parseOBJ(quad.replace('f 1 2 3 4','f -4 -3 -2 -1')).F,[[0,1,2],[0,2,3]]));
test('duplicate faces refused',()=>assert(!K.check(K.parseOBJ(quad+'\nf 1 2 3 4'),'mask').ok));
test('separate components refused without explicit seam',()=>assert(!K.check(K.parseOBJ(quad+'\nv 3 0 0\nv 4 0 0\nv 4 1 0\nf 5 6 7'),'mask').ok));
const out={passed:tests.filter(x=>x.ok).length,failed:tests.filter(x=>!x.ok).length,tests};fs.writeFileSync(__dirname+'/v14_importacao.json',JSON.stringify(out,null,2));console.log(out);if(out.failed)process.exitCode=1;
