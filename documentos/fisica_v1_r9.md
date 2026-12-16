# ORIGAMI Física V1 — R9 (15/12/2026)

## Casca elástica discreta
`js/fisica_casca_v1.js` combina a membrana ortotrópica R8 com flexão diedral das arestas internas. Cada dobradiça usa os quatro vértices de dois triângulos incidentes, normais unitárias orientadas, ângulo assinado por atan2 e gradiente analítico do ângulo. A energia é k(delta)^2/2, com k = D L / d, onde D é a rigidez escalar à flexão fornecida em N·m, L é o comprimento de referência da aresta e d é a soma das alturas dos triângulos dividida por três. Esta é uma aproximação discreta, não uma calibração de casca anisotrópica. O ângulo de repouso é opcional por chave de aresta ordenada (ex.: 0:1), mas o sinal segue a orientação da primeira face incidente na ordem das faces fornecidas; manter esta convenção durante edição. Rejeita dobras próximas da ambiguidade de ±pi, ângulos de repouso inválidos e deformações fora da faixa do motor de membrana. Retorna forças internas combinadas, energia de membrana/flexão e momentos locais. Não altera o modo dobradura inextensível.

## Relaxamento com apoios
`js/fisica_relaxamento_v1.js` usa forças internas da casca, cargas nodais constantes fornecidas, nós fixos e busca de passo decrescente. Aceita somente uma iteração com redução da energia potencial (energia elástica menos trabalho externo), deformação dentro da faixa da membrana e aprovação da auditoria V09 da trajetória. Rejeição preserva as posições originais. Retorna forças residuais nos nós livres e reações nos apoios. Convergência indica apenas tolerância do resíduo livre; não prova mínimo estável. Não avança tempo físico, não resolve dinâmica de casca com atrito ou contato ativo persistente, não garante convergência de múltiplas iterações. Cargas e rigidez são fornecidas; não há parâmetros medidos de papel real nesta rodada.

## Bancada
16 operações independentes em `fisica_laboratorio.html`, incluindo casca elástica e relaxamento. Os scripts completos foram recuperados após publicação, executados no modo CommonJS e na ordem de scripts globais do HTML em V8 com DOM simulado. Não houve renderização em navegador real. Não integra ainda o simulador empacotado nem altera o instalador.

## Testes
22.337 verificações aprovadas nesta rodada, zero falhas nas cinco baterias selecionadas:
- Casca: 3.500 verificações em 500 configurações de dobradiças, incluindo comparação do gradiente analítico com diferenças finitas, energia, força/torque resultantes e ângulo de repouso.
- Relaxamento: 1.252 verificações, 250 configurações sintéticas e dois testes adicionais; energia, apoios, auditoria de trajetória, restauração e trabalho externo.
- Regressões: 12.507 ortotropia e 4.902 membrana.
- Controlador: 176 verificações, 88 por modo de carregamento, incluindo os 16 exemplos e rejeições.
Os módulos e funções run foram recuperados da branch após publicação e executados em V8. Não contar os ensaios preliminares duplicados como novos casos. Demais baterias e catálogo completo não foram reexecutados.
```sh
node tests/fisica_v1_casca.test.cjs
node tests/fisica_v1_relaxamento.test.cjs
node tests/fisica_v1_ortotropica.test.cjs
node tests/fisica_v1_membrana.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```
Relatório: auditoria/fisica_v1_r9_regressao.json.

## Auxiliares
As rotinas isoladas transcritas de CIS/MRC/OTA/VOTRA da R8 foram reutilizadas em Python local (NumPy 2.3.5, OpenCV 4.13.0), após conferir que os hashes das fontes permaneciam os mesmos. Dados sintéticos: CIS, largura projetada de 30 px versus 60 px, IoU 0,5; MRC, mudança plantada no índice 240 de 480; OTA, 600 pixels discordantes e 200 de borda; VOTRA, 600 amostras excluídas após filtro. Asserções efetivamente executadas; registros publicados nas quatro branches auxiliares. Não são imagens reais do simulador nem treinamento de pesos. HIP não executado (sem executável independente confirmado).

## Pendências
Integração temporal da casca com forças internas e contatos; flexão ortotrópica calibrada; memória plástica por vinco no motor de casca; propagação de fissuras por tensões; esmagamento localizado acoplado à geometria; difusão espacial e fluência irreversível; ensaios de papel real; validação integral NERAEL Python, catálogo, navegador e instalador; treinamento de pesos. Não substituir main ou os modelos aprovados. PR permanece draft.
