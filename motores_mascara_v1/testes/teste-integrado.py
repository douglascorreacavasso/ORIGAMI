import base64,json,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
BASE=Path(__file__).resolve().parent.parent
import os
RAIZ=BASE if (BASE/'mesa_mimetismo').exists() else BASE.parent
CHROMIUM=os.environ.get('CHROMIUM_EXECUTABLE')
refs={x['id']:x for x in json.loads((RAIZ/'mesa_mimetismo/src/references.json').read_text())}
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(RAIZ)))
threading.Thread(target=server.serve_forever,daemon=True).start()
output={}
try:
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox','--disable-gpu'])
  for id in [1,4,18,'sintetica']:
   p=b.new_page(viewport={'width':1400,'height':1100});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(f'http://127.0.0.1:{server.server_port}/mesa_mimetismo/',wait_until='domcontentloaded')
   p.wait_for_function('window.ORIGAMI_TEST && window.OrigamiPhotoV1 && document.querySelector("#photoReconV1")')
   payload=(BASE/'visual/sintetica.png').read_bytes() if id=='sintetica' else base64.b64decode(refs[id]['photo'].split(',')[1])
   p.locator('#photoFile').set_input_files(dict(name='entrada.png' if id=='sintetica' else 'entrada.jpg',mimeType='image/png' if id=='sintetica' else 'image/jpeg',buffer=payload))
   p.wait_for_function('ORIGAMI_TEST.state().photo && !document.querySelector("#status").textContent.includes("Detectando")')
   ui=lambda k:p.locator(f'#photoReconV1 [data-r="{k}"]')
   p.locator('#photoReconV1 summary').click()
   before=p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')
   ui('sugerir').click()
   p.wait_for_function('!document.querySelector("[data-r=status]").textContent.includes("Preparando")',timeout=30000)
   msg=ui('status').inner_text();print(id,msg,flush=True)
   if ui('aplicar').is_disabled():
    output[str(id)]={'candidato':{'ok':False,'status':msg,'nodes':[],'faces':[]},'errors':errors};p.close();continue
   assert p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')==before
   if id=='sintetica':p.screenshot(path=str(BASE/'testes/previa-sintetica.png'))
   ui('aplicar').click()
   p.locator('#generate').click()
   r=p.evaluate("""()=>{const T=ORIGAMI_TEST,v=T.state(),b=v.photoBox,toUV=(x,y)=>[(x-b.x)/b.w,(y-b.y)/b.h];try{const mesh=T.mesh(),xx=v.nodes.map(n=>n.x),yy=v.nodes.map(n=>n.y),minX=Math.min(...xx),maxX=Math.max(...xx),cx=(maxX+minX)/2,cy=(Math.min(...yy)+Math.max(...yy))/2,k=Math.min(1000,Math.max(40,v.settings.width||220))/Math.max(1,maxX-minX);return {ok:true,nodes:mesh.vertices.map(([x,y])=>toUV(x/k+cx,cy-y/k)),faces:mesh.triangles,holes:v.holes.length,vertices:v.nodes.length,edges:v.edges.length,depthRange:Math.max(...v.nodes.map(n=>n.z))-Math.min(...v.nodes.map(n=>n.z)),step:T.history().step}}catch(e){return {ok:false,status:String(e),nodes:[],faces:[]}}}""")
   print(r.get('ok'),len(r['faces']),r.get('holes'),r.get('depthRange'),flush=True)
   if id=='sintetica':p.screenshot(path=str(BASE/'testes/volume-sintetico.png'));assert r['ok'] and r['holes']==3 and r['step']==2
   output[str(id)]={'candidato':r,'errors':errors};p.close()
  b.close()
finally: server.shutdown()
(BASE/'testes/malhas-candidatas.json').write_text(json.dumps(output,indent=2,ensure_ascii=False))
