"""Depth Anything V2 Small ONNX Q4: inference local, relative inverse-depth only."""
from pathlib import Path
import hashlib
import numpy as np
from PIL import Image

SHA={'model_q4.onnx':'240aa10a7691795f238550b76ca45388c60f8509a449df83742924fba613a2d6',
     'model_q4.onnx_data':'c85da8524066a1f7e8fdfe33501688d1b7226284b362ce22c00e650a6a51d652'}
def verificar(model_dir):
    for f,s in SHA.items():
        p=Path(model_dir)/f
        if not p.exists() or hashlib.sha256(p.read_bytes()).hexdigest()!=s:
            raise ValueError("Pesos ausentes ou inconsistentes: "+f)
def inferir(rgb, model_dir):
    import onnxruntime as ort
    verificar(model_dir)
    if rgb.ndim!=3 or rgb.shape[2]!=3 or rgb.dtype!=np.uint8: raise ValueError("RGB uint8 necessário")
    h,w=rgb.shape[:2]; k=518/min(h,w); nh=max(14,int(round(h*k/14))*14); nw=max(14,int(round(w*k/14))*14)
    if max(nh,nw)>1260: raise ValueError("Imagem muito alongada para esta configuração")
    im=np.asarray(Image.fromarray(rgb).resize((nw,nh),Image.Resampling.BICUBIC),dtype=np.float32)/255
    im=(im-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    opts=ort.SessionOptions();opts.intra_op_num_threads=2;opts.inter_op_num_threads=1
    sess=ort.InferenceSession(str(Path(model_dir)/'model_q4.onnx'),sess_options=opts,providers=['CPUExecutionProvider'])
    z=sess.run(['predicted_depth'],{'pixel_values':im.transpose(2,0,1)[None].copy()})[0]
    if z.ndim!=3 or z.shape[0]!=1 or not np.isfinite(z).all(): raise ValueError("Saída relativa inválida")
    return np.asarray(Image.fromarray(z[0]).resize((w,h),Image.Resampling.BILINEAR),dtype=np.float32)
