InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json,hashlib
p=Path(__file__).parent/'renders'
keys=[f'{s}-N8-{c}-wet'for s in ('native','aged')for c in ('overview','macro-wall','macro-floor')]+['aged-N5-macro-floor-dry','aged-N5-macro-floor-wet','aged-N4-macro-wall-wet']
def file(k):return p/f'corridor-r3-{k}.png'
def image(k):return Image.open(file(k)).convert('RGB')
def metrics(a,b):
    x=np.asarray(image(a)).astype(np.float32);y=np.asarray(image(b)).astype(np.float32);d=np.abs(x-y);lw=np.array([.2126,.7152,.0722]);l1=x@lw;l2=y@lw
    return {'mae_rgb':float(d.mean()),'changed_pixels':int(np.any(d>0,axis=2).sum()),'pixels':int(d.shape[0]*d.shape[1]),'mean_luma_a':float(l1.mean()),'mean_luma_b':float(l2.mean()),'luma_p95_a':float(np.percentile(l1,95)),'luma_p95_b':float(np.percentile(l2,95))}
proof={}
for k in keys:
    f=file(k);line=next(l for l in f.with_suffix('.log').read_text(errors='replace').splitlines() if l.startswith('RENDER_PROOF '))
    proof[k]={'png_sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'render':json.loads(line.split(' ',1)[1])}
    r=proof[k]['render'];assert r['resolution']==512 and r['threads']==2 and r['device']=='CPU'
wet=proof['aged-N5-macro-floor-wet']['render']['water'];dry=proof['aged-N5-macro-floor-dry']['render']['water']
assert wet['candidate_wet_area_m2']==dry['candidate_wet_area_m2'] and wet['max_depth_m']==dry['max_depth_m']
assert wet['water_faces']>0 and dry['water_faces']==0
assert wet['surface_thickness_m']==0 and 0<wet['max_depth_m']<.1 and wet['transmission']==1
for k in ('aged-N8-overview-wet','native-N8-overview-wet'):
    w=proof[k]['render']['water'];assert w['water_faces']>0 and w['surface_thickness_m']==0 and w['max_depth_m']<.1
def sheet(rows,name):
    img=Image.new('RGB',(len(rows[0])*280,len(rows)*302),'#14222c');d=ImageDraw.Draw(img)
    for i,items in enumerate(rows):
        for j,k in enumerate(items):
            x=image(k);x.thumbnail((280,280));img.paste(x,(280*j,302*i+22));d.text((280*j+4,302*i+4),k,fill='white')
    img.save(p/name)
sheet([[f'{s}-N8-{c}-wet'for c in ('overview','macro-wall','macro-floor')]for s in ('native','aged')],'corridor-r3-sheet.png')
sheet([['aged-N5-macro-floor-dry','aged-N5-macro-floor-wet','aged-N8-macro-floor-wet'],['aged-N4-macro-wall-wet','aged-N8-macro-wall-wet','aged-N8-overview-wet']],'corridor-r3-level-wet-sheet.png')
result={'fixture':'R3 authorial bounded corridor, no scan','all_cpu2_512':True,'comparisons':{c:metrics(f'native-N8-{c}-wet',f'aged-N8-{c}-wet')for c in ('overview','macro-wall','macro-floor')},'wet_dry_N5_same_basin_geometry':metrics('aged-N5-macro-floor-dry','aged-N5-macro-floor-wet'),'N4_N8_same_aged_wall':metrics('aged-N4-macro-wall-wet','aged-N8-macro-wall-wet'),'water_dry':dry,'water_wet':wet,'render_proof':proof,'limits':['Single planar water surface clipped against piecewise planar floor triangles; not fluid simulation, no validated volumetric refraction, depressions procedural.','Basin boundary selection constrains water, not hydrological simulation.','Same light/camera per A/B, source maps differ including displacement. N4/N8 compare several material features, not isolated normal.','Directional source/spot and volume authored; no measured irradiance/photographic calibration.','No N9/N10, no reference scan or visual fidelity approval.']}
(p/'corridor-r3-result.json').write_text(json.dumps(result,indent=2));print(json.dumps({k:v for k,v in result.items() if k!='render_proof'},indent=2))
