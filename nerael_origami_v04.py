"""NERAEL Origami V03 — programa integrado para faixa articulada com painéis rígidos.

Unidades SI. Massa distribuída, inércia acoplada, flexão elástica concentrada
nos vincos, gravidade, dissipação, limites angulares, projeto inverso e FOLD.
Não é um solucionador de membrana FEM, contato 3D ou viscoelasticidade.
Parâmetros dos materiais de exemplo são hipotéticos: exigem calibração real.
"""
from __future__ import annotations
from dataclasses import dataclass, asdict
from typing import Sequence
import numpy as np
from scipy.optimize import minimize
from scipy.integrate import solve_ivp
from scipy.optimize import least_squares

# Núcleo V02 incorporado na mesma unidade executável (cinemática, inversão e FOLD).
@dataclass(frozen=True)
class Faixa:
    larguras: tuple[float, ...]
    altura: float = 1.0
    limite_graus: float = 175.0

    def __post_init__(self):
        if not self.larguras or not all(np.isfinite(self.larguras)) or min(self.larguras) <= 0:
            raise ValueError('Cada painel precisa de largura finita e positiva')
        if not np.isfinite(self.altura) or self.altura <= 0:
            raise ValueError('A altura precisa ser finita e positiva')
        if not 0 < self.limite_graus <= 180:
            raise ValueError('Limite angular inválido')

    @property
    def n_vincos(self) -> int:
        return len(self.larguras) - 1

    def coordenadas(self, angulos_graus: Sequence[float]) -> np.ndarray:
        a = np.asarray(angulos_graus, dtype=float)
        if a.shape != (self.n_vincos,) or not np.all(np.isfinite(a)):
            raise ValueError('Número de vincos ou ângulos inválidos')
        if np.any(np.abs(a) > self.limite_graus + 1e-8):
            raise ValueError('Ângulo além dos limites físicos declarados')
        # A orientação de um painel acumula todas as dobras precedentes.
        phi = np.concatenate(([0.0], np.cumsum(np.deg2rad(a))))
        xz = np.zeros((len(self.larguras) + 1, 2), dtype=float)
        for i, largura in enumerate(self.larguras):
            xz[i + 1] = xz[i] + largura * np.array([np.cos(phi[i]), -np.sin(phi[i])])
        vertices = np.zeros((len(xz) * 2, 3), dtype=float)
        vertices[0::2, 0] = xz[:, 0]
        vertices[1::2, 0] = xz[:, 0]
        vertices[1::2, 1] = self.altura
        vertices[0::2, 2] = xz[:, 1]
        vertices[1::2, 2] = xz[:, 1]
        return vertices

    def erros_geometricos(self, vertices: np.ndarray) -> dict:
        v = np.asarray(vertices, dtype=float)
        desvios = []
        areas = []
        for i, largura in enumerate(self.larguras):
            a,b,c,d = v[2*i],v[2*i+1],v[2*i+2],v[2*i+3]
            distancias = [np.linalg.norm(c-a),np.linalg.norm(d-b),np.linalg.norm(b-a),np.linalg.norm(d-c)]
            desvios.extend([abs(distancias[0]-largura),abs(distancias[1]-largura),abs(distancias[2]-self.altura),abs(distancias[3]-self.altura)])
            areas.append(np.linalg.norm(np.cross(b-a,c-a)))
        return {'erro_maximo_comprimento':float(max(desvios)),
                'erro_maximo_area':float(max(abs(area-self.altura*w) for area,w in zip(areas,self.larguras)))}

    def colisao_aproximada(self, vertices: np.ndarray, tolerancia: float = 1e-7) -> list[tuple[int,int]]:
        """Detecção 2D em corte XZ de segmentos não adjacentes. NÃO é autocontato 3D."""
        v = np.asarray(vertices)[0::2][:, [0,2]]
        def orient(a,b,c):
            u=b-a;w=c-a
            return float(u[0]*w[1]-u[1]*w[0])
        colisao=[]
        for i in range(len(self.larguras)):
            for j in range(i+2,len(self.larguras)):
                if abs(orient(v[i],v[i+1],v[j])) <= tolerancia and abs(orient(v[i],v[i+1],v[j+1]))<=tolerancia:
                    # Colinearidade: calcular a sobreposição dos intervalos de projeção.
                    eixo=int(np.argmax(abs(v[i+1]-v[i])))
                    lo=max(min(v[i,eixo],v[i+1,eixo]),min(v[j,eixo],v[j+1,eixo]))
                    hi=min(max(v[i,eixo],v[i+1,eixo]),max(v[j,eixo],v[j+1,eixo]))
                    if hi-lo>tolerancia: colisao.append((i,j))
                    continue
                ab=orient(v[i],v[i+1],v[j])*orient(v[i],v[i+1],v[j+1])
                cd=orient(v[j],v[j+1],v[i])*orient(v[j],v[j+1],v[i+1])
                if ab < -tolerancia and cd < -tolerancia: colisao.append((i,j))
        return colisao

    def exportar_fold(self, angulos_graus: Sequence[float], dobrado: bool = False) -> dict:
        a=np.asarray(angulos_graus,dtype=float)
        v=self.coordenadas(a)
        x=np.concatenate(([0.0], np.cumsum(self.larguras)))
        plano=np.zeros_like(v)
        plano[0::2,0]=x; plano[1::2,0]=x
        plano[1::2,1]=self.altura
        arestas=[]; marcadores=[]; angulos=[]
        for i in range(len(x)):
            arestas.append([2*i,2*i+1])
            if i==0 or i==len(x)-1:
                marcadores.append('B');angulos.append(None)
            else:
                valor=float(a[i-1]); marcadores.append('M' if valor>0 else 'V' if valor<0 else 'U');angulos.append(-valor)
        for i in range(len(self.larguras)):
            for pa,pb in [(2*i,2*(i+1)),(2*i+1,2*(i+1)+1)]:
                arestas.append([pa,pb]);marcadores.append('B');angulos.append(None)
        data={'file_spec':1.1,'file_creator':'NERAEL Origami V02 — extensão independente',
              'file_classes':['singleModel'], 'frame_classes':['foldedForm'] if dobrado else ['creasePattern'],
              'vertices_coords':v.tolist() if dobrado else plano[:,:2].tolist(),
              'edges_vertices':arestas,'edges_assignment':marcadores,
              'edges_foldAngle':angulos,
              'faces_vertices':[[2*i,2*(i+1),2*(i+1)+1,2*i+1] for i in range(len(self.larguras))],
              'metadata_nerael':{'angulos_definidos_graus':list(map(float,a)),
              'convecao':'ângulo interno positivo mapeado a M; FOLD edges_foldAngle = -ângulo interno; verificar importador original'}}
        return data

    def projetar_inversamente(self, alvos: dict[int,Sequence[float]],
                             tentativas: int = 8, sementes: int = 27,
                             limite_erro: float = 1e-5,
                             exigir_sem_colisao: bool = False) -> dict:
        if self.n_vincos < 1: raise ValueError('O projeto inverso requer ao menos um vinco')
        if not alvos:raise ValueError('Informe pelo menos um alvo XYZ')
        ids=np.array(sorted(alvos),dtype=int)
        if min(ids)<0 or max(ids)>=2*(len(self.larguras)+1):raise ValueError('Índice de vértice inválido')
        desejado=np.asarray([alvos[int(i)] for i in ids],dtype=float)
        if desejado.shape!=(len(ids),3) or not np.all(np.isfinite(desejado)):
            raise ValueError('Alvos inválidos; cada alvo precisa de XYZ finito')
        # Cota necessária: cada ponto está no máximo a soma das larguras da origem.
        for indice, target in zip(ids,desejado):
            if np.linalg.norm(target-np.array([0,self.altura if indice%2 else 0,0])) > sum(self.larguras[:indice//2])+1e-7:
                return {'status':'inviavel','motivo':'Alvo além do comprimento total da cadeia',
                        'erro_maximo':None,'angulos_graus':None,'tentativas':0}
        rng=np.random.default_rng(sementes)
        melhores=[]
        for j in range(tentativas):
            x0=np.zeros(self.n_vincos) if j==0 else rng.uniform(-120,120,self.n_vincos)
            def residuos(a):return (self.coordenadas(a)[ids]-desejado).ravel()
            r=least_squares(residuos,x0,bounds=(-self.limite_graus*np.ones(self.n_vincos),
                                               self.limite_graus*np.ones(self.n_vincos)),
                            xtol=1e-11,ftol=1e-11,gtol=1e-11,max_nfev=450)
            v=self.coordenadas(r.x)
            dif=np.linalg.norm(v[ids]-desejado,axis=1)
            impacto=self.colisao_aproximada(v)
            melhores.append((float(max(dif)),len(impacto),r.x.tolist(),impacto,int(r.nfev)))
        # A ausência de colisão pode ser requisito estrito; não alterar fisicamente um resultado inválido.
        melhores.sort(key=lambda x:(x[0]>limite_erro,x[1] if exigir_sem_colisao else 0,x[0]))
        erro, ncol, angulos, colisao, aval=melhores[0]
        valido=erro<=limite_erro and (not exigir_sem_colisao or not colisao)
        return {'status':'valido' if valido else 'nao_comprovado',
                'motivo':'Metas satisfeitas' if valido else 'Erro acima da tolerância ou colisão aproximada',
                'angulos_graus':angulos, 'erro_maximo':erro,'colisoes_aproximadas':colisao,
                'tentativas':tentativas,'avaliacoes_melhor_tentativa':aval,
                'geometria':self.erros_geometricos(self.coordenadas(angulos))}


@dataclass(frozen=True)
class Material:
    nome: str
    densidade: float       # kg/m³
    espessura: float       # m
    modulo_elastico: float # Pa
    poisson: float
    largura_vinco: float  # m; comprimento livre de dobra entre painéis
    dissipacao: float = 0.04 # relação adimensional na integração temporal
    deformacao_permanente: bool = False # sinaliza modelo físico ainda não suportado

    def __post_init__(self):
        for key in ('densidade','espessura','modulo_elastico','largura_vinco'):
            val=getattr(self,key)
            if not np.isfinite(val) or val<=0:raise ValueError(key+' deve ser positivo e finito')
        if not np.isfinite(self.poisson) or not -0.9 < self.poisson < 0.5:
            raise ValueError('Poisson deve representar material estável')
        if not 0<=self.dissipacao<=1:raise ValueError('Dissipação fora de [0,1]')
        if self.deformacao_permanente:
            raise NotImplementedError('Deformação permanente requer calibração; não simular como material puramente elástico')

    @property
    def massa_por_area(self):return self.densidade*self.espessura
    @property
    def rigidez_flexao(self):return self.modulo_elastico*self.espessura**3/(12*(1-self.poisson**2))
    def rigidez_vinco(self,comprimento):return self.rigidez_flexao*comprimento/self.largura_vinco

PAPEL_EXEMPLO=Material('papel hipotético',850,0.00015,2e9,0.30,0.002)
PET_EXEMPLO=Material('película PET hipotética',1380,0.00005,2.5e9,0.38,0.002)

class EngenheiroOrigami:
    """Uma capacidade executável: geometrias -> massa/inércia -> energia -> física -> projeto."""
    def __init__(self,larguras:Sequence[float],altura:float,material:Material,
                 angulos_reposo:Sequence[float]|None=None, gravidade:float=9.81,limite_graus:float=170.):
        self.faixa=Faixa(tuple(map(float,larguras)),float(altura),limite_graus)
        self.material=material
        self.n=self.faixa.n_vincos
        if self.n<1:raise ValueError('A faixa precisa ter pelo menos um vinco')
        self.reposo=np.zeros(self.n) if angulos_reposo is None else np.deg2rad(np.asarray(angulos_reposo,dtype=float))
        if self.reposo.shape!=(self.n,) or not np.all(np.isfinite(self.reposo)):raise ValueError('Repouso inválido')
        if np.any(abs(self.reposo)>np.deg2rad(limite_graus)):raise ValueError('Repouso além do limite')
        if not np.isfinite(gravidade) or gravidade<0:raise ValueError('Gravidade inválida')
        self.g=float(gravidade)
        self.massas=np.asarray(self.faixa.larguras)*self.faixa.altura*self.material.massa_por_area
        self.rigidezes=np.full(self.n,self.material.rigidez_vinco(self.faixa.altura))
        self.limite=np.deg2rad(limite_graus)

    def _pose(self,q):
        q=np.asarray(q,float)
        if q.shape!=(self.n,) or not np.all(np.isfinite(q)):raise ValueError('ângulos inválidos')
        phi=np.r_[0,np.cumsum(q)]
        extremidades=np.zeros((self.n+2,2))
        centros=np.zeros((self.n+1,2))
        jac=np.zeros((self.n+1,2,self.n))
        xz=np.zeros(2)
        deriv=np.zeros((2,self.n))
        for p,w in enumerate(self.faixa.larguras):
            theta=phi[p];v=np.array([np.cos(theta),-np.sin(theta)])
            dv=np.array([-np.sin(theta),-np.cos(theta)])
            centros[p]=xz+0.5*w*v
            jac[p]=deriv
            if p:
                jac[p,:,:p]+=0.5*w*dv[:,None]
            xz=xz+w*v
            if p:deriv[:,:p]+=w*dv[:,None]
            extremidades[p+1]=xz
        return centros,jac,phi

    def inercia(self,q):
        """M(q) da energia cinética dos centros e rotação de cada painel."""
        _,jac,phi=self._pose(q)
        M=np.zeros((self.n,self.n))
        for p,(m,w) in enumerate(zip(self.massas,self.faixa.larguras)):
            J=jac[p]
            M+=m*(J.T@J)
            if p:
                s=np.zeros(self.n);s[:p]=1.
                M+=(m*w*w/12)*np.outer(s,s)
        return M

    def energia(self,q):
        q=np.asarray(q,float)
        centros,_,_=self._pose(q)
        E_v=0.5*np.sum(self.rigidezes*(q-self.reposo)**2)
        E_g=self.g*np.dot(self.massas,centros[:,1])
        return {'elastica_J':float(E_v),'gravitacional_J':float(E_g),
                'potencial_total_J':float(E_v+E_g)}

    def gradiente_potencial(self,q):
        q=np.asarray(q,float)
        _,jac,_=self._pose(q)
        return self.rigidezes*(q-self.reposo)+self.g*np.einsum('p,pjn->n',self.massas,jac[:,1:2,:])

    def _limites(self):return [(-self.limite,self.limite)]*self.n

    def diagnosticar(self,q):
        q=np.asarray(q,float)
        if np.any(abs(q)>self.limite+1e-10):raise ValueError('Limite angular excedido')
        v=self.faixa.coordenadas(np.rad2deg(q))
        return {'material':asdict(self.material),'massa_total_kg':float(sum(self.massas)),
                'massa_por_area_kg_m2':self.material.massa_por_area,
                'rigidez_flexao_N_m':self.material.rigidez_flexao,
                'rigidezes_vinco_N_m_rad':self.rigidezes.tolist(),
                'erro_geometrico':self.faixa.erros_geometricos(v),
                'intersecoes_na_linha_media_XZ':self.faixa.colisao_aproximada(v),
                'energia':self.energia(q),
                'limites_do_modelo':['sem espessura geométrica de contato','sem viscoelasticidade',
                    'sem membrana deformável','sem contato 3D nem forças de contato']}

    def equilibrar(self,angulos_iniciais:Sequence[float]|None=None):
        q0=self.reposo.copy() if angulos_iniciais is None else np.deg2rad(np.asarray(angulos_iniciais,float))
        if q0.shape!=(self.n,):raise ValueError('Entrada inicial inválida')
        q0=np.clip(q0,-self.limite,self.limite)
        opt=minimize(lambda q:self.energia(q)['potencial_total_J'],q0,
                     jac=self.gradiente_potencial,method='L-BFGS-B',bounds=self._limites(),
                     options={'ftol':1e-14,'gtol':1e-12,'maxiter':2000,'maxls':40})
        q=opt.x
        return {'status':'convergente' if opt.success or np.linalg.norm(self.gradiente_potencial(q),np.inf)<1e-8 else 'nao_comprovado',
                'angulos_graus':np.rad2deg(q).tolist(),'gradiente_maximo_N_m':float(np.linalg.norm(self.gradiente_potencial(q),np.inf)),
                'energia':self.energia(q),'diagnostico':self.diagnosticar(q),'iteracoes':int(opt.nit)}

    def evoluir(self,q0:Sequence[float],tempo:float=1.,velocidade0:Sequence[float]|None=None,
               intervalos:int=100):
        """Dinâmica reduzida com massa acoplada; não inclui termos convectivos de Coriolis."""
        q0=np.deg2rad(np.asarray(q0,float))
        dq0=np.zeros(self.n) if velocidade0 is None else np.asarray(velocidade0,float)
        if q0.shape!=(self.n,) or dq0.shape!=(self.n,) or tempo<=0 or intervalos<2:raise ValueError('Entrada dinâmica inválida')
        # O termo de amortecimento é proporcional à raiz das escalas diagonalizadas.
        def rhs(t,y):
            q=y[:self.n];dq=y[self.n:]
            M=self.inercia(q)
            damp=self.material.dissipacao*2*np.sqrt(np.maximum(np.diag(M)*self.rigidezes,1e-28))
            ddq=np.linalg.solve(M,-self.gradiente_potencial(q)-damp*dq)
            return np.r_[dq,ddq]
        sol=solve_ivp(rhs,(0,tempo),np.r_[q0,dq0],rtol=3e-7,atol=1e-9,
                      t_eval=np.linspace(0,tempo,intervalos),max_step=0.002)
        if not sol.success:raise RuntimeError(sol.message)
        return {'tempos_s':sol.t.tolist(),'angulos_graus':np.rad2deg(sol.y[:self.n].T).tolist(),
                'velocidades_rad_s':sol.y[self.n:].T.tolist(),
                'observacao':'Dinâmica sem contato e sem termos convectivos; trajetórias que excedam limites são inválidas',
                'excedeu_limites':bool(np.any(np.abs(sol.y[:self.n])>self.limite+1e-8))}

    def criar_para_alvo(self,alvos:dict[int,Sequence[float]],sementes:int=8,
                       peso_fisico:float=0.02):
        """Projeto inverso multiobjetivo com física: alvos + equilíbrio + menor esforço.
        Peso físico regulariza em relação a escala de torques característica.
        Requer alvos de posição 3D de vértices do modelo reduzido.
        """
        if not alvos:raise ValueError('Alvos não informados')
        ids=np.asarray(sorted(alvos),int)
        xyz=np.asarray([alvos[int(i)] for i in ids],float)
        if xyz.shape!=(len(ids),3) or np.any(ids<0) or np.any(ids>=2*(self.n+2)) or not np.all(np.isfinite(xyz)):
            raise ValueError('Alvo XYZ inválido')
        if peso_fisico<0:raise ValueError('Peso inválido')
        rng=np.random.default_rng(199)
        torque_ref=float(np.max(self.rigidezes))
        def avaliar(q):
            v=self.faixa.coordenadas(np.rad2deg(q))
            err=np.linalg.norm(v[ids]-xyz,axis=1)
            # Penalização física explicita, sem vender como equilíbrio garantido
            E=self.energia(q)['potencial_total_J'];E0=self.energia(self.reposo)['potencial_total_J']
            return float(np.dot(err,err)+peso_fisico*(E-E0)**2/max(torque_ref**2,1e-20))
        melhor=None
        for k in range(sementes):
            x0=self.reposo if k==0 else rng.uniform(-self.limite,self.limite,self.n)
            opt=minimize(avaliar,x0,bounds=self._limites(),method='L-BFGS-B',
                         options={'ftol':1e-13,'maxiter':700})
            q=opt.x
            v=self.faixa.coordenadas(np.rad2deg(q))
            erro=float(np.max(np.linalg.norm(v[ids]-xyz,axis=1)))
            col=self.faixa.colisao_aproximada(v)
            item={'status':'valido_geometricamente' if erro<1e-5 and not col else 'nao_comprovado',
                  'angulos_graus':np.rad2deg(q).tolist(),'erro_maximo_m':erro,
                  'intersecoes_XZ':col,'funcao_objetivo':avaliar(q),'energia':self.energia(q),
                  'gradiente_fisico_max_N_m':float(np.max(np.abs(self.gradiente_potencial(q)))),
                  'observacao':'Projeto inverso não garante configuração de equilíbrio sem apoio/atuação'}
            if melhor is None or (len(col)>0,erro,item['funcao_objetivo']) < (len(melhor['intersecoes_XZ'])>0,melhor['erro_maximo_m'],melhor['funcao_objetivo']):melhor=item
        return melhor

    def exportar(self,angulos_graus):
        f=self.faixa.exportar_fold(angulos_graus)
        f['metadata_nerael']['material']=asdict(self.material)
        f['metadata_nerael']['unidades']='SI; ângulos em graus'
        return f


# =====================================================================================================================
# V04 — unificação feita pelo Claude em 30/10/2026 a pedido do Douglas. Parte de cima: V03 do Douglas, sem alteração.
# Daqui para baixo: o que veio do laboratório do GPT (perfis de gramatura, material por parte, vento e gravidade como
# cenário) reescrito em SI, mais dinâmica completa, carga com peso, folga por espessura, capacidade de carga, pop-up
# paralelo e lista de materiais modular. Parâmetros elásticos dos perfis são ESTIMADOS: exigem calibração com papel real.
# =====================================================================================================================
VERSAO_V04 = 'NERAEL_ORIGAMI_V04'
AR_KG_M3 = 1.225
# gramatura e espessura: perfis do laboratório do GPT. E (Pa) estimado por classe de papel, sem medição.
PERFIS_PAPEL = {'kami_70': (70, 0.000075, 2.5e9), 'copy_80': (80, 0.00010, 3.0e9), 'kraft_120': (120, 0.00016, 3.5e9),
                'cardstock_180': (180, 0.00023, 3.5e9), 'tissue_25': (25, 0.000035, 1.5e9)}


# BIBLIOTECA DE MATERIAIS (Douglas 30/10: "existe sim dado; procure e incremente"). Fontes em FONTES_MATERIAIS.md.
# camada: (nome, espessura µm, densidade kg/m³, E GPa). 'dado' diz de onde veio: publicado | derivado | estimado.
PAPEIS = {  # gramatura g/m², densidade aparente kg/m³, E_MD GPa (faixa publicada para papel e cartão: 2 a 20 GPa; MD ~ 2× CD)
    'seda_25': ('Papel de seda', 25, 700, 2.5, 'translúcido, liso'), 'kami_70': ('Kami (origami)', 70, 930, 5.0, 'liso, uma face colorida'),
    'sulfite_75': ('Sulfite 75', 75, 800, 6.0, 'liso fosco'), 'sulfite_90': ('Sulfite 90', 90, 800, 6.0, 'liso fosco'),
    'couche_150': ('Couchê 150', 150, 1100, 6.0, 'brilhante'), 'kraft_120': ('Kraft 120', 120, 750, 7.0, 'áspero'),
    'cartolina_180': ('Cartolina 180', 180, 780, 7.0, 'lisa fosca'), 'duplex_300': ('Cartão duplex 300', 300, 800, 7.0, 'uma face lisa, outra cinza'),
}
LAMINADOS = {  # nome, textura, dado, camadas de fora para dentro
    'salgadinho': ('Embalagem de salgadinho (BOPP / PE / BOPP metalizado)', 'brilhante por fora, prateada por dentro', 'derivado',
                   [('BOPP', 17.8, 900, 2.5), ('LDPE', 10, 920, 0.3), ('BOPP metalizado', 17.8, 900, 2.5)]),
    'stand_up': ('Sachê PET / alumínio / PE', 'rígido, som de papel', 'derivado',
                 [('PET', 12, 1400, 4.5), ('alumínio', 7, 2700, 69.0), ('LDPE', 60, 920, 0.3)]),
    'caixa_leite': ('Caixa de leite (longa vida)', 'lisa impressa, prata por dentro', 'derivado',
                    [('PE externo', 15, 920, 0.3), ('cartão', 340, 750, 6.0), ('PE de união', 20, 920, 0.3), ('alumínio', 6.35, 2700, 69.0), ('PE interno', 40, 920, 0.3)]),
}
PLASTICOS = {  # nome, espessura µm, densidade, E GPa, textura, dado
    'filme_pvc': ('Filme de PVC', 12, 1400, 3.4, 'grudento', 'publicado'), 'sacola_pead': ('Sacola PEAD', 20, 955, 1.0, 'crepitante', 'estimado'),
    'sacola_pebd': ('Saco PEBD', 50, 920, 0.3, 'macio', 'publicado'), 'bopp_30': ('Filme BOPP 30', 30, 900, 2.5, 'transparente', 'publicado'),
    'pet_100': ('Lâmina PET 100 (transparência)', 100, 1400, 4.5, 'lisa, rígida', 'publicado'), 'pet_garrafa': ('Parede de garrafa PET', 250, 1400, 4.5, 'lisa', 'derivado'),
    'pvc_300': ('Lâmina PVC 300', 300, 1400, 3.4, 'lisa', 'publicado'), 'aluminio_15': ('Papel-alumínio 15', 15, 2700, 69.0, 'metálica', 'estimado'),
}


def laminado(camadas, poisson: float = 0.30):
    """Teoria clássica de laminados: linha neutra pelo centroide de E·t; D = Σ Eᵢ/(1−ν²) (tᵢ³/12 + tᵢ·dᵢ²). Devolve t, g/m², D e E equivalente."""
    ts = [c[1] * 1e-6 for c in camadas]
    t = sum(ts)
    es = [c[3] * 1e9 for c in camadas]
    z, zc = 0.0, []
    for h in ts:
        zc.append(z + h / 2)
        z += h
    neutra = sum(e * h * c for e, h, c in zip(es, ts, zc)) / sum(e * h for e, h in zip(es, ts))
    D = sum(e / (1 - poisson ** 2) * (h ** 3 / 12 + h * (c - neutra) ** 2) for e, h, c in zip(es, ts, zc))
    return {'espessura_m': t, 'gramatura': sum(c[1] * c[2] / 1000 for c in camadas), 'rigidez_D_N_m': D,
            'E_equivalente_Pa': 12 * D * (1 - poisson ** 2) / t ** 3, 'linha_neutra_m': neutra}


def lista_materiais() -> list:
    out = []
    for k, (n, g, d, e, tx) in PAPEIS.items():
        out.append({'id': k, 'nome': n, 'grupo': 'Papel', 'gramatura': g, 'espessura_um': round(g / d * 1000, 1), 'E_GPa': e, 'textura': tx, 'dado': 'E estimado na faixa publicada'})
    for k, (n, um, d, e, tx, o) in PLASTICOS.items():
        out.append({'id': k, 'nome': n, 'grupo': 'Plástico e metal', 'gramatura': round(um * d / 1000, 1), 'espessura_um': um, 'E_GPa': e, 'textura': tx, 'dado': o})
    for k, (n, tx, o, cs) in LAMINADOS.items():
        la = laminado(cs)
        out.append({'id': k, 'nome': n, 'grupo': 'Embalagem em camadas', 'gramatura': round(la['gramatura'], 1), 'espessura_um': round(la['espessura_m'] * 1e6, 1),
                    'E_GPa': round(la['E_equivalente_Pa'] / 1e9, 2), 'textura': tx, 'dado': o, 'camadas': [c[0] for c in cs]})
    return out


def material_por_gramatura(perfil: str = 'copy_80', gramatura: float | None = None, espessura: float | None = None,
                           modulo: float | None = None, largura_vinco: float = 0.002, dissipacao: float = 0.04,
                           sentido: str = 'MD', umidade_extra_pct: float = 0.0) -> Material:
    """Gramatura g/m² + espessura m -> Material SI. densidade = (g/m²)/1000/espessura. sentido: MD (a favor da fibra) ou CD (contra, metade da
    rigidez em papel). umidade_extra_pct: papel perde ~10% de rigidez por 1% de umidade (regra prática)."""
    if gramatura is not None and (not np.isfinite(gramatura) or gramatura <= 0):
        raise ValueError('Gramatura inválida')
    if not np.isfinite(umidade_extra_pct) or umidade_extra_pct < 0:
        raise ValueError('Umidade extra inválida')
    papel = perfil in PAPEIS or perfil in PERFIS_PAPEL
    if perfil in PAPEIS or perfil in PLASTICOS or perfil in LAMINADOS:
        if perfil in PAPEIS:
            n, g, d, e, _ = PAPEIS[perfil]
            base = (n, float(gramatura or g), float(gramatura or g) / 1000 / d, e * 1e9)
        elif perfil in PLASTICOS:
            n, um, d, e, _, _ = PLASTICOS[perfil]
            base = (n, um * d / 1000, um * 1e-6, e * 1e9)
        else:
            la = laminado(LAMINADOS[perfil][3])
            base = (LAMINADOS[perfil][0], la['gramatura'], la['espessura_m'], la['E_equivalente_Pa'])
        n, g, t, e = base
    else:
        g, t, e = PERFIS_PAPEL[perfil]
        n = perfil
        g = g if gramatura is None else float(gramatura)
    t = t if espessura is None else float(espessura)
    e = e if modulo is None else float(modulo)
    if sentido not in ('MD', 'CD'):
        raise ValueError('Sentido: MD ou CD')
    if papel and modulo is None:
        e = e * (0.5 if sentido == 'CD' else 1.0) * max(0.1, 1 - 0.10 * max(0.0, umidade_extra_pct))
    if g <= 0 or t <= 0:
        raise ValueError('Gramatura e espessura precisam ser positivas')
    return Material(f'{n} ({g:g} g/m², {sentido})', g / 1000 / t, t, e, 0.30, largura_vinco, dissipacao)


def massa_folha_g(largura_mm: float, altura_mm: float, gramatura: float) -> float:
    if not np.isfinite([largura_mm, altura_mm, gramatura]).all() or min(largura_mm, altura_mm, gramatura) <= 0:
        raise ValueError('Medidas precisam ser positivas')
    return largura_mm / 1000 * altura_mm / 1000 * gramatura


class EngenheiroOrigamiV04(EngenheiroOrigami):
    """Faixa articulada com material POR PAINEL, cargas, vento em SI e dinâmica de Lagrange completa."""

    def __init__(self, larguras, altura, material, materiais_painel=None, angulos_reposo=None, gravidade=9.81, limite_graus=170.):
        super().__init__(larguras, altura, material, angulos_reposo, gravidade, limite_graus)
        mats = list(materiais_painel) if materiais_painel is not None else [material] * len(self.faixa.larguras)
        if len(mats) != len(self.faixa.larguras):
            raise ValueError('Um material por painel')
        self.materiais_painel = mats
        self.massas = np.array([w * self.faixa.altura * m.massa_por_area for w, m in zip(self.faixa.larguras, mats)])
        # vinco entre materiais diferentes: molas de flexão em série
        self.rigidezes = np.array([1.0 / (1.0 / mats[i].rigidez_vinco(self.faixa.altura) + 1.0 / mats[i + 1].rigidez_vinco(self.faixa.altura)) * 2.0
                                   for i in range(self.n)])
        self.cargas = []            # (painel, fração s ao longo do painel, massa kg)
        self.vento_ms = 0.0
        self.vento_dir = np.array([1.0, 0.0])
        self.cd = 1.2

    def adicionar_carga(self, painel: int, massa_kg: float, fracao: float = 0.5):
        if not isinstance(painel, (int, np.integer)) or not 0 <= painel <= self.n or not np.isfinite([massa_kg, fracao]).all() or massa_kg < 0 or not 0 <= fracao <= 1:
            raise ValueError('Carga inválida')
        self.cargas.append((int(painel), float(fracao), float(massa_kg)))
        return self

    def definir_vento(self, velocidade_ms: float, direcao_xz=(1.0, 0.0), cd: float = 1.2):
        d = np.asarray(direcao_xz, float)
        if d.shape != (2,) or not np.isfinite(d).all() or not np.isfinite([velocidade_ms, cd]).all() or velocidade_ms < 0 or cd < 0 or not np.isfinite(np.linalg.norm(d)) or np.linalg.norm(d) == 0:
            raise ValueError('Vento inválido')
        self.vento_ms, self.vento_dir, self.cd = float(velocidade_ms), d / np.linalg.norm(d), float(cd)
        return self

    def _ponto(self, q, painel, s):
        """Posição XZ e jacobiano de um ponto do painel."""
        centros, jac, phi = self._pose(q)
        w = self.faixa.larguras[painel]
        th = phi[painel]
        v, dv = np.array([np.cos(th), -np.sin(th)]), np.array([-np.sin(th), -np.cos(th)])
        J = jac[painel].copy()
        if painel:
            J[:, :painel] += (s - 0.5) * w * dv[:, None]
        return centros[painel] + (s - 0.5) * w * v, J

    def energia(self, q):
        e = super().energia(q)
        e_c = float(sum(m * self.g * self._ponto(np.asarray(q, float), p, s)[0][1] for p, s, m in self.cargas))
        e['carga_J'] = e_c
        e['potencial_total_J'] = float(e['potencial_total_J'] + e_c)
        return e

    def gradiente_potencial(self, q):
        q = np.asarray(q, float)
        g = super().gradiente_potencial(q)
        for p, s, m in self.cargas:
            g = g + m * self.g * self._ponto(q, p, s)[1][1]
        return g

    def forca_vento(self, q):
        """Pressão dinâmica ½ρv²·Cd·A·|n·d| em cada painel, generalizada por Jᵀ. Quase-estática: sem fluido."""
        Q = np.zeros(self.n)
        if self.vento_ms == 0:
            return Q
        _, jac, phi = self._pose(np.asarray(q, float))
        for p, w in enumerate(self.faixa.larguras):
            n = np.array([np.sin(phi[p]), np.cos(phi[p])])
            f = 0.5 * AR_KG_M3 * self.vento_ms ** 2 * self.cd * w * self.faixa.altura * abs(np.dot(n, self.vento_dir)) * self.vento_dir
            Q += jac[p].T @ f
        return Q

    def residuo(self, q):
        return self.gradiente_potencial(q) - self.forca_vento(q)

    def equilibrar_v04(self, angulos_iniciais=None):
        """Equilíbrio com forças não conservativas: raiz do resíduo, partindo do mínimo de energia."""
        base = self.equilibrar(angulos_iniciais)
        q0 = np.deg2rad(base['angulos_graus'])
        lim = self.limite
        r = least_squares(self.residuo, np.clip(q0, -lim + 1e-9, lim - 1e-9), bounds=(-lim, lim), xtol=1e-12, ftol=1e-12, gtol=1e-12, max_nfev=400)
        q = r.x
        h = 1e-6
        K = np.array([(self.residuo(q + h * e) - self.residuo(q - h * e)) / (2 * h) for e in np.eye(self.n)]).T
        estavel = bool(np.all(np.linalg.eigvalsh(0.5 * (K + K.T)) > 0))
        no_limite = bool(np.any(np.abs(q) >= lim - 1e-4))
        res_max = float(np.max(np.abs(self.residuo(q))))
        folga = self.folga(q)
        return {'status': 'convergente' if res_max < 1e-6 * max(1.0, float(np.max(self.rigidezes))) and not no_limite and estavel and not folga['contato'] else 'nao_comprovado',
                'angulos_graus': np.rad2deg(q).tolist(), 'residuo_max_N_m': res_max, 'estavel': estavel, 'no_limite_angular': no_limite,
                'energia': self.energia(q), 'folga': folga, 'ponta_xz_m': self.faixa.coordenadas(np.rad2deg(q))[-2][[0, 2]].tolist()}

    def folga(self, q):
        """Distância mínima real entre painéis não adjacentes no corte XZ (exato para esta faixa prismática), contra a espessura."""
        v = self.faixa.coordenadas(np.rad2deg(np.asarray(q, float)))[0::2][:, [0, 2]]

        def dist_ps(p, a, b):
            ab = b - a
            t = np.clip(np.dot(p - a, ab) / max(np.dot(ab, ab), 1e-30), 0, 1)
            return float(np.linalg.norm(p - (a + t * ab)))
        menor, par = float('inf'), None
        contatos = []
        cruzamentos = set(self.faixa.colisao_aproximada(self.faixa.coordenadas(np.rad2deg(q))))
        for i in range(len(v) - 1):
            for j in range(i + 2, len(v) - 1):
                d = min(dist_ps(v[i], v[j], v[j + 1]), dist_ps(v[i + 1], v[j], v[j + 1]), dist_ps(v[j], v[i], v[i + 1]), dist_ps(v[j + 1], v[i], v[i + 1]))
                if (i, j) in cruzamentos:
                    d = 0.0
                esp_par = (self.materiais_painel[i].espessura + self.materiais_painel[j].espessura) / 2
                if d < esp_par:
                    contatos.append((i, j))
                if d < menor:
                    menor, par = d, (i, j)
        return {'folga_min_m': None if par is None else menor, 'par': par, 'contato': bool(contatos), 'pares_contato': contatos}

    def capacidade_carga(self, painel: int, fracao: float = 1.0, deflexao_max_m: float = 0.01, massa_max_kg: float = 5.0):
        """Maior massa cuja deflexão da ponta do ponto carregado fica dentro do limite, por bisseção. É modelo, não ensaio."""
        if not isinstance(painel, (int, np.integer)) or not 0 <= painel <= self.n or not np.isfinite([fracao, deflexao_max_m, massa_max_kg]).all() or not 0 <= fracao <= 1 or deflexao_max_m <= 0 or massa_max_kg <= 0:
            raise ValueError('Limites de carga inválidos')
        base = list(self.cargas)

        def deflexao(m):
            self.cargas = base + [(painel, fracao, m)]
            try:
                r = self.equilibrar_v04()
                q = np.deg2rad(r['angulos_graus'])
                z0 = self._ponto(self.reposo, painel, fracao)[0]
                return float(np.linalg.norm(self._ponto(q, painel, fracao)[0] - z0)), r['status'] != 'convergente'
            finally:
                self.cargas = base
        d0, ruim0 = deflexao(0.0)
        if d0 > deflexao_max_m or ruim0:
            return {'massa_max_kg': 0.0, 'observacao': 'Estado sem carga adicional não comprovado'}
        lo, hi = 0.0, massa_max_kg
        d, ruim = deflexao(hi)
        if d <= deflexao_max_m and not ruim:
            return {'massa_max_kg': hi, 'observacao': 'limite da busca atingido'}
        for _ in range(40):
            mid = 0.5 * (lo + hi)
            d, ruim = deflexao(mid)
            if d > deflexao_max_m or ruim:
                hi = mid
            else:
                lo = mid
        return {'massa_max_kg': lo, 'deflexao_max_m': deflexao_max_m, 'observacao': 'modelo reduzido; material estimado; validar com ensaio físico'}

    def _C(self, q, dq):
        """Termos de Coriolis/centrífugos: Cᵢ = Σⱼₖ(∂Mᵢⱼ/∂qₖ − ½∂Mⱼₖ/∂qᵢ) q̇ⱼq̇ₖ. A V03 os deixava de fora."""
        h = 1e-6
        dM = np.array([(self.inercia(q + h * e) - self.inercia(q - h * e)) / (2 * h) for e in np.eye(self.n)])   # [k,i,j]
        return np.einsum('kij,j,k->i', dM, dq, dq) - 0.5 * np.einsum('ijk,j,k->i', dM, dq, dq)

    def evoluir_v04(self, q0, tempo=1.0, velocidade0=None, intervalos=100, max_step=0.002):
        q0 = np.deg2rad(np.asarray(q0, float))
        dq0 = np.zeros(self.n) if velocidade0 is None else np.asarray(velocidade0, float)
        if q0.shape != (self.n,) or dq0.shape != (self.n,) or not np.isfinite(q0).all() or not np.isfinite(dq0).all() or np.any(abs(q0) > self.limite) or not np.isfinite([tempo,max_step]).all() or tempo <= 0 or max_step <= 0 or not isinstance(intervalos, (int, np.integer)) or intervalos < 2:
            raise ValueError('Entrada dinâmica inválida')

        def rhs(t, y):
            q, dq = y[:self.n], y[self.n:]
            M = self.inercia(q)
            damp = np.mean([m.dissipacao for m in self.materiais_painel]) * 2 * np.sqrt(np.maximum(np.diag(M) * self.rigidezes, 1e-28))
            return np.r_[dq, np.linalg.solve(M, -self.gradiente_potencial(q) + self.forca_vento(q) - damp * dq - self._C(q, dq))]
        sol = solve_ivp(rhs, (0, tempo), np.r_[q0, dq0], rtol=1e-8, atol=1e-10, t_eval=np.linspace(0, tempo, intervalos), max_step=max_step)
        if not sol.success:
            raise RuntimeError(sol.message)
        ens = [self.energia(y[:self.n])['potencial_total_J'] + 0.5 * y[self.n:] @ self.inercia(y[:self.n]) @ y[self.n:] for y in sol.y.T]
        return {'tempos_s': sol.t.tolist(), 'angulos_graus': np.rad2deg(sol.y[:self.n].T).tolist(), 'energia_total_J': ens,
                'excedeu_limites': bool(np.any(np.abs(sol.y[:self.n]) > self.limite + 1e-8))}

    def exportar(self, angulos_graus):
        f = super().exportar(angulos_graus)
        f['metadata_nerael'].update(versao=VERSAO_V04, materiais_painel=[m.nome for m in self.materiais_painel],
                                    cargas=self.cargas, vento_ms=self.vento_ms)
        return f


def popup_paralelo(altura_mm: float, profundidade_mm: float, largura_mm: float, pagina_mm: float, abertura_graus: float = 90.0) -> dict:
    """Mecanismo paralelo: o paralelogramo mantém o topo paralelo à base. altura = trecho na parede, profundidade = trecho no chão.
    Fecha plano sem sair da página se altura e profundidade couberem nela."""
    if min(altura_mm, profundidade_mm, largura_mm, pagina_mm) <= 0 or not 0 <= abertura_graus <= 180:
        raise ValueError('Medidas inválidas')
    th = np.deg2rad(abertura_graus)
    a = np.array([profundidade_mm, 0.0])                                # ponto da caixa no chão
    b = altura_mm * np.array([np.cos(th), np.sin(th)])                  # ponto da caixa na parede
    topo = a + b                                                        # 4º vértice do paralelogramo
    cabe = altura_mm + profundidade_mm <= pagina_mm       # ao fechar, parede e chão se somam: é o alcance real da peça
    return {'viavel': bool(cabe), 'motivo': 'fecha plano dentro da página' if cabe else 'ao fechar, altura + profundidade passam da página',
            'cortes_mm': {'comprimento_parede': altura_mm, 'comprimento_chao': profundidade_mm, 'largura': largura_mm},
            'vincos_mm': {'topo_na_parede': altura_mm, 'frente_no_chao': profundidade_mm},
            'topo_xy_mm': topo.tolist(), 'frente_mm': altura_mm, 'teto_mm': profundidade_mm,
            'altura_atingida_mm': float(topo[1])}


def popup_pagina(mecanismos: Sequence[dict], largura_pagina_mm: float, pagina_mm: float) -> dict:
    """Vários mecanismos na mesma dobra: [{'nome','x_mm','largura_mm','altura_mm','profundidade_mm'}]; confere sobreposição."""
    ordem = sorted(mecanismos, key=lambda m: m['x_mm'])
    problemas = []
    for a, b in zip(ordem, ordem[1:]):
        if a['x_mm'] + a['largura_mm'] > b['x_mm']:
            problemas.append(f"{a['nome']} sobrepõe {b['nome']}")
    for m in ordem:
        if m['x_mm'] < 0 or m['x_mm'] + m['largura_mm'] > largura_pagina_mm:
            problemas.append(f"{m['nome']} sai da largura da página")
        if not popup_paralelo(m['altura_mm'], m['profundidade_mm'], m['largura_mm'], pagina_mm)['viavel']:
            problemas.append(f"{m['nome']} não fecha dentro da página")
    return {'viavel': not problemas, 'problemas': problemas, 'mecanismos': len(ordem)}


def popup_cadeia(pecas: Sequence[dict], pagina_mm: float, largura_pagina_mm: float, passo_graus: float = 15.0) -> dict:
    """Peças ligadas umas às outras, em corte lateral. Cada peça: {'nome','x','w','h','d','liga','sobre','extra'}.
    liga: 'pagina' (lombada), 'teto' (teto da peça 'sobre' e parede), 'frente' (degrau: frente da peça 'sobre' e o chão), 'colada' (plana, sem mecanismo; 'v' = altura na frente).
    extra = quanto a forma recortada sobe além da altura. Devolve o alcance fechado, o aberto a 180 graus e as peças que se atravessam."""
    def quadro(i, th, memo):
        if i in memo:
            return memo[i]
        p = pecas[i]
        W = np.array([np.cos(th), np.sin(th)])
        liga = p.get('liga', 'pagina')
        if liga == 'pagina' or p.get('sobre') is None:
            tras, pe = np.zeros(2), np.array([p['d'], 0.0])
        else:
            qt, qp = quadro(p['sobre'], th, memo)
            q = pecas[p['sobre']]
            if liga == 'teto':
                tras = qt + q['h'] * W
                pe = tras + np.array([p['d'], 0.0])
            elif liga == 'frente':
                tras, pe = qp, qp + np.array([p['d'], 0.0])
            else:
                pe = qp + p.get('v', 0.0) * W
                tras = pe
        memo[i] = (tras, pe)
        return memo[i]

    def corte(i, th, memo):
        tras, pe = quadro(i, th, memo)
        p = pecas[i]
        W = np.array([np.cos(th), np.sin(th)])
        topo = pe + (p['h'] + p.get('extra', 0.0)) * W
        if p.get('liga') == 'colada':
            return [(pe, topo)]
        fim = pe + p['h'] * W
        return [(tras + p['h'] * W, fim), (fim, pe), (fim, topo)]

    def cruza(a, b, c, d):
        giro = lambda u, v: u[0] * v[1] - u[1] * v[0]
        r, s_ = b - a, d - c
        den = giro(r, s_)
        if abs(den) < 1e-9:
            return False
        t, u = giro(c - a, s_) / den, giro(c - a, r) / den
        return 1e-6 < t < 1 - 1e-6 and 1e-6 < u < 1 - 1e-6

    def parentes(i, j):
        for a, b in ((i, j), (j, i)):
            k = pecas[a].get('sobre')
            while k is not None:
                if k == b:
                    return True
                k = pecas[k].get('sobre')
        return False

    res, problemas, colisoes = [], [], []
    for i, p in enumerate(pecas):
        m0, m180 = {}, {}
        W0, W180 = np.array([1.0, 0.0]), np.array([-1.0, 0.0])
        alto = p['h'] + p.get('extra', 0.0)
        fechado = float((quadro(i, 0.0, m0)[1] + alto * W0)[0])
        aberto = float(-(quadro(i, np.pi, m180)[1] + alto * W180)[0])
        res.append({'nome': p['nome'], 'alcance_fechado_mm': fechado, 'alcance_180_mm': aberto})
        if fechado > pagina_mm + .01 or aberto > pagina_mm + .01:
            problemas.append(f"{p['nome']} sai do livro ao fechar ou abrir")
        if p['x'] < 0 or p['x'] + p['w'] > largura_pagina_mm:
            problemas.append(f"{p['nome']} sai pela lateral")
        q = pecas[p['sobre']] if p.get('sobre') is not None else None
        if q is not None and p.get('liga') == 'frente' and p['h'] > q['h']:
            problemas.append(f"{p['nome']} é mais alta que a frente onde está ligada")
        if q is not None and p.get('liga') == 'teto' and p['d'] > q['d']:
            problemas.append(f"{p['nome']} é mais funda que o teto que a sustenta")
    for i in range(len(pecas)):
        for j in range(i + 1, len(pecas)):
            a, b = pecas[i], pecas[j]
            if 'colada' in (a.get('liga'), b.get('liga')) or parentes(i, j) or min(a['x'] + a['w'], b['x'] + b['w']) - max(a['x'], b['x']) <= .5:
                continue
            for g in np.arange(passo_graus, 180, passo_graus):
                th = float(np.deg2rad(g))
                memo = {}
                if any(cruza(*u, *v) for u in corte(i, th, memo) for v in corte(j, th, memo)):
                    colisoes.append({'a': a['nome'], 'b': b['nome'], 'abertura_graus': float(g)})
                    break
    return {'viavel': not problemas and not colisoes, 'pecas': res, 'problemas': problemas, 'colisoes': colisoes,
            'observacao': 'Cálculo geométrico em corte lateral, com papel de espessura zero.'}


def vao_livre_mm(perfil: str, limite_flecha: float = 0.05, sentido: str = 'MD') -> float:
    """Maior vão que a folha sustenta sem curvar demais sob o próprio peso. Viga engastada: flecha = q·L⁴/(8·D), com flecha/L = limite."""
    m = material_por_gramatura(perfil, sentido=sentido)
    q = m.massa_por_area * 9.81
    return float((8 * m.rigidez_flexao * limite_flecha / q) ** (1 / 3) * 1000)


def popup_guia(mecanismos: Sequence[dict], perfil: str = 'cartolina_180', pagina_mm: float = 150.0, largura_pagina_mm: float = 200.0, aba_mm: float = 10.0) -> dict:
    """Passo a passo de recortar e colar, com medidas. Cada mecanismo é uma tira: frente = altura, teto = profundidade, duas abas de cola."""
    nome = 'Base'
    passos, avisos = [], []
    verif = popup_pagina(mecanismos, largura_pagina_mm, pagina_mm)
    vao = vao_livre_mm(perfil)
    vao_cd = vao_livre_mm(perfil, sentido='CD')
    mat = material_por_gramatura(perfil)
    passos.append({'tipo': 'base', 'texto': f'Passo 1. Recorte a base com {largura_pagina_mm:g} × {2 * pagina_mm:g} mm e vinque ao meio: a dobra é a lombada do livro.'})
    n = 2
    for i, m in enumerate(sorted(mecanismos, key=lambda x: x['x_mm'])):
        nome = m.get('nome') or f'Peça {i + 1}'
        h, d, w, x = m['altura_mm'], m['profundidade_mm'], m['largura_mm'], m['x_mm']
        total = h + d + 2 * aba_mm
        passos.append({'tipo': 'recortar', 'peca': nome, 'texto': f'Passo {n}. Recorte a {nome}: tira de {w:g} × {total:g} mm.', 'tira_mm': [w, total]})
        n += 1
        passos.append({'tipo': 'vincar', 'peca': nome, 'texto': f'Passo {n}. Vinque a {nome} em {aba_mm:g} mm (aba), {aba_mm + h:g} mm (quina) e {aba_mm + h + d:g} mm (aba). A frente fica com {h:g} mm e o teto com {d:g} mm.',
                       'vincos_mm': [aba_mm, aba_mm + h, aba_mm + h + d]})
        n += 1
        passos.append({'tipo': 'colar', 'peca': nome, 'texto': f'Passo {n}. Cole a aba da frente no chão da base, a {d:g} mm da lombada, começando a {x:g} mm da borda esquerda.'})
        n += 1
        passos.append({'tipo': 'colar', 'peca': nome, 'texto': f'Passo {n}. Cole a aba do teto na parede da base, a {h:g} mm da lombada, alinhada com a mesma borda. Espere secar com o livro aberto a 90°.'})
        n += 1
        if h > vao or d > vao:
            avisos.append(f'{nome}: {max(h, d):g} mm é maior que o vão seguro deste papel ({vao:.0f} mm). Vai ceder. Use papel mais grosso ou diminua a peça.')
        elif max(h, d) > vao_cd:
            avisos.append(f'{nome}: só fica firme com a fibra a favor. Contra a fibra o vão seguro cai para {vao_cd:.0f} mm.')
    passos.append({'tipo': 'testar', 'texto': f'Passo {n}. Feche e abra devagar: tudo tem de deitar sem amassar. Se algo travar, confira as medidas da frente e do teto.'})
    return {'viavel': verif['viavel'] and not any('Vai ceder' in a for a in avisos), 'problemas': verif['problemas'], 'avisos': avisos, 'passos': passos,
            'material': mat.nome, 'vao_seguro_mm': round(vao, 1), 'vao_seguro_contra_fibra_mm': round(vao_cd, 1),
            'aviso_calculo': 'Vão calculado com módulo estimado: é orientação, confirme num teste com o seu papel.'}


def modular_bom(faces: int, arestas: int, vertices: int, regra: str, lado_folha_mm: float, gramatura: float) -> dict:
    """Lista de materiais de um poliedro modular. Regra declarada pelo usuário: 'por_aresta' ou 'por_face'.
    Confere Euler (V−A+F=2) antes de contar. Dobra e encaixe de cada módulo não são simulados aqui."""
    if vertices - arestas + faces != 2:
        return {'viavel': False, 'motivo': 'não é poliedro convexo simples: V−A+F≠2'}
    n = {'por_aresta': arestas, 'por_face': faces}[regra]
    m = massa_folha_g(lado_folha_mm, lado_folha_mm, gramatura)
    return {'viavel': True, 'modulos': n, 'folhas': n, 'massa_total_g': round(n * m, 3), 'area_papel_m2': round(n * (lado_folha_mm / 1000) ** 2, 6)}


def executar(comando: dict) -> dict:
    """Porta única para o Nerael: {'op': ..., parâmetros}. Toda saída declara a versão e os limites."""
    op = comando.get('op')
    p = {k: v for k, v in comando.items() if k != 'op'}
    tabela = {'massa_folha': lambda: {'massa_g': massa_folha_g(**p)}, 'popup': lambda: popup_paralelo(**p), 'popup_pagina': lambda: popup_pagina(**p),
              'modular': lambda: modular_bom(**p), 'popup_guia': lambda: popup_guia(**p), 'popup_cadeia': lambda: popup_cadeia(**p)}

    def montar():
        mats = None
        if p.get('perfis_painel'):
            mats = [material_por_gramatura(x) for x in p['perfis_painel']]
        e = EngenheiroOrigamiV04(p['larguras_m'], p['altura_m'],
                                 material_por_gramatura(p.get('perfil', 'copy_80'), p.get('gramatura'), sentido=p.get('sentido', 'MD'),
                                                        umidade_extra_pct=float(p.get('umidade_extra_pct', 0))), mats, p.get('reposo_graus'))
        for c in p.get('cargas', ()):
            e.adicionar_carga(*c)
        if p.get('vento_ms'):
            e.definir_vento(p['vento_ms'], p.get('vento_dir', (1.0, 0.0)))
        return e

    def pontos(e, graus):
        return e.faixa.coordenadas(graus)[0::2][:, [0, 2]].tolist()
    if op == 'materiais':
        return {'materiais': lista_materiais(), 'versao': VERSAO_V04}
    if op == 'simular':
        e = montar()
        r = e.equilibrar_v04()
        r['pontos_xz_m'] = pontos(e, r['angulos_graus'])
        r['massa_total_g'] = float(e.massas.sum() * 1000)
        r['fold'] = e.exportar(r['angulos_graus'])
    elif op == 'impacto':
        e = EngenheiroOrigamiV04(p['larguras_m'], p['altura_m'], material_por_gramatura(p.get('perfil', 'copy_80')))
        m, h = float(p['massa_kg']), float(p['altura_queda_m'])
        if not np.isfinite([m,h]).all() or m <= 0 or h < 0:
            raise ValueError('Massa de impacto positiva e altura não negativa são necessárias')
        e.adicionar_carga(e.n, 0.001, 1.0)
        q = np.deg2rad(e.equilibrar_v04()['angulos_graus'])
        k = 0.001 * e.g / max(float(np.linalg.norm(e._ponto(q, e.n, 1.0)[0] - e._ponto(e.reposo, e.n, 1.0)[0])), 1e-6)     # rigidez medida na própria estrutura
        delta = float(np.sqrt(2 * m * e.g * h / k))
        limite = 0.5 * sum(e.faixa.larguras)
        colapsa = delta > limite
        delta = min(delta, limite)
        energia = m * e.g * h
        F = 2 * energia / limite if colapsa else k * delta
        T = 2 * limite / max(float(np.sqrt(2 * e.g * h)), 1e-6) if colapsa else float(np.pi * np.sqrt(m / k))
        r = {'forca_pico_N': F, 'deformacao_m': delta, 'duracao_s': T, 'rigidez_N_m': k, 'curva': [[T * i / 40, F * float(np.sin(np.pi * i / 40))] for i in range(41)],
             'colapsa': colapsa, 'observacao': ('A estrutura não segura esse choque: passa do limite do modelo (' + f'{limite * 1000:.0f}' + ' mm); os números são só o teto.') if colapsa else 'Choque modelado como mola linear na ponta; não prevê amassar nem rasgar.'}
    elif op == 'capacidade':
        e = montar()
        r = e.capacidade_carga(int(p.get('painel', e.n)), float(p.get('fracao', 1.0)), float(p.get('deflexao_max_m', 0.01)))
    elif op == 'dinamica':
        e = montar()
        d = e.evoluir_v04(p['angulos_iniciais'], float(p.get('tempo', 1.0)), intervalos=int(p.get('intervalos', 60)), max_step=float(p.get('max_step', 0.002)))
        r = {'tempos_s': d['tempos_s'], 'quadros_xz_m': [pontos(e, a) for a in d['angulos_graus']], 'energia_total_J': d['energia_total_J'],
             'excedeu_limites': d['excedeu_limites']}
    elif op == 'projeto_inverso':
        e = EngenheiroOrigamiV04(p['larguras_m'], p['altura_m'], material_por_gramatura(p.get('perfil', 'copy_80')), gravidade=0)
        x, z = p['alvo_ponta_xz_m']
        i = 2 * (e.n + 1)
        r = e.criar_para_alvo({i: [float(x), 0.0, float(z)], i + 1: [float(x), float(p['altura_m']), float(z)]}, peso_fisico=0)
        r['pontos_xz_m'] = pontos(e, r['angulos_graus'])
        r['fold'] = e.exportar(r['angulos_graus'])
    elif op in tabela:
        r = tabela[op]()
    else:
        raise ValueError(f'Operação desconhecida: {op}')
    r['versao'] = VERSAO_V04
    r['limites'] = 'faixa articulada; papel estimado sem calibração; sem membrana, plasticidade nem contato com forças'
    return r
