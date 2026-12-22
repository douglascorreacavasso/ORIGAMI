from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page()
 page.set_content('<body><div class="pag" data-a="popup"><div class="dirTopo"></div></div>')
 page.add_script_tag(path=str(Path(__file__).resolve().parents[1]/'js/popup180.js'))
 page.evaluate("""window.pop180={st:{on:true,theta:90,pecas:popup180.MODELOS.heroi.p(),livro:{largura:20,altura:28}},atualizarEditor(){}}""")
 page.add_script_tag(path=str(Path(__file__).resolve().parents[1]/'js/popup_editor_v1.js'))
 page.locator('#popupEditorV1 summary').click()
 loc=lambda k:page.locator('#popupEditorV1 [data-e="'+k+'"]')
 loc('nova').click()
 assert page.evaluate('pop180.st.pecas.length')==2
 loc('nome').fill('V avançado')
 loc('modelo').select_option('degrau')
 loc('aplica').click()
 assert page.evaluate("pop180.st.pecas.at(-1).nome")=='V avançado'
 assert page.evaluate('pop180.st.pecas.at(-1).forma.length')==8
 loc('corte').fill('0;-2\n3;2\n0;2\n3;-2')
 loc('aplica').click()
 assert 'cruza' in loc('msg').inner_text()
 assert page.evaluate('pop180.st.pecas.at(-1).forma.length')==8
 loc('desfaz').click()
 assert page.evaluate('pop180.st.pecas.at(-1).forma.length')==4
 print('PASS: inclusão, preset, corte cruzado bloqueado, desfazer')
 b.close()
