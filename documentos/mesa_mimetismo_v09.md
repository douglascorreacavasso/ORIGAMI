# V09 — integridade geométrica estática
Plano diretor: [PLANO_DIRETOR_MIMETISMO.md](PLANO_DIRETOR_MIMETISMO.md).
Nova auditoria de triângulos 3D com varredura AABB, clipping coplanar e interseção por planos; contatos previstos por vértice/aresta compartilhados são permitidos, demais são reportados. Orçamento excedido é inconclusivo. Não é um certificador numérico exato nem verifica distância mínima, movimento, material ou fabricação.
Interface: Volume 3D > Ferramentas de superfície > Revisar malha 3D + espessura. Exporta a última auditoria como instantâneo JSON. STL bloqueado se superfície ou espessamento falhar/inconclusivo. OBJ/PDF e edição de rascunhos permanecem disponíveis. Não corrige automaticamente o acervo.
## Testes realizados
15 casos de referência; 1200 transformações rígidas/escala; 45 traçados e 180 combinações de largura/espessura, com o motor de relevo existente. Superfície: {"pass":180,"fail":0,"inconclusive":0,"error":0}. Espessamento: {"pass":66,"fail":114,"inconclusive":0,"error":0}. Falhas encontradas são dados de diagnóstico, não aprovações. Malhas de referência geradas sem aberturas manuais/conectores ou extensão traseira. Reproduzir com node tests/mesa_mimetismo_v09.test.cjs e node tests/mesa_mimetismo_v09_catalog.cjs.
Não houve execução DOM, auxiliar ou treinamento neural, nem teste de montagem. Mantida branch experimental.
