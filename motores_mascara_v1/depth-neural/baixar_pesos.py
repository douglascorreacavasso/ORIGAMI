"""Download explícito somente dos pesos públicos; não envia fotos."""
import hashlib,urllib.request
from pathlib import Path
from depth_neural import SHA,verificar
HERE=Path(__file__).resolve().parent
URL="https://huggingface.co/onnx-community/depth-anything-v2-small-ONNX/resolve/c3b6764/onnx/"
for name,expect in SHA.items():
    p=HERE/name
    if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==expect:continue
    tmp=p.with_suffix(p.suffix+'.part')
    try:
        with urllib.request.urlopen(URL+name,timeout=90) as r, tmp.open('wb') as f:
            while True:
                b=r.read(1024*1024)
                if not b:break
                f.write(b)
        if hashlib.sha256(tmp.read_bytes()).hexdigest()!=expect:raise ValueError('Hash diferente: '+name)
        tmp.replace(p)
    finally:
        tmp.unlink(missing_ok=True)
verificar(HERE);print('Pesos Q4 verificados.')
