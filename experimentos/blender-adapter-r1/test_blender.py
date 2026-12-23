InvalidOperation: Cannot create type. Only core types are supported in this language mode.
import argparse,io,json
from pathlib import Path
import numpy as np
from PIL import Image
from blender_adapter import BlenderBackend,atomic,sha
ap=argparse.ArgumentParser()
for n in ('blender','script','maps','root','renders'):ap.add_argument('--'+n,required=True,type=Path)
a=ap.parse_args();b=BlenderBackend(a.blender,a.script,a.maps,a.root);proof=b.proof();atomic(a.root/'proof.json',json.dumps(proof).encode())
p={'level':8,'light':'studio','resolution':512,'samples':8}
first,m=b.render(p,proof);assert m['status']=='miss';second,h=b.render(p,proof);assert h['status']=='hit' and first==second
baseline=(a.renders/'n8-studio.png').read_bytes();pixels=lambda v:np.asarray(Image.open(io.BytesIO(v)).convert('RGB'),dtype=np.int16)
different=int(np.count_nonzero(np.any(pixels(first)!=pixels(baseline),axis=2)))
fresh_diff=np.abs(pixels(first)-pixels(baseline));fresh_mae=float(fresh_diff.mean());fresh_max=int(fresh_diff.max());assert fresh_mae<=.05 and fresh_max<=4,(fresh_mae,fresh_max,'comparison changed beyond narrow tolerance')
before=len(list(b.cache.iterdir()));u,um=b.render(p,None);assert um['status']=='bypass-unapproved' and um['key'] is None and len(list(b.cache.iterdir()))==before
b.invalidate(p,proof);b.rollback(p,proof);restored,rm=b.render(p,proof);assert rm['status']=='hit' and restored==first
try:b.rollback(p,None);raise AssertionError('unapproved rollback')
except ValueError:pass
p2={**p,'resolution':256};small,sm=b.render(p2,proof);assert sm['status']=='miss' and sm['key']!=m['key']
atomic(a.root/'cached.png',second);atomic(a.root/'fresh.png',first)
names=['n4-base','n5-base','n6-base','n7-base','n8-base','n8-studio']
images={n:pixels((a.renders/(n+'.png')).read_bytes()) for n in names}
metrics=[]
for x,y in zip(names,names[1:]):
    diff=np.abs(images[x]-images[y]);metrics.append({'a':x,'b':y,'mean_absolute_rgb':float(diff.mean()),'pixels_changed':int(np.count_nonzero(np.any(diff>0,axis=2)))})
result={'engine':b.identity,'proof_geometry':proof['geometry_hash'],'native_maps':25,'renders':names,'params':p,'cache':{'miss_ms':m['ms'],'hit_ms':h['ms'],'speedup':m['ms']/h['ms'],'same_png_sha256':sha(first),'direct_vs_adapter_pixel_diff':different,'direct_vs_adapter_mae':fresh_mae,'direct_vs_adapter_max_rgb':fresh_max,'unauthorized_bypass':um['status'],'invalidate_rollback_hit':True,'changed_resolution_miss':True},'metrics':metrics,'scope':'authored fixture, technical render not photorealistic or reference likeness homologation'}
atomic(a.root/'result.json',json.dumps(result,indent=2).encode());print(json.dumps(result,indent=2))
