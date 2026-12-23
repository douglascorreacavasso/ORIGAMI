InvalidOperation: Cannot create type. Only core types are supported in this language mode.
"""Download selected CC0 files via Poly Haven official metadata; no external mirrors or account."""
from pathlib import Path
from PIL import Image
import hashlib,json,sys,subprocess
from urllib.parse import urlparse
root=Path(sys.argv[1]);out=root/'maps_cc0';out.mkdir(exist_ok=True);raw=root/'raw';raw.mkdir(exist_ok=True)
ids={'weathered_planks':'StudioWeatheredWood','rough_concrete':'StudioConcrete','muddy_tracks':'StudioClayWet','metal_plate_03':'StudioDiamondPlate','terracotta_floor_tiles':'StudioCeramicTile'}
channels={'Diffuse':'albedo','nor_gl':'normal','Rough':'roughness','Displacement':'height','Metal':'metallic'}
ua='RenderStudio-R1/0.1 (https://github.com/douglascorreacavasso/ORIGAMI; local material benchmark)'
def retrieve(info,name):
    u=info['url'];parsed=urlparse(u)
    if parsed.scheme!='https' or parsed.hostname!='dl.polyhaven.org':raise ValueError('unexpected host')
    p=raw/name
    subprocess.run(['curl.exe','--fail','--silent','--show-error','--proto','=https','--max-time','60','--limit-rate','8M','-A',ua,'--output',str(p),u],check=True)
    b=p.read_bytes()
    if len(b)!=info['size'] or hashlib.md5(b).hexdigest()!=info['md5']:raise ValueError('vendor hash/size mismatch')
    return p,{'url':u,'vendor_md5':info['md5'],'source_sha256':hashlib.sha256(b).hexdigest(),'source_bytes':len(b)}
rows=[]
for asset,mat in ids.items():
    meta=json.loads((root/(asset+'.json')).read_text())
    for src,ch in channels.items():
        target=out/(mat+'-'+ch+'.png')
        if src not in meta and ch=='metallic':
            Image.new('RGB',(1024,1024),(0,0,0)).save(target);origin={'generated':'zero metallic dielectric'}
        else:
            options=meta[src]['1k'];ext='jpg' if ch=='albedo' and 'jpg' in options else ('png' if 'png' in options else 'jpg')
            original,origin=retrieve(options[ext],asset+'-'+ch+'.'+ext)
            if ext=='png':target.write_bytes(original.read_bytes())
            else:
                with Image.open(original) as im:im.convert('RGB').save(target,compress_level=3)
        with Image.open(target) as im:assert im.size==(1024,1024)
        rows.append({'material':mat,'channel':ch,'file':target.name,'size':1024,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'asset':asset,'license':'CC0',**origin})
envmeta=json.loads((root/'studio_small_08.json').read_text())['hdri']['1k']['hdr'];p,origin=retrieve(envmeta,'studio_small_08_1k.hdr');env=out/'environment.hdr';env.write_bytes(p.read_bytes())
manifest={'source':'Poly Haven CC0 (https://polyhaven.com/en/license)','maps':rows,'environment':{'asset':'studio_small_08','file':env.name,'sha256':hashlib.sha256(env.read_bytes()).hexdigest(),'license':'CC0',**origin}}
(out/'manifest.json').write_text(json.dumps(manifest,indent=2))
print(json.dumps({'maps':len(rows),'downloaded':sum('url' in x for x in rows)+1,'environment':manifest['environment'],'bytes':sum(p.stat().st_size for p in raw.iterdir())},indent=2))
