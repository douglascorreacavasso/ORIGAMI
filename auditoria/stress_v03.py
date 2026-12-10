"""Offline deterministic local paper attacks. No packages are installed or downloaded."""
import argparse, hashlib, json, math, os, random, time, sys, tempfile, atexit
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('bank',type=Path);p.add_argument('output',type=Path);p.add_argument('--cases',type=int,default=200_000_000);p.add_argument('--batch',type=int,default=131072);p.add_argument('--seed',type=int,default=20261209);p.add_argument('--backend',choices=['auto','cuda','numpy','scalar'],default='auto');p.add_argument('--source',type=Path);p.add_argument('--tol',type=float,default=1e-5);p.add_argument('--rupture',type=float,default=.005);a=p.parse_args()
if not (a.cases>0 and 1<=a.batch<=1_000_000 and 0<=a.tol<a.rupture<1):p.error('invalid parameters')
raw=a.bank.read_bytes(); bank=json.loads(raw);rows=bank['rows']; assert rows,'empty bank'
if a.source and hashlib.sha256(a.source.read_bytes()).hexdigest()!=bank['sourceSha256']:sys.exit('Bank/source hash mismatch: rebuild bank')
rows.sort(key=lambda r:r[0])
groups=sorted({r[0] for r in rows}); modes=['original','rigid','tensile','shear','collapse','near_limit','pull_original','rotate_original']; n=len(rows); gi=[groups.index(r[0]) for r in rows]; sizes=[gi.count(i) for i in range(len(groups))]; starts=[sum(sizes[:i]) for i in range(len(groups))]
backend='scalar'; xp=None; device='CPU'; torch=None
if a.backend in ('auto','cuda'):
 try:
  import torch
  if torch.cuda.is_available():backend='cuda';xp=torch;device=torch.cuda.get_device_name(0)
 except Exception as e: print('CUDA unavailable:',str(e),flush=True)
if a.backend=='cuda' and backend!='cuda':sys.exit('CUDA requested but existing PyTorch/CUDA unavailable. No install attempted.')
if backend=='scalar' and a.backend in ('auto','numpy'):
 try:
  import numpy as np
  xp=np;backend='numpy'
 except ImportError:pass
if a.backend=='numpy' and backend!='numpy':sys.exit('NumPy unavailable')
a.output.mkdir(parents=True,exist_ok=True); checkpoint=a.output/'checkpoint.json'; config={'bankSha256':hashlib.sha256(raw).hexdigest(),'sourceSha256':bank['sourceSha256'],'cases':a.cases,'batch':a.batch,'seed':a.seed,'tolerance':a.tol,'ruptureThreshold':a.rupture,'backend':backend,'device':device,'runnerSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest()}
keys=['cases','invalid','rupture','compression','regenerated','regeneration_pass','oracle_mismatch']; stats={g:{m:{k:0 for k in keys} for m in modes} for g in groups}; state={'config':config,'completed':0,'stats':stats,'examples':{},'seconds':0,'bankCounts':bank['counts'],'bankIssues':bank['issues'],'skippedReferences':bank.get('skipped',{}),'maskModels':bank['models'],'scope':'Fresh local triangle perturbations from sampled actual source frames; no full mesh solver, no global collision or recipe fidelity proof; local regeneration restores the triangle using its first anchor and plane when nondegenerate, otherwise rigid fallback; never writes source code.'}
# Exclusive OS lock: released even after sudden process termination.
lock=(a.output/'execucao.lock').open('a+b'); lock.seek(0,2)
if lock.tell()==0: lock.write(b'0'); lock.flush()
lock.seek(0)
try:
 if os.name=='nt':
  import msvcrt; msvcrt.locking(lock.fileno(),msvcrt.LK_NBLCK,1)
 else:
  import fcntl; fcntl.flock(lock.fileno(),fcntl.LOCK_EX|fcntl.LOCK_NB)
except OSError: sys.exit('Outra execucao esta usando esta pasta. Feche-a primeiro.')
atexit.register(lock.close)
backup=a.output/'checkpoint.backup.json'
LEGACY_HASH='b9c574efbf4c493b993c83ba1fcb8e9436bcd0a86030fb014804b18aa1757f1e'
def canonical(obj):
 return json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False).encode('utf8')
