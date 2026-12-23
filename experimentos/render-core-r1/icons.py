from pathlib import Path
from PIL import Image,ImageDraw
import sys
root=Path(sys.argv[1])
for key,color,kind in (("render-studio-r1","#62dbe8","studio"),("render-mini-r1","#4ad7ad","mini")):
 p=root/key;p.mkdir(exist_ok=True);im=Image.new("RGBA",(256,256),(0,0,0,0));d=ImageDraw.Draw(im)
 d.rounded_rectangle((10,10,246,246),radius=54,fill="#15364b",outline=color,width=7)
 if kind=="studio":
  for off in (0,24,48):d.polygon([(40+off,50+off),(190+off*.4,65+off),(185+off*.4,155+off),(40+off,140+off)],fill="#183a51",outline=color,width=4)
  d.polygon([(75,105),(175,105),(125,175)],fill=color)
 else:
  d.polygon([(128,45),(207,90),(207,174),(128,218),(49,174),(49,90)],fill="#143b4a",outline=color,width=7)
  d.polygon([(88,85),(176,128),(88,171)],fill=color)
 im.save(p/(kind+".png"));im.save(p/(kind+".ico"),sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
