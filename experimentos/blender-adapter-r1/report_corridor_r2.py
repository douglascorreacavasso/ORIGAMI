InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json,hashlib
p=Path(__file__).parent/'renders'
def image(s,c):return Image.open(p/f'corridor-r2-{s}-{c}.png').convert('RGB')
def metrics(a,b):
    x=np.asarray(a).astype(np.float32);y=np.asarray(b).astype(np.float32);d=np.abs(x-y)
    return {'mae_rgb':float(d.mean()),'changed_pixels':int(np.any(d>0,axis=2).sum()),'pixels':int(d.shape[0]*d.shape[1]),'mean_luma_A':float((x@np.array([.2126,.7152,.0722])).mean()),'mean_luma_B':float((y@np.array([.2126,.7152,.0722])).mean())}
sheet=Image.new('RGB',(3*300,2*320),'#13212b');draw=ImageDraw.Draw(sheet);result={'fixture':'authored corridor R2','same_camera_lighting_per_pair':True,'source_a':'PLAYER procedural','source_b':'Poly Haven CC0 aged','comparisons':{},'renders':{}}
for i,s in enumerate(('native','aged')):
    for j,c in enumerate(('overview','macro-wall','macro-floor')):
        f=p/f'corridor-r2-{s}-{c}.png';key=f.stem;im=image(s,c);im.thumbnail((300,300));sheet.paste(im,(j*300,i*320+20));draw.text((j*300+5,i*320+3),f'{s.upper()} {c}',fill='white')
        proof=next(l for l in f.with_suffix('.log').read_text(errors='replace').splitlines()if l.startswith('RENDER_PROOF '))
        result['renders'][key]={'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'proof':json.loads(proof.split(' ',1)[1])}
for c in ('overview','macro-wall','macro-floor'):result['comparisons'][c]=metrics(image('native',c),image('aged',c))
result['R1_to_R2_CC0_overview_multi_variable']=metrics(Image.open(p/'corridor-cc0-N8.png').convert('RGB'),image('aged','overview'))
result['limits']=['R2 changed materials, lights, exposure, relief and atmosphere vs R1; not single-variable A/B across revisions.','Still not match reference; no scan, no N9/N10.','Puddle mesh slightly overlaps floor displacement at intersections; not fluid simulation.','Atmosphere volume present, visible rays not satisfactorily established.','Resolution 384, no high-resolution claims.']
sheet.save(p/'corridor-r2-sheet.png');(p/'corridor-r2-result.json').write_text(json.dumps(result,indent=2));print(json.dumps(result['comparisons'],indent=2))
