"""Audit the embedded reference photos with real CIS/OTA/VOTRA functions.
Run from repository root, with sibling checkouts. Outputs are local unless explicitly published.
No training, depth inference or automatic visual approval is performed.
"""
import argparse, base64, hashlib, importlib.util, json, re, sys
from pathlib import Path
import cv2
import numpy as np

def load_module(name, path):
    path = Path(path).resolve()
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    data = path.read_bytes()
    sha = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
    return module, sha

def trace_mask(paths, w, h):
    out = np.zeros((h,w), np.uint8)
    for p in paths:
        xy = np.rint(np.asarray(p, dtype=float)*[w-1,h-1]).astype(np.int32)
        if len(xy)>1: cv2.polylines(out,[xy],False,255,1)
    return out

def audit(r, cis, ota, votra, mrc, out):
    bgr = cv2.imdecode(np.frombuffer(base64.b64decode(r["photo"].split(",",1)[1],validate=True),np.uint8),cv2.IMREAD_COLOR)
    if bgr is None: raise ValueError("JPEG não decodificado")
    h,w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB)
    ota.rgb_check(rgb)
    gray = cv2.cvtColor(bgr,cv2.COLOR_BGR2GRAY)
    trace = trace_mask(r["paths"],w,h)
    xy = np.asarray([p for path in r["paths"] for p in path],dtype=float)
    x0,y0 = np.floor(xy.min(axis=0)*[w-1,h-1]).astype(int)
    x1,y1 = np.ceil(xy.max(axis=0)*[w-1,h-1]).astype(int)
    x0,y0 = max(0,x0-4),max(0,y0-4)
    x1,y1 = min(w,x1+5),min(h,y1+5)
    roi = (int(x0),int(y0),int(x1-x0),int(y1-y0))
    median=cv2.medianBlur(bgr,3)
    # Conservative impulse correction: center differs from local median, and surrounding
    # pixels are nearly uniform (center excluded). The original remains unchanged.
    padded=np.pad(gray,1,mode="edge")
    neighbors=np.stack([padded[dy:dy+h,dx:dx+w] for dy in range(3) for dx in range(3) if (dy,dx)!=(1,1)])
    ordered=np.sort(neighbors,axis=0).astype(np.int16)
    impulse=(ordered[6]-ordered[1]<22)&(np.abs(gray.astype(np.int16)-(ordered[3]+ordered[4])/2)>48)
    impulse[[0,-1],:]=False
    impulse[:,[0,-1]]=False
    clean=bgr.copy(); clean[impulse]=median[impulse]
    corrected_gray=cv2.cvtColor(clean,cv2.COLOR_BGR2GRAY)
    # CIS measures the change; these metrics do not validate semantic fidelity.
    quality={"corrected_pixels":int(impulse.sum()),"cis_pixel_agreement":cis.pixels_iguais(bgr,clean),"cis_ssim_mean":float(np.mean(cis._ssim_mapa(gray,corrected_gray)))}
    def score(g):
        edges=cv2.Canny(g,40,120)
        if not edges.any() or not trace.any(): return edges,None
        distance=cv2.distanceTransform((edges==0).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)
        return edges,float(np.mean(distance[trace>0]<=3))
    edges,agreement=score(corrected_gray)
    _,before=score(gray)
    # ROI segmentation using the actual OTA function; no metric depth without calibration.
    seg_error=None; region=None; foreground=np.zeros_like(gray,dtype=bool)
    try:
        result=ota.analyze(rgb,roi=roi)
        foreground=result["foreground"]
        mask=np.full((h,w),127,np.uint8)
        mask[foreground]=255
        region=votra.inspect_region(mask,[int(x0),int(y0),int(x1),int(y1)])
    except Exception as e:
        seg_error=str(e)
    mrc_result=mrc.extrair_imagem(gray,lado=96)
    mrc_trace=mrc.extrair_imagem(trace,lado=96)
    mrc_patterns={"image_symmetry":mrc.simetria_2d(mrc_result["imagem"],np.random.default_rng(41226+r["id"])) if r.get("view")=="F" else [],"symmetry_tested":r.get("view")=="F","image_row_features_mean":mrc_result["linhas"][0].mean(axis=0).tolist(),"trace_row_features_mean":mrc_trace["linhas"][0].mean(axis=0).tolist(),"feature_names":mrc_result["linhas"][1]}
    overlay=bgr.copy(); overlay[trace>0]=(0,255,210)
    fg_view=bgr.copy(); fg_view[foreground]=(fg_view[foreground].astype(np.float32)*.6+np.array([30,180,30])*.4).astype(np.uint8)
    panels=[bgr,clean,overlay,cv2.cvtColor(edges,cv2.COLOR_GRAY2BGR),fg_view]
    panel=np.hstack([cv2.copyMakeBorder(p,24,0,0,0,cv2.BORDER_CONSTANT,value=(25,25,25)) for p in panels])
    for i,t in enumerate(["Original","Correcao local","Tracado","Bordas","OTA ROI"]): cv2.putText(panel,t,(i*w+4,16),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1,cv2.LINE_AA)
    if not cv2.imwrite(str(out/f"ref_{r['id']:02d}.png"),panel): raise IOError("Falha ao salvar painel")
    return {"id":r["id"],"view":r.get("view"),"width":w,"height":h,"quality":quality,"trace_edge_coverage_before":before,"trace_edge_coverage_after":agreement,"mrc_patterns":mrc_patterns,"ota_votra_region":region,"ota_segmentation_error":seg_error,"depth_status":"unknown","approval":"not_evaluated"}

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--cis",required=True)
    p.add_argument("--ota",required=True)
    p.add_argument("--votra",required=True)
    p.add_argument("--mrc",required=True)
    p.add_argument("--out",required=True)
    p.add_argument("--html",default="mesa_mimetismo/index.html")
    a=p.parse_args()
    out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
    cis,cs=load_module("cis_evaluator",Path(a.cis)/"avaliar.py")
    ota,os=load_module("ota_geometry",Path(a.ota)/"ota/visao3d.py")
    votra,vs=load_module("votra_quality",Path(a.votra)/"votra/ocrota_quality.py")
    mrc_dir=Path(a.mrc)/"programa/motores/MCR_V6"
    sys.path.insert(0,str(mrc_dir.resolve()))
    mrc,ms=load_module("mrc_extractors",mrc_dir/"mcr6_extratores.py")
    html=Path(a.html).read_text(encoding="utf-8")
    refs=json.loads(re.search(r'<script id="refs" type="application/json">([\s\S]*?)</script>',html).group(1))
    rows=[]
    for r in refs:
        try: rows.append(audit(r,cis,ota,votra,mrc,out))
        except Exception as e: rows.append({"id":r["id"],"error":str(e)})
    report={"source_html_sha256":hashlib.sha256(html.encode()).hexdigest(),"auxiliary_git_blobs":{"cis":cs,"ota":os,"votra":vs,"mrc":ms},"count":len(rows),"processed":sum("error" not in r for r in rows),"segmentation_failures":sum(bool(r.get("ota_segmentation_error")) for r in rows),"training":False,"mrc_integrated":True,"hip_executed":False,"rows":rows}
    (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2,allow_nan=False),encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k!="rows"}))
    if report["processed"]!=len(refs): raise SystemExit(1)
if __name__=="__main__": main()
