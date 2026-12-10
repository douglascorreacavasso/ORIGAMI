"""Intermediate-frame metric candidate; no contact certification."""
import json,re
from pathlib import Path
import numpy as np
from numba import njit
root=Path(__file__).resolve().parents[1]
b=json.loads(re.search(r'var BARCO_MIOLO=(\{.*?\});if\(typeof window',(root/'index.html').read_text(),re.S)[1]);c=json.loads(re.search(r'BARCO_V04_CANDIDATO=(\{.*?\});',(root/'js/barco_v04_candidato.js').read_text(),re.S)[1]);uv=np.array(b['uv']);f=np.array(b['tri']);e=np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1),axis=0);r=np.linalg.norm(uv[e[:,0],:2]-uv[e[:,1],:2],axis=1);e=e[r>1e-10];r=r[r>1e-10]
@njit
def solve(p,e,r):
 q=p.copy()
 for k in range(300):
  for jj in range(len(e)):
   j=jj if k%2==0 else len(e)-1-jj
   a,b=e[j];x=q[b,0]-q[a,0];y=q[b,1]-q[a,1];z=q[b,2]-q[a,2];l=np.sqrt(x*x+y*y+z*z)
   if l>1e-12:
    s=(l-r[j])/(2*l)*1.2
    for d in range(3):
     v=(q[b,d]-q[a,d])*s;q[a,d]+=v;q[b,d]-=v
 return q
def err(p):
 x=np.abs(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1)/r-1);return np.array([x.max(),np.sqrt(np.mean(x*x))])
mid={};levels={};stats={}
for k in ['q20','q21','quadros']:
 p=np.array(c[k]);mid[k]=[];old=[];new=[];accepted=0
 for a,z in zip(p[:-1],p[1:]):
  m=(a+z)/2;q=solve(m,e,r);before=[err(.75*a+.25*z),err(m),err(.25*a+.75*z)];after=[err((a+q)/2),err(q),err((q+z)/2)];ok=bool(np.all(np.array(after)<=np.array(before)+1e-12) and np.max(np.linalg.norm(q-m,axis=1))<=.01);accepted+=ok;mid[k].append((q if ok else m).tolist());old.extend(float(x[0]) for x in before);new.extend(float(x[0]) for x in (after if ok else before))
 stats[k]={'intervals':len(p)-1,'accepted':accepted,'samples':len(old),'maxBefore':max(old),'maxAfter':max(new),'improved':sum(x>y+1e-12 for x,y in zip(old,new)),'worse':sum(x<y-1e-12 for x,y in zip(old,new))};print(k,stats[k],flush=True)
stats['levels']=[]
for k in ['0','25','50','75']:
 p=np.array(b['niveis'][k]);q=solve(p,e,r);a=err(p);z=err(q);ok=bool(np.all(z<=a+1e-12) and np.max(np.linalg.norm(q-p,axis=1))<=.01);levels[k]=(q if ok else p).tolist();stats['levels'].append({'level':k,'before':a.tolist(),'after':(z if ok else a).tolist(),'accepted':ok})
levels['100']=c['quadros'][-1]
(root/'js/barco_v06_intermediarios.js').write_text('/* Candidato V06 experimental. */\n(function(r){r.BARCO_V06_INTERMEDIARIOS='+json.dumps({'midpoints':mid,'levels':levels},separators=(',',':'))+';})(typeof window!=="undefined"?window:globalThis);\n')
(root/'auditoria/barco_v06_metricas.json').write_text(json.dumps({'edges':len(e),'stats':stats},indent=2))
