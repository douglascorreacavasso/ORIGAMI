"""Recalcula o certificado com SciPy; requer Node, NumPy e SciPy. Não instala nada."""
import subprocess, json, pathlib
import numpy as np
from scipy.optimize import linprog
root=pathlib.Path(__file__).resolve().parent.parent
code="""const c=require('./auditoria/v04_inspect.cjs'),K=require('./js/barco_camadas_v19');let a=K.prepare(c.RECEITAS_BASICAS.receitas.barquinho,c.dobraMotor);console.log(JSON.stringify({rows:a.rows,n:a.sheet.uv.length}));"""
x=json.loads(subprocess.check_output(['node','-e',code],cwd=root,text=True))
A=np.zeros((len(x['rows']),x['n']))
for i,r in enumerate(x['rows']):
    for j,a in r['coeff']: A[i,j]=a
r=linprog(np.zeros(len(A)),A_eq=np.vstack([A.T,np.ones(len(A))]),b_eq=np.r_[np.zeros(A.shape[1]),1],bounds=(0,None),method='highs')
if not r.success: raise SystemExit(r.message)
w=[[i,float(y)] for i,y in enumerate(r.x) if y>1e-10]
print(json.dumps({'witness':w,'residual_l1':float(np.abs(A.T@r.x).sum())},indent=2))
