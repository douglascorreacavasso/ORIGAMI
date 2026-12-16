"""Auditoria de 360 graus por render sintético e experimento MRC com holdout por modelo.
Usa snapshots dos blobs públicos fixados, verifica SHA Git antes de executar. Sem pesos externos."""
import json, hashlib, math, random, subprocess, sys, tempfile, types
from pathlib import Path
import numpy as np
import cv2
from mesa_mascaras_3d_auxiliares import blob, load, render

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidencias-ci'/'auxiliares360'
SOURCES={
 'cis':('CIS','qualidade_foto','f40c2bc0555a7e1f9c1ca44825cb66b9bfff7dbb'),
 'ota_rgb':('OTA','ota.visao3d','d11ef5f48809f786858db5e317e92ba3dec92a1b'),
 'ota':('OTA','ota.qualidade3d','18e2c95ff569f5304a7d42f51db8367ce424e4e9'),
 'votra':('VOTRA-Vis-o-ptica-Tridimensional-em-Rob-s-e-Ambientes','votra.ocrota_quality','d8625d2bb536900ae42185fde9197264cf8a1bf3'),
 'mrc':('MRC','perfis_recorrentes','2c868a6a46703f47aea6a34b506345d1e8b68095'),
 'mrc_nn':('MRC','aprendizado_local','4b774c07f6b365eec48d045f709113a90ba03b87')
}
def fetch_sources(folder):
    modules={}
    for pkg in ('ota','votra'):
        m=types.ModuleType(pkg);m.__path__=[];sys.modules[pkg]=m
    for key,(repo,name,sha) in SOURCES.items():
        relative='auditoria/auxiliares360_snapshot/'+key+'.py'
        # Read committed bytes instead of platform-dependent checkout text conversions.
        data=subprocess.check_output(['git','show','HEAD:'+relative],cwd=ROOT)
        path=folder/(key+'.py');path.write_bytes(data)
        actual=blob(path)
        if actual!=sha:raise ValueError(f'Snapshot {key} divergente: esperado {sha}, obtido {actual}')
        modules[key]=load(name,path,sha)
    return modules
def models():
    js="""const fs=require('fs'),w={};new Function('window',fs.readFileSync(process.argv[1],'utf8'))(w);console.log(JSON.stringify(w.MASCARAS_FIXADAS_V15.map(h=>{const ids=[...new Set(h.mesh.F.flat())],map=new Map(ids.map((v,i)=>[v,i]));return {id:h.id,width:h.larg,V:ids.map(i=>h.mesh.V[i]),F:h.mesh.F.map(f=>f.map(i=>map.get(i)))}})))"""
    return json.loads(subprocess.check_output(['node','-e',js,str(ROOT/'dados/mascaras_fixadas_v15.js')],text=True))
def evaluate_neural(rows,nn):
    # Agrupar variações de porco recuperadas junto do porco original.
    def group(id):
        return 'porco' if id.startswith('recuperado-') or id=='v01-porco' else id
    groups=sorted({group(r['id']) for r in rows},key=lambda g:hashlib.sha256(g.encode()).hexdigest())
    held=set(groups[::4]);train=[];test=[]
    for r in rows:
        target=test if group(r['id']) in held else train
        for v in r['views']:
            if v['usableFraction'] is None:continue
            a=math.radians(v['angle'])
            x=[math.sin(a),math.cos(a),min(r['faces']/1500,1),min(r['vertices']/6000,1),r['widthCm']/150,min(r['depthToWidth'],2)/2]
            y=2*v['usableFraction']-1
            target.append((x,y))
    if not train or not test:raise ValueError('Divisão vazia')
    model=nn.fresh('origami:usable_fraction_v1')
    rng=random.Random(20261216)
    for _ in range(30):
        order=list(range(len(train)));rng.shuffle(order)
        for i in order:nn.update(model,*train[i],False)
    weights=json.dumps({k:model[k] for k in ('w','b','v','c')},sort_keys=True)
    for x,y in test:nn.update(model,x,y,True)
    assert weights==json.dumps({k:model[k] for k in ('w','b','v','c')},sort_keys=True)
    mse=model['err']/model['hold']/4;baseline=model['baseline_err']/model['hold']/4
    # Não promover pesos se a vantagem no conjunto reservado não for comprovada.
    return dict(trainGroups=sorted(set(groups)-held),testGroups=sorted(held),trainViews=len(train),testViews=len(test),epochs=30,updates=model['n'],mse=mse,baselineMse=baseline,beatsMean=mse<baseline,experimentalState=model if mse<baseline else None,scope='Predição experimental de fração de profundidade utilizável em vistas sintéticas; não reconhecimento anatômico nem produção.')
