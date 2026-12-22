"""Adaptador local do OCROTA para evidência bidimensional. Não estima profundidade."""
import argparse, hashlib, importlib, json, subprocess, sys
from pathlib import Path
import cv2
import numpy as np

REVISAO = "d89f0a78c65aad33ceed3054f2d62455075527cb"

def revisar(rgb, checkout, seed=None, radius=4):
    root=Path(checkout).resolve()
    commit=subprocess.check_output(["git","-C",str(root),"rev-parse","HEAD"],text=True).strip()
    if commit!=REVISAO: raise ValueError("Revisão OCROTA diferente da validada")
    api=(root/"programa"/"motores").resolve()
    sys.path.insert(0,str(api))
    try:
        observation=importlib.import_module('contour_observation')
        tracker=importlib.import_module('contour_v13')
        if any(Path(m.__file__).resolve().parent!=api for m in (observation,tracker)):
            raise ValueError("Conflito no carregamento de módulos OCROTA")
        if seed is None:
            cv2.setRNGSeed(7)
            obs=observation.observe_shape(rgb)
            seed=obs["mask"]
            metodo=obs["segmentation"]
        else:
            seed=np.asarray(seed,dtype=bool)
            metodo="contorno inicial externo"
        r=tracker.track(rgb,seed,radius)
    finally: sys.path.pop(0)
    after=r["mask"]
    return seed,after,dict(revisao=commit,metodo=metodo,aceito_pelo_motor=r["accepted"],raio=radius,
        borda_antes=r["edge_before"],borda_depois=r["edge_after"],razao_area=r["area_ratio"],
        entrada_sha256=hashlib.sha256(rgb.tobytes()).hexdigest(),escopo="contorno visível 2D; sem escala métrica ou geometria oculta")

def salvar(out,rgb,seed,after):
    cv2.imwrite(str(out/"contorno-inicial.png"),seed.astype(np.uint8)*255)
    cv2.imwrite(str(out/"contorno-final.png"),after.astype(np.uint8)*255)
    overlay=rgb.copy()
    for mask,color in ((seed,(255,190,30)),(after,(40,255,115))):
        cs,_=cv2.findContours(mask.astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(overlay,cs,-1,color,1)
    cv2.imwrite(str(out/"sobreposicao.png"),cv2.cvtColor(overlay,cv2.COLOR_RGB2BGR))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("checkout","imagem","saida"): p.add_argument(k,type=Path)
    p.add_argument("--seed",type=Path)
    a=p.parse_args()
    src=cv2.imread(str(a.imagem))
    if src is None: p.error("Imagem não legível")
    seed=cv2.imread(str(a.seed),0)>127 if a.seed is not None else None
    rgb=cv2.cvtColor(src,cv2.COLOR_BGR2RGB)
    before,after,report=revisar(rgb,a.checkout,seed)
    a.saida.mkdir(parents=True,exist_ok=True)
    salvar(a.saida,rgb,before,after)
    (a.saida/"resultado.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
