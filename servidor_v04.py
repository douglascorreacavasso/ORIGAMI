# -*- coding: utf-8 -*-
"""Servidor local da página de teste (Claude, 30/10): entrega o simulador e responde /api/origami com a V04 em Python. Só em 127.0.0.1."""
import json
import time
import sys
import threading
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import nerael_origami_v04 as V04  # noqa: E402

PORTA = 8772


class Servidor(ThreadingHTTPServer):
    allow_reuse_address = False       # no Windows a porta repetida aceitaria dois servidores ao mesmo tempo
    request_queue_size = 128          # 06/12: com a fila padrão (5), a 1ª visita pedia ~60 arquivos de uma vez e o Windows recusava parte deles (o site abria quebrado)
    daemon_threads = True


BANCO = AQUI / 'dados' / 'banco_origami.json'   # o que a pessoa cria e o site aprende fica guardado aqui, no computador dela


def responder_json(h, obj, cod=200):
    b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
    h.send_response(cod)
    h.send_header('Content-Type', 'application/json; charset=utf-8')
    h.send_header('Content-Length', str(len(b)))
    h.end_headers()
    h.wfile.write(b)


class H(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/api/banco'):
            # banco de dados local (Claude, 09/11): modelos salvos, livros pop-up, aviões, projetos e preferências
            try:
                dados = json.loads(BANCO.read_text(encoding='utf-8')) if BANCO.exists() else {}
            except Exception:
                dados = {}
            return responder_json(self, {'ok': True, 'dados': dados, 'arquivo': str(BANCO)})
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith('/api/banco'):
            n = int(self.headers.get('Content-Length', 0))
            if n > 60 * 1024 * 1024:
                return responder_json(self, {'ok': False, 'erro': 'banco grande demais'}, 413)
            try:
                dados = json.loads(self.rfile.read(n).decode('utf-8'))
                if not isinstance(dados, dict):
                    raise ValueError('formato errado')
                BANCO.parent.mkdir(parents=True, exist_ok=True)
                if BANCO.exists():   # guarda a versão anterior antes de trocar
                    BANCO.replace(BANCO.with_suffix('.anterior.json'))
                tmp = BANCO.with_suffix('.tmp')
                tmp.write_text(json.dumps(dados, ensure_ascii=False), encoding='utf-8')
                tmp.replace(BANCO)
                return responder_json(self, {'ok': True, 'arquivo': str(BANCO), 'chaves': len(dados)})
            except Exception as e:
                return responder_json(self, {'ok': False, 'erro': str(e)}, 400)
        if self.path.startswith('/api/guardar-teste'):
            # usado só pelos testes automáticos: guarda o arquivo exportado (PDF, vídeo, imagem) em tests/saida para conferir
            import re as _re, urllib.parse as _up
            nome = _re.sub(r'[^A-Za-z0-9_.-]', '_', _up.parse_qs(_up.urlparse(self.path).query).get('nome', ['arquivo'])[0])[:120]
            n = int(self.headers.get('Content-Length', 0))
            if n > 300 * 1024 * 1024:
                self.send_error(413)
                return
            pasta = AQUI / 'tests' / 'saida'
            pasta.mkdir(parents=True, exist_ok=True)
            (pasta / nome).write_bytes(self.rfile.read(n))
            b = json.dumps({'ok': True, 'arquivo': str(pasta / nome)}).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(b)))
            self.end_headers()
            self.wfile.write(b)
            return
        if self.path != '/api/origami':
            self.send_error(404)
            return
        try:
            n = int(self.headers.get('Content-Length', 0))
            corpo = json.dumps({'ok': True, 'r': V04.executar(json.loads(self.rfile.read(n)))}, default=str)
        except Exception as e:
            corpo = json.dumps({'ok': False, 'erro': str(e)}, ensure_ascii=False)
        b = corpo.encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def end_headers(self):
        # sem isso o navegador guarda o JavaScript antigo e uma versão nova parece não ter mudado nada
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    url = f'http://127.0.0.1:{PORTA}/index.html?abrir={int(time.time())}'
    try:
        srv = Servidor(('127.0.0.1', PORTA), partial(H, directory=str(AQUI)))
    except OSError:
        print('O servidor ja esta aberto em outra janela; abrindo a pagina.')
        webbrowser.open(url)
        sys.exit(0)
    url = f'http://127.0.0.1:{PORTA}/index.html?abrir={int(time.time())}'  # endereço novo a cada abertura: o navegador não usa página velha guardada
    print('Origami V04 em', url, '- feche esta janela para parar.')
    if '--sem-navegador' not in sys.argv:
        threading.Timer(1.0, webbrowser.open, (url,)).start()
    srv.serve_forever()
