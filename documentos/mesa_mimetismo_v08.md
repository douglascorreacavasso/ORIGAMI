# Mesa de Mimetismo V08 — análise de fotografia

Continuação de V07 na mesma branch. Modo original continua padrão. Modo adaptativo opcional: normalização P05/P95 com ganho limitado, suavização 3×3 e limiar de gradiente adaptativo. Nenhuma alteração da imagem-fonte. Diagnóstico de contraste, pixels extremos, apoio do traçado e concordância das bordas. Previne resultado obsoleto de detecção ao trocar projeto, foto ou rotação. As sugestões continuam candidatas, nunca dobras verificadas.

## Resultados executados
45 fotografias JPEG reais decodificadas, 450 análises de borda (dois métodos por cinco condições), seis verificações sintéticas. O benchmark usa redimensionamento por vizinho mais próximo; a UI usa Canvas. Comparação com o traçado histórico, não com verdade de referência independente.

| Condição | Original F1 médio | Adaptativo F1 médio | Melhor/pior/igual |
|---|---:|---:|---:|
| original | 59.0% | 60.9% | 25/20/0 |
| dim | 60.3% | 61.3% | 27/18/0 |
| bright | 55.1% | 57.7% | 34/11/0 |
| lowContrast | 56.6% | 61.6% | 34/11/0 |
| noise | 42.3% | 60.4% | 44/1/0 |

Relatório: ../auditoria/mesa_mimetismo_v08.json. Evidências visuais: ../auditoria/mesa_mimetismo_v08_comparativos.html. Reproduzir: node tests/mesa_mimetismo_v08.test.cjs; benchmark em tests/mesa_mimetismo_v08_catalog.cjs com jpeg-js externo (licença própria; não incorporado ao aplicativo). Os exemplos incluem casos de piora; não há promoção automática do novo método nem alteração de aprovação histórica.

Não testado: interação DOM, Hough final, perspectiva multivista, colisão global, profundidade métrica. CIS/MRC/HIP/OTA/OCROTA/VOTRA não executados. Os resultados são registros de experiência, não treinamento neural nem autoaperfeiçoamento comprovado dos auxiliares. A publicação fica em PR experimental.
