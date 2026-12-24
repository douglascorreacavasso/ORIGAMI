import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {Lab, LEVELS, paperArea} from './fold-lab.mjs';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const script=html.match(/<script type="module">([\s\S]+?)<\/script>/)[1].replace(/import[^\n]+\n/,'');
class E{constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.listeners={};this.hidden=false;this.disabled=false;this.textContent='';this.value='';}
 append(...x){this.children.push(...x);}
 replaceChildren(...x){this.children=x;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 addEventListener(k,v){this.listeners[k]=v;}
 click(){if(!this.disabled&&this.onclick)this.onclick();}
 get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
 createSVGPoint(){return {x:0,y:0,matrixTransform(){return this;}};}
 getScreenCTM(){return {inverse(){return this;}};}
 setPointerCapture(){}
}
const es={};for(const m of html.matchAll(/<([a-zA-Z]+)[^>]*?\bid="([^"]+)"[^>]*>/g)){const e=es[m[2]]=new E(m[1]);const val=m[0].match(/\bvalue="([^"]+)"/);if(val)e.value=val[1];e.hidden=/\bhidden\b/.test(m[0]);}
const doc={getElementById:id=>es[id],createElement:t=>new E(t),createElementNS:(ns,t)=>new E(t)};
vm.runInNewContext(script,{document:doc,Lab,LEVELS,paperArea});
const failures=[];let passed=0;
const test=(name,fn)=>{try{fn();passed++;}catch(e){failures.push({name,error:e.message});}};
const choose=i=>{es.level.value=String(i);es.level.onchange({target:es.level});};
const coords=(a,b)=>{[es.fx.value,es.fy.value]=a.map(String);[es.tx.value,es.ty.value]=b.map(String);es.foldBtn.click();};
test('quatro desafios',()=>assert.equal(es.level.children.length,4));
test('estado inicial',()=>{assert.equal(es.score.textContent,'50.0%');assert.equal(es.remaining.textContent,1);});
test('dobra teclado',()=>{coords([100,0],[0,0]);assert.equal(es.score.textContent,'100.0%');assert.equal(es.remaining.textContent,0);assert(es.foldBtn.disabled);assert.match(es.status.textContent,/concluída/);});
test('desfazer',()=>{es.undo.click();assert.equal(es.score.textContent,'50.0%');assert.equal(es.remaining.textContent,1);assert(!es.foldBtn.disabled);});
test('dica',()=>{assert(es.hint.hidden);es.hintBtn.click();assert(!es.hint.hidden);assert(es.hint.textContent.length>4);});
test('rejeita coordenadas',()=>{coords([200,0],[0,0]);assert.equal(es.remaining.textContent,1);assert.match(es.status.textContent,/Inicie/);});
test('altera desafio',()=>{choose(1);assert.equal(es.remaining.textContent,2);assert.equal(es.score.textContent,'25.0%');assert(es.hint.hidden);});
test('sequência',()=>{coords([100,0],[0,0]);coords([0,100],[0,0]);assert.equal(es.score.textContent,'100.0%');assert.equal(es.layers.children.length,4);});
test('reiniciar',()=>{es.reset.click();assert.equal(es.remaining.textContent,2);assert.equal(es.layers.children.length,1);});
test('eventos de ponteiro',()=>{choose(2);es.paper.listeners.pointerdown({button:0,pointerId:1,clientX:100,clientY:100});es.paper.listeners.pointerup({pointerId:1,clientX:0,clientY:0});assert.equal(es.score.textContent,'100.0%');assert.equal(es.remaining.textContent,0);});
test('cancelamento de ponteiro',()=>{choose(2);es.paper.listeners.pointerdown({button:0,pointerId:1,clientX:100,clientY:100});es.paper.listeners.pointercancel({pointerId:1});es.paper.listeners.pointerup({pointerId:1,clientX:0,clientY:0});assert.equal(es.remaining.textContent,1);});
test('sesao renderizada sem rede externa',()=>{assert(!/https?:\/\//.test(html.replace('http://www.w3.org/2000/svg','')));assert(es.target.children.length);});
console.log(JSON.stringify({suite:'DOM fixture (não navegador real)',passed,failed:failures.length,failures,chromium:'wrapper /usr/bin/chromium presente, binário /usr/lib/chromium/chromium ausente'},null,2));if(failures.length)process.exitCode=1;
