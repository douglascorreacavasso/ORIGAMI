"""Train an experimental small neural classifier from human ORIGAMI line reviews.
No production model is replaced. Split is by reference, not by individual segment.
Only confirmed/rejected labels are used; uncertain labels remain unlabelled.
"""
import argparse, base64, hashlib, importlib.util, json, re, sys
from pathlib import Path
import numpy as np

def fit(X,y,groups,seed=151226):
    X=np.asarray(X,dtype=np.float64);y=np.asarray(y,dtype=np.float64);groups=np.asarray(groups)
    if X.ndim!=2 or len(X)!=len(y) or len(y)!=len(groups) or not np.isfinite(X).all() or not np.isin(y,[0,1]).all():
        raise ValueError("Dados inválidos")
    ids=np.unique(groups);rng=np.random.default_rng(seed)
    if len(ids)<6 or len(y)<60: raise ValueError("Mínimo experimental: 6 referências e 60 rótulos binários.")
    shuffled=rng.permutation(ids);held=shuffled[:max(2,len(ids)//3)]
    test=np.isin(groups,held);train=~test
    if min(train.sum(),test.sum())<10 or any(np.unique(y[m]).size!=2 for m in [train,test]):
        raise ValueError("Separação por referência sem ambas as classes em treino e teste; obtenha mais rótulos.")
    mean=X[train].mean(0);std=np.maximum(X[train].std(0),1e-6);Z=np.clip((X-mean)/std,-8,8)
    W=rng.normal(0,.25,(X.shape[1],12));b=np.zeros(12);v=rng.normal(0,.25,12);c=0.
    A=Z[train];Y=y[train];weights=np.where(Y==1,.5/max(Y.mean(),1e-9),.5/max(1-Y.mean(),1e-9))
    sigmoid=lambda z:1/(1+np.exp(-np.clip(z,-40,40)))
    for _ in range(400):
        H=np.tanh(A@W+b);p=sigmoid(H@v+c);e=(p-Y)*weights/len(Y)
        dh=(e[:,None]*v)*(1-H*H)
        dW=A.T@dh+.001*W;db=dh.sum(0);dv=H.T@e+.001*v;dc=e.sum()
        W-=.08*dW;b-=.08*db;v-=.08*dv;c-=.08*dc
    p=sigmoid(np.tanh(Z[test]@W+b)@v+c);actual=y[test];pred=p>=.5
    tp=int(((actual==1)&pred).sum());tn=int(((actual==0)&~pred).sum());fp=int(((actual==0)&pred).sum());fn=int(((actual==1)&~pred).sum())
    bal=.5*(tp/(tp+fn)+tn/(tn+fp))
    return {"schema":"origami-line-mlp/1","status":"experimental_not_promoted","seed":seed,"train_groups":ids[~np.isin(ids,held)].tolist(),"heldout_groups":held.tolist(),"train_count":int(train.sum()),"test_count":int(test.sum()),"holdout":{"tp":tp,"tn":tn,"fp":fp,"fn":fn,"balanced_accuracy":float(bal),"majority_baseline_balanced_accuracy":.5},"model":{"mean":mean.tolist(),"std":std.tolist(),"W":W.tolist(),"b":b.tolist(),"v":v.tolist(),"c":float(c)}}

def selftest():
    rng=np.random.default_rng(19);g=np.repeat(np.arange(12),20);y=np.tile([0,1],120);X=np.column_stack([3*y-1.5+rng.normal(0,.3,len(y)),rng.normal(0,1,len(y))])
    r=fit(X,y,g)
    assert r["holdout"]["balanced_accuracy"]>.95
    assert not set(r["train_groups"])&set(r["heldout_groups"])
    try:fit(X[:20],y[:20],g[:20]);raise AssertionError("small dataset accepted")
    except ValueError:pass
    print(json.dumps({"synthetic_training":True,"examples":len(y),"holdout":r["holdout"],"real_training":False}))

def load_inputs(mrc_path,html):
    root=Path(mrc_path)/"programa/motores/MCR_V6";sys.path.insert(0,str(root.resolve()))
    source=root/"mcr6_extratores.py"
    spec=importlib.util.spec_from_file_location("mrc_line_features",source)
    mrc=importlib.util.module_from_spec(spec);spec.loader.exec_module(mrc)
    content=Path(html).read_bytes()
    refs={r["id"]:r for r in json.loads(re.search(r'<script id="refs" type="application/json">([\s\S]*?)</script>',content.decode("utf8")).group(1))}
    return mrc,refs,{"html_sha256":hashlib.sha256(content).hexdigest(),"mrc_extractor_sha256":hashlib.sha256(source.read_bytes()).hexdigest()}

def decode_photo(r):
    import cv2
    g=cv2.imdecode(np.frombuffer(base64.b64decode(r["photo"].split(",",1)[1],validate=True),np.uint8),cv2.IMREAD_GRAYSCALE)
    if g is None:raise ValueError("Foto não decodificada")
    return g

def line_features(mrc,g,a0,b0):
    import cv2
    h,w=g.shape;pa=np.asarray(a0,dtype=float)*[w-1,h-1];pb=np.asarray(b0,dtype=float)*[w-1,h-1]
    length=np.linalg.norm(pb-pa)
    if length<1e-6:return None
    d=(pb-pa)/length;normal=np.array([-d[1],d[0]]);center=(pa+pb)/2
    uu,vv=np.meshgrid(np.linspace(-.5,.5,48),np.linspace(-8,8,17))
    xy=center+uu[...,None]*(pb-pa)+vv[...,None]*normal
    strip=cv2.remap(g,xy[...,0].astype(np.float32),xy[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    f=mrc.extrair_imagem(strip,lado=96)
    mat=np.asarray(f["linhas"][0]);col=np.asarray(f["colunas"][0])
    if mat.ndim!=2 or col.ndim!=2 or mat.shape[1]!=4 or col.shape[1]!=4:raise ValueError("Formato de atributos MRC incompatível")
    features=np.r_[mat.mean(0),mat.std(0),col.mean(0),col.std(0),length/max(w,h),np.mean(np.abs(strip[7].astype(float)-strip[9].astype(float)))]
    if features.shape!=(18,) or not np.isfinite(features).all():raise ValueError("Atributos inválidos")
    return features

def feature_selftest(mrc,refs,provenance,out):
    rows=[];count=0;skipped=0;max_delta=0.
    for i,r in sorted(refs.items()):
        g=decode_photo(r);n=0;delta=0.
        for path in r["paths"]:
            for a,b in zip(path,path[1:]):
                x=line_features(mrc,g,a,b)
                if x is None:skipped+=1;continue
                y=line_features(mrc,g,b,a)
                err=float(np.max(np.abs(x-y)))
                delta=max(delta,err);n+=1
        count+=n;max_delta=max(max_delta,delta);rows.append({"refId":i,"segments":n,"max_reverse_delta":delta})
    result={"schema":"origami-line-feature-audit/1","references":len(rows),"segments":count,"skipped_degenerate":skipped,"dimensions":18,"max_reverse_delta":max_delta,"labels_used":0,"real_training":False,"provenance":provenance,"rows":rows}
    if not rows or count==0:raise ValueError("Nenhum atributo extraído")
    if out:Path(out).write_text(json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False),encoding="utf8")
    print(json.dumps({k:v for k,v in result.items() if k!="rows"}))

def main():
    p=argparse.ArgumentParser();p.add_argument("--selftest",action="store_true");p.add_argument("--feature-selftest",action="store_true");p.add_argument("--labels");p.add_argument("--mrc");p.add_argument("--html",default="mesa_mimetismo/index.html");p.add_argument("--out");a=p.parse_args()
    if a.selftest:selftest();return
    if not a.mrc:p.error("Informe --mrc.")
    mrc,refs,provenance=load_inputs(a.mrc,a.html)
    if a.feature_selftest:feature_selftest(mrc,refs,provenance,a.out);return
    if not all([a.labels,a.out]):p.error("Use --labels, --mrc e --out, ou --selftest/--feature-selftest.")
    doc=json.loads(Path(a.labels).read_text(encoding="utf8"))
    if doc.get("schema")!="origami-line-review/1":raise ValueError("Formato de rótulos incompatível")
    X=[];y=[];groups=[];seen=set();images={}
    for row in doc["rows"]:
        if row.get("label") not in {"confirmed","rejected","uncertain"}:raise ValueError("Rótulo inválido")
        i,j,k=(row[x] for x in ("refId","path","segment"))
        if any(type(v) is not int or v<0 for v in (i,j,k)) or (i,j,k) in seen:raise ValueError("Identificador inválido ou duplicado")
        seen.add((i,j,k));r=refs[i];a0,b0=r["paths"][j][k:k+2]
        if row["a"]!=a0 or row["b"]!=b0:raise ValueError("Geometria incompatível com referência")
        if row["label"]=="uncertain":continue
        if i not in images:images[i]=decode_photo(r)
        features=line_features(mrc,images[i],a0,b0)
        if features is None:continue
        X.append(features);y.append(int(row["label"]=="confirmed"));groups.append(i)
    result=fit(X,y,groups);result["real_training"]=True;result["feature_source"]="MRC V6 extrair_imagem + strip features; supplied labels, split by reference ID";result["provenance"]={**provenance,"labels_sha256":hashlib.sha256(Path(a.labels).read_bytes()).hexdigest()};result["label_origin"]="provided_review_file_not_independently_verified"
    Path(a.out).write_text(json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False),encoding="utf8");print(json.dumps({k:v for k,v in result.items() if k!="model"}))
if __name__=="__main__":main()
