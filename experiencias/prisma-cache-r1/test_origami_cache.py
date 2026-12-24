#!/usr/bin/env python3
"""Fresh virtual pose cache test through actual native ORIGAMI engine and PRISMA."""
import os
os.sched_setaffinity(0,{min(os.sched_getaffinity(0))})
import copy,json,tempfile,time,subprocess
from pathlib import Path
from PIL import Image
from origami_cache import OrigamiGateway,independent_gate,sha_bytes,r4
ROOT=Path(__file__).resolve().parent
checks=[];solver_calls=0
def ck(n,v):assert v,n;checks.append(n)
def refuse(fn,kind):
    try:fn()
    except kind:return True
    return False
def solve(angle):
    global solver_calls
    t=time.monotonic();p=subprocess.run(['node',str(ROOT/'make_pose.cjs'),str(angle)],capture_output=True,check=True,text=True,timeout=12)
    solver_calls+=1;raw=p.stdout.strip();h=sha_bytes(raw.encode());rec,faces,gate=independent_gate(raw,h)
    return raw,h,rec,gate,round(time.monotonic()-t,6)
def ticket(raw,h,az=25):
    return {'schema':'origami.prisma-pose-ticket/1','program':'origami-rigid-preview-demo','solver_receipt_json':raw,'solver_receipt_sha256':h,'approved_solver_sha256':h,'solver_approved':True,'view':{'azimuth':az,'elevation':22},'params':{'width':320,'height':180,'fps':12,'seconds':1,'crf':22}}
def preview_png(g,result,name):
    p=g.renderer.root/result['receipt']['id']/'attempt-1'/'fixture'/'frame000.ppm'
    Image.open(p).save(ROOT/name)
    return sha_bytes((ROOT/name).read_bytes())
start=time.monotonic();metrics={}
raw,h,rec,gate,times=solve(35)
ck('actual native 35 degree solver and independent gate',solver_calls==1 and rec['native_audit']['ok'] and gate['max_seam_error']<1e-9)
metrics['pose35']={'receipt_sha256':h,'geometry_sha256':rec['geometry_sha256'],'independent_gate':gate,'solver_wall_seconds':times,'native_source_sha256':rec['motor_sha256']}
t=ticket(raw,h)
with tempfile.TemporaryDirectory(prefix='origami-prisma-cache-proof-') as temp:
    root=Path(temp)/'cache'
    with OrigamiGateway(root) as g:
        bad=copy.deepcopy(t);bad['solver_approved']=False
        ck('unapproved solver receipt refused before render',refuse(lambda:g.render_or_reuse(bad),ValueError) and g.renderer.invocations['encode']==0)
        bad=copy.deepcopy(t);bad['approved_solver_sha256']='0'*64
        ck('wrong explicit receipt approval refused',refuse(lambda:g.render_or_reuse(bad),ValueError))
        tampered=json.loads(raw);geom=json.loads(tampered['geometry_json']);geom[1]['pts'][0][2]+=.03;tampered['geometry_json']=json.dumps(geom,separators=(',',':'));tampered['geometry_sha256']=sha_bytes(tampered['geometry_json'].encode());mod=json.dumps(tampered,separators=(',',':'));bad=ticket(mod,sha_bytes(mod.encode()))
        ck('forged rehashed pose fails independent gate',refuse(lambda:g.render_or_reuse(bad),ValueError) and g.renderer.invocations['encode']==0)
        r=g.render_or_reuse(t);key=r['key'];output=r['receipt']['sha256']
        ck('one native receipt rendered once, no audio',solver_calls==1 and r['state']=='candidate_created' and r['receipt']['audio_streams']==0 and r['receipt']['decode_verified'] and r['receipt']['frames']==12 and g.renderer.invocations=={'encode':1,'decode':1,'probe':1})
        png=preview_png(g,r,'preview-35-view25.png')
        ck('unapproved visual cache output withheld',refuse(lambda:g.approved_bytes(key),r4.Pending))
        ck('candidate preview verified',sha_bytes(g.candidate_bytes(key))==output)
        g.approve(key,output,True)
        before=dict(g.renderer.invocations);z=g.render_or_reuse(t)
        ck('approved same receipt reuse zero solver/encode/probe/decode',z['state']=='approved_hit' and solver_calls==1 and g.renderer.invocations==before and sha_bytes(g.approved_bytes(key))==output)
        metrics['first']={'sha256':output,'bytes':r['receipt']['size_bytes'],'native_render_seconds':r['receipt']['elapsed_seconds'],'gateway_seconds':r['elapsed_seconds'],'preview_png_sha256':png,'cache_hit_seconds':z['elapsed_seconds'],'new_solver_calls_on_hit':0,'new_render_calls_on_hit':0}
        view=g.render_or_reuse(ticket(raw,h,50))
        ck('changed view invalidates render only, same receipt',view['state']=='candidate_created' and view['key']!=key and view['receipt']['sha256']!=output and solver_calls==1 and g.renderer.invocations['encode']==2)
        metrics['view50']={'sha256':view['receipt']['sha256'],'preview_png_sha256':preview_png(g,view,'preview-35-view50.png'),'solver_calls_after_view_change':solver_calls}
        raw2,h2,rec2,gate2,times2=solve(65)
        ck('actual native 65 degree independent geometry gate',solver_calls==2 and rec2['geometry_sha256']!=rec['geometry_sha256'] and gate2['max_seam_error']<1e-9)
        r2=g.render_or_reuse(ticket(raw2,h2))
        ck('changed pose invalidates geometry and render, one additional solver call',r2['state']=='candidate_created' and r2['key']!=key and r2['receipt']['sha256']!=output and g.renderer.invocations['encode']==3 and solver_calls==2)
        metrics['pose65']={'receipt_sha256':h2,'geometry_sha256':rec2['geometry_sha256'],'independent_gate':gate2,'solver_wall_seconds':times2,'preview_png_sha256':preview_png(g,r2,'preview-65-view25.png'),'output_sha256':r2['receipt']['sha256']}
        bad=copy.deepcopy(t);bad['view']['path']='outside'
        ck('arbitrary path rejected',refuse(lambda:g.render_or_reuse(bad),ValueError))
    with OrigamiGateway(root) as g:
        z=g.render_or_reuse(t)
        ck('restart approved reuse no solver or renderer work',z['state']=='approved_hit' and solver_calls==2 and all(v==0 for v in g.renderer.invocations.values()))
        metrics['restart_hit_seconds']=z['elapsed_seconds']
        p=root/key/'output.mp4';data=p.read_bytes();p.write_bytes(data[:-1]+bytes([data[-1]^1]))
        ck('corrupt approved output fails closed without reconstruction',refuse(lambda:g.render_or_reuse(t),r4.Corrupt) and refuse(lambda:g.approved_bytes(key),r4.Corrupt) and solver_calls==2 and all(v==0 for v in g.renderer.invocations.values()))
report={'checks':checks,'passed':len(checks),'metrics':metrics,'native_solver_invocations':solver_calls,'wall_seconds':round(time.monotonic()-start,6),'cpu_affinity':len(os.sched_getaffinity(0)),'scope':'Two fresh native virtual rigid plate poses, independent analytic gate, silent static preview only; not physical paper, full animation, boat or Sonobe; no personal media.'}
print(json.dumps(report,indent=2))
