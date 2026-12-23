"""Content-addressed render cache; the caller's geometry proof is not physical certification."""
from __future__ import annotations
import hashlib, importlib.util, io, json, math, os, platform, tempfile, threading, time, sys
from pathlib import Path
import numpy as np
from PIL import Image
VERSION="render-cache-1"
def canonical(x):return json.dumps(x,sort_keys=True,separators=(",",":"),allow_nan=False).encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def hash_file(p):return sha(Path(p).read_bytes())
def atomic(p,b):
    p.parent.mkdir(parents=True,exist_ok=True)
    fd,tmp=tempfile.mkstemp(prefix="render-",dir=p.parent)
    try:
        with os.fdopen(fd,"wb") as f:f.write(b);f.flush();os.fsync(f.fileno())
        os.replace(tmp,p)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
def validate_scene(scene):
    if not isinstance(scene,dict):raise ValueError("scene object")
    v=scene.get("vertices");f=scene.get("triangles");c=scene.get("colors");version=scene.get("calculation_version")
    if not isinstance(version,str) or not version or len(version)>200:raise ValueError("calculation_version required")
    if not isinstance(v,list) or not 3<=len(v)<=60000 or not isinstance(f,list) or not 1<=len(f)<=120000 or not isinstance(c,list) or len(c)!=len(v):raise ValueError("mesh limits")
    def finite_num(x):return type(x) in (int,float) and math.isfinite(x)
    if any(not isinstance(p,list) or len(p)!=3 or not all(finite_num(x) and abs(x)<=1 for x in p) for p in v):raise ValueError("vertices must be normalized [-1,1]")
    if any(not isinstance(t,list) or len(t)!=3 or len(set(t))!=3 or not all(type(i) is int and 0<=i<len(v) for i in t) for t in f):raise ValueError("invalid triangle")
    if any(not isinstance(p,list) or len(p)!=3 or not all(finite_num(x) and 0<=x<=1 for x in p) for p in c):raise ValueError("invalid colors")
    verts=np.asarray(v,dtype=np.float32);faces=np.asarray(f,dtype=np.int64);col=np.asarray(c,dtype=np.float32)
    a=verts[faces];areas=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)
    if np.any(areas<=1e-10):raise ValueError("degenerate triangle")
    data={"vertices":v,"triangles":f,"colors":c,"calculation_version":version}
    return data,verts,faces,col
def geometry_hash(scene):
    data,_,_,_=validate_scene(scene);return sha(canonical(data))
def approved(scene,proof):
    if not isinstance(proof,dict):return False
    return (proof.get("schema")=="geometry-approval-v1" and proof.get("approved_for_render") is True and proof.get("geometry_hash")==geometry_hash(scene) and proof.get("calculation_version")==scene.get("calculation_version") and isinstance(proof.get("evidence"),str) and bool(proof["evidence"].strip()))
def parameters(p):
    p=p or {};size=p.get("size",384);angle=p.get("angle",0);light=p.get("light",[.5,.7,.7]);clay=p.get("clay",False);reference=p.get("reference_view",False)
    if set(p)-{"size","angle","light","clay","reference_view"}:raise ValueError("unknown params")
    if type(size) is not int or not 128<=size<=768:raise ValueError("size 128..768")
    if type(angle) not in (float,int) or not math.isfinite(angle):raise ValueError("angle")
    if not isinstance(light,(tuple,list)) or len(light)!=3 or any(type(x) not in (float,int) or not math.isfinite(x) for x in light) or math.hypot(*light)<1e-8:raise ValueError("light")
    if type(clay)is not bool or type(reference)is not bool:raise ValueError("boolean expected")
    return {"size":size,"angle":float(angle)%360,"light":[float(x) for x in light],"clay":clay,"reference_view":reference}
