# ORIGAMI Física V1 — R12 (16/12/2026)

## Difusão de umidade
O módulo js/fisica_difusao_v1.js implementa volumes finitos em malha retangular de referência seca, com difusividades constantes independentes MD/CD, fronteiras isoladas ou troca de Robin com teor de equilíbrio fornecido. Integra explicitamente por subpassos limitados por CFL, limita custos, preserva o balanço de massa de água e rejeita valores fora do intervalo físico ou orçamento numérico. O campo representa massa de água por massa seca; não converte umidade relativa diretamente, não altera geometria e não resolve difusão pela espessura. Parâmetros devem ser calibrados.

## Fluência irreversível
O mesmo módulo fornece lei de Bingham direcional, com tensão de escoamento, viscosidade dependente da umidade e histórico de deformação permanente. A descarga mantém a deformação acumulada, reversão de tensão pode produzir deformação no sentido contrário, e a dissipação não decresce. Estresses e umidade são prescritos por intervalo; não há ainda realimentação do campo na casca, endurecimento, anisotropia acoplada ou parâmetros medidos.

## Memória plástica da casca
js/fisica_casca_plastica_v1.js conecta o motor de vinco R3, a casca R9/R11 e a dobra angular V09. Cada aresta interna configurada mantém ângulo inicial, orientação dos quatro vértices, rigidez, momento de escoamento, ângulo plástico, deslocamento plástico acumulado e energia dissipada. Uma dobra angular proposta só atualiza o histórico e os ângulos de repouso efetivos da casca após aprovação geométrica e constitutiva. Dobra parcial usa apenas o ângulo aceito. Rejeição restaura a entrada. O estado inicial deve estar dentro da faixa elástica; não se presume histórico de material desconhecido. Não é integração temporal elastoplástica e não simula fissuração ou rasgamento automático.

## Evidências desta rodada
- 5.002 verificações de difusão e fluência (500 conjuntos sintéticos e dois testes adicionais), todas aprovadas.
- 1.443 verificações de memória plástica (240 configurações de vinco e três casos adicionais), todas aprovadas.
- Total: 6.445 verificações novas aprovadas em V8; não somar novamente quando a regressão de CI as executar.
- Bancada independente: 22 operações, três novas; exemplos testados em V8.
- CI Windows 49915806699 confirmado SUCCESS no commit 758ed9808c81ec1530a9fb28b0ca0cdec9b89ca0: 138.755 verificações JavaScript em 28 baterias, seis testes Python e 22 operações Chromium sem erros. Artefato 17054470790 com capturas automatizadas, não inspecionadas manualmente. Relatório auditoria/fisica_v1_r12_ci.json.
- Quatro atravessamentos conhecidos do barquinho (passos 7 e 8) permanecem pendentes; não houve alteração do motor de dobraduras nem do instalador nesta rodada.

## Auxiliares
Rotinas isoladas transcritas das fontes conferidas CIS, MRC, OTA e VOTRA foram executadas em Python local (NumPy 2.3.5, OpenCV 4.13.0). CIS: seis pixels de variação de largura, IoU 0,93023; MRC: mudança de regime plantada no índice 200 de 400 amostras; OTA: 540 pixels discordantes e 192 de borda; VOTRA: 540 amostras métricas excluídas após filtro. Asserções passaram, resultados publicados nas quatro branches auxiliares. São falhas artificiais, não capturas do ORIGAMI. Sem execução dos aplicativos completos ou treinamento de pesos. HIP não localizado como executável independente confirmado.

## Critérios restantes de 100%
Integração dos campos de umidade e fluência com a geometria e o solver de casca; constituição plástica temporal; ruptura automática por energia/tensões; esmagamento localizado; integração implícita escalável e contato persistente; calibração real; eliminação de atravessamentos e homologação de todo catálogo; integração no simulador principal; inspeção de capturas e testes ampliados NERAEL; aprendizagem efetiva dos auxiliares; instalador e release com instalação limpa, atualização e rollback. Preservar main e PR em draft. Não declarar 100% a partir de testes selecionados.
