"""Produz JSON importável pela Mesa com motores locais; imagem nunca sai do computador."""
import argparse, json, hashlib, sys, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
BASE=Path(__file__).resolve().parent
MESA=BASE/'mesa_mimetismo' if (BASE/'mesa_mimetismo').is_dir() else BASE.parent/'mesa_mimetismo'
sys.path[:0]=[str(BASE/'crota'),str(BASE/'geometry'),str(BASE/'depth-neural')]
from crota_contorno import revisar
from evidence_depth import observar
from depth_neural import inferir
INFERIDORES={}
PIN_OTA='55d09ce'
PIN_VOTRA=('6225bd77de18','5a1c63cbbf2fe4b25b40fe43277d0f1427247d53')
def pin(path,expected):
    commit=subprocess.check_output(['git','-C',str(path),'rev-parse','HEAD'],text=True).strip()
    if not commit.startswith(expected): raise ValueError('Revisão diferente da testada: '+str(path))
    return commit
def reconstruir(a):
    ota=pin(a.ota,PIN_OTA);votra=pin(a.votra,PIN_VOTRA)
    sys.path[:0]=[str(a.ota.resolve()),str(a.votra.resolve())]
    im=Image.open(a.imagem).convert('RGB');im.thumbnail((640,640));rgb=np.asarray(im,dtype=np.uint8).copy();h,w=rgb.shape[:2]
    seed=None
    if a.mascara:
        seed=np.asarray(Image.open(a.mascara).convert('L').resize((w,h),Image.Resampling.NEAREST))>127
    seed,mask,crota=revisar(rgb,a.crota,seed)
    depth=None; motor_depth=None
    if a.pesos:
        try:
            from votra.depth_q4 import RelativeDepthQ4
        except ModuleNotFoundError as e:
            if e.name!='votra.depth_q4': raise
            depth=inferir(rgb,a.pesos);motor_depth='ORIGAMI adaptador legado (mesmo modelo V2 Q4)'
        else:
            k=str(a.pesos.resolve())
            if k not in INFERIDORES:INFERIDORES[k]=RelativeDepthQ4(a.pesos)
            depth=INFERIDORES[k].predict(rgb);motor_depth='VOTRA API nativa RelativeDepthQ4'

    evid=observar(rgb,np.asarray(mask,dtype=bool),relative_score=depth)
    fit=min(780/w,630/h)
    opts={'modo':'rgb-estimado','larguraMm':a.largura_mm,'photoBox':{'x':(800-w*fit)/2,'y':(650-h*fit)/2,'w':w*fit,'h':h*fit},'foregroundMask':mask.astype(np.uint8).ravel().tolist()}
    if getattr(a,'photo_box',None): opts['photoBox']=a.photo_box
    if depth is not None: opts['relativeDepth']=depth.ravel().tolist()
    rgba=np.concatenate((rgb,np.full((h,w,1),255,dtype=np.uint8)),axis=2)
    payload={'image':{'width':w,'height':h,'data':rgba.ravel().tolist()},'options':opts}
    j=subprocess.run(['node',str(BASE/'reconstruir_node.cjs')],input=json.dumps(payload),text=True,capture_output=True,check=False,timeout=90)
    if j.returncode: raise ValueError(j.stderr[-1600:])
    result=json.loads(j.stdout)
    result['avisos'] += ['Contorno revisado por OCROTA '+crota['revisao'][:12]+'.','OTA '+ota[:12]+' e VOTRA '+votra[:12]+': qualidade/evidência relativa; sem escala métrica.']
    if depth is not None:result['avisos'].append('Depth Anything V2 Small Q4: '+motor_depth+'; profundidade relativa, sem aprovação de regiões ocultas.')
    result['proveniencia']['motores']={'crota':crota,'ota':ota,'votra':votra,'depth_anything_v2_q4':'c3b6764' if depth is not None else None,'motor_depth':motor_depth,'optical':evid['optical'],'relative_range':evid['relative_score_range'],'image_sha256':hashlib.sha256(a.imagem.read_bytes()).hexdigest()}
    return result

def main(a):
    result=reconstruir(a)
    a.saida.parent.mkdir(parents=True,exist_ok=True); a.saida.write_text(json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False),encoding='utf-8')
    print(json.dumps({'nos':len(result['nodes']),'arestas':len(result['edges']),'furos_candidatos':len(result['holeRegions']),'modo':result['modo'],'evidencia_ota':'relative_only' if a.pesos else 'silhouette_only','faixa_relativa':result['proveniencia']['motores']['relative_range']},ensure_ascii=False))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('imagem','saida'):p.add_argument(k,type=Path)
    for k in ('ota','votra','crota'):p.add_argument('--'+k,type=Path,required=True)
    p.add_argument('--pesos',type=Path);p.add_argument('--mascara',type=Path);p.add_argument('--largura-mm',type=float,default=220)
    main(p.parse_args())
