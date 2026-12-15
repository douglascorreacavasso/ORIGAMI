"""Reproduz ensaio local de módulos auxiliares em malhas históricas, sem treinar redes.
Requer Node, Python, numpy, opencv-python e checkouts dos quatro repositórios.
Uso: python auditoria/mesa_mascaras_3d_auxiliares.py --cis ../CIS --ota ../OTA --votra ../VOTRA-Vis-o-ptica-Tridimensional-em-Rob-s-e-Ambientes --mrc ../MRC
Se os módulos mudarem, o script recusa a reprodução até revisão dos hashes.
"""
import argparse, ast, hashlib, json, math, subprocess, sys, types
from pathlib import Path
import numpy as np
import cv2

def blob(path):
    data = path.read_bytes()
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def load(name,path,expected):
    if blob(path)!=expected:
        raise ValueError(f"Versão diferente da auditada: {path}")
    mod=types.ModuleType(name);mod.__file__=str(path);mod.__package__=name.rpartition('.')[0]
    sys.modules[name]=mod
    exec(compile(path.read_bytes(),str(path),'exec'),mod.__dict__)
    return mod

def render(m,deg,n=128):
    v=np.array(m['V'],float)
    v=(v-(v.min(0)+v.max(0))/2)*m['width']/np.ptp(v[:,0])/100
    a=math.radians(deg);c,s=math.cos(a),math.sin(a)
    v=v@np.array([[c,0,-s],[0,1,0],[s,0,c]])
    scale=(n-12)/(2*np.max(np.linalg.norm(v,axis=1)))
    p=v.copy();p[:,0]=p[:,0]*scale+n/2;p[:,1]=-p[:,1]*scale+n/2;p[:,2]=1-v[:,2]
    z=np.full((n,n),np.inf);rgb=np.full((n,n,3),24,np.uint8);y,x=np.mgrid[:n,:n];x=x+.5;y=y+.5
    for f in m['F']:
        A,B,C=p[f];u=B-A;w=C-A;den=u[0]*w[1]-u[1]*w[0]
        if abs(den)<1e-12:continue
        b=((x-A[0])*w[1]-(y-A[1])*w[0])/den;d=(u[0]*(y-A[1])-u[1]*(x-A[0]))/den
        depth=A[2]+b*u[2]+d*w[2];hit=(b>=0)&(d>=0)&(b+d<=1)&(depth<z)
        z[hit]=depth[hit];normal=np.cross(v[f[1]]-v[f[0]],v[f[2]]-v[f[0]])
        shade=abs(normal[2])/(np.linalg.norm(normal)+1e-20)
        rgb[hit]=np.uint8(np.array([160,120,80])*(.55+.45*shade))
    z[~np.isfinite(z)]=np.nan
    return rgb,z.astype(np.float32)

def main():
    p=argparse.ArgumentParser()
    for name in ('cis','ota','votra','mrc'):p.add_argument('--'+name,type=Path,required=True)
    p.add_argument('--models',nargs='+',default=['v01-raposa','v01-morcego'])
    args=p.parse_args()
    root=Path(__file__).resolve().parents[1]
    for name in ('ota','votra'):
        pkg=types.ModuleType(name);pkg.__path__=[];sys.modules[name]=pkg
    dep=args.ota/'ota/visao3d.py'
    if blob(dep)!='d11ef5f48809f786858db5e317e92ba3dec92a1b':raise ValueError('Dependência OTA mudou')
    tree=ast.parse(dep.read_bytes())
    rgb=next(x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name=='rgb_check')
    mod=types.ModuleType('ota.visao3d');mod.np=np;sys.modules[mod.__name__]=mod
    exec(compile(ast.Module(body=[rgb],type_ignores=[]),str(dep),'exec'),mod.__dict__)
    cis=load('qualidade_foto',args.cis/'qualidade_foto.py','f40c2bc0555a7e1f9c1ca44825cb66b9bfff7dbb')
    ota=load('ota.qualidade3d',args.ota/'ota/qualidade3d.py','18e2c95ff569f5304a7d42f51db8367ce424e4e9')
    votra=load('votra.ocrota_quality',args.votra/'votra/ocrota_quality.py','d8625d2bb536900ae42185fde9197264cf8a1bf3')
    mrc=load('perfis_recorrentes',args.mrc/'programa/motores/MCR_V4/perfis_recorrentes.py','2c868a6a46703f47aea6a34b506345d1e8b68095')
    js="""const fs=require('fs'),w={};new Function('window',fs.readFileSync(process.argv[1],'utf8'))(w);const wanted=JSON.parse(process.argv[2]);const out=w.MASCARAS_FIXADAS_V15.filter(h=>wanted.includes(h.id)).map(h=>{const ids=[...new Set(h.mesh.F.flat())],map=new Map(ids.map((v,i)=>[v,i]));return {id:h.id,width:h.larg,V:ids.map(i=>h.mesh.V[i].map(x=>Math.round(x*1e6)/1e6)),F:h.mesh.F.map(f=>f.map(i=>map.get(i)))}});console.log(JSON.stringify(out))"""
    models=json.loads(subprocess.check_output(['node','-e',js,str(root/'dados/mascaras_fixadas_v15.js'),json.dumps(args.models)],text=True))
    if set(args.models)!={m['id'] for m in models}:raise ValueError('Modelo não encontrado')
    rows=[]
    for m in models:
        views=[]
        for deg in range(0,360,30):
            image,z=render(m,deg);mask=np.isfinite(z)
            if not mask.any():raise ValueError('Vista vazia')
            clean,meta=cis.melhorar(image,1,proteger=mask,modo='classico')
            assert np.array_equal(clean[mask],image[mask])
            q=ota.assess(image,z);reg=votra.inspect_region(np.uint8(mask)*255,[0,0,128,128],z)
            assert reg['metric_samples']==int(mask.sum()) and not np.any(q['usable']&~mask)
            views.append(dict(angle=deg,foreground=reg['metric_samples'],usable=int(q['usable'].sum()),cis_protected_unchanged=True))
        X=np.array([[r['foreground'],r['usable']/r['foreground']] for r in views])
        angles=np.arange(0,180,30)
        pred=np.stack([mrc.combinar_perfis(X[:6],np.abs(angles-t)) for t in angles])
        error=np.mean(abs(pred-X[6:]),axis=0);baseline=np.mean(abs(X[:6].mean(axis=0)-X[6:]),axis=0)
        rows.append(dict(id=m['id'],views=views,vertices=len(m['V']),faces=len(m['F']),mrc=dict(mae=error.tolist(),baseline_mae=baseline.tolist())))
    image=np.full((32,32,3),80,np.uint8);image[16,16]=255
    clean,meta=cis.melhorar(image,1);assert meta['pixels_isolados_corrigidos']==1 and np.all(clean[16,16]==80)
    z=np.ones((32,32),np.float32);alt=z.copy();alt[8:16,8:16]=1.2
    q=ota.assess(clean,z,alternate=alt);assert q['counts']['disagreement']==64
    f=np.full((16,32),4,np.float32);r=f.copy();r[:,10]=8
    checked=votra.cross_check(f,r,0);assert np.isfinite(checked).sum()==432
    print(json.dumps(dict(rows=rows,synthetic=dict(cis_corrected=1,ota_disagreement=64,votra_consistent=432),numpy=np.__version__,opencv=cv2.__version__,scope='render sintético de cópias históricas, não aquisição óptica nem treinamento'),ensure_ascii=False,indent=2))

if __name__=='__main__':main()
