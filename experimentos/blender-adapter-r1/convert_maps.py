InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
from PIL import Image
import json,hashlib,sys
root=Path(sys.argv[1]);raw=json.loads((root/'raw-manifest.json').read_text());rows=[]
for r in raw['maps']:
    p=root/r['file'];b=p.read_bytes();assert hashlib.sha256(b).hexdigest()==r['sha256'];assert len(b)==r['size']**2*4
    im=Image.frombytes('RGBA',(r['size'],r['size']),b).convert('RGB')
    png=p.with_suffix('.png');im.save(png,compress_level=3)
    rows.append({**r,'file':png.name,'raw_sha256':r['sha256'],'sha256':hashlib.sha256(png.read_bytes()).hexdigest()})
(root/'manifest.json').write_text(json.dumps({'source_sha256':raw['source_sha256'],'maps':rows},indent=2))
print('PNG maps',len(rows))
