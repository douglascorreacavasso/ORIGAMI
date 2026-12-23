'use strict';
const $=id=>document.getElementById(id), M=ReviewMotor, records=window.PORCOS_HISTORICOS_V14.records, svg=$('preview'), NS='http://www.w3.org/2000/svg';
records.forEach(r=>{$('mask').add(new Option(r.nome,r.id))});
let baseline,work,rec,reference=null,url,drag=null,lastAudit;
const clone=o=>JSON.parse(JSON.stringify(o));
function readMask(){rec=records.find(r=>r.id===$('mask').value);baseline=clone(rec.mesh);work=clone(baseline);$('node').max=work.V.length-1;$('node').value=0;loadNode()}
function loadNode(){let i=Number($('node').value);if(!work.V[i])return;['x','y','z'].forEach((k,j)=>$(k).value=work.V[i][j])}
readMask();
function add(tag,attrs){let e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));svg.append(e);return e}
function maskProjection(v){return [300+v[0]*10,185-v[1]*10]}
function popupProjection(v){return [300+v[0]*14+v[1]*12,300-v[2]*18+v[1]*4]}
function poly(pts,fill,projection){add('polygon',{points:pts.map(v=>projection(v).join(',')).join(' '),fill,stroke:'#6faec3','stroke-width':1,'fill-opacity':.75})}
function render(){svg.replaceChildren();const mode=$('mode').value,isMask=mode==='mask';
 $('maskedit').hidden=!isMask;$('angle').disabled=isMask;
 const max=mode==='c180'?180:90;$('angle').max=max;let a=Number($('angle').value);$('degrees').textContent=a+' deg';
 if(isMask){work.F.forEach(f=>poly(f.map(i=>work.V[i]),'#64869c',maskProjection));work.V.forEach((v,i)=>{const p=maskProjection(v);add('circle',{cx:p[0],cy:p[1],r:i===Number($('node').value)?4:2.2,fill:i===Number($('node').value)?'#f5bb43':'#77e3ef','data-node':i,class:'node'})});lastAudit=window.papercraftSuperficieV14.check(work,'mask');}
 else {const result=mode==='c90'?M.castle90(a):M.castle180(window.popup180,a);result.polis.forEach(p=>poly(p.pts,p.cor||'#99c5cd',popupProjection));let {polis,...report}=result;lastAudit=report;}
 $('audit').textContent=JSON.stringify(lastAudit,null,2);
}
function makeFeedback(){let isMask=$('mode').value==='mask';return M.feedback({createdAt:new Date().toISOString(),reference,model:isMask?rec.id:$('mode').value,baseHash:isMask?rec.sha256||null:null,verdict:$('verdict').value,note:$('note').value,geometryAudit:lastAudit},isMask?baseline:null,isMask?work:null)}
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);$('ref').src=url;reference={name:f.name,size:f.size,sha256:null};try{reference.sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){}$('refinfo').textContent=f.name+' / '+(reference.sha256||'hash indisponivel')};
$('mode').onchange=()=>{$('angle').max=$('mode').value==='c180'?180:90;$('angle').value=$('angle').max;render()};$('angle').oninput=render;$('mask').onchange=()=>{readMask();render()};$('node').onchange=()=>{loadNode();render()};
$('apply').onclick=()=>{try{work=M.move(work,Number($('node').value),['x','y','z'].map(k=>Number($(k).value)));render()}catch(e){$('status').textContent=e.message}};$('reset').onclick=()=>{work=clone(baseline);loadNode();render()};
svg.addEventListener('pointerdown',e=>{if($('mode').value!=='mask'||e.target.dataset.node===undefined)return;drag=Number(e.target.dataset.node);$('node').value=drag;loadNode();svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(drag===null)return;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());work=M.move(work,drag,[(p.x-300)/10,(185-p.y)/10,work.V[drag][2]]);loadNode();render()});
svg.addEventListener('pointerup',()=>{drag=null});svg.addEventListener('pointercancel',()=>{drag=null});
$('export').onclick=()=>{const b=new Blob([JSON.stringify(makeFeedback(),null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='origami-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('status').textContent='JSON exportado'};render();
if(location.search.includes('selftest=1')){let out=[];function check(c,n){if(!c)throw Error(n);out.push(n)};try{check(svg.children.length===6,'90 render');$('mode').value='c180';$('mode').dispatchEvent(new Event('change'));check(svg.children.length>10,'180 render');$('mode').value='mask';$('mode').dispatchEvent(new Event('change'));check(svg.querySelectorAll('.node').length===work.V.length,'mask nodes');$('x').value=work.V[0][0]+.1;$('apply').click();check(makeFeedback().vertexDeltas.length===1,'feedback delta');$('reset').click();check(makeFeedback().vertexDeltas.length===0,'rollback');$('mode').value='c90';$('mode').dispatchEvent(new Event('change'));$('selftest').textContent='PASS '+out.join(' | ')}catch(e){$('selftest').textContent='FAIL '+e.message+' | '+out.join(' | ')}}
