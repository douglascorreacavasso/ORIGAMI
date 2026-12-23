from pathlib import Path
import sys,json,time,statistics
from render_core import MiniRenderer,geometry_hash,canonical,sha,atomic
from PIL import Image,ImageChops
import io,copy
base=Path(__file__).parent
renderer=Path(sys.argv[1]);stage=Path(sys.argv[2]);stage.mkdir(exist_ok=True,parents=True)
scene=json.loads(Path(sys.argv[3]).read_text())
proof={"schema":"geometry-approval-v1","approved_for_render":True,"geometry_hash":geometry_hash(scene),"calculation_version":scene["calculation_version"],"evidence":"ORIGAMI CastleR2.ninety(90) generated own fixture, passed ideal geometry issues=[]; render only, not physical approval"}
atomic(stage/"proof.json",canonical(proof))
r=MiniRenderer(renderer,stage/"cache")
calls=0
original=r._native
def counted(*a,**k):
    global calls
    calls+=1;return original(*a,**k)
r._native=counted
p={"size":384,"angle":-18}
# warm JIT outside benchmark; no cache population
r.render(scene,p,None,use_cache=False)
fresh=[];hits=[]
a,meta=r.render(scene,p,proof)
assert meta["status"]=="miss"
for _ in range(5):
    b,m=r.render(scene,p,proof);assert m["status"]=="hit";hits.append(m["ms"]);assert b==a
    c,n=r.render(scene,p,proof,use_cache=False);fresh.append(n["ms"]);assert c==a
im1=Image.open(io.BytesIO(a));im2=Image.open(io.BytesIO(c));assert ImageChops.difference(im1,im2).getbbox() is None
atomic(stage/"approved-cached.png",b);atomic(stage/"fresh-native.png",c)
before=calls;u,un=r.render(scene,p,None);assert calls==before+1 and un["status"]=="bypass-unapproved" and un["key"] is None
bad=copy.deepcopy(proof);bad["approved_for_render"]=False;before=calls;_,un2=r.render(scene,p,bad);assert calls==before+1 and un2["status"]=="bypass-unapproved"
key=r.invalidate(scene,p,proof);r.rollback(scene,p,proof);before=calls;_,rr=r.render(scene,p,proof);assert rr["status"]=="hit" and calls==before
r.invalidate(scene,p,proof);_,reload=r.render(scene,p,proof);assert reload["status"]=="miss"
p2={**p,"angle":12};_,new=r.render(scene,p2,proof);assert new["status"]=="miss" and new["key"]!=key
changed=copy.deepcopy(scene);changed["colors"][0][0]=.123;_,wrong=r.render(changed,p,proof);assert wrong["status"]=="bypass-unapproved";pr2={**proof,"geometry_hash":geometry_hash(changed)};_,newgeo=r.render(changed,p,pr2);assert newgeo["status"]=="miss" and newgeo["key"]!=key
changedver=copy.deepcopy(scene);changedver["calculation_version"]+=".v2";_,wrongver=r.render(changedver,p,proof);assert wrongver["status"]=="bypass-unapproved"
try:r.rollback(scene,p,bad);raise AssertionError("rollback should reject")
except ValueError:pass
img,_,_=r._paths(key);atomic(img,b"corrupted");_,correct=r.render(scene,p,proof);assert correct["status"]=="miss" and correct["png_sha256"]==sha(a)
result={"approved_scope":"Own ideal ORIGAMI fixture only","geometry_sha256":geometry_hash(scene),"renderer":r.engine,"first_miss_ms":meta["ms"],"fresh_ms":fresh,"hit_ms":hits,"fresh_median_ms":statistics.median(fresh),"hit_median_ms":statistics.median(hits),"speedup":statistics.median(fresh)/statistics.median(hits),"equal_png_sha256":sha(a),"pixel_difference":0,"assertions":{"miss":True,"hits":5,"fresh_same":5,"no_approval_no_cache":True,"explicit_false_no_cache":True,"invalidated_miss":True,"rollback_hit":True,"params_change_miss":True,"geometry_change_invalidates_approval":True,"new_geometry_approved_miss":True,"calculator_version_invalidates":True,"unapproved_rollback_rejected":True,"corrupt_cache_recomputed":True},"native_calls":calls}
atomic(stage/"benchmark.json",canonical(result));print(json.dumps(result,indent=2))
