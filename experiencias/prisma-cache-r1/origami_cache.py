#!/usr/bin/env python3
"""ORIGAMI→PRISMA R5 pilot: native virtual pose receipt, independent gate, silent preview."""
import hashlib, importlib.util, json, math, os
from pathlib import Path
from PIL import Image, ImageDraw, __version__ as PIL_VERSION
ROOT=Path(__file__).resolve().parent
MOTOR_SHA='939994d04ff94782dab20fbdbd63114b9b102795d895a0c166fabd349d0363fc'
MOTOR_COMMIT='bff9fc643ca1f2e431256c5c6ad92cbb440ea898'
R4_SHA='ebf5d4fcf653df5cf4aeef1c017a3a7f3502b8d0e95747995bf349cf25f70bad'
# Operator-supplied trusted checkout path (not part of a rendering ticket).
R4_PATH=Path(os.environ['PRISMA_R4_DIR']).resolve()/'render_cache.py'
def sha_bytes(b):return hashlib.sha256(b).hexdigest()
if sha_bytes(R4_PATH.read_bytes())!=R4_SHA:raise RuntimeError('Pinned PRISMA R4 mismatch')
spec=importlib.util.spec_from_file_location('prisma_r4_pin',R4_PATH)
r4=importlib.util.module_from_spec(spec);spec.loader.exec_module(r4)
def num(x):return type(x) in (int,float) and math.isfinite(x)
def independent_gate(raw,expected_sha):
    if type(raw) is not str or len(raw)>20000 or type(expected_sha) is not str or sha_bytes(raw.encode())!=expected_sha:raise ValueError('Solver receipt SHA mismatch')
    rec=json.loads(raw)
    expected_fields={'schema','motor_commit','motor_sha256','solver','solver_calls','input','geometry_json','geometry_sha256','native_audit','analytic_max_error','scope'}
    if type(rec) is not dict or set(rec)!=expected_fields or rec['schema']!='origami.simple-rigid-pose-receipt/1' or rec['motor_commit']!=MOTOR_COMMIT or rec['motor_sha256']!=MOTOR_SHA or rec['solver']!='D.posar' or type(rec['solver_calls']) is not int or rec['solver_calls']!=1:raise ValueError('Native provenance invalid')
    inp=rec['input']
    if type(inp) is not dict or set(inp)!={'width','height','crease_fraction','angle_deg'} or not all(num(v) for v in inp.values()) or (inp['width'],inp['height'],inp['crease_fraction'])!=(1.05,.75,.43) or inp['angle_deg'] not in (35,65):raise ValueError('Only fresh virtual plate fixture')
    na=rec['native_audit']
    if type(na) is not dict or set(na)!={'ok','invalidos','pares','erroMax','cruzamentosOriginais'} or na['ok'] is not True or na['invalidos']!=0 or na['cruzamentosOriginais']!=0 or na['pares']!=12 or not num(na['erroMax']) or not 0<=na['erroMax']<=1e-5 or not num(rec['analytic_max_error']) or not 0<=rec['analytic_max_error']<1e-9:raise ValueError('Native or analytic gate refused')
    geo=rec['geometry_json']
    if type(geo) is not str or len(geo)>10000 or sha_bytes(geo.encode())!=rec['geometry_sha256']:raise ValueError('Geometry SHA mismatch')
    faces=json.loads(geo)
    if type(faces) is not list or len(faces)!=2:raise ValueError('Two rigid plates required')
    w,h,a=inp['width'],inp['height'],inp['width']*inp['crease_fraction']
    theta=math.radians(inp['angle_deg']);cos=math.cos(theta);sin=math.sin(theta)
    error=0;length_error=0;seams=[];regions=set()
    for f in faces:
        if type(f) is not dict or set(f)!={'pts'} or type(f['pts']) is not list or len(f['pts'])!=4 or any(type(v) is not list or len(v)!=5 or not all(num(x) and abs(x)<5 for x in v) for v in f['pts']):raise ValueError('Invalid plate vertices')
        pts=f['pts'];left=min(v[3] for v in pts)<a-1e-8;region='left' if left else 'right'
        if region in regions:raise ValueError('Duplicate plate region')
        regions.add(region);u0,u1=(0,a) if left else (a,w);expected=[(u0,0),(u0,h),(u1,0),(u1,h)];found=set()
        for x,y,z,u,v in pts:
            matches=[i for i,(eu,ev) in enumerate(expected) if math.hypot(u-eu,v-ev)<1e-8]
            if len(matches)!=1 or matches[0] in found:raise ValueError('UV corner mismatch')
            found.add(matches[0]);X,Z=(u,0) if u<=a+1e-8 else (a+(u-a)*cos,(u-a)*sin)
            error=max(error,math.dist((x,y,z),(X,v,Z)))
        # Convex ordered UV perimeter (reject bow-tie/reversed crossing).
        signs=[]
        for i in range(4):
            A,B,C=pts[i],pts[(i+1)%4],pts[(i+2)%4];cross=(B[3]-A[3])*(C[4]-B[4])-(B[4]-A[4])*(C[3]-B[3]);signs.append(cross)
        if min(signs)<=0<=max(signs) or min(abs(v) for v in signs)<1e-8:raise ValueError('Nonconvex perimeter')
        for i,A in enumerate(pts):
            for B in pts[i+1:]:
                U=math.dist(A[3:],B[3:]);XYZ=math.dist(A[:3],B[:3])
                if U<1e-9:raise ValueError('Zero-length edge')
                length_error=max(length_error,abs(XYZ/U-1))
        seams.append(sorted([tuple(v[:3]) for v in pts if abs(v[3]-a)<1e-8],key=lambda v:v[1]))
    if len(seams)!=2 or any(len(s)!=2 for s in seams):raise ValueError('Crease endpoints missing')
    seam_error=max(math.dist(A,B) for A,B in zip(seams[0],seams[1]))
    if error>=1e-9 or length_error>=1e-8 or seam_error>=1e-9:raise ValueError('Independent rigid/UV/seam gate refused')
    return rec,faces,{'max_position_error':error,'max_relative_distance_error':length_error,'max_seam_error':seam_error,'faces':2,'native_pair_count':na['pares']}
