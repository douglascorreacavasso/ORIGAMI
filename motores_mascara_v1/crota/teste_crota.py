import json, sys
from pathlib import Path
import cv2
import numpy as np
from crota_contorno import revisar,salvar

def iou(a,b):
    return float((a&b).sum()/(a|b).sum())

def executar(ocrota,origami,out):
    model=json.loads((origami/'dados/mascaras_fixadas_v15.js').read_text().removeprefix('window.MASCARAS_FIXADAS_V15=').strip().removesuffix(';'))[0]
    mesh=model["mesh"]; v=np.asarray(mesh["V"],dtype=float)
    v=(v-v.mean(axis=0))*(140/max(np.ptp(v[:,:2],axis=0)))
    pts=np.rint(v[:,:2]*[1,-1]+112).astype(np.int32)
    truth=np.zeros((224,224),np.uint8)
    for face in mesh['F']: cv2.fillConvexPoly(truth,pts[face],1)
    seed=cv2.dilate(truth,np.ones((3,3),np.uint8))>0
    truth=truth>0
    rgb=np.full((224,224,3),[28,33,45],np.uint8); rgb[truth]=[181,126,83]
    antes,depois,r=revisar(rgb,ocrota,seed)
    r.update(mascara=model["id"],tipo="projeção sintética de malha real ORIGAMI",iou_antes=iou(truth,antes),iou_depois=iou(truth,depois))
    assert r["iou_depois"]>r["iou_antes"] and r["aceito_pelo_motor"],r
    out.mkdir(exist_ok=True,parents=True)
    salvar(out,rgb,antes,depois)
    cv2.imwrite(str(out/"verdade-terreno.png"),truth.astype(np.uint8)*255)
    cv2.imwrite(str(out/"projecao.png"),cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR))
    print(json.dumps(r,ensure_ascii=False,indent=2))

if __name__=="__main__": executar(*map(Path,sys.argv[1:]))
