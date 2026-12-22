"""Compare released-v1 and stricter binary-mask workflows in real Chromium using CIS.
Coordinates known from synthetic raster fixtures; no photographs or physical claims.
"""
import argparse
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
W,H=240,180
Y,X=np.mgrid[:H,:W]
BASE_BOX=(X>=15)&(X<225)&(Y>=12)&(Y<168)
JS_MESH="""()=>{const T=ORIGAMI_TEST,v=T.state(),b=v.photoBox,m=T.mesh();
const xx=v.nodes.map(n=>n.x),yy=v.nodes.map(n=>n.y),cx=(Math.min(...xx)+Math.max(...xx))/2,
cy=(Math.min(...yy)+Math.max(...yy))/2,k=Math.min(1000,Math.max(40,v.settings.width||220))/Math.max(1,Math.max(...xx)-Math.min(...xx));
return {nodes:m.vertices.map(([x,y])=>[(x/k+cx-b.x)/b.w,(cy-y/k-b.y)/b.h]),
faces:m.triangles,holes:v.holes.length};}"""

def cases():
    # Independent shape/aspect/width/spacing combinations; no overlap with original fixture.
    for i in range(10):
        cx=56+4*i; dy=i%3; w1=1+i%4; w2=2+i%5; w3=36+i
        holes=[
            (X>=cx)&(X<cx+w1)&(Y>=50+dy)&(Y<51+dy+i%4),
            (X>=147)&(X<147+w2)&(Y>=52-dy)&(Y<54-dy+i%3),
            (X>=103)&(X<103+w3)&(Y>=112+i)&(Y<127+i)]
        yield f'grade-{i}', BASE_BOX, holes
    for i in range(3):
        # Polygonal slits with integer stepped edges and near-boundary cutout.
        shell=BASE_BOX & (X+Y>=43+2*i) & (X-Y<=199-i)
        a=(X>=24+i)&(X<26+i)&(Y>=33)&(Y<47)
        b=(X>=182)&(X<185+i)&(Y>=42)&(Y<44+i)
        c=(X>=89)&(X<149)&(Y>=122-i)&(Y<130+i)
        yield f'chanfro-{i}', shell, [a,b,c]
    yield 'controle-sem-vazado', BASE_BOX, []


def render(mesh):
    xy=np.array(mesh['nodes'])*[W,H]
    out=np.zeros((H,W),dtype=bool)
    def side(a,b):
        return (b[0]-a[0])*(Y+.5-a[1])-(b[1]-a[1])*(X+.5-a[0])
    for face in mesh['faces']:
        a,b,c=xy[face]
        z=[side(a,b),side(b,c),side(c,a)]
        out|=(np.minimum.reduce(z)>=-1e-7)|(np.maximum.reduce(z)<=1e-7)
    return out


def iou(a,b):
    return float((a&b).sum()/max(1,(a|b).sum()))


def png(rgb):
    f=io.BytesIO();Image.fromarray(rgb).save(f,format='PNG');return f.getvalue()


def stats(cis,folder,gt,pred,shell,holes):
    a,b=folder/'ref.png',folder/'pred.png'
    Image.fromarray(gt.astype(np.uint8)*255).save(a)
    Image.fromarray(pred.astype(np.uint8)*255).save(b)
    score=cis.comparar(a,b)
    return dict(material_iou=iou(gt,pred),cis_mae=score['mae_rgb_0_255'],
                pixels_divergentes=int(np.count_nonzero(pred!=gt)),
                aberturas_iou=[iou(h,(~pred)&h) for h in holes],
                papel_removido_indevido=int(np.count_nonzero(shell & gt & ~pred)))


def page_get(browser,url,photo):
    p=browser.new_page(viewport={'width':1420,'height':1000})
    p.goto(url,wait_until='domcontentloaded')
    p.wait_for_function('window.ORIGAMI_TEST && window.OrigamiPhotoV1')
    p.locator('#photoFile').set_input_files(dict(name='foto-sintetica.png',mimeType='image/png',buffer=photo))
    p.wait_for_function('ORIGAMI_TEST.state().photo && !document.querySelector("#status").textContent.includes("Detectando")')
    p.locator('#photoReconV1 summary').click()
    return p


