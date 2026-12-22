"""Optional offline MRC pattern triage: synthetic geometry, not certification."""
import argparse,hashlib,importlib.util,json
from pathlib import Path
import subprocess
import numpy as np

p=argparse.ArgumentParser();p.add_argument('--mrc',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
a=p.parse_args()
spec=importlib.util.spec_from_file_location('mrc_padroes',a.mrc)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
engine=Path(__file__).resolve().parents[2]/'mesa_mimetismo/src/mascara-reconstrucao-v1.js'
node=r'''
const P=require(process.argv[1]),rows=[];
for(let family=0;family<18;family++){
 const w=180+family*5,h=122+family*4, x0=4+(family%5),y0=5+(family%4),x1=w-7,y1=h-9;
 const exterior=(x1-x0)*(y1-y0);
 for(const [sx,sy] of [[2,2],[2,5],[3,7],[5,9],[8,8],[10,10]]){
  const n=w*h,fo=new Uint8Array(n),d=new Uint8ClampedArray(n*4);
  for(let y=y0;y<y1;y++)fo.fill(1,y*w+x0,y*w+x1);
  for(let y=30;y<30+sy;y++)fo.fill(0,y*w+35,y*w+35+sx);
  for(let y=63;y<88;y++)fo.fill(0,y*w+62,y*w+114);
  let q=P.reconstruir({width:w,height:h,data:d},{foregroundMask:fo});
  const area=sx*sy;rows.push({family,features:[area<8,area<exterior*.001,area<24,exterior>28000],
                          known:area<Math.max(8,exterior*.001),omitted:q.holeRegions.length!==2});
 }
}
console.log(JSON.stringify(rows));
'''
rows=json.loads(subprocess.check_output(['node','-e',node,str(engine)]))
train=[x for x in rows if x['family']%3!=2]
test=[x for x in rows if x['family']%3==2]
s=train+test
X=np.array([x['features'] for x in s],dtype=bool)
y=np.array([x['omitted'] for x in s],dtype=bool)
cut=len(train)
def acc(pred,sl):
    return float((pred[sl]==y[sl]).mean())
rules=m._regras1({'X':X,'corte':cut,'alvos':{'furo_omitido_em_v1':y}})
names=['area<8','area<0.1% silhueta','area<24','silhueta>28000']
pred=lambda r:X[:,r['j']] if r['sentido']>0 else ~X[:,r['j']]
valid=[r for r in rules if 0<r['n']<cut]
r=max(valid,key=lambda r:acc(pred(r),slice(0,cut)))
z={'mrc_sha256':hashlib.sha256(a.mrc.read_bytes()).hexdigest(),'native_function':'_regras1 de MRC','label_definition':'abertura omitida pelo motor V1 com máscara binária sintética',
   'train':cut,'holdout':len(test),'familias_disjuntas':True,'regra':names[r['j']],
   'acuracia_mrc_reserva':acc(pred(r),slice(cut,None)),
   'acuracia_piso_exato_de_v1_reserva':acc(np.array([x['known'] for x in s]),slice(cut,None)),
   'scope':'Geometria sintética, só triagem; não integrado nem promovido como estimador.'}
a.output.write_text(json.dumps(z,ensure_ascii=False,indent=2)+'\n');print(z)