class MiniRenderer:
    def __init__(self,renderer_path,cache_dir):
        self.path=Path(renderer_path).resolve();self.cache=Path(cache_dir).resolve();self.cache.mkdir(parents=True,exist_ok=True)
        self.source_hash=hash_file(self.path)
        # Only explicitly configured trusted local source; never execute a path from scene data.
        import cv2,ast,types
        try:
            import numba
            mode="numba";numba_version=numba.__version__;fallback_reason=None
        except ImportError as exc:
            mode="python-reference";numba_version=None;fallback_reason=str(exc)
        self.engine={"backend":"PLAYER-R13 CPU","mode":mode,"fallback_reason":fallback_reason,"source_sha256":self.source_hash,"core_sha256":hash_file(__file__),"version":VERSION,"numpy":np.__version__,"numba":numba_version,"opencv":cv2.__version__,"pillow":Image.__version__ if hasattr(Image,"__version__") else __import__('PIL').__version__,"python":platform.python_version(),"platform":platform.machine()}
        if mode=="numba":
            spec=importlib.util.spec_from_file_location("player_r13_trusted",self.path);mod=importlib.util.module_from_spec(spec);sys.modules[spec.name]=mod;spec.loader.exec_module(mod)
        else:
            # Existing R13 math unchanged; strip only unsupported compiler import/decorator.
            tree=ast.parse(self.path.read_text(encoding="utf-8"))
            tree.body=[n for n in tree.body if not(isinstance(n,ast.ImportFrom) and n.module=="numba" and [a.name for a in n.names]==["njit"])]
            for node in tree.body:
                if isinstance(node,ast.FunctionDef) and node.name=="raster":
                    node.decorator_list=[d for d in node.decorator_list if not(isinstance(d,ast.Call) and isinstance(d.func,ast.Name) and d.func.id=="njit")]
            mod=types.ModuleType("player_r13_reference");exec(compile(tree,str(self.path),"exec"),mod.__dict__)
        self.native=mod;self.lock=threading.RLock()
    def key(self,scene,p,proof):
        if not approved(scene,proof):raise ValueError("no geometry approval")
        return sha(canonical({"scene":geometry_hash(scene),"calculation_version":scene["calculation_version"],"params":parameters(p),"engine":self.engine}))
    def _paths(self,k):
        if len(k)!=64 or not all(c in "0123456789abcdef" for c in k):raise ValueError("cache key")
        d=self.cache/k;return d/"render.png",d/"manifest.json",d/"state.json"
    def _read(self,k):
        image,meta,state=self._paths(k)
        try:
            m=json.loads(meta.read_text());s=json.loads(state.read_text());b=image.read_bytes()
            if m["key"]!=k or m["png_sha256"]!=sha(b) or s["key"]!=k:return None
            return b,m,s
        except (OSError,ValueError,KeyError):return None
    def _native(self,scene,p):
        _,v,f,c=validate_scene(scene);im,mask=self.native.render(v,f,c,**p);bio=io.BytesIO();Image.fromarray(im).save(bio,format="PNG",compress_level=3)
        return bio.getvalue(),int(mask.sum())
    def render(self,scene,p=None,proof=None,use_cache=True):
        t=time.perf_counter();p=parameters(p);data,*_=validate_scene(scene);ok=approved(data,proof);k=self.key(data,p,proof) if ok else None
        with self.lock:
            if k and use_cache:
                cached=self._read(k)
                if cached and cached[2].get("active") is True:
                    b,m,s=cached;return b,{"status":"hit","key":k,"ms":(time.perf_counter()-t)*1000,"png_sha256":m["png_sha256"],"pixels":m["pixels"],"approved":True}
            b,pixels=self._native(data,p)
            status="bypass-unapproved" if not ok else ("miss" if use_cache else "bypass-explicit")
            if ok and use_cache:
                image,meta,state=self._paths(k);m={"schema":"render-cache-manifest-v1","key":k,"geometry_hash":geometry_hash(data),"calculation_version":data["calculation_version"],"params":p,"engine":self.engine,"png_sha256":sha(b),"pixels":pixels,"proof":proof}
                atomic(image,b);atomic(meta,canonical(m));atomic(state,canonical({"key":k,"active":True,"updated_ns":time.time_ns()}))
            return b,{"status":status,"key":k,"ms":(time.perf_counter()-t)*1000,"png_sha256":sha(b),"pixels":pixels,"approved":ok}
    def invalidate(self,scene,p,proof):
        k=self.key(scene,p,proof)
        with self.lock:
            r=self._read(k)
            if not r:raise ValueError("no verified cached artifact")
            atomic(self._paths(k)[2],canonical({"key":k,"active":False,"updated_ns":time.time_ns()}))
        return k
    def rollback(self,scene,p,proof):
        k=self.key(scene,p,proof)
        with self.lock:
            r=self._read(k)
            if not r:raise ValueError("no verified cached artifact")
            if r[0] is None:raise ValueError("artifact")
            atomic(self._paths(k)[2],canonical({"key":k,"active":True,"updated_ns":time.time_ns()}))
        return k