def checksum(obj): return hashlib.sha256(canonical({k:v for k,v in obj.items() if k!='checkpointSha256'})).hexdigest()
def durable(path,obj):
 fd,tmp=tempfile.mkstemp(prefix=path.name+'.',suffix='.tmp',dir=path.parent)
 try:
  with os.fdopen(fd,'wb') as f:
   f.write(json.dumps(obj,ensure_ascii=False,indent=2,allow_nan=False).encode('utf8'));f.flush();os.fsync(f.fileno())
  if os.name=='nt':
   import ctypes
   move=ctypes.WinDLL('kernel32',use_last_error=True).MoveFileExW
   move.argtypes=[ctypes.c_wchar_p,ctypes.c_wchar_p,ctypes.c_uint];move.restype=ctypes.c_int
   if not move(tmp,str(path),0x1|0x8): raise ctypes.WinError(ctypes.get_last_error())
  else:
   os.replace(tmp,path); d=os.open(path.parent,os.O_RDONLY)
   try: os.fsync(d)
   finally: os.close(d)
 finally:
  if os.path.exists(tmp): os.unlink(tmp)
def read_valid(path):
 obj=json.loads(path.read_text(encoding='utf8')); cfg=obj['config']; legacy=cfg.get('runnerSha256')==LEGACY_HASH
 if 'checkpointSha256' in obj:
  if obj['checkpointSha256']!=checksum(obj): raise ValueError('checksum invalido')
 elif not legacy: raise ValueError('checksum ausente')
 if {k:v for k,v in cfg.items() if k!='runnerSha256'}!={k:v for k,v in config.items() if k!='runnerSha256'} or (not legacy and cfg!=config): raise ValueError('configuracao incompativel')
 n_done=obj['completed']; ss=obj['stats']
 if type(n_done)!=int or not 0<=n_done<=a.cases or (n_done!=a.cases and n_done%a.batch): raise ValueError('contador invalido')
 if set(ss)!=set(groups): raise ValueError('grupos invalidos')
 for g in groups:
  if set(ss[g])!=set(modes): raise ValueError('modos invalidos')
  for m in modes:
   d=ss[g][m]
   if set(d)!=set(keys) or any(type(v)!=int or v<0 or v>d['cases'] for v in d.values()) or d['regeneration_pass']>d['regenerated'] or d['rupture']>d['invalid']: raise ValueError('estatisticas invalidas')
 if sum(d['cases'] for gs in ss.values() for d in gs.values())!=n_done: raise ValueError('contagem divergente')
 return obj
last_good=None
valid=[]
for path in (checkpoint,backup):
 if path.exists():
  try: valid.append((read_valid(path),path))
  except Exception as e: print(f'Checkpoint {path.name} rejeitado: {e}',flush=True)
if valid:
 state,selected=max(valid,key=lambda pair:pair[0]['completed']); last_good=json.loads(json.dumps(state)); state['config']=config; stats=state['stats']; print(f'Retomada: {selected.name}',flush=True)
elif checkpoint.exists() or backup.exists(): sys.exit('Nenhum checkpoint valido/compativel. Arquivos preservados; nao reiniciando do zero.')
print(f'Backend: {backend} ({device}); bank: {n:,}; cases: {a.cases:,}; resume: {state["completed"]:,}',flush=True)
def save():
 global last_good
 # Backup stores the previous committed state, never an unreadable primary.
 state['checkpointSha256']=checksum(state)
 if last_good is not None: durable(backup,last_good)
 else: durable(backup,state)
 durable(checkpoint,state);last_good=json.loads(json.dumps(state))
def example(g,m,idx,err,rupt,block,offset,param,theta):
 k=g+'/'+m; old=state['examples'].get(k)
 if old is None or err>old['maxRelativeError']:
  r=rows[idx];state['examples'][k]={'model':r[1],'frame':r[2],'bankIndex':idx,'blockStart':block,'offset':offset,'maxRelativeError':float(err),'rupture':bool(rupt),'parameter':float(param),'theta':float(theta),'reference':r[3],'sourcePoints':r[4]}
def errors(ref,q):
 def length(p,i,j):return math.hypot(*(p[3*i+k]-p[3*j+k] for k in range(3)))
 return [length(q,i,j)/length(ref,i,j)-1 for i,j in [(0,1),(1,2),(2,0)]]
def rot(ref,t):
 c,s=math.cos(t),math.sin(t);return [v for i in range(0,9,3) for v in (ref[i]*c-ref[i+1]*s,ref[i]*s+ref[i+1]*c,ref[i+2])]
def regenerate(ref,q,rig):
 # Keep the first anchor, align the restored edge with the attacked edge,
 # preserve the triangle plane/side when it exists. Degenerate input uses a rigid fallback.
 def sub(x,y):return [a-b for a,b in zip(x,y)]
 def norm(x):return math.hypot(*x)
 origin=q[:3]; ab=sub(q[3:6],origin); ac=sub(q[6:9],origin); l=norm(ab)
 if l<1e-12:return [rig[i]+origin[i%3] for i in range(9)]
 d=[x/l for x in ab];pr=sum(x*y for x,y in zip(ac,d));h=[x-pr*y for x,y in zip(ac,d)];hn=norm(h)
 if hn<1e-12:return [rig[i]+origin[i%3] for i in range(9)]
 e=[x/hn for x in h];return origin+[origin[i]+ref[3]*d[i] for i in range(3)]+[origin[i]+ref[6]*d[i]+ref[7]*e[i] for i in range(3)]
