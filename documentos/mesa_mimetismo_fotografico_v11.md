# Mesa de Mimetismo Fotográfico V11

## V10 confirmada
A execução 49631025156 terminou com sucesso nos três jobs. Chromium em Linux e Windows processou as 45 referências, 180 condições fotométricas e gerou 45 malhas sem erro de interface. Permanecem seis candidatos a 1,2 mm e 39 bloqueados. A V10 não recuperou modelos adicionais, mas identificou 155 ocorrências de vértices críticos nas 39 malhas. Todos os 39 tiveram pelo menos um resultado sem candidato numérico; sete também apresentaram conflito demonstrável de par de normais com limite de deslocamento, três tiveram candidato de norma acima do limite. Essas categorias podem coexistir.

## V11 — proposta localizada de correção
O motor utiliza os vértices diagnosticados e as faces incidentes para formar regiões de ajuste e uma vizinhança adicional. Experimenta suavização em Z ponderada pela distância horizontal e pela vizinhança, limitada a 2 mm por nó por padrão (configurável até 10 mm). Respeita nós selecionados, não altera X/Y, triangulação, aberturas, conectividade ou indicadores topológicos. Rejeita novos vértices críticos, novos riscos de folga, contatos e sobreposições detectados; rejeita auditoria incompleta. Busca limitada, sem garantia de ótimo global. Só propõe se reduzir o número de junções críticas. Se chegar a zero, tenta gerar o sólido na espessura solicitada, sem redução. A proposta pode ser parcial e não garante exportação de sólido. O relevo lateral pode mudar: revisão visual obrigatória.

## Interface
Na etapa de volume, ajuste o deslocamento máximo e a espessura alvo, clique em Propor ajuste de junções críticas V11. Consulte antes/depois e deslocamentos; aplique somente após confirmar. Ctrl+Z restaura a geometria anterior. O programa recusa proposta obsoleta. Nada é aplicado automaticamente às referências históricas.

## Testes
420 verificações finais em 60 cenários sintéticos de superfícies agudas, com 60 recuperações na espessura de 0,3 mm, limites, bloqueio de nós, não mutação e abstenção. Repetidas sem falhas após acrescentar rejeição de novos vértices críticos. Total acumulado de verificações dos núcleos: 20.662 (repetições não somadas). Reproduzir com node mesa_mimetismo/depth_v11.test.cjs.
A regressão Chromium V11 testa as 39 malhas bloqueadas com espessura alvo de 1,2 mm e limite de movimento de 2 mm, preserva os seis candidatos anteriores e testa aplicação/desfazer se houver proposta. Execução inicial 49637007750; revisão final 49637112938. Resultados integrais ainda não confirmados neste registro.

## Limites e preservação
45 referências e traçados históricos intactos. Main, instaladores e pesos neurais intactos. Não há homologação de fabricação, fidelidade visual/lateral ou treinamento com rótulos reais. HIP não localizado inequivocamente. A próxima decisão depende do resultado efetivo das propostas nas malhas reais.
