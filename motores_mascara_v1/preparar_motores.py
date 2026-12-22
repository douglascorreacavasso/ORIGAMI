"""Obtém cópias de leitura das revisões testadas (GitHub público)."""
import subprocess
from pathlib import Path
root=Path(__file__).resolve().parent/'repos-motores';root.mkdir(exist_ok=True)
repos={'OTA':('OTA','55d09ce06ac8'),'VOTRA':('VOTRA-Vis-o-ptica-Tridimensional-em-Rob-s-e-Ambientes','5a1c63cbbf2fe4b25b40fe43277d0f1427247d53'),'OCROTA':('OCROTA','d89f0a78c65aad33ceed3054f2d62455075527cb')}
for short,(name,sha) in repos.items():
 p=root/short
 if not p.exists():
  subprocess.run(['git','clone','https://github.com/douglascorreacavasso/'+name+'.git',str(p)],check=True)
 subprocess.run(['git','-C',str(p),'checkout','--detach',sha],check=True)
print('Cópias de leitura prontas em repos-motores')
