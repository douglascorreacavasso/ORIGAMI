import sys, pathlib, unittest
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from nerael_origami_v04 import massa_folha_g, material_por_gramatura, EngenheiroOrigamiV04

class TestFisicaV1(unittest.TestCase):
    def setUp(self):
        self.m = material_por_gramatura('copy_80')
        self.e = EngenheiroOrigamiV04([.1,.1,.1], .2, self.m)
    def test_massa(self):
        self.assertAlmostEqual(massa_folha_g(210,297,80),4.9896)
        for v in [float('nan'),float('inf'),0,-1]:
            with self.assertRaises(ValueError): massa_folha_g(210,297,v)
            with self.assertRaises(ValueError): material_por_gramatura('copy_80',v)
    def test_rigidez(self):
        m2=material_por_gramatura('copy_80',espessura=2*self.m.espessura,modulo=self.m.modulo_elastico)
        self.assertAlmostEqual(m2.rigidez_flexao/self.m.rigidez_flexao,8)
    def test_carga_vento(self):
        for v in [float('nan'),float('inf'),-1]:
            with self.assertRaises(ValueError): self.e.adicionar_carga(1,v)
            with self.assertRaises(ValueError): self.e.definir_vento(v)
        with self.assertRaises(ValueError): self.e.adicionar_carga(1.5,1)
        with self.assertRaises(ValueError): self.e.definir_vento(1,(1,2,3))
    def test_folga_plana(self):
        r=self.e.folga(np.zeros(2))
        self.assertFalse(r['contato'])
        self.assertAlmostEqual(r['folga_min_m'],.1)
    def test_dinamica_invalida(self):
        for v in [[float('nan'),0],[180,0],[0]]:
            with self.assertRaises(ValueError): self.e.evoluir_v04(v)
    def test_restaura_carga(self):
        self.e.adicionar_carga(1,.01)
        before=list(self.e.cargas)
        def falha(): raise RuntimeError('falha injetada')
        self.e.equilibrar_v04=falha
        with self.assertRaises(RuntimeError): self.e.capacidade_carga(1)
        self.assertEqual(self.e.cargas,before)
if __name__=='__main__': unittest.main()
