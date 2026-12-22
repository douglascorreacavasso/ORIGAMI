"""Converte RGB-D alinhado/calibrado em grafo editável. Não reconstrói verso oculto."""
import argparse,json,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image
from reconstruir_local import BASE,pin,PIN_OTA,PIN_VOTRA
from evidence_depth import observar
def reconstruir(rgb,depth_m,mask,intrinsics,sensor,calibracao,*,proof_tag='arquivo de captura declarado'):
    if rgb.shape[:2]!=depth_m.shape or rgb.shape[:2]!=mask.shape:raise ValueError('RGB, máscara e profundidade precisam estar alinhados')
    if not sensor.strip() or not calibracao.strip():raise ValueError('Identifique o sensor e a calibração')
    if max(rgb.shape[:2])>1000:raise ValueError('Limite deste adaptador: 1000 px. Redimensione as três entradas e ajuste intrínsecos de forma consistente.')
    h,w=mask.shape; fx,fy,cx,cy=intrinsics
    evidence=observar(rgb,mask,intrinsics=intrinsics,aligned_depth_m=depth_m,minimum_coverage=.95)
    if evidence['coverage']<.95:raise ValueError('Cobertura métrica insuficiente (mínimo 95%)')
    rgba=np.concatenate((rgb,np.full((h,w,1),255,np.uint8)),2);fit=min(780/w,630/h);box={'x':(800-w*fit)/2,'y':(650-h*fit)/2,'w':w*fit,'h':h*fit}
    payload={'image':{'width':w,'height':h,'data':rgba.ravel().tolist()},'options':{'foregroundMask':mask.astype(np.uint8).ravel().tolist(),'photoBox':box}}
    run=subprocess.run(['node',str(BASE/'reconstruir_node.cjs')],input=json.dumps(payload),capture_output=True,text=True,timeout=90,check=False)
    if run.returncode:raise ValueError(run.stderr[-1000:])
    v=json.loads(run.stdout);d=evidence['depth_m'];coords=[];interpolated=0
    def xyz(n):
        nonlocal interpolated
        x=(n['x']-box['x'])/box['w']*w;y=(n['y']-box['y'])/box['h']*h
        ix=max(0,min(w-1,int(round(x))));iy=max(0,min(h-1,int(round(y))))
        z=d[iy,ix]
        if not np.isfinite(z):
            vals=[(dx*dx+dy*dy,d[iy+dy,ix+dx])for dx in range(-3,4)for dy in range(-3,4)if 0<=ix+dx<w and 0<=iy+dy<h and np.isfinite(d[iy+dy,ix+dx])]
            if not vals:raise ValueError('Nó fora da região observada; não preencher com profundidade fictícia')
            z=min(vals,key=lambda a:a[0])[1];interpolated+=1
        return [(x-cx)/fx*z*1000,(y-cy)/fy*z*1000,float(z)*1000]
    coords=np.array([xyz(n)for n in v['nodes']]);xmin,ymin=coords[:,:2].min(axis=0);xmax,ymax=coords[:,:2].max(axis=0)
    largura=float(xmax-xmin);altura=float(ymax-ymin)
    if not 40<=largura<=1000 or altura<=0:raise ValueError('Largura métrica incompatível com a mesa')
    zref=float(np.median(coords[:,2]));f=min(780/largura,630/altura)
    def mapxy(x,y,z):return {'x':400+(x-(xmin+xmax)/2)*f,'y':325+(y-(ymin+ymax)/2)*f,'z':zref-z}
    v['nodes']=[mapxy(*n)for n in coords]
    def mapped_hole(n):
        q=mapxy(*xyz(n));return {'x':q['x'],'y':q['y']}
    v['holeRegions']=[[mapped_hole(n)for n in poly]for poly in v['holeRegions']]
    v['modo']='rgbd-medido';v['larguraMm']=largura
    v['avisos']=['RGB-D calibrado processado pelo OTA e qualidade óptica do VOTRA; '+proof_tag+'.',f'Cobertura observada {evidence["coverage"]:.3f}; {interpolated} consultas de borda usaram vizinho próximo.','Verso e regiões oclusas não foram reconstruídos. Não é homologação de encaixe ou fabricação.','XY reprojetados em coordenadas métricas da câmera; Z relativo ao plano mediano. Aberturas precisam de revisão.']
    v['proveniencia']={'sensor':sensor,'calibracao':calibracao,'referenciaProfundidade':f'Z óptico em mm; plano mediano {zref:.3f} mm; {proof_tag}','unidade':'mm','registradoAoRGB':True}
    v['diagnostico']['profundidade']={'cobertura':evidence['coverage'],'interpolacoes':interpolated,'larguraMm':largura,'alturaMm':altura,'referenciaZmm':zref}
    return v
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('rgb','depth','mask','saida'):p.add_argument(k,type=Path)
    for k in ('ota','votra'):p.add_argument('--'+k,type=Path,required=True)
    p.add_argument('--intrinsics',nargs=4,type=float,required=True);p.add_argument('--sensor',required=True);p.add_argument('--calibracao',required=True)
    a=p.parse_args();pin(a.ota,PIN_OTA);pin(a.votra,PIN_VOTRA);sys.path[:0]=[str(a.ota.resolve()),str(a.votra.resolve())]
    r=reconstruir(np.asarray(Image.open(a.rgb).convert('RGB')),np.load(a.depth,allow_pickle=False),np.asarray(Image.open(a.mask).convert('L'))>127,a.intrinsics,a.sensor,a.calibracao)
    a.saida.write_text(json.dumps(r,ensure_ascii=False,indent=2,allow_nan=False))
