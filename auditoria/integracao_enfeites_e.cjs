'use strict';
const assert=require('node:assert/strict'),P=require('../js/popup180.js');
const a=P.espalhar(12,{h0:1,h1:5,s0:-2,s1:2},[0xff0000,0x00ff00],{semente:29});
const b=P.espalhar(12,{h0:1,h1:5,s0:-2,s1:2},[0xff0000,0x00ff00],{semente:29});
assert.deepEqual(a,b,'a mesma semente deve produzir o mesmo desenho');
assert.equal(a.length,12);assert(a.every(e=>Number.isFinite(e.h)&&Number.isFinite(e.s)&&Number.isFinite(e.r)));
for(const forma of ['circulo','quadrado','estrela','fogo','fita']){const polis=P.enfeite2D({forma,r:1,raios:9,giro:17});assert(polis.length&&polis.every(q=>q.length>=3),forma);}
const pecas=P.MODELOS.ano_brinde.p();
pecas[0].pintas=[{h:2,s:1,r:.4,cor:0xeab308,forma:'estrela'}];
pecas[0].pagina=[{pag:'E',x:3,y:2,r:.5,cor:0xdc2626,forma:'fogo',raios:8}];
const decor=P.enfeitesPolis(pecas,180);assert(decor.length>=3);assert(decor.every(x=>x.enfeite===1&&x.pts.every(p=>p.length===3&&p.every(Number.isFinite))));
assert(P.paginaNecessaria&&P.conferir&&P.resolverCena,'as APIs aprovadas do Git foram preservadas');
console.log('PASS enfeites do E agregados sem remover as APIs aprovadas do Git');
