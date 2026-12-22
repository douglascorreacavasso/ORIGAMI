"""Executa o motor JS em imagens reais da pasta de referências; não há gabarito manual."""
import json, sys, subprocess, hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageOps
base=Path(__file__).parent
pasta=Path(sys.argv[1])
node="""const fs=require('node:fs'),S=require(process.argv[1]);const meta=JSON.parse(process.argv[2]); const data=new Uint8ClampedArray(fs.readFileSync(0));const r=S.segmentar({...meta,data});delete r.mask; delete r.nodes; delete r.edges; console.log(JSON.stringify(r));"""
arqs=[*sorted(pasta.glob('ref_*.jpg')),*sorted(pasta.glob('ref_*.webp'))]
r=[]
sheet=Image.new("RGB",(1000,800),"#f1f5f9")
draw=ImageDraw.Draw(sheet)
preview={0,2,4,9,11,13,15,17,21,27,35,42}
j=0
for i,p in enumerate(arqs):
 im=ImageOps.exif_transpose(Image.open(p)).convert("RGBA")
 im.thumbnail((400,400),Image.Resampling.LANCZOS)
 result=json.loads(subprocess.check_output(["node","-e",node,str(base/"mascara-contorno.js"),json.dumps({"width":im.width,"height":im.height})],input=im.tobytes()))
 contours=result["contornos"]
 assert result["confidence"]["manualReview"] and result["diagnostics"]["unresolved"]==0,p.name
 assert all(len(c["pontos"])>=3 and all(0<=x<=im.width and 0<=y<=im.height for x,y in c["pontos"]) for c in contours),p.name
 r.append({"ref":p.name,"sha256":hashlib.sha256(p.read_bytes()).hexdigest(),"amostra":[im.width,im.height],
   "externos":sum(c["tipo"]=="externo" for c in contours),"furos_candidatos":sum(c["tipo"]=="furo" for c in contours),
   "vertices":sum(len(c["pontos"]) for c in contours),"confianca":result["confianca"],"avisos":result["avisos"],"indicadores":result["diagnostics"]})
 if i in preview:
  ox,oy=(j%4)*250,(j//4)*260;j+=1
  over=im.copy(); d=ImageDraw.Draw(over)
  for c in contours:
   points=[tuple(pt) for pt in c["pontos"]]
   d.line(points+[points[0]], fill="#21ef9d" if c["tipo"]=="externo" else "#ff4bab", width=2)
  thumb=ImageOps.contain(over,(238,229))
  sheet.paste(thumb,(ox+(250-thumb.width)//2,oy+5))
  draw.text((ox+6,oy+237),f"{p.name} | {result['confianca']:.2f} | {r[-1]['furos_candidatos']} furos",fill="#111827")
(base/"catalogo-evidencias.json").write_text(json.dumps({"gabarito_manual":False,"resolucao_max":400,"imagens":r},indent=2,ensure_ascii=False))
sheet.save(base/"catalogo-contornos.png")
print(f"{len(r)} imagens processadas; {sum(x['externos']>0 for x in r)} com exterior, {sum(x['furos_candidatos']>0 for x in r)} com furo candidato, {sum(x['confianca']<.5 for x in r)} com confiança <0,50.")
