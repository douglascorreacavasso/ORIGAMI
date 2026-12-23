InvalidOperation: Cannot create type. Only core types are supported in this language mode.
from pathlib import Path
import argparse,json
from blender_adapter import BlenderBackend,atomic
a=argparse.ArgumentParser()
for n in ('blender','script','maps','root'):a.add_argument('--'+n,required=True,type=Path)
a=a.parse_args();b=BlenderBackend(a.blender,a.script,a.maps,a.root);proof=b.proof()
p={'level':8,'light':'studio','resolution':384,'samples':12,'camera':'overview'}
data,m=b.render(p,proof);assert m['status']=='miss'
cached,hit=b.render(p,proof);assert hit['status']=='hit' and data==cached
assert b.key({**p,'camera':'macro-wall'},proof)!=m['key']
assert b.key({**p,'level':7},proof)!=m['key']
b.invalidate(p,proof);assert not b.get(m['key'])[2]['active']
b.rollback(p,proof);assert b.render(p,proof)[0]==data
bad={**proof,'geometry_hash':'0'*64}
assert not b.isapproved(bad)
try:b.key(p,bad);raise AssertionError('invalid proof accepted')
except ValueError:pass
atomic(a.root/'proof.json',json.dumps(proof).encode())
atomic(a.root/'result.json',json.dumps({'render':m,'hit':hit,'speedup':m['ms']/hit['ms'],'identical_png':True,'changed_level_key':True,'changed_camera_key':True,'invalid_proof_rejected':True,'invalidate_rollback':True},indent=2).encode())
print((a.root/'result.json').read_text())