def scalar(start,b):
 rng=random.Random(a.seed+start)
 for j in range(b):
  gidx=rng.randrange(len(groups));idx=starts[gidx]+rng.randrange(sizes[gidx]);m=rng.randrange(8);t=rng.random()*math.tau;v=rng.random();r=rows[idx];ref=r[3];orig=[r[4][i]-r[4][i%3] for i in range(9)];rig=rot(ref,t);q=(orig if m in (0,6,7) else rig).copy()
  if m==2:q=[x*(1+a.rupture+.001+v*.5) for x in q]
  elif m==3:q=[x+(q[i+1]*v*.5 if i%3==0 else 0) for i,x in enumerate(q)]
  elif m==4:q[3:6]=q[:3]
  elif m==5:q=[x*(1+(2*v-1)*a.rupture*2) for x in q]
  elif m==6:q[6:9]=[x*(1+.01+v*.5) for x in q[6:9]]
  elif m==7:q=rot(orig,t)
  e=errors(ref,q);mx=max(e);mn=min(e);bad=max(abs(x) for x in e)>a.tol;tear=mx>a.rupture;g=r[0];d=stats[g][modes[m]]
  d['cases']+=1;d['invalid']+=bad;d['rupture']+=tear;d['compression']+=mn < -a.tol;d['oracle_mismatch']+=bool((m==1 and bad) or (m==2 and not tear) or (m==4 and not bad))
  if bad:
   d['regenerated']+=1;d['regeneration_pass']+=max(abs(x) for x in errors(ref,regenerate(ref,q,rig)))<=a.tol;example(g,modes[m],idx,max(abs(x) for x in e),tear,start,j,v,t)
