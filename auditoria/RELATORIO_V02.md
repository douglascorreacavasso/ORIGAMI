# ORIGAMI — V02 (primeira leva de correções físicas e máscaras)
SHA-256 do index.html: `bd6f10de1093d3cd4b045fef97e503ae7120182d18ad6cbff8836f8888e267af`

## Entregas
- Máscaras legadas: substituída a antiga aproximação dos cantos oculares por faixas horizontais com recortes poligonais explícitos e pontos de borda compartilhados. Contornos dos olhos retangulares/quadrados/triangulares, conforme o modelo e a seleção; projeção frontal dos segmentos retos. Morcego recebeu contorno explícito. Caveira da enciclopédia: separado o recorte nasal dos olhos.
- Enciclopédia: refinamento de arestas soldadas, detalhes de maçãs do rosto e testa; V2 subdividida uma vez, V3–V5 duas vezes, V1 plana preservada. V3–V5 da amostra: 704–3776 faces de base. Não é reprodução certificada das fotos; nove referências do pacote local foram examinadas qualitativamente (gato, raposa, lobo, caveira, oni, dragão, coelho, leão, capuz).
- Corrigido polígono auto-intersectante de aletas planas (cristas, crinas, penas e barba), com validação de área esperada x triangulada. A interface avisa se topologia/área falharem.
- Montagem peça a peça: árvore de articulações derivada do molde, cada face tem transformação rígida, dobra antes de aproximar; instruções de abas numeradas incluindo emendas internas, início manual. Não declara conexões sem suporte como aprovadas. Ainda não há detecção contínua de colisão ou renderização de cada aba de cola como corpo físico.
- Sonobe: todos os encaixes previstos por etapa são enumerados e recebem setas/rótulos na animação. O movimento do módulo ainda usa a trajetória primária; multi-inserção real, deformação do bolso e travamento permanecem não validados.
- Barco: solver experimental de restrição de comprimentos em 3.920 arestas, com seleção de iterações que não pioram pico e RMS do estado original. 117 quadros de dados de origem: pico de 12,2127% para 11,6336%; RMS médio de 0,7549% para 0,6968%. Essa medida é sobre a malha de origem, não comparável ao pico de 81,3% da malha renderizada V01. Não corrige colisões, fundo tampado ou salto. Permanece desligado por padrão: `window.BARCO_ISOMETRIA_EXPERIMENTAL=true` para ensaio controlado, sem aprovação física.
- Pop-up V: amostragem 1–180° em passos de 1° (66 modelos, 11.880 estados), sem cruzamento ou passagem sob página detectada pelos critérios atuais; 9 casos de dimensão/sustentação persistem antes de ajuste. API `popup180.paginaNecessaria(pecas,margem)` calcula alternativa de dimensão da página sem reduzir peças; o resultado aparece no JSON. Não implementa ainda fechamento retrátil nem colisões contínuas de espessura real.

## Testes executados nesta revisão
- Regressão de 30 perfis: 10.000 rodadas / 300.000 ataques antes do último ajuste de aletas; regressão final de 1.000 rodadas / 30.000 ataques (veja JSON). Não repetido o milhão integral.
- 77 máscaras (27 legadas + 10 famílias da enciclopédia em 5 variantes cada) e 30 combinações adicionais de olhos: nenhuma falha de topologia ou divergência de área nos critérios implementados após correções. Não são as 1.200 variantes completas. As mensagens do triangulador legado podem aparecer; os controles de área e topologia não certificam sobreposição ou fidelidade visual por si só.
- Gato: 498 faces, 21 peças; Oni: 600 faces, 25 peças. Em 5 amostras por peça, erro de aresta da animação inferior a 3e-14 cm; erro final zero, molde sem sobreposição segundo o teste. As ordens testadas sem mapa de base ainda apresentam 2 e 4 conexões não comprovadas, respectivamente. Os suportes precisam de auditoria adicional com mapa de marcas e abas.
- 65 scripts embutidos analisados sintaticamente. Site não validado interativamente em navegador/Windows/macOS/Linux.

## Reproduzir
```
node auditoria/ataques.cjs 10000 auditoria/v02_regressao.json
node auditoria/mascaras_v02.cjs
node auditoria/mascaras_v02.cjs --todos
node auditoria/fisica_v02.cjs
```
A opção `--todos` foi incluída para a verificação integral local; não foi concluída neste ambiente. Relatórios da V01 continuam como histórico e não descrevem a nova geometria.

## Próxima leva
1. Corrigir remapeamento UV e transições dos passos 19–21, solver de contato e cavidade; verificar malha renderizada.
2. Motor de contato aba–bolso para Sonobe com restrições simultâneas, inserção parcial e travamento real.
3. Fechamento retrátil e segmentação de grandes estruturas pop-up; manter o tamanho visual em vez de reduzir automaticamente.
4. Mapear todas as bases de cola, testar toda enciclopédia, validar visualmente cada perfil facial, recortes especiais (abóbora e outros não parametrizados) e montagem real.
