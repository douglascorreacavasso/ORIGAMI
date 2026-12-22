import argparse,base64,io,json
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('refs',type=Path);ap.add_argument('--url',default='http://127.0.0.1:53219/mesa_mimetismo/');ap.add_argument('--chromium',default=None);a=ap.parse_args()
sel=json.loads((d/'anotacoes.json').read_text())['casos']
refs={x['id']:x for x in json.loads(a.refs.read_text())}
f=sel[-1]; synthetic=Image.new('RGB',(300,300),(16,23,31)); draw=ImageDraw.Draw(synthetic);draw.polygon([tuple(x) for x in f['contorno']],fill=(212,191,146))
for z in f['aberturas'].values(): draw.polygon([tuple(x) for x in z],fill=(16,23,31))
synthetic.save(d/'sintetica.png')
capture="""()=>{const T=ORIGAMI_TEST,ok=T.generate(),v=T.state(),b=v.photoBox,toUV=(x,y)=>[(x-b.x)/b.w,(y-b.y)/b.h],m=v.nodes.map(n=>toUV(n.x,n.y)),status=document.querySelector('#status').textContent;const plano={ok,status,nodes:m,edges:v.edges,faces:v.faces.filter((_,i)=>!v.holes.includes(i)),removedFaces:v.holes.length}; let malha;try {if(!ok)throw Error('Face generation failed');const mesh=T.mesh(),xx=v.nodes.map(n=>n.x),yy=v.nodes.map(n=>n.y),minX=Math.min(...xx),maxX=Math.max(...xx),cx=(maxX+minX)/2,cy=(Math.min(...yy)+Math.max(...yy))/2,k=Math.min(1000,Math.max(40,v.settings.width||220))/Math.max(1,maxX-minX);malha={ok:true,status:'malha exportável triangulada (projeção frontal na foto)',nodes:mesh.vertices.map(([x,y])=>toUV(x/k+cx,cy-y/k)),faces:mesh.triangles}}catch(e){malha={ok:false,status:String(e),nodes:[],faces:[]}}return {plano,malha}}"""

results={}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'])
 for f in sel:
  id=f['id']; page=browser.new_page(viewport={'width':1440,'height':1000}); page.goto(a.url,wait_until='domcontentloaded')
  page.wait_for_function('window.ORIGAMI_TEST')
  payload=(d/'sintetica.png').read_bytes() if id=='sintetica' else base64.b64decode(refs[id]['photo'].split(',')[1])
  mime='image/png' if id=='sintetica' else 'image/jpeg'
  page.locator('#photoFile').set_input_files(dict(name=f'caso-{id}'+('.png' if id=='sintetica' else '.jpg'),mimeType=mime,buffer=payload))
  page.wait_for_function("ORIGAMI_TEST.state().photo && /candidatos em amarelo/i.test(document.querySelector('#status').textContent) && !/Detectando/.test(document.querySelector('#status').textContent)",timeout=25000)
  msg=page.locator('#status').text_content()
  page.locator('#acceptLines').evaluate('(e)=>e.click()')
  med=page.evaluate(capture)
  results[str(id)]={'auto_faces_planas':{'sugestoes':msg,**med['plano']},'auto_malha':med['malha']}
  if id!='sintetica':
   page.evaluate('(id)=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(x=>x.id===id))',id)
   med=page.evaluate(capture)
   results[str(id)].update(rastreio_historico_faces_planas=med['plano'],rastreio_historico_malha=med['malha'])
  print(id,[(k,x['ok'],len(x['nodes']),len(x['faces']),x['status'][:120]) for k,x in results[str(id)].items()],flush=True);page.close()
 browser.close()
(d/'baseline-geometria.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
