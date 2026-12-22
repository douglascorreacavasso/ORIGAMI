"""Servidor loopback único para o editor e motores locais. Nenhum upload externo."""
import argparse, base64, json, math, threading, tempfile
from pathlib import Path
from types import SimpleNamespace
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from reconstruir_local import reconstruir, pin, PIN_OTA, PIN_VOTRA, BASE, MESA
from crota_contorno import REVISAO
from depth_neural import verificar
MAX=2_000_000
LOCK=threading.Lock()
def criar(config):
    class Handler(BaseHTTPRequestHandler):
        def host_ok(self):
            return self.headers.get('Host') in (f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}')
        def send(self,code,data,mime='application/json'):
            if isinstance(data,dict):data=json.dumps(data,ensure_ascii=False,allow_nan=False).encode()
            self.send_response(code);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.end_headers();self.wfile.write(data)
        def do_GET(self):
            if not self.host_ok(): return self.send(403,{'erro':'host inválido'})
            route=urlsplit(self.path).path
            if route=='/api/mascaras/status': return self.send(200,{'local':True,'neural':bool(config.pesos),'motores':['OCROTA','OTA','VOTRA'],'modo':'rgb-estimado'})
            if route not in ('/','/index.html','/mesa_mimetismo/','/mesa_mimetismo/index.html'):return self.send(404,{'erro':'rota inexistente'})
            return self.send(200,(MESA/'index.html').read_bytes(),'text/html; charset=utf-8')
        def do_POST(self):
            if not self.host_ok() or self.headers.get('Origin')!=f"http://{self.headers.get('Host')}":return self.send(403,{'erro':'origem local exigida'})
            if self.path!='/api/mascaras/reconstruir': return self.send(404,{'erro':'rota inexistente'})
            try:
                n=int(self.headers.get('Content-Length','0'))
                if not 0<n<=MAX or not self.headers.get('Content-Type','').startswith('application/json'):return self.send(413,{'erro':'JSON e imagem de até 2 MB'})
                if not LOCK.acquire(blocking=False):return self.send(409,{'erro':'Uma reconstrução já está em execução'})
                try:
                    v=json.loads(self.rfile.read(n));photo=v['photo'];size=v['larguraMm'];box=v['photoBox']
                    if not isinstance(photo,str) or not photo.startswith(('data:image/jpeg;base64,','data:image/png;base64,')):raise ValueError('Imagem JPEG/PNG exigida')
                    if not isinstance(size,(int,float)) or not math.isfinite(size) or not 40<=size<=1000:raise ValueError('Largura inválida')
                    data=base64.b64decode(photo.split(',',1)[1],validate=True)
                    with tempfile.TemporaryDirectory(prefix='origami-img-') as d:
                        path=Path(d)/'entrada'; path.write_bytes(data)
                        out=reconstruir(SimpleNamespace(**vars(config),imagem=path,largura_mm=size,photo_box=box,mascara=None))
                    return self.send(200,out)
                finally: LOCK.release()
            except Exception as e:
                return self.send(400,{'erro':str(e)[-500:]})
    return Handler
def main():
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('ota','votra','crota'):p.add_argument('--'+k,type=Path,required=True)
    p.add_argument('--pesos',type=Path);p.add_argument('--porta',type=int,default=8787)
    a=p.parse_args();pin(a.ota,PIN_OTA);pin(a.votra,PIN_VOTRA);pin(a.crota,REVISAO)
    if a.pesos:verificar(a.pesos)
    with ThreadingHTTPServer(('127.0.0.1',a.porta),criar(a)) as server:
        print(f'Mesa local: http://127.0.0.1:{server.server_port}/',flush=True);server.serve_forever()
if __name__=='__main__': main()
