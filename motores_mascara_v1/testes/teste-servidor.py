from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
BASE=Path(__file__).resolve().parent.parent
import os
RAIZ=BASE if (BASE/'mesa_mimetismo').exists() else BASE.parent
CHROMIUM=os.environ.get('CHROMIUM_EXECUTABLE')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':1440,'height':1100})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:8787/')
 p.wait_for_function('window.ORIGAMI_TEST && document.querySelector("[data-r=local]")')
 p.locator('#photoFile').set_input_files(str(Path(os.environ.get('ORIGAMI_REF_ROOT',str(RAIZ)))/'assets/referencias_mascaras_gpt/ref_42.jpg'))
 p.wait_for_function('ORIGAMI_TEST.state().photo && !document.querySelector("#status").textContent.includes("Detectando")')
 p.locator('#photoReconV1 summary').click(); before=p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')
 r=p.locator('[data-r=local]');r.click()
 p.wait_for_function('!document.querySelector("[data-r=local]").disabled',timeout=90000)
 status=p.locator('[data-r=status]').inner_text();print(status,flush=True)
 assert not p.locator('[data-r=aplicar]').is_disabled(),status
 assert before==p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')
 assert 'Depth Anything V2 Small' in p.locator('[data-r=avisos]').inner_text()
 assert 'OCROTA' in p.locator('[data-r=avisos]').inner_text()
 p.locator('[data-r=aplicar]').click();p.locator('#generate').click()
 r=p.evaluate("""()=>{const T=ORIGAMI_TEST,s=T.state(),m=T.mesh();return {modo:s.reconstrucaoFotoV1.modo,nos:s.nodes.length,triangulos:m.triangles.length,profundidade:Math.max(...s.nodes.map(n=>n.z))-Math.min(...s.nodes.map(n=>n.z)),etapa:T.history().step,avisos:s.reconstrucaoFotoV1.avisos}}""")
 assert r['modo']=='rgb-estimado' and r['etapa']==2 and r['profundidade']>0 and not errors,(r,errors)
 print(json.dumps(r,ensure_ascii=False),flush=True)
 (BASE/'testes/resultado-servidor.json').write_text(json.dumps(r,indent=2,ensure_ascii=False));b.close()