def main():
    OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        m=fetch_sources(Path(tmp));rows=[]
        for a in models():
            views=[];points=np.asarray(a['V']);ratio=float(np.ptp(points[:,2])/np.ptp(points[:,0]));images=[]
            for deg in range(0,360,30):
                rgb,z=render(a,deg);mask=np.isfinite(z)
                # A vista tangencial pode ser vazia; registrar como sem amostras, não inventar profundidade.
                clean,meta=m['cis'].melhorar(rgb,1,proteger=mask,modo='classico')
                assert np.array_equal(clean[mask],rgb[mask])
                q=m['ota'].assess(rgb,z);region=m['votra'].inspect_region(mask.astype(np.uint8)*255,[0,0,128,128],z)
                assert region['metric_samples']==int(mask.sum()) and not np.any(q['usable']&~mask)
                # Perturbação conhecida apenas no fundo homogêneo, não detector anatômico.
                bg=(~mask).astype(np.uint8);valid=cv2.erode(bg,np.ones((3,3),np.uint8));valid[[0,-1],:]=0;valid[:,[0,-1]]=0
                candidates=np.argwhere(valid);corrected=None
                if len(candidates):
                    y,x=candidates[len(candidates)//2];damaged=rgb.copy();damaged[y,x]=255
                    fixed,meta=m['cis'].melhorar(damaged,1,proteger=mask,modo='classico')
                    corrected=bool(np.array_equal(fixed,rgb))
                    assert np.array_equal(fixed[mask],rgb[mask])
                fraction=float(q['usable'].sum()/mask.sum()) if mask.any() else None
                views.append(dict(angle=deg,foreground=int(mask.sum()),usable=int(q['usable'].sum()),usableFraction=fraction,cisInjectedCorrected=corrected,metricSamples=region['metric_samples'],distance=region['distance_m_p10_median_p90']))
                images.append(cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR))
            # Capturas do render numérico efetivamente executado, não screenshots da UI.
            sheet=np.vstack([np.hstack(images[i:i+4]) for i in range(0,12,4)])
            assert cv2.imwrite(str(OUT/(a['id']+'.png')),sheet)
            first=[v for v in views[:6] if v['usableFraction'] is not None];last=[v for v in views[6:] if v['usableFraction'] is not None]
            mae=baseline=None
            if first and last:
                X=np.array([[v['foreground'],v['usableFraction']] for v in first]);Y=np.array([[v['foreground'],v['usableFraction']] for v in last]);angles=np.array([v['angle'] for v in first]);pred=np.stack([m['mrc'].combinar_perfis(X,np.abs(angles-(v['angle']-180))) for v in last]);mae=np.mean(abs(pred-Y),axis=0).tolist();baseline=np.mean(abs(X.mean(axis=0)-Y),axis=0).tolist()
            rows.append(dict(id=a['id'],vertices=len(a['V']),faces=len(a['F']),widthCm=a['width'],depthToWidth=ratio,views=views,mrcMAE=mae,mrcBaselineMAE=baseline))
        nn=evaluate_neural(rows,m['mrc_nn']);views=[v for r in rows for v in r['views']]
        summary=dict(models=len(rows),views=len(views),cisInjectedTests=sum(v['cisInjectedCorrected'] is not None for v in views),cisCorrected=sum(v['cisInjectedCorrected'] is True for v in views),otaUsable=sum(v['usable'] for v in views),votraMetricSamples=sum(v['metricSamples'] for v in views),emptyViews=sum(v['usableFraction'] is None for v in views),mrcEvaluatedModels=sum(r['mrcMAE'] is not None for r in rows),mrcBetterModels=sum(r['mrcMAE'] is not None and r['mrcMAE'][1]<r['mrcBaselineMAE'][1] for r in rows),neural={k:v for k,v in nn.items() if k!='experimentalState'})
        report=dict(sourceBlob=blob(ROOT/'dados/mascaras_fixadas_v15.js'),sources=SOURCES,summary=summary,rows=rows,neural=nn,scope='Malhas históricas renderizadas sinteticamente; profundidade de referência fornecida pelo render, não inferência monocular ou câmera. HIP não localizado. Sem homologação anatômica.')
        (OUT/'report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False,allow_nan=False),encoding='utf8')
        print(json.dumps({'aux360':summary},ensure_ascii=False))
if __name__=='__main__':main()