if backend!='scalar':
 isgpu=backend=='cuda'; lib=xp
 def arr(x,integer=False):return torch.tensor(x,dtype=torch.int64 if integer else torch.float64,device='cuda') if isgpu else xp.asarray(x,dtype=xp.int64 if integer else xp.float64)
 ref=arr([r[3] for r in rows]).reshape(n,3,3); orig=arr([r[4] for r in rows]).reshape(n,3,3);orig=orig-orig[:,0:1,:]; group=arr(gi,True); groupStarts=arr(starts,True); groupSizes=arr(sizes,True)
 def stack(x,axis):return torch.stack(x,dim=axis) if isgpu else xp.stack(x,axis=axis)
 def lens(q):return stack([((q[:,i]-q[:,j])**2).sum(-1)**.5 for i,j in [(0,1),(1,2),(2,0)]],1)
 lengths=lens(ref)
 def choose(mask,x,y):return lib.where(mask[:,None,None],x,y)
 def rotate(q,t):
  c,s=lib.cos(t)[:,None],lib.sin(t)[:,None];return stack([q[:,:,0]*c-q[:,:,1]*s,q[:,:,0]*s+q[:,:,1]*c,q[:,:,2]],2)
 def vector(start,b):
  if isgpu:
   rng=torch.Generator(device='cuda');rng.manual_seed(a.seed+start);gidx=torch.randint(len(groups),(b,),generator=rng,device='cuda');m=torch.randint(8,(b,),generator=rng,device='cuda');r=torch.rand((3,b),dtype=torch.float64,generator=rng,device='cuda')
  else:
   rng=xp.random.default_rng(a.seed+start);gidx=rng.integers(len(groups),size=b);m=rng.integers(8,size=b);r=rng.random((3,b))
  idx=groupStarts[gidx]+(r[2]*groupSizes[gidx]).to(torch.int64) if isgpu else groupStarts[gidx]+(r[2]*groupSizes[gidx]).astype(xp.int64);t=r[0]*math.tau;v=r[1];rr=ref[idx];oo=orig[idx];rig=rotate(rr,t);q=choose((m==0)|(m==6)|(m==7),oo,rig);q=choose(m==2,q*(1+a.rupture+.001+v*.5)[:,None,None],q)
  shear=q.clone() if isgpu else q.copy();shear[:,:,0]+=q[:,:,1]*v[:,None]*.5;q=choose(m==3,shear,q)
  collapse=q.clone() if isgpu else q.copy();collapse[:,1]=collapse[:,0];q=choose(m==4,collapse,q)
  q=choose(m==5,q*(1+(2*v-1)*a.rupture*2)[:,None,None],q)
  pull=q.clone() if isgpu else q.copy();pull[:,2]*=(1+.01+v*.5)[:,None];q=choose(m==6,pull,q);q=choose(m==7,rotate(oo,t),q)
  e=lens(q)/lengths[idx]-1;mx=e.amax(1) if isgpu else e.max(1);mn=e.amin(1) if isgpu else e.min(1);err=lib.maximum(mx,-mn);bad=err>a.tol;tear=mx>a.rupture;comp=mn < -a.tol;ab=q[:,1]-q[:,0];ac=q[:,2]-q[:,0];al=(ab**2).sum(-1)**.5;d=ab/lib.maximum(al,lib.ones_like(al)*1e-12)[:,None];h=ac-(ac*d).sum(-1)[:,None]*d;hl=(h**2).sum(-1)**.5;ev=h/lib.maximum(hl,lib.ones_like(hl)*1e-12)[:,None];anchor=q[:,0];candidate=stack([anchor,anchor+rr[:,1,0,None]*d,anchor+rr[:,2,0,None]*d+rr[:,2,1,None]*ev],1);candidate=choose((al>1e-12)&(hl>1e-12),candidate,rig+anchor[:,None,:]);regen=lens(candidate)/lengths[idx]-1;re=lib.abs(regen).amax(1) if isgpu else lib.abs(regen).max(1);oracle=((m==1)&bad)|((m==2)&~tear)|((m==4)&~bad);bucket=group[idx]*8+m
  # Each count is based on actual computed cases, not extrapolated.
  for key,flags in zip(keys,[bad|~bad,bad,tear,comp,bad,bad&(re<=a.tol),oracle]):
   counts=lib.bincount(bucket[flags],minlength=len(groups)*8).tolist()
   for k,c in enumerate(counts):stats[groups[k//8]][modes[k%8]][key]+=int(c)
  for k in range(len(groups)*8):
   mask=(bucket==k)&bad
   if not bool(mask.any()):continue
   vals=lib.where(mask,err,-lib.ones_like(err));j=int(vals.argmax());example(groups[k//8],modes[k%8],int(idx[j]),float(err[j]),bool(tear[j]),start,j,float(v[j]),float(t[j]))
if 'baseline' not in state:
 baseline={}
 for i,r in enumerate(rows):
  e=errors(r[3],r[4]);v=max(abs(x) for x in e);key=r[0]+'/'+r[1];d=baseline.setdefault(key,{'samples':0,'invalid':0,'rupture':0,'maxRelativeError':0,'worstFrame':None});d['samples']+=1;d['invalid']+=v>a.tol;d['rupture']+=max(e)>a.rupture
  if v>d['maxRelativeError']:d['maxRelativeError']=v;d['worstFrame']=r[2]
 state['baseline']=baseline;save()
starttime=time.monotonic();initial=state['seconds'];last=0
try:
 while state['completed']<a.cases:
  start=state['completed'];b=min(a.batch,a.cases-start);(scalar if backend=='scalar' else vector)(start,b);state['completed']+=b;state['seconds']=initial+time.monotonic()-starttime;save()
  if time.monotonic()-last>3 or state['completed']==a.cases:print(f'{state["completed"]:,}/{a.cases:,} ({100*state["completed"]/a.cases:.2f}%)',flush=True);last=time.monotonic()
except KeyboardInterrupt:print('Interrupted: resume from last completed checkpoint.',flush=True);sys.exit(130)
state['totals']={k:sum(d[k] for gs in stats.values() for d in gs.values()) for k in keys};state['complete']=state['completed']==a.cases;save();durable(a.output/'resultado_final.json',state);print(json.dumps(state['totals']),flush=True)
strategies={'barco':'constraint_solver_with_shared_vertices_and_contacts','origami':'rigid_hinge_and_material_uv_mapping','mascara':'mesh_topology_and_metric_preservation','montagem':'hinge_tree_and_glue_seam_constraints','popup':'rigid_panels_and_hinge_closure'}
proposals=[{'source':k,'strategy':strategies[k.split('/')[0]],'samples':d['samples'],'violations':d['invalid'],'maxRelativeError':d['maxRelativeError'],'worstFrame':d['worstFrame'],'status':'proposal_only_not_globally_validated'} for k,d in state['baseline'].items() if d['invalid']]
proposals.sort(key=lambda x:(-x['maxRelativeError'],-x['violations']))
durable(a.output/'candidatos_motores.json',{'scope':'Rule-based repair proposals; local metric regeneration was tested, no engine source generated or deployed; requires global contact, topology and fidelity checks.','proposals':proposals,'reproducibleExamples':state['examples']})
