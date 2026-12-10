# ORIGAMI V17 — encaixe real dos contornos e montagem geométrica

Base: ORIGAMI_V16.zip. O usuário solicitou corrigir o desperdício de A4, mantendo folga de segurança para desalinhamento da impressora. O motor V17 trata cada peça como união de seus triângulos e abas reais, não como retângulo. Testa 24 rotações (incremento de 15°) e três ordenações; raster conservador de passo 1,5 mm, com envelope de separação configurável (padrão 1,5 mm). Um auditor independente calcula distância segmento/ponto, interseções de polígonos convexos constituintes e limites da área útil. Não redimensiona a geometria. Compara agrupamentos V16 equilibrado e menos folhas, priorizando menor número de páginas e depois menor número de costuras. A opção menos colagens mantém a prioridade de costuras; V15 e V16 permanecem selecionáveis. Trata-se de heurística, não prova geral de ótimo global; acima de 120 peças o encaixe por contornos retorna ao candidato V16, sujeito à auditoria do espaçamento solicitado.

## Resultados A4 (base humanoide)
| Largura | Margem | Folhas V16 | Folhas V17 | Peças V17 | Costuras V17 |
|---|---|---|---|---|---|
| 15 cm | 5 mm | 2 | 1 | 12 | 25 |
| 22 cm | 5 mm | 4 | 2 | 15 | 28 |
| 22 cm | 10 mm | 4 | 3 | 9 | 22 |
| 28 cm | 5 mm | 5 | 4 | 15 | 28 |
| 35 cm | 5 mm | 7 | 6 | 11 | 24 |

A 22 cm, margem 5 mm, área útil por folha = 574 cm². Área das faces e abas = 734,89 cm². Limite inferior por área: ceil(734,89/574) = 2 folhas para esse conjunto. Ocupação: 69,77% e 58,26% (média 64,01%). V16 com mesma margem: 36,70%, 38,86%, 30,83%, 15,91% (média 30,58%). V16 com 9 peças exigia 22 costuras; V17 com 15 peças exige 28. Menor distância observada entre peças: 2,368 mm, acima do mínimo de 1,5 mm. Nenhum contorno ultrapassou a área útil e nenhuma sobreposição entre peças foi detectada. A folha pode ter espaços residuais por geometria, sem que seja possível eliminar mais uma folha. Para margem de 10 mm, duas folhas ainda não foram encontradas. A margem de 5 mm é padrão ajustável, não garantia de compatibilidade com todas as impressoras. Impressão em 100%, sem ajuste automático; régua de calibração opcional separada para evitar marcas nas margens. O percentual mostrado mede área das faces e abas, não área de tinta nem área de retângulos delimitadores. Prévia PNG externa gerada a partir dos SVGs reais; não é maquete.

## Outras melhorias V17
- Reconstrução geométrica das peças reais por rotação de Rodrigues em árvores de vincos; a etapa plana reproduz as distâncias do molde e a etapa final reproduz a geometria 3D. Teste de 41 estados, 15 peças: erro máximo dimensional 5,33e-15 cm; separação nos vincos 1,78e-15 cm. Visualização de uma peça dobrando ou sequência de aparecimento das peças montadas, com destaque da costura correspondente. Não simula o movimento físico das mãos, colisões de montagem, abas em movimento ou resistência da cola.
- Controles da base humanoide: maçãs do rosto, mandíbula, focinho, testa. 16 combinações extremas passaram na topologia; não são clones anatômicos de fontes externas.
- Armazenamento local dos OBJ originais, nomes independentes, fonte e licença declarada, recuperação como cópia editável e exportação do texto original; teste com armazenamento simulado. Limite de 2 MB por original, sujeito à quota do navegador; não sincroniza entre dispositivos nem altera o catálogo público.

## Validação e limites
16/16 controles V17, 32/32 V16, 21/21 V15, 3.000/3.000 verificações de regressão legada. Todos os scripts referenciados pela mesa passaram em node --check; IDs usados foram verificados. Teste Chromium headless encerrou por limite de 8 s sem produzir DOM, portanto não houve homologação visual da interface, dos gestos, do armazenamento real no navegador ou impressão física. Os SVGs calculados foram renderizados e inspecionados separadamente. A versão mantém as 46 referências e 36 geometrias históricas; não importa novos moldes externos nem resolve fidelidade visual das máscaras. Motores de origami, barco, Sonobe e pop-up inalterados. Auditoria de fabricação avalia geometria plana e não garante resistência, visão, ventilação ou encaixe físico. Todos os arquivos originais mantidos; somente página da mesa, histórico e pacote desktop atualizados; novos módulos e testes adicionados.
