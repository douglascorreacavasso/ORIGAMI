# ORIGAMI V16 — Mesa de construção e otimização dos moldes

## Desenvolvimento
Base ORIGAMI_V15.zip. Motores V15 preservados, incluindo o fatiador anterior, acessível no seletor Estratégia de fatiamento. O acervo de 46 referências e 36 geometrias históricas não foi alterado. Todos os seis porcos permanecem. Não houve importação de novos moldes externos nem substituição por geometrias genéricas.

O novo fatiador testa agrupamentos com limite de faces por peça: ilimitado, 16, 12, 8, 6, 5, 4, 3, 2 e 1. Cada candidato conserva as medidas das faces, audita sobreposição, testa as abas nos lados possíveis e rejeita candidatos que não cabem. O empacotamento testa quatro ordenações por tamanho, com e sem rotação de 90 graus, usando divisão de retângulos livres. Seleção: equilibrada limita as folhas ao candidato individual quando disponível; menos colagens minimiza costuras, e menos folhas minimiza páginas entre os candidatos. Não é otimização global nem garantia de ótimo matemático.

## Comparação real, base humanoide, A4, margem 1 cm
| Largura | V15 peças / costuras / folhas | V16 peças / costuras / folhas |
|---|---|---|
| 15 cm | 56 / 69 / 2 | 12 / 25 / 2 |
| 22 cm | 56 / 69 / 5 | 9 / 22 / 4 |
| 28 cm | 7 / 20 / 5 | 7 / 20 / 5 |
| 35 cm | 56 / 69 / 12 | 13 / 26 / 8 |

Para 22 cm, menos folhas oferece 15 peças, 28 costuras e 3 folhas; menos colagens oferece 9 peças, 22 costuras e 4 folhas. Todas as medidas, margens, cobertura, rótulos pareados e sobreposições foram conferidos pelo auditor local. A escala depende da impressão a 100%.

## Construção e montagem
Cinco perfis geométricos conectáveis: triângulo, quadrilátero, trapézio, pentágono e hexágono. A pessoa seleciona dois vértices da borda, define a altura e clica na forma ou arrasta seu botão sobre a mesa. As novas faces compartilham os dois vértices materiais com a malha; não são sólidos sobrepostos. Os controles confirmaram topologia, preservação dos vértices existentes e duas faces na aresta anexada. Isso não certifica ausência de auto-interseção tridimensional.

O guia de montagem percorre o grafo das peças, acrescenta as peças conectadas por uma costura e lista as costuras restantes. Cada registro contém identificador, peças, faces, comprimento, lado da aba, ângulo diedro de dobra e tipo. Exportável como JSON. Verificou-se a cobertura das peças, costuras e vincos. Não é uma simulação física de montagem: acesso às abas, colisões, ordem fisicamente executável, resistência e conforto não estão garantidos.

## Testes
- 32/32 novos controles V16, incluindo os 21 casos equivalentes da V15; 21/21 controles originais V15 repetidos.
- 3.000/3.000 verificações de regressão legada, executadas com 100 rodadas e 30 agentes.
- Sintaxe dos três módulos novos verificada via Node.
- Chromium headless excedeu o limite de 8 segundos; não houve homologação visual nem de todos os gestos da interface. Não houve teste Windows, impressão/montagem física, nem nova auditoria de 200 milhões.
- Não foram alteradas as receitas, motores de folha única, barco, Sonobe ou pop-ups. A validação física integral permanece pendente.
