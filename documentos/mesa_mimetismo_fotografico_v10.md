# Mesa de Mimetismo Fotográfico V10

## Resultados efetivos V9
A execução 49618267187 concluiu os três jobs. Chromium Linux e Windows confirmaram 45 referências, 180 condições fotométricas, 45 malhas e zero erros de interface. O espessamento V9 recuperou as referências 05, 24 e 31, preservando 12, 17 e 32, totalizando 6 candidatos na espessura de 1,2 mm. Nenhum candidato adicional foi recuperado pela redução experimental. Restam 39 bloqueios: nove só com falha de projeção nas tentativas, 28 com falhas de projeção e falhas combinadas em tentativas diferentes, dois apenas com falha combinada. Não são 39 causas independentes comprovadas; o diagnóstico anterior é agregado por tentativa.

## V10: identificação localizada e solução por conjuntos ativos
A estratégia iterativa V9 pode não convergir dentro do limite mesmo quando as restrições admitem uma solução. V10 preserva V8/V9 e acrescenta enumeração de conjuntos de até três planos ativos em R³. Procura deslocamentos internos que satisfaçam simultaneamente 0,8–1,25 vezes a espessura nominal nas normais das faces, limitados a 4 vezes a espessura em comprimento. Revalida todas as normais originais, e não só o subconjunto usado no cálculo. Limite de 24 normais distintas por vértice; caso excedido é explicitamente indeterminado por orçamento. Se 4*|n1+n2| < 2*0,8 (vetores unitários), nenhuma solução respeita as duas projeções mínimas e a norma máxima. Ausência de candidato na enumeração numérica não prova inviabilidade geral; distinguir conflito matemático de falha numérica e limite de busca. A superfície externa permanece inalterada. As auditorias de geometria e a opção de redução explícita continuam obrigatórias.

## Interface e evidência
Botão V10 na etapa de exportação; relatório JSON com índice do vértice original da malha, faces incidentes, quantidade de normais, motivo e orçamento de busca. Índices começam em zero; vértices acrescentados na construção podem não corresponder a nós editáveis. O relatório não modifica a malha. STL V10 só quando candidato auditado e estado atual conferem. Os botões V7, V8 e V9 permanecem.

## Testes
1.037 verificações finais executadas no ambiente JS, com 180 cenários de duas normais, 100 de três normais, casos analíticos incompatíveis, limite de busca, diagnóstico e preservação de V9. Na primeira tentativa, a expectativa de viabilidade estava incorreta para ângulos muito próximos de 180°: o comprimento exigido ultrapassava o limite. Corrigiu-se a expectativa com dez casos explicitamente incompatíveis, sem mudar o algoritmo para fazê-lo passar. Bateria final sem falhas. Total das baterias V1–V10: 20.242 verificações (não casos independentes de fabricação).
Reprodução: node mesa_mimetismo/solid_v10.test.cjs.
Execução 49631025156 configurada para avaliar as 45 malhas, preservar candidatos V9, registrar diagnósticos locais e testar exportações em Chromium Windows/Linux. Resultado final não confirmado neste registro.

## Limites
Não é reconstrução automática de partes ocultas, espessura física medida nem certificação de fabricação. Permanecem sem validação visual individual, rótulos humanos para treino real, HIP inequivocamente localizado e instalador nativo homologado. As 45 referências, branch principal, pesos neurais e instaladores foram preservados.
