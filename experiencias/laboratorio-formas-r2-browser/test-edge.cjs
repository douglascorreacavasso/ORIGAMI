// Real Edge proof, authored planar fixtures only; no app mocks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const {chromium} = require('playwright-core');
const {PNG} = require('pngjs');
const root = path.resolve(__dirname,'../laboratorio-formas-r1');
const out = process.env.ORIGAMI_PROOF_DIR || path.resolve('proof-origami-r2');
fs.mkdirSync(out,{recursive:true});
const report={scope:'exact R1 planar page; native Edge; no physical paper or 3D',version:null,checks:[],screenshots:[],requests:[],external:[],errors:[]};
const files={'/':'index.html','/index.html':'index.html','/fold-lab.mjs':'fold-lab.mjs'};
const server=http.createServer((req,res)=>{
  const local=files[req.url];
  if(!local){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':local.endsWith('.mjs')?'text/javascript; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(fs.readFileSync(path.join(root,local)));
});
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<=t, a+' != '+b);
const area=p=>Math.abs(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2;
const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))];
const B=(p,expected,t=.001)=>bounds(p).forEach((v,i)=>near(v,expected[i],t));
let browser;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({channel:'msedge',headless:true});
 report.version=browser.version();
 for(const spec of [{name:'desktop',viewport:{width:1366,height:900},hasTouch:false},{name:'compact',viewport:{width:390,height:844},hasTouch:true,isMobile:true}]){
  const ctx=await browser.newContext({viewport:spec.viewport,deviceScaleFactor:1,hasTouch:spec.hasTouch,isMobile:!!spec.isMobile});
  const page=await ctx.newPage();
  page.on('request',r=>{const u=r.url();(u.startsWith(base+'/')?report.requests:report.external).push(u);});
  page.on('pageerror',e=>report.errors.push(String(e)));
  await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  const check=async(name,fn)=>{try{const details=await fn();report.checks.push({viewport:spec.name,name,ok:true,details});}catch(e){report.checks.push({viewport:spec.name,name,ok:false,error:String(e)});console.error(spec.name,name,e);}};
  const snap=async(name,loc=page.locator('#paper'))=>{
   const dest=path.join(out,spec.name+'-'+name+'.png');
   const buf=await loc.screenshot({path:dest});
   const png=PNG.sync.read(buf);
   report.screenshots.push({file:path.basename(dest),bytes:buf.length,width:png.width,height:png.height,sha256:crypto.createHash('sha256').update(buf).digest('hex')});
   return png;
  };
  const read=()=>page.evaluate(()=>({
    score:document.querySelector('#score').textContent,
    remaining:+document.querySelector('#remaining').textContent,
    status:document.querySelector('#status').textContent,
    detail:document.querySelector('#details').textContent,
    faces:[...document.querySelectorAll('#layers polygon')].map(e=>e.getAttribute('points').split(' ').map(s=>s.split(',').map(Number))),
    fills:[...document.querySelectorAll('#layers polygon')].map(e=>getComputedStyle(e).fill),
    target:[...document.querySelectorAll('#target polygon')].map(e=>e.getAttribute('points').split(' ').map(s=>s.split(',').map(Number))),
    guide:document.querySelectorAll('#guide line').length,
    foldDisabled:document.querySelector('#foldBtn').disabled,
    undoDisabled:document.querySelector('#undo').disabled,
    hintHidden:document.querySelector('#hint').hidden
  }));
  const select=async n=>{await page.locator('#level').selectOption(String(n));};
  const typed=async(f,t)=>{for(const [id,v] of [['fx',f[0]],['fy',f[1]],['tx',t[0]],['ty',t[1]]]) await page.locator('#'+id).fill(String(v)); await page.locator('#foldBtn').click();};
  const point=async p=>page.locator('#paper').evaluate((svg,v)=>{const q=new DOMPoint(v[0],v[1]).matrixTransform(svg.getScreenCTM());return {x:q.x,y:q.y};},p);
  const drag=async(f,t)=>{await page.locator('#paper').scrollIntoViewIfNeeded();const a=await point(f),b=await point(t);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:8});await page.mouse.up();};
  const pixel=async (png,p)=>{
   const pos=await point(p); const box=await page.locator('#paper').boundingBox(); const x=Math.round(pos.x-box.x),y=Math.round(pos.y-box.y);
   assert.ok(x>=0&&x<png.width&&y>=0&&y<png.height);
   return [...png.data.subarray((y*png.width+x)*4,(y*png.width+x)*4+4)];
  };
  const exactShape=(s,n,bb)=>{assert.equal(s.faces.length,n);s.faces.forEach(p=>B(p,bb,0.55));near(s.faces.reduce((a,p)=>a+area(p),0),10000,.001);assert.match(s.detail,/Área material: 10000/);assert.equal(s.guide,1);};
  await page.goto(base+'/'); await page.locator('#level option').first().waitFor({state:'attached'}); await page.waitForFunction(()=>document.querySelector('#score').textContent!=='—');
  const initial=await read();
  const initPNG=await snap('initial');
  await check('entry, responsive layout and initial geometry',async()=>{
    assert.equal(await page.title(),'ORIGAMI · Laboratório de formas');
    assert.equal(await page.locator('#level option').count(),4); assert.equal(initial.score,'50.0%');assert.equal(initial.remaining,1);assert.equal(initial.faces.length,1);B(initial.faces[0],[0,0,100,100]);B(initial.target[0],[0,0,50,100]);assert.equal(initial.guide,0);assert.ok(initial.undoDisabled&&!initial.foldDisabled);
    const rect=await page.evaluate(()=>({window:innerWidth,scroll:document.documentElement.scrollWidth,columns:getComputedStyle(document.querySelector('.layout')).gridTemplateColumns,board:document.querySelector('.board').getBoundingClientRect().width,controls:document.querySelector('.controls').getBoundingClientRect().width}));
    assert.ok(rect.scroll<=rect.window+1);assert.ok(rect.board>0&&rect.controls>0);assert.equal(rect.columns.trim().split(/\s+/).length,spec.name==='desktop'?2:1);
    return rect;
  });
  await check('hints toggle and reset without consuming a fold',async()=>{
    await page.locator('#hintBtn').click();assert.match(await page.locator('#hint').innerText(),/lado esquerdo/);assert.ok(!(await read()).hintHidden);
    await page.locator('#hintBtn').click();assert.ok((await read()).hintHidden);
    await page.locator('#hintBtn').click();await page.locator('#reset').click();const s=await read();assert.ok(s.hintHidden);assert.deepEqual(s.faces,initial.faces);assert.equal(s.remaining,1);
  });
  await check('invalid keyboard and outside pointer do not consume a fold',async()=>{
    await page.locator('#fx').fill('');await page.locator('#foldBtn').click();let s=await read();assert.match(s.status,/inválidas/);assert.equal(s.remaining,1);
    await typed([40,40],[40,40]);s=await read();assert.match(s.status,/Gesto curto/);assert.deepEqual(s.faces,initial.faces);
    await drag([-6,45],[25,45]);s=await read();assert.match(s.status,/Inicie sobre o papel/);assert.equal(s.remaining,1);assert.deepEqual(s.faces,initial.faces);
  });
  await check('window: real pointer fold, layer order, score, saturation',async()=>{
    await drag([90,45],[10,45]);const s=await read();
    assert.equal(s.remaining,0);assert.match(s.status,/Forma concluída!/);assert.ok(parseFloat(s.score)>=99.5);assert.ok(s.foldDisabled&&!s.undoDisabled);exactShape(s,2,[0,0,50,100]);assert.deepEqual(s.fills,['rgb(231, 196, 107)','rgb(122, 169, 206)']);const drift=s.detail.match(/Faltando: ([\d.]+) · Excesso: ([\d.]+)/);assert.ok(drift && (+drift[1]+ +drift[2])<=25.1,'pointer tolerance');
    const img=await snap('window'); const inside=await pixel(img,[25.4,45.4]),outside=await pixel(img,[75.4,45.4]),old=await pixel(initPNG,[25.4,45.4]);assert.ok(inside[2]>old[2]+30,'folded top layer must change visible RGB');assert.ok(outside[0]<25&&outside[1]<55&&outside[2]<80,'outside must show board');assert.ok(old[0]>150&&old[1]>125,'initial visible paper');
    const saved=s.faces;await drag([40,45],[10,45]);assert.deepEqual((await read()).faces,saved);assert.match((await read()).status,/Sem dobras/);
    return {inside,outside,old};
  });
  await check('undo reconstructs exact initial polygons and score',async()=>{
    await page.locator('#undo').click();const s=await read();assert.deepEqual(s.faces,initial.faces);assert.equal(s.score,initial.score);assert.equal(s.remaining,1);assert.equal(s.guide,0);assert.ok(s.undoDisabled&&!s.foldDisabled);
  });
  await check('tile: keyboard path, four overlaid layers and two-step undo',async()=>{
    await select(1);let s=await read();assert.equal(s.score,'25.0%');assert.equal(s.remaining,2);B(s.target[0],[0,0,50,50]);
    await typed([100,0],[0,0]);const first=await read();exactShape(first,2,[0,0,50,100]);assert.equal(first.score,'50.0%');assert.equal(first.remaining,1);
    await typed([0,100],[0,0]);s=await read();exactShape(s,4,[0,0,50,50]);assert.equal(s.score,'100.0%');assert.equal(s.remaining,0);assert.match(s.status,/Forma concluída/);
    await snap('tile');
    await page.locator('#undo').click();assert.deepEqual((await read()).faces,first.faces);assert.equal((await read()).remaining,1);await page.locator('#undo').click();assert.deepEqual((await read()).faces,initial.faces);assert.equal((await read()).remaining,2);
  });
  await check('triangular sail: wrong fold is not accepted, exact diagonal succeeds',async()=>{
    await select(2);await typed([100,0],[0,0]);let s=await read();assert.equal(s.remaining,0);assert.ok(parseFloat(s.score)<99.5);assert.match(s.status,/Dobras esgotadas/);await page.locator('#undo').click();
    await typed([100,100],[0,0]);s=await read();assert.equal(s.score,'100.0%');assert.match(s.status,/Forma concluída/);assert.equal(s.faces.length,2);s.faces.forEach(p=>{near(area(p),5000);assert.ok(p.every(v=>v[0]+v[1]<=100.0001));});near(s.faces.reduce((a,p)=>a+area(p),0),10000);
    const img=await snap('sail');const inside=await pixel(img,[20.5,20.5]),outside=await pixel(img,[80.5,80.5]);assert.ok(inside[2]>100&&outside[0]<25&&outside[1]<55);
    return {inside,outside};
  });
  await check('strip: successive folds, score, reset, no stale hint',async()=>{
    await select(3);const a=await read();assert.equal(a.score,'25.0%');assert.equal(a.remaining,2);assert.ok(a.hintHidden);B(a.target[0],[0,0,25,100]);await typed([100,0],[0,0]);assert.equal((await read()).score,'50.0%');
    await typed([50,0],[0,0]);const s=await read();exactShape(s,4,[0,0,25,100]);assert.equal(s.score,'100.0%');assert.equal(s.remaining,0);await snap('strip');
    await page.locator('#hintBtn').click();await page.locator('#reset').click();const r=await read();assert.deepEqual(r.faces,initial.faces);assert.equal(r.remaining,2);assert.ok(r.hintHidden);assert.equal(r.guide,0);
  });
  if(spec.hasTouch) await check('CDP native touch drag, then touch cancellation keeps state',async()=>{
    await select(0);await page.locator('#paper').scrollIntoViewIfNeeded();const a=await point([90,45]),b=await point([10,45]);const cdp=await ctx.newCDPSession(page);
    const ev=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(p=>({...p,id:1,radiusX:2,radiusY:2,force:1}))});
    await ev('touchStart',[a]);await ev('touchMove',[b]);await ev('touchEnd',[]);await page.waitForFunction(()=>document.querySelector('#remaining').textContent==='0');const s=await read();assert.match(s.status,/Forma concluída/);assert.ok(parseFloat(s.score)>=99.5);exactShape(s,2,[0,0,50,100]);
    await page.locator('#undo').click();await page.locator('#paper').scrollIntoViewIfNeeded();const c=await point([85,45]);await ev('touchStart',[c]);await ev('touchCancel',[]);await page.waitForTimeout(70);assert.deepEqual((await read()).faces,initial.faces);assert.equal((await read()).remaining,1);await cdp.detach();
  });
  await ctx.close();
 }
 report.checks.push({name:'zero external requests and script errors',ok:report.external.length===0&&report.errors.length===0,details:{local:report.requests.length,external:report.external,errors:report.errors}});
})().catch(e=>{report.checks.push({name:'harness fatal',ok:false,error:String(e.stack||e)});}).finally(async()=>{
 if(browser) await browser.close();server.close();
 report.passed=report.checks.filter(t=>t.ok).length;report.failed=report.checks.length-report.passed;
 fs.writeFileSync(path.join(out,'proof-r2.json'),JSON.stringify(report,null,2)+'\n');console.log('ORIGAMI_PROOF_JSON '+JSON.stringify(report));
 process.exitCode=report.failed?1:0;
});