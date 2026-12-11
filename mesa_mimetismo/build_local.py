from pathlib import Path
p=Path(__file__).parent
s=p/'src'
template=(s/'template.html').read_text(encoding='utf-8')
refs=(s/'references.json').read_text(encoding='utf-8')
app=(s/'app.js').read_text(encoding='utf-8')
(p/'index.html').write_text(template.replace('__REFS__',refs).replace('__JS__',app),encoding='utf-8')
