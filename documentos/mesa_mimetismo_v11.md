# Mesa de Mimetismo V11 — marcos multivista
Fase 7 inicial do plano diretor. O motor recebe observações u/v de duas ou mais vistas ortográficas, ângulos, escala px/mm e centro declarados. Fixa X/Y da malha e resolve Z por mínimos quadrados. Recusa vistas quase paralelas, observações inconsistentes (máximo 3 px), Z fora de ±500 mm e entradas inválidas. Não infere calibração nem utiliza perspectiva.

## Uso
Volume 3D > Pré-volume estimado > Marcos multivista calibrados. Selecione nós ou gere modelo de todos. Preencha câmeras e coordenadas medidas, remova observações não medidas. Calcule prévia e confirme. Nós não aceitos permanecem iguais. A prévia é vinculada ao estado da geometria; aplicação via edit06 e histórico. O JSON mantém evidência histórica, não comprovação métrica. O token evita engano de versão, não é hash de segurança.

## Testes
9 cenários e 3000 reconstruções sintéticas: 1000 exatas, 1000 com ruído de até 0,6 px por coordenada e 1000 rejeições de outlier de 20 px. Erro médio Z com ruído: 0.089063869338683 mm; máximo: 0.28720559705326565 mm. Pressupõem câmera e X/Y corretos. Sem execução DOM ou fotografias reais calibradas.

## Experimento de correção localizada
Testadas 45 referências (220 mm/1,2 mm), mistura local de extrusão normal ajustada e axial apenas no verso dos vértices problemáticos em quatro proporções. Cinco reprovações geométricas recuperadas, nenhuma também dentro do gate de 25% de erro de projeção. Não promovida ao produto. A correção de espessamento uniforme permanece pendente.

## Limitações
Sem marcação automática nas fotos, calibração de perspectiva, validação física, execução de CIS/MRC/HIP/OTA/OCROTA/VOTRA ou treinamento neural. Preserve métodos e referências. Teste: node tests/mesa_mimetismo_v11.test.cjs.