def main():
    ar=argparse.ArgumentParser();ar.add_argument('--cis',required=True,type=Path)
    ar.add_argument('--output',required=True,type=Path);ar.add_argument('--chromium',default='/usr/bin/chromium')
    a=ar.parse_args()
    spec=importlib.util.spec_from_file_location('cis_official',a.cis)
    cis=importlib.util.module_from_spec(spec);spec.loader.exec_module(cis)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/mesa_mimetismo/'
    rows=[]
    try:
        with tempfile.TemporaryDirectory() as d,sync_playwright() as browser:
            base=Path(d)
            b=browser.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-gpu'])
            for name,shell,holes in cases():
                gt=shell.copy()
                for h in holes:gt &= ~h
                photo=np.full((H,W,3),[19,35,48],dtype=np.uint8)
                photo[gt]=[199,166,144]
                # False dark marks inside paper and light material behind actual eyes:
                photo[82:89,82:132]=[18,34,50]
                for h in holes:photo[h]=[187,155,137]
                im=png(photo)
                row={'id':name,'expected_openings':len(holes)}
                for strict in (False,True):
                    p=page_get(b,url,im)
                    ui=lambda k:p.locator('#photoReconV1 [data-r="'+k+'"]')
                    pre=p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')
                    if strict:
                        ui('binaria').set_input_files(dict(name='binaria-revisada.png',mimeType='image/png',buffer=png(gt.astype(np.uint8)*255)))
                    else:
                        graph=p.evaluate("""async bits=>{const s=ORIGAMI_TEST.state(),im=new Image();im.src=s.photo;await im.decode(); const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
                        return OrigamiPhotoV1.reconstruir(x.getImageData(0,0,c.width,c.height),{foregroundMask:Uint8Array.from(bits),photoBox:s.photoBox,larguraMm:s.settings.width});}""",gt.ravel().astype(int).tolist())
                        ui('arquivo').set_input_files(dict(name='v1.json',mimeType='application/json',buffer=json.dumps(graph).encode()))
                    ui('aplicar').wait_for()
                    try:p.wait_for_function('!document.querySelector("#photoReconV1 [data-r=aplicar]").disabled',timeout=6000)
                    except Exception as exc:raise RuntimeError(name+' '+str(strict)+' '+ui('status').inner_text()) from exc
                    assert p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)') == pre
                    ui('aplicar').click();p.locator('#generate').click()
                    mesh=p.evaluate(JS_MESH)
                    out=stats(cis,base,gt,render(mesh),shell,holes)
                    out['holes']=mesh['holes']
                    row['revisada' if strict else 'v1_mesma_mascara']=out
                    if strict:
                        assert out['pixels_divergentes']==0,(name,out)
                        assert mesh['holes']==len(holes),(name,mesh['holes'])
                    p.close()
                rows.append(row)
            p=page_get(b,url,im);ui=lambda k:p.locator('#photoReconV1 [data-r="'+k+'"]')
            before=p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')
            ui('binaria').set_input_files(dict(name='fora.png',mimeType='image/png',buffer=png(np.zeros((30,30),dtype=np.uint8))))
            p.wait_for_function('/mesmas dimensões/.test(document.querySelector("#photoReconV1 [data-r=status]").textContent)')
            assert ui('aplicar').is_disabled() and p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')==before
            island=np.zeros((H,W),dtype=np.uint8);island[20:32,12:24]=255;island[45:52,62:81]=255
            ui('binaria').set_input_files(dict(name='ilhas.png',mimeType='image/png',buffer=png(island)))
            p.wait_for_function('/única silhueta/.test(document.querySelector("#photoReconV1 [data-r=status]").textContent)')
            assert ui('aplicar').is_disabled() and p.evaluate('JSON.stringify(ORIGAMI_TEST.state().nodes)')==before
            b.close()
    finally:server.shutdown()
    summary={'baseline':'V1, com a mesma máscara binária, sem flag estrita','mode':'Chromium; exportação e projeção frontal; CIS real',
             'cases':len(rows),'cis_sha256':hashlib.sha256(a.cis.read_bytes()).hexdigest(),
             'baseline_holes':sum(x['v1_mesma_mascara']['holes'] for x in rows),
             'strict_holes':sum(x['revisada']['holes'] for x in rows),
             'gt_holes':sum(x['expected_openings'] for x in rows),
             'baseline_pixels':sum(x['v1_mesma_mascara']['pixels_divergentes'] for x in rows),
             'strict_pixels':sum(x['revisada']['pixels_divergentes'] for x in rows),
             'negative_controls':['dimensões incompatíveis','ilhas isoladas'],'rows':rows}
    a.output.write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps({k:v for k,v in summary.items() if k!='rows'},ensure_ascii=False))


if __name__=='__main__':main()

