# ORIGAMI V19 — ordem de camadas do barco

Base: ORIGAMI_V18.zip. Objetivo: reconstrução física dos passos 19–21 de uma única folha flexível, sem estiramento ou atravessamento. Esta rodada não conclui a abertura do barco; identifica e reproduz um bloqueio do método de levantamento em altura.

## Resultado sobre a receita real

- `js/barco_camadas_v19.js`: associa cada triângulo aos polígonos materiais da receita, recupera a ordem de camadas `c`, recorta as interseções das projeções planas e forma desigualdades baricêntricas de separação. A folha de 55 vértices e 88 triângulos corresponde a 28 polígonos, com 812 pares de interseção de área positiva; 218 pares compartilham ao menos um vértice material. Nenhum dos 812 pares tem igualdade de índice de camada. Há 3.080 restrições não nulas e 248 ocorrências de coeficientes nulos (pontos materiais coincidentes; não equivalem a 248 colisões físicas distintas).
- Para cada ponto projetado de sobreposição, a diferença de alturas de duas faces é linear: `sum(a_i*z_i) >= h`. As contribuições são interpoladas por coordenadas baricêntricas. O certificado `js/barco_camadas_certificado_v19.js` contém seis restrições e pesos positivos, obtidos com programação linear (SciPy/HiGHS). A soma dos pesos é 1,0000000000000009; a norma L1 da combinação dos coeficientes é 1,6653e-16. Para alturas limitadas a 0,02 unidade, a combinação não pode atingir a folga de 0,0001 unidade (resíduo vezes limite < 3,34e-18). Isso é um certificado numérico do problema linear com projeção fixa, ordem de camadas legada e folga uniforme; não prova que a receita física é impossível nem que toda representação de espessura é inviável. Os pesos e faces são verificáveis no código; `auditoria/v19_certificado.py` recalcula a combinação.
- A trajetória geométrica ideal já existente de colapso do passo 19, sem afastamento visual relevante (gap de 1e-16), foi reavaliada em 11 estados: 11/11 preservam identidade UV, topologia e dimensões; erro relativo máximo 8,882e-15; separação máxima entre cópias do mesmo ponto 1,414e-15. 0/11 passaram no teste de contato positivo. Não há certificação entre amostras.
- Projeção iterativa global de alturas em dez iterações: 881 restrições continuaram violadas, 23 arestas acima da tolerância de 1e-5, erro relativo máximo 2,515e-5; auditor de contato bloqueou o candidato. O programa não promove essa geometria.
- O painel do barco inclui a opção V19 para verificar os pares de camadas e o certificado. O motor legado, candidatos anteriores, catálogo e mesa de máscaras permanecem disponíveis.

## Conclusão de engenharia

O próximo mecanismo precisa permitir deslocamentos tridimensionais e regiões de vinco com raio finito, resolver a ordem local de empilhamento e iniciar os movimentos de 20 e 21 a partir de uma configuração válida. O papel deve ter flexão e deslizamento sem soldar camadas nem cortar a folha. A V19 ainda não implementa essa configuração; os passos 20 e 21 continuam reprovados segundo a V18. Não houve homologação visual ou montagem física.

## Validação

Sete controles V19 aprovados, incluindo os dados reais da receita, o certificado, a rejeição de certificados inválidos, coincidência de pontos materiais, trajetória ideal e rejeição do candidato. Resultados completos em `auditoria/v19_camadas.json`.

Regressão legada: 3.000/3.000 verificações (100 rodadas de 30 agentes), sem falhas; 69 blocos JavaScript inline de `index.html` e os dois novos módulos passaram em `node --check`. Não foi repetida a bateria especializada completa das versões anteriores, nem o teste de 200 milhões.
