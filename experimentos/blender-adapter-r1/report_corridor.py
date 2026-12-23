InvalidOperation: Cannot create type. Only core types are supported in this language mode.
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
p=Path(__file__).parent;R=p/'renders'
def px(name):return np.asarray(Image.open(R/(name+'.png')).convert('RGB')).astype(np.float32)
def metric(a,b):
    x,y=px(a),px(b);d=np.abs(x-y);return {'mean_absolute_rgb':float(d.mean()),'changed_pixels':int(np.any(d>0,axis=2).sum()),'total_pixels':int(d.shape[0]*d.shape[1]),'max_rgb_delta':float(d.max())}
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
names=[f'corridor-{s}-N{n}'for s in ('native','cc0')for n in range(4,9)]+[f'corridor-{s}-{c}'for s in ('native','cc0')for c in ('macro-wall','macro-floor')]
proof={}
for name in names:
    line=next(x for x in (R/(name+'.log')).read_text(errors='replace').splitlines()if x.startswith('RENDER_PROOF '))
    proof[name]={'sha256':digest(R/(name+'.png')),'proof':json.loads(line.split(' ',1)[1])}
comparisons={f'N{n} native vs CC0':metric(f'corridor-native-N{n}',f'corridor-cc0-N{n}')for n in range(4,9)}
comparisons.update({f'{s}-N{n} vs N{n+1}':metric(f'corridor-{s}-N{n}',f'corridor-{s}-N{n+1}')for s in ('native','cc0')for n in range(4,8)})
comparisons.update({c:metric(f'corridor-native-{c}',f'corridor-cc0-{c}')for c in ('macro-wall','macro-floor')})
d={'fixture':'authored corridor, not scan','blender':'4.5.17 LTS','cpu_threads':2,'resolution_px':384,'samples':8,'fixed_camera_light':True,'environment_sha256':json.loads((p/'corridor-cc0/manifest.json').read_text())['environment']['sha256'],'source_manifest_hashes':{s:digest(p/('corridor-'+s)/'manifest.json')for s in ('native','cc0')},'comparison':comparisons,'render_proofs':proof,'limits':['No reference scan, no 4K/8K, no ray-marched atmospheric shafts. Comparative pixel change is not perceptual quality. Physically displaced vertices at N8; no measured material calibration. N7 procedural grime blend, not independently segmented decals.']}
(R/'corridor-result.json').write_text(json.dumps(d,indent=2))
def paste(sheet,name,x,y,w,h,label):
    im=Image.open(R/(name+'.png')).convert('RGB');im.thumbnail((w,h));sheet.paste(im,(x,y+20));ImageDraw.Draw(sheet).text((x+4,y+3),label,fill='white')
sheet=Image.new('RGB',(5*232,2*254),'#13212b')
for i,s in enumerate(('native','cc0')):
    for n in range(4,9):paste(sheet,f'corridor-{s}-N{n}',(n-4)*232,i*254,232,232,f'{s.upper()} N{n} | 384px')
sheet.save(R/'corridor-levels-sheet.png')
sheet=Image.new('RGB',(2*330,2*352),'#13212b')
for i,s in enumerate(('native','cc0')):
    for j,c in enumerate(('macro-wall','macro-floor')):paste(sheet,f'corridor-{s}-{c}',j*330,i*352,330,330,f'{s.upper()} {c.upper()}')
sheet.save(R/'corridor-macros-sheet.png')
print(json.dumps(comparisons,indent=2))
