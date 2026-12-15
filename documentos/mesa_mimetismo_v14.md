# V14 — verificação recíproca e contexto multiescala
A V13 produziu 20 sugestões incorretas em 225 ocultações planas. V14 preserva a busca anterior e acrescenta a busca inversa em janela local ±12 px com retorno máximo 1 px na grade de análise, além da comparação de contexto 5×5 e 15×15 (correlação mínima 0,82). Três políticas explícitas: conservadora (padrão, ambas as verificações), equilibrada (retorno), V13 (somente ida). A confirmação humana permanece obrigatória. Observações aceitas guardam procedência, política, correlação, margem e contexto; isso não é treino de rede neural nem certificado de correspondência. Abstenção não comprova oclusão.
## Testes executados
6 casos específicos; 500 deslocamentos sintéticos: 500 corretos, 0 abstenções, 0 incorretos. 45 JPEGs, 900 casos replay V13 e 1350 casos com novos pontos/transformações das mesmas imagens. Cada caso avaliado em três políticas (6750 avaliações). Não são pares de câmeras independentes.
| conjunto | política | condição | correto | incorreto | abstenção |
|---|---|---|---:|---:|---:|
 | replay | baseline | shift | 160 | 0 | 65 | 
 | replay | baseline | dim | 138 | 1 | 86 | 
 | replay | baseline | noise | 129 | 1 | 95 | 
 | replay | baseline | occlusion | 0 | 20 | 205 | 
 | replay | reciprocal | shift | 142 | 0 | 83 | 
 | replay | reciprocal | dim | 122 | 0 | 103 | 
 | replay | reciprocal | noise | 110 | 0 | 115 | 
 | replay | reciprocal | occlusion | 0 | 1 | 224 | 
 | replay | context | shift | 103 | 0 | 122 | 
 | replay | context | dim | 82 | 0 | 143 | 
 | replay | context | noise | 80 | 0 | 145 | 
 | replay | context | occlusion | 0 | 0 | 225 | 
 | newSamples | baseline | shift | 121 | 0 | 104 | 
 | newSamples | baseline | dim | 112 | 0 | 113 | 
 | newSamples | baseline | noise | 105 | 1 | 119 | 
 | newSamples | baseline | occlusionTexture | 0 | 14 | 211 | 
 | newSamples | baseline | rotation | 80 | 15 | 130 | 
 | newSamples | baseline | scale | 104 | 8 | 113 | 
 | newSamples | reciprocal | shift | 104 | 0 | 121 | 
 | newSamples | reciprocal | dim | 96 | 0 | 129 | 
 | newSamples | reciprocal | noise | 87 | 0 | 138 | 
 | newSamples | reciprocal | occlusionTexture | 0 | 0 | 225 | 
 | newSamples | reciprocal | rotation | 54 | 7 | 164 | 
 | newSamples | reciprocal | scale | 87 | 0 | 138 | 
 | newSamples | context | shift | 83 | 0 | 142 | 
 | newSamples | context | dim | 67 | 0 | 158 | 
 | newSamples | context | noise | 65 | 0 | 160 | 
 | newSamples | context | occlusionTexture | 0 | 0 | 225 | 
 | newSamples | context | rotation | 30 | 0 | 195 | 
 | newSamples | context | scale | 58 | 0 | 167 | 
## Limitações
Não identifica automaticamente regiões ocultas nem anatomia, não implementa invariância completa a rotação e escala; correspondência fotométrica exige revisão. Limiares definidos experimentalmente usando replay V13; novos pontos nas mesmas fotos não constituem validação independente. Sem execução da interface, motores auxiliares ou treinamento.
