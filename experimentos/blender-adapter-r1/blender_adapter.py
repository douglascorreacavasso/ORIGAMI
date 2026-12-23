InvalidOperation: Cannot create type. Only core types are supported in this language mode.
"""Opt-in Blender backend for Render Studio/Mini. Bounded authored scene fixture only."""
import argparse,hashlib,json,os,sys,subprocess,time,uuid
from pathlib import Path
from PIL import Image
CORE=Path(os.environ.get('RENDER_CORE_DIR',str(Path(__file__).resolve().parents[1]/'render-core-r1')))
sys.path.insert(0,str(CORE))
from render_core import atomic,canonical,sha
ALLOWED_MATERIALS={'StudioWeatheredWood','StudioConcrete','StudioClayWet','StudioDiamondPlate','StudioCeramicTile'}
ALLOWED_CHANNELS={'albedo','normal','roughness','metallic','height'}
def file_sha(p):
    h=hashlib.sha256()
    with Path(p).open('rb') as f:
        for b in iter(lambda:f.read(1<<20),b''):h.update(b)
    return h.hexdigest()
def validate_maps(folder):
    d=json.loads((folder/'manifest.json').read_text())
    allowed=ALLOWED_MATERIALS | ({'StudioRedBrick','StudioCobblestone'} if d.get('scene_type')=='corridor' else set())
    seen=set()
    for m in d['maps']:
        name=m['material'];ch=m['channel'];filename=name+'-'+ch+'.png'
        if name not in allowed or ch not in ALLOWED_CHANNELS or m['file']!=filename or (name,ch) in seen:raise ValueError('map schema')
        p=(folder/filename).resolve();p.relative_to(folder.resolve())
        if file_sha(p)!=m['sha256']:raise ValueError('map hash')
        with Image.open(p) as im:
            if im.size not in [(256,256),(512,512),(1024,1024)]:raise ValueError('map resolution')
        seen.add((name,ch))
    if seen!={(a,b) for a in allowed for b in ALLOWED_CHANNELS}:raise ValueError('missing maps')
    env=d.get('environment');hdr=folder/'environment.hdr'
    if env:
        if env['file']!='environment.hdr' or not hdr.is_file() or file_sha(hdr)!=env['sha256']:raise ValueError('environment hash')
    elif hdr.exists():raise ValueError('undeclared environment')
    return d