def pose_fixture(folder,cfg,check,progress):
    w,h=160,90;n=cfg['fps']*cfg['seconds'];az=math.radians(cfg['view']['azimuth']);el=math.radians(cfg['view']['elevation'])
    cos,sin=math.cos(az),math.sin(az);ce,se=math.cos(el),math.sin(el)
    projected=[]
    for f in cfg['faces']:
        pts=[]
        for x,y,z,_,_ in f['pts']:
            u=cos*x-sin*y;v=sin*x+cos*y
            pts.append((u,se*v-ce*z,ce*v+se*z))
        projected.append((pts,min(x[3] for x in f['pts'])<.45))
    xs=[p[0] for pts,_ in projected for p in pts];ys=[p[1] for pts,_ in projected for p in pts]
    scale=min((w-24)/(max(xs)-min(xs)),(h-20)/(max(ys)-min(ys)))
    im=Image.new('RGB',(w,h),(22,31,46));d=ImageDraw.Draw(im)
    for pts,left in sorted(projected,key=lambda f:sum(v[2] for v in f[0])/4):
        poly=[(round(w/2+(v[0]-(min(xs)+max(xs))/2)*scale),round(h/2+(v[1]-(min(ys)+max(ys))/2)*scale)) for v in pts]
        d.polygon(poly,fill=(190,221,231) if left else (242,185,120),outline=(35,64,84),width=2)
    # Same approved pose projected once; static preview stored in silent video container.
    frame=f'P6\n{w} {h}\n255\n'.encode()+im.tobytes()
    for i in range(n):
        check();(folder/f'frame{i:03d}.ppm').write_bytes(frame);progress(int((i+1)*25/n))
    check()
class OrigamiRenderer(r4.SilentRenderer):
    VERSION='origami-r5-rigid-preview/1'
    def __init__(self,run):
        super().__init__(run)
        self.fixture_fn=pose_fixture
        self.identity.update({'adapter_sha256':sha_bytes(Path(__file__).read_bytes()),'origami_motor_sha256':MOTOR_SHA,'origami_motor_commit':MOTOR_COMMIT,'solver_receipt_source_sha256':sha_bytes((ROOT/'make_pose.cjs').read_bytes()),'pillow_version':PIL_VERSION})
class OrigamiGateway(r4.Gateway):
    def __init__(self,root,max_cache_bytes=r4.DEFAULT_CACHE_BYTES):
        super().__init__(root,renderer_class=OrigamiRenderer,max_cache_bytes=max_cache_bytes)
    def identity(self,ticket):
        fields={'schema','program','solver_receipt_json','solver_receipt_sha256','approved_solver_sha256','solver_approved','view','params'}
        if type(ticket) is not dict or set(ticket)!=fields or ticket['schema']!='origami.prisma-pose-ticket/1' or ticket['program']!='origami-rigid-preview-demo':raise ValueError('Invalid ORIGAMI ticket')
        if ticket['solver_approved'] is not True or ticket['approved_solver_sha256']!=ticket['solver_receipt_sha256']:raise ValueError('Explicit solver receipt approval required')
        rec,faces,gate=independent_gate(ticket['solver_receipt_json'],ticket['solver_receipt_sha256'])
        v=ticket['view'];p=ticket['params']
        if type(v) is not dict or set(v)!={'azimuth','elevation'} or type(v['azimuth']) is not int or v['azimuth'] not in (25,50) or type(v['elevation']) is not int or v['elevation'] not in (22,35):raise ValueError('Allowlisted static views only')
        if type(p) is not dict or set(p)!={'width','height','fps','seconds','crf'} or any(type(x) is not int for x in p.values()) or (p['width'],p['height'],p['fps'],p['seconds'])!=(320,180,12,1) or not 18<=p['crf']<=32:raise ValueError('Bounded silent preview only')
        ident={'schema':'origami.prisma-cache-key/1','program':ticket['program'],'solver_receipt_sha256':ticket['solver_receipt_sha256'],'geometry_sha256':rec['geometry_sha256'],'geometry_gate':gate,'view':dict(v),'params':dict(p),'renderer':self.renderer.identity}
        cfg={'faces':faces,'view':dict(v),**p}
        return r4.digest(ident),ident,cfg
