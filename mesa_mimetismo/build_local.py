from pathlib import Path
p=Path(__file__).parent
s=p/'src'
template=(s/'template.html').read_text(encoding='utf-8')
refs=(s/'references.json').read_text(encoding='utf-8')
files=['vendor/earcut.min.js','mascara-contorno.js','mascara-reconstrucao-v1.js','app.js','photo_ui_v1.js']
app="\n;\n".join((s/name).read_text(encoding='utf-8') for name in files)
if '</script' in (s/'photo_ui_v1.js').read_text(encoding='utf-8').lower(): raise ValueError('Script inválido')
(p/'index.html').write_text(template.replace('__REFS__',refs).replace('__JS__',app),encoding='utf-8')
