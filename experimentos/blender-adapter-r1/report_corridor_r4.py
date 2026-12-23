InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json,hashlib
p=Path(__file__).parent/'renders'
def path(rev,mode):return p/f'corridor-{rev}-aged-N8-macro-floor-{mode}.png'
def img(rev,mode):return Image.open(path(rev,mode)).convert('RGB')
def metrics(a,b):
    x=np.asarray(a).astype(np.float32);y=np.asarray(b).astype(np.float32);d=np.abs(x-y);lw=np.array([.2126,.7152,.0722]);l1=x@lw;l2=y@lw
    return {'mae_rgb':float(d.mean()),'changed_pixels':int(np.any(d>0,axis=2).sum()),'total':int(d.shape[0]*d.shape[1]),'mean_luma_a':float(l1.mean()),'mean_luma_b':float(l2.mean()),'bright_luma_180_fraction_a':float((l1>180).mean()),'bright_luma_180_fraction_b':float((l2>180).mean()),'luma_p95_a':float(np.percentile(l1,95)),'luma_p95_b':float(np.percentile(l2,95))}
proof={}
for mode in ('dry','wet'):
    f=path('r4',mode);line=next(l for l in f.with_suffix('.log').read_text(errors='replace').splitlines()if l.startswith('RENDER_PROOF '));r=json.loads(line.split(' ',1)[1]);assert r['resolution']==512 and r['threads']==2 and r['device']=='CPU';assert r['dry_floor_roughness_range']==[.42,.86] and r['dry_floor_coat_weight']==0;proof[mode]={'render':r,'png_sha256':hashlib.sha256(f.read_bytes()).hexdigest()}
a=proof['dry']['render']['water'];b=proof['wet']['render']['water']
assert a['candidate_wet_area_m2']==b['candidate_wet_area_m2'] and a['max_depth_m']==b['max_depth_m'] and a['water_faces']==0 and b['water_faces']>0 and b['surface_thickness_m']==0
result={'fixture':'R4 focused aged floor roughness; no fidelity approval','R4_dry_vs_wet':metrics(img('r4','dry'),img('r4','wet')),'R3_wet_vs_R4_wet_multiple_variables':metrics(img('r3','wet'),img('r4','wet')),'water_geometry_same':True,'proof':proof,'limits':['R3R4 changed dry roughness, coat, lighting, water roughness; not isolated attribution.','R4 A/B dry/wet same geometry/camera/material/light except planar clipped water surface.','Visual metrics not measured BRDF or irradiance; highlight fraction threshold 180 chosen descriptive only.','No reference scan, no N9/N10, no full overview retest.']}
(p/'corridor-r4-result.json').write_text(json.dumps(result,indent=2));sheet=Image.new('RGB',(3*340,365),'#14222c');draw=ImageDraw.Draw(sheet)
for j,(r,m)in enumerate([('r3','wet'),('r4','dry'),('r4','wet')]):
    x=img(r,m);x.thumbnail((340,340));sheet.paste(x,(j*340,25));draw.text((j*340+5,4),r.upper()+' '+m.upper(),fill='white')
sheet.save(p/'corridor-r4-sheet.png');print(json.dumps({k:v for k,v in result.items()if k!='proof'},indent=2))
