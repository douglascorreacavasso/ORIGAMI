InvalidOperation: Cannot create type. Only core types are supported in this language mode.
import json,shutil
from pathlib import Path
p=Path(__file__).parent
for name,dirs in [('native',['maps','native-extra']),('cc0',['polyhaven/maps_cc0','polyhaven/maps_cc0_extra'])]:
    dst=p/('corridor-'+name);dst.mkdir(exist_ok=True);records=[]
    for d in dirs:
        src=p/d;meta=json.loads((src/'manifest.json').read_text());records.extend(meta['maps'])
        for m in meta['maps']:shutil.copyfile(src/m['file'],dst/m['file'])
    src=p/'polyhaven/maps_cc0';env=json.loads((src/'manifest.json').read_text())['environment'];shutil.copyfile(src/env['file'],dst/env['file'])
    (dst/'manifest.json').write_text(json.dumps({'scene_type':'corridor','source':name,'maps':records,'environment':env},indent=2))
