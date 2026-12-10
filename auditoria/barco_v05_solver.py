"""Additional shared-edge projection, preserving V04 if metrics worsen. No physical certification."""
import json, sys, time
import numpy as np
from numba import njit
@njit
def solve(p,e,r,it):
 p=p.copy()
 for k in range(it):
  for jj in range(len(e)):
   j=jj if k%2==0 else len(e)-1-jj
   a,b=e[j];dx=p[b,0]-p[a,0];dy=p[b,1]-p[a,1];dz=p[b,2]-p[a,2];l=np.sqrt(dx*dx+dy*dy+dz*dz)
   if l>1e-12:
    s=(l-r[j])/(2*l)*1.2
    for d in range(3):
     v=(p[b,d]-p[a,d])*s;p[a,d]+=v;p[b,d]-=v
 return p
b=json.load(open(sys.argv[1])); uv=np.asarray(b['uv'])[:,:2]; f=np.asarray(b['tri']); e=np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1),axis=0); rest=np.linalg.norm(uv[e[:,0]]-uv[e[:,1]],axis=1); e=e[rest>1e-10];rest=rest[rest>1e-10]
def err(p):
 x=np.abs(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1)/rest-1);return float(x.max()),float(np.sqrt(np.mean(x*x)))
result={}; stats={};start=time.time()
for k in ['q20','q21','quadros']:
 frames=np.asarray(b['candidate'][k],float); result[k]=[];stats[k]=[]
 for i,p in enumerate(frames):
  q=solve(p,e,rest,3000);a=err(p);z=err(q);dis=float(np.max(np.linalg.norm(q-p,axis=1)));ok=z[0]<a[0] and z[1]<a[1] and dis<=.02
  result[k].append((q if ok else p).tolist());stats[k].append(dict(frame=i,before=a,after=z if ok else a,proposed=z,displacement=dis,accepted=bool(ok)))
 print(k,len(frames),'accepted',sum(x['accepted'] for x in stats[k]),'max before',max(x['before'][0] for x in stats[k]),'max after',max(x['after'][0] for x in stats[k]),'seconds',time.time()-start,flush=True)
json.dump({'frames':result,'stats':stats,'edges':len(e)},open(sys.argv[2],'w'),separators=(',',':'))
