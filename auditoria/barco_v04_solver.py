import json,numpy as np,time,sys
from numba import njit
b=json.load(open(sys.argv[1])); uv=np.asarray(b['uv'])[:,:2]; f=np.asarray(b['tri']); e=np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1),axis=0); rest=np.linalg.norm(uv[e[:,0]]-uv[e[:,1]],axis=1); e=e[rest>1e-10];rest=rest[rest>1e-10]
@njit
def solve(p,e,r,it):
 p=p.copy()
 for k in range(it):
  for jj in range(len(e)):
   j=jj if k%2==0 else len(e)-1-jj
   a,b=e[j];dx=p[b,0]-p[a,0];dy=p[b,1]-p[a,1];dz=p[b,2]-p[a,2];l=np.sqrt(dx*dx+dy*dy+dz*dz)
   if l>1e-12:
    s=(l-r[j])/(2*l)*1.3
    for d in range(3):
     v=(p[b,d]-p[a,d])*s;p[a,d]+=v;p[b,d]-=v
 return p
def err(p):
 x=np.abs(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1)/rest-1);return float(x.max()),float(np.sqrt(np.mean(x*x)))
start=time.time(); out={}; stats={}
for k in ['q20','q21','quadros']:
 frames=np.asarray(b[k],float); results=[]; summary=[]
 for i,p in enumerate(frames):
  a=err(p);q=solve(p,e,rest,1500);z=err(q);dis=float(np.max(np.linalg.norm(q-p,axis=1))); accepted=z[0]<a[0] and z[1]<a[1];results.append((q if accepted else p).tolist());summary.append(dict(frame=i,before=a,after=z,displacement=dis,improved=bool(accepted)))
 print(k,len(frames),max(x['before'][0] for x in summary),max(x['after'][0] for x in summary),'elapsed',time.time()-start,flush=True);out[k]=results;stats[k]=summary
json.dump({'frames':out,'stats':stats,'edges':len(e)},open(sys.argv[2],'w'),separators=(',',':'))
