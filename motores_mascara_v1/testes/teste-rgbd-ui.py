import json,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
BASE=Path(__file__).resolve().parent.parent
import os
RAIZ=BASE if (BASE/'mesa_mimetismo').exists() else BASE.parent
CHROMIUM=os.environ.get('CHROMIUM_EXECUTABLE')
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(RAIZ)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox','--disable-gpu'])
  p=b.new_page();p.goto(f'http://127.0.0.1:{server.server_port}/mesa_mimetismo/');p.wait_for_function('window.ORIGAMI_TEST')
  p.locator('#photoReconV1 summary').click();p.locator('[data-r=modo]').select_option('rgbd-medido')
  p.locator('[data-r=arquivo]').set_input_files(str(BASE/'testes/rgbd-sintetico.json'))
  p.wait_for_function('!document.querySelector("[data-r=aplicar]").disabled')
  p.locator('[data-r=aplicar]').click();p.locator('#generate').click()
  r=p.evaluate("""()=>{const T=ORIGAMI_TEST,s=T.state(),m=T.mesh(),xs=m.vertices.map(v=>v[0]);return {modo:s.reconstrucaoFotoV1.modo,largura:Math.max(...xs)-Math.min(...xs),holes:s.holes.length,zmax:Math.max(...s.nodes.map(n=>Math.abs(n.z))),step:T.history().step}}""")
  print(r);assert r['modo']=='rgbd-medido' and r['step']==2 and r['zmax']<1e-6 and r['holes']==3 and abs(r['largura']-291.6667)<.1
  (BASE/'testes/resultado-rgbd-ui.json').write_text(json.dumps(r,indent=2));b.close()
finally:server.shutdown()