class BlenderBackend:
    def __init__(self,exe,script,maps,root):
        self.exe=Path(exe).resolve();self.script=Path(script).resolve();self.maps=Path(maps).resolve();self.root=Path(root).resolve()
        self.root.mkdir(parents=True,exist_ok=True);self.cache=self.root/'cache';self.jobs=self.root/'jobs';self.cache.mkdir(exist_ok=True);self.jobs.mkdir(exist_ok=True)
        result=subprocess.run([str(self.exe),'--version'],capture_output=True,text=True,check=True,timeout=20)
        self.version=result.stdout.splitlines()[0].strip()
        if not self.version.startswith('Blender '):raise ValueError('not Blender')
        self.identity={'version':self.version,'exe_sha256':file_sha(self.exe),'script_sha256':file_sha(self.script),'adapter_sha256':file_sha(__file__),'backend':'Cycles CPU','threads':2}
    def geometry_hash(self):
        return sha(canonical({'script':self.identity['script_sha256'],'maps':validate_maps(self.maps)}))
    def proof(self):
        return {'schema':'blender-fixture-approval-v1','approved_for_render':True,'geometry_hash':self.geometry_hash(),'evidence':'Authored bounded material scene and all declared map bytes validated; render test only, not visual/physical homologation'}
    def isapproved(self,p):
        return isinstance(p,dict) and p.get('schema')=='blender-fixture-approval-v1' and p.get('approved_for_render') is True and p.get('geometry_hash')==self.geometry_hash() and bool(p.get('evidence'))
    def params(self,p):
        if set(p)-{'level','light','resolution','samples','camera','wet_mode'} or not {'level','light','resolution','samples'}<=set(p):raise ValueError('params')
        p={**p,'camera':p.get('camera','overview')}
        if p['camera'] not in ('overview','wet','wood','metal','macro-wall','macro-floor'):raise ValueError('camera')
        if p['level'] not in (4,5,6,7,8) or p['light'] not in ('base','studio') or p['resolution'] not in (256,384,512) or type(p['samples'])!=int or not 1<=p['samples']<=16:raise ValueError('bounded params')
        if self.script.name in ('render_corridor_r3.py','render_corridor_r4.py'):
            p={**p,'wet_mode':p.get('wet_mode','wet')}
            if p['wet_mode'] not in ('wet','dry'):raise ValueError('wet_mode')
        elif 'wet_mode' in p:raise ValueError('wet_mode requires R3/R4 fixture')
        return p
    def key(self,p,proof):
        if not self.isapproved(proof):raise ValueError('unapproved')
        return sha(canonical({'geometry':self.geometry_hash(),'params':self.params(p),'engine':self.identity}))
    def get(self,key):
        d=self.cache/key
        try:
            b=(d/'render.png').read_bytes();m=json.loads((d/'manifest.json').read_text());s=json.loads((d/'state.json').read_text())
            if m['key']==key and m['png_sha256']==sha(b) and s['key']==key:return b,m,s
        except (OSError,ValueError,KeyError):pass
        return None
    def render(self,p,proof=None,fresh=False):
        t=time.perf_counter();p=self.params(p);geometry=self.geometry_hash();approved=self.isapproved(proof);key=self.key(p,proof) if approved else None
        if key and not fresh:
            old=self.get(key)
            if old and old[2]['active']:return old[0],{'status':'hit','key':key,'ms':(time.perf_counter()-t)*1000,'png_sha256':sha(old[0]),'geometry_hash':geometry}
        job=self.jobs/uuid.uuid4().hex;job.mkdir();output=job/'render.png';log=job/'render.log';env=os.environ.copy()
        env['BLENDER_USER_CONFIG']=str(self.root/'blender-config');env['BLENDER_USER_SCRIPTS']=str(self.root/'blender-scripts');env['BLENDER_USER_DATAFILES']=str(self.root/'blender-data')
        cmd=[str(self.exe),'--background','--factory-startup','--disable-autoexec','--threads','2','--python-exit-code','1','--python',str(self.script),'--',str(self.maps),str(output),str(p['level']),p['light'],str(p['resolution']),str(p['samples']),p['camera']]
        if 'wet_mode' in p:cmd.append(p['wet_mode'])
        with log.open('wb') as f:subprocess.run(cmd,stdout=f,stderr=subprocess.STDOUT,check=True,timeout=90,env=env,cwd=job)
        b=output.read_bytes()
        with Image.open(output) as im:
            if im.size!=(p['resolution'],p['resolution']):raise ValueError('render dimension')
        if 'RENDER_PROOF' not in log.read_text(errors='replace'):raise ValueError('missing Blender proof')
        status='bypass-unapproved' if not approved else ('bypass-explicit' if fresh else 'miss')
        m={'status':status,'key':key,'ms':(time.perf_counter()-t)*1000,'png_sha256':sha(b),'geometry_hash':geometry,'engine':self.identity,'params':p}
        if key and not fresh:
            d=self.cache/key;atomic(d/'render.png',b);atomic(d/'manifest.json',canonical({**m,'approval':proof}));atomic(d/'state.json',canonical({'key':key,'active':True}))
        return b,m
    def invalidate(self,p,proof):
        k=self.key(p,proof)
        if not self.get(k):raise ValueError('cache unavailable')
        atomic(self.cache/k/'state.json',canonical({'key':k,'active':False}))
    def rollback(self,p,proof):
        k=self.key(p,proof)
        if not self.get(k):raise ValueError('cache unavailable')
        atomic(self.cache/k/'state.json',canonical({'key':k,'active':True}))
def main():
    ap=argparse.ArgumentParser()
    for n in ('blender','script','maps','root','out'):ap.add_argument('--'+n,required=True,type=Path)
    ap.add_argument('--camera',default='overview');ap.add_argument('--wet-mode',choices=['wet','dry']);ap.add_argument('--proof',type=Path);ap.add_argument('--level',type=int,default=8);ap.add_argument('--light',default='studio');ap.add_argument('--resolution',type=int,default=512);ap.add_argument('--samples',type=int,default=8)
    a=ap.parse_args();r=BlenderBackend(a.blender,a.script,a.maps,a.root);proof=json.loads(a.proof.read_text()) if a.proof else None
    params={'level':a.level,'light':a.light,'resolution':a.resolution,'samples':a.samples,'camera':a.camera}
    if a.wet_mode:params['wet_mode']=a.wet_mode
    b,m=r.render(params,proof);atomic(a.out,b);print(json.dumps(m,indent=2))
if __name__=='__main__':main()
