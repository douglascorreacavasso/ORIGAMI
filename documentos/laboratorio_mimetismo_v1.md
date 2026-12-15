# Laboratório de Mimetismo V1 — checkpoint PTSA (15/12/2026)

**Estado: candidato experimental, não homologado.** Alterações isoladas; não substituir a Mesa V06 nem o catálogo aprovado.

## Uso
Abra `laboratorio_mimetismo/index.html` da branch em navegador desktop. Exporte dois JSONs da Mesa V06, ou use arquivos com `vertices: [[x,y,z],...]` e `triangles: [[i,j,k],...]` (índices começando em zero). Outros módulos precisam fornecer essa representação triangular e declarar escala, origem e orientação. Não há conversão automática de OBJ/STL/FOLD, nem acesso ao banco do usuário. A comparação exige confirmação explícita do referencial comum.

O painel audita degeneração, faces repetidas por índices, incidência e orientação de arestas, componentes conectados por vértices, vértices não usados, limites espaciais e bordas abertas. Compara silhuetas por projeção ortográfica frontal, lateral, superior e diagonal usando caixa conjunta e IoU raster de 96 × 96; vistas vazias são inconclusivas. Exporta evidência JSON local com SHA-256 quando disponível no navegador. Nenhum dado do usuário é enviado. Bordas abertas podem ser desejadas no origami; duplicatas geométricas com índices distintos e auto-interseções não são detectadas. Não é auditoria de fabricação ou reconstrução fotográfica.

## Linha de base documental (não reexecutada)
- README do ORIGAMI e `documentos/mesa_mimetismo.md` descrevem Mesa V06.
- `auditoria/mesa_mimetismo_v06.json` reporta historicamente 45/45 referências com geração de malha e papel, sem aprovação visual. Não são resultados desta rodada.
- `mesa_mimetismo/index.html` blob 4efbb6cb79c5521eb1116fd1a8d440317cb2556b contém exportJSON com mesh.vertices e mesh.triangles. Essa interface foi adotada sem modificar a Mesa.
- Não foi localizada implementação anterior nos caminhos laboratorio_mimetismo/index.html, laboratorio/index.html e documentos/laboratorio_mimetismo.md (404); não se conclui que ela inexista em outros caminhos.

## Testes executados
15 verificações sintéticas do núcleo JS e 1.000 casos de estresse do auditor estrutural (tetraedro, semente 42, translação e escala). Zero falhas observadas. Registro: `auditoria/laboratorio_mimetismo_v1_sintetico.json`. Não são 1.000 ciclos PTSA completos, não são modelos reais, não são treinamento neural. Regressão global, navegador, Windows e montagem física pendentes. Nenhuma captura visual foi fabricada.

## Integrações obrigatórias — bloqueios
| Motor | Fonte consultada | Próximo teste real |
|---|---|---|
| CIS | CIS/README.md e INTERFACE.md | Executar análise de artefatos de imagens reais com saída e versão verificáveis; não presumir API de detecção de defeitos 3D. |
| MRC | MRC/README.md | Adaptar os motores de reconhecimento de padrões ao domínio geométrico com validação reservada; não confundir estudos de loteria com modelo treinado de malhas. |
| HIP | DOCUMENTA-O-BASE/INDICE-ATUALIZADO.md | O índice registra HIP como planejamento/identidade; identificar implementação e contrato executável antes de atribuir revisão ao motor. |
| OCROTA/OTA | OCROTA/README.md, OTA/README.md | Executar referências mono/estéreo reais; distinguir profundidade relativa de métrica calibrada. |
| VOTRA | README V0.4 | Executar vídeo/referências com modo e calibração apropriados; guardar manifesto verificável. |

A conexão GitHub permite leitura e commits, mas clone por shell falhou por DNS. Os motores e suas dependências/pesos não foram executados. Nenhum repositório auxiliar recebeu dados de treinamento: não há experiências geradas por execução deles nesta rodada. Não simular sua utilização nem publicar rótulos não comprovados.

## Fila de validação e aprendizado
1. Inventariar todos os modelos e versões por módulo com ID, commit e hash de referência; estabelecer baseline visual e física.
2. Importar pares reais, renderizar múltiplas vistas equivalentes e executar CIS, MRC, HIP e OCROTA/OTA com VOTRA. Registrar comandos, saída, versão, entradas e limitações.
3. Auditar interseções, proporções, alinhamento, dobradura e montagem; registrar erros e correções, inclusive tentativas rejeitadas. Manter referência oclusa como desconhecida.
4. Separar treino e validação por família de modelo para evitar vazamento; guardar apenas experiências autorizadas, rotuladas e vinculadas a evidências nos respectivos repositórios. Medir melhoria antes/depois e preservar checkpoints anteriores.
5. Executar regressão dos demais módulos, navegador e pacote desktop, revisão independente e portões PTSA. Só depois promover candidato e atualizar distribuição.

Sem merge automático, em conformidade com a estratégia PTSA. Reverter os commits candidatos ou descartar a branch mantém o produto principal intacto.
