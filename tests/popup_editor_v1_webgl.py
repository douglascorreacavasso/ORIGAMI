from pathlib import Path
from os import environ
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1] if "__file__" in globals() and __file__!="<stdin>" else Path.cwd()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get("CHROMIUM_EXECUTABLE"),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1450,'height':960}, accept_downloads=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto((root/'index.html').as_uri(),wait_until='domcontentloaded')
 page.evaluate("window.oficina.abrir('popup')")
 if not page.evaluate('pop180.st.on'):
  page.evaluate('pop180.ligar(true)')
 assert page.evaluate('pop180.st.on'), 'Mesa de 180 graus nao abriu'
 panel=page.locator('#popupEditorV1')
 panel.locator('summary').click()
 loc=lambda k:panel.locator('[data-e="'+k+'"]')
 start=page.evaluate('pop180.st.pecas.length')
 loc('nova').click()
 assert page.evaluate('pop180.st.pecas.length')==start+1
 loc('nome').fill('V de ensaio')
 loc('y0').fill('5')
 loc('aE').fill('42')
 loc('aD').fill('46')
 loc('phiE').fill('81')
 loc('phiD').fill('85')
 loc('modelo').select_option('degrau')
 loc('aplica').click()
 v=page.evaluate('pop180.st.pecas.at(-1)')
 assert (v['nome'],v['y0'],v['aE'],v['aD'],v['phiE'],v['phiD'],len(v['forma']))==('V de ensaio',5,42,46,81,85,8),loc('msg').inner_text()
 loc('corte').fill('0;-2\n3;2\n0;2\n3;-2')
 loc('aplica').click()
 assert 'cruza' in loc('msg').inner_text()
 loc('desfaz').click()
 assert len(page.evaluate('pop180.st.pecas.at(-1).forma'))==4
 loc('auditar').click()
 loc('res').wait_for()
 page.wait_for_function("!document.querySelector('#popupEditorV1 [data-e=relatorio]').disabled")
 with page.expect_download() as d: loc('relatorio').click()
 rel=json.loads(Path(d.value.path()).read_text())
 assert rel['amostras']==182
 assert not errors,errors
 if environ.get("ORIGAMI_CAPTURA"):
  page.screenshot(path=environ["ORIGAMI_CAPTURA"])
 print(json.dumps({'peças':start+1,'amostras':rel['amostras'],'status':rel['status'],'achados':len(rel['achados']),'erros':errors},ensure_ascii=False))
 b.close()

