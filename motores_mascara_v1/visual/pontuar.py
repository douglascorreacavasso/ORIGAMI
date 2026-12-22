"""Avaliação de material reprojetado na foto. Não avalia profundidade, papel físico ou causalidade."""
import argparse,hashlib,importlib.util,json,math,tempfile
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
N=300
p=argparse.ArgumentParser();p.add_argument('predicao',type=Path);p.add_argument('--cis',type=Path,required=True);p.add_argument('--saida',type=Path,required=True);a=p.parse_args()
spec=importlib.util.spec_from_file_location('cis_oficial',a.cis); cis=importlib.util.module_from_spec(spec);spec.loader.exec_module(cis)
def mascara(polys):
 im=Image.new('L',(N,N));d=ImageDraw.Draw(im)
 for q in polys:
  if len(q)>=3:d.polygon([tuple(x) for x in q],fill=255)
 return im
def iou(x,y):
 n=(x|y).sum();return round(float((x&y).sum()/n),5) if n else None
def roi(poly,pad=8):
 x,y=zip(*poly); rr=np.zeros((N,N),dtype=bool);rr[max(0,int(min(y))-pad):min(N,int(max(y))+pad+1),max(0,int(min(x))-pad):min(N,int(max(x))+pad+1)]=True;return rr
def qualidade(alvo, prev):
 raster=prev.get('raster')
 valida=bool(prev['ok'] and (raster or prev.get('faces')))
 row=dict(projecao_disponivel=valida,malha_valida=(None if raster else valida),tipo=('segmentacao_2d' if raster else 'malha'),quantidade_faces=(None if raster else len(prev.get('faces',[]))),status=prev.get('status'),sugestoes=prev.get('sugestoes'))
 if not valida: return row|{'pontuacao':None,'motivo':'sem malha de papel utilizável; registrar como falha na taxa de geração'}
 gt_areas=alvo['aberturas'];g0=np.asarray(mascara([alvo['contorno']]))>0; gt=g0 & ~(np.asarray(mascara(gt_areas.values()))>0)
 if raster:
  path=Path(raster)
  if not path.is_absolute(): path=a.predicao.parent/path
  with Image.open(path) as m: pred=np.asarray(m.convert('L').resize((N,N),Image.Resampling.NEAREST))>127
 else:
  points=[[float(x)*N,float(y)*N] for x,y in prev['nodes']]
  for x,y in points:
   if not(math.isfinite(x) and math.isfinite(y)): raise ValueError('Coordenada inválida')
  faces=[[points[j] for j in idx] for idx in prev['faces']]
  pred=np.asarray(mascara(faces))>0
 with tempfile.TemporaryDirectory() as d:
  d=Path(d); Image.fromarray(gt.astype(np.uint8)*255).save(d/'alvo.png');Image.fromarray(pred.astype(np.uint8)*255).save(d/'previsto.png')
  c=cis.comparar(d/'alvo.png',d/'previsto.png')
 row['pontuacao']={'iou_material_global':iou(gt,pred),'mae_cis_rgb_0_255':c['mae_rgb_0_255'],'px_divergentes_cis_pct':c['pixels_desvio_maior_que_20_pct'],'regioes':{}}
 for k,poly in gt_areas.items():
  R=roi(poly); H=(np.asarray(mascara([poly]))>0)&R
  borda=(np.asarray(mascara([poly]).filter(ImageFilter.MaxFilter(5)))>0)&~H&g0
  suporte=float((pred&borda).sum()/max(1,borda.sum()))
  row['pontuacao']['regioes'][k]={'iou_material_local':iou(gt&R,pred&R),'cobertura_anel_papel_prevista':round(suporte,5),
   'iou_abertura_local':iou(H,(~pred)&R&g0) if suporte>=.7 else None,
   'motivo_abertura_nula':None if suporte>=.7 else 'anel de suporte insuficiente; ausência de superfície não é uma abertura correta'}
 return row
pred=json.loads(a.predicao.read_text())
ann=json.loads(Path(__file__).with_name('anotacoes.json').read_text())['casos']
result={'comparador_CIS_sha256':hashlib.sha256(a.cis.read_bytes()).hexdigest(),'quadro_px':[N,N], 'escopo':'área de papel vista na foto, sem ajuste pós-hoc, sem certeza 3D. Anotações de fotos aproximadas; sintético GT exato.', 'casos':{}}
for f in ann:
 k=str(f['id']);result['casos'][k]={'nome':f['nome'],'nao_anotado':f.get('nao_anotado',{}),'modalidades':{m:qualidade(f,x) for m,x in pred.get(k,{}).items()}}
a.saida.write_text(json.dumps(result,ensure_ascii=False,indent=2))
