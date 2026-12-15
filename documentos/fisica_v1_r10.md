# ORIGAMI Física V1 — R10 (15/12/2026)

## Dinâmica temporal da casca elástica

`js/fisica_casca_dinamica_v1.js` combina as forças internas de membrana e flexão R9 com massas nodais derivadas da gramatura, gravidade, cargas nodais constantes, apoios estacionários e impulsos de contato. A integração explícita utiliza dois meios incrementos de velocidade e uma atualização de posição entre eles (kick/drift/kick). Contatos de proximidade são avaliados com a velocidade intermediária e normal congelada; impulsos inelásticos e atrito são resolvidos antes da atualização de posição. A trajetória linear de todos os elementos passa pela auditoria V09. Ao final, recalcula forças e energia da casca; rejeita deformação fora da faixa, passagem entre faces não permitida ou defeito de integração acima da tolerância. Não substitui o modo de dobradura inextensível R7.

O balanço de energia é E_final - E_inicial - W_externo + D_contato. A tolerância por passo combina componente absoluta em J e relativa; o limite relativo configurável é 0,01. A tolerância não é garantia de estabilidade de longo prazo nem de erro global de trajetória. A subdivisão adaptativa é limitada por profundidade, orçamento de tentativas e duração mínima. Um intervalo só é confirmado quando todos os subpassos forem aceitos; caso contrário, a entrada é preservada. A detecção de impacto é aproximada; não há solução exata do instante de impacto, correção de penetração inicial, contato persistente completo ou solver implícito.

## Apoios e contato

`js/fisica_contato_v1.js` aceita opcionalmente índices de nós fixos, com velocidade inicial zero e massa inversa efetiva zero. Os nós livres recebem impulsos; apoios não são deslocados. Pares completamente imóveis e dados inválidos são rejeitados. Sem apoios, o comportamento anterior foi preservado nas 6.004 verificações de regressão. A área de contato segue nominal e fornecida pelo chamador. As reações de apoio dinâmicas ainda não são disponibilizadas como histórico de forças. Não há atualização geométrica de espessura ou esmagamento acoplado.

## Evidência e limitações observadas

Nesta rodada, as seis baterias numéricas selecionadas e o controlador em dois modos de carregamento somaram 21.313 verificações finais aprovadas, zero falhas. As fontes e funções de teste foram recuperadas da branch após publicação e executadas em V8. Não se trata de homologação integral do catálogo. A primeira execução do cenário adaptativo falhou em duas asserções porque o teste esperava rejeição do passo direto sob uma tolerância que efetivamente o aceitava. O cenário de teste foi ajustado para exigir tolerância energética relativa de 1e-7 e absoluta de 1e-16 J. Resultado verificado: passo direto rejeitado por defeito de energia e intervalo completo aceito com oito subpassos; limite zero de subdivisão preserva o estado inicial. Não declarar as duas falhas iniciais como defeitos de código corrigidos.

Na amostra adicional de translação balística de 0,02 s usada pelos auxiliares, o deslocamento e a velocidade vertical coincidiram com a referência analítica (z = 0,502038 m; vz = 0,0038 m/s). Entretanto, apareceu velocidade espúria no plano da folha de aproximadamente 1,46e-4 m/s em uma componente, com defeito energético de 3,00947e-12 J dentro do orçamento. Este caso evidencia a sensibilidade de integração explícita de materiais rígidos a erros numéricos, especialmente em passos grandes. Falta um critério adicional de estabilidade baseado em rigidez/massa e ensaios prolongados de precisão; não promover o módulo à produção.

## Bancada

17 operações em `fisica_laboratorio.html`, incluindo dinâmica temporal de casca. 19 scripts carregados na ordem confirmada do HTML, com controlador testado em CommonJS e ambiente global simulado (95 verificações por modo). Não houve inspeção visual real em navegador nem integração ao simulador empacotado ou ao instalador.

```sh
node tests/fisica_v1_apoios_contato.test.cjs
node tests/fisica_v1_casca_dinamica.test.cjs
node tests/fisica_v1_contato.test.cjs
node tests/fisica_v1_dinamica.test.cjs
node tests/fisica_v1_membrana.test.cjs
node tests/fisica_v1_casca.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```

Relatórios: auditoria/fisica_v1_r10_regressao.json, fisica_v1_r10_apoios.json, fisica_v1_r10_casca_dinamica.json.

## Auxiliares

Rotinas isoladas transcritas das fontes atuais de CIS/MRC/OTA/VOTRA efetivamente executadas no Python local (NumPy 2.3.5 e OpenCV 4.13.0). As fontes foram conferidas por hash. Usaram como sementes as coordenadas e o defeito de energia da amostra V8, com projeções ortográficas, séries e mapas de profundidade sintéticos e falhas plantadas. CIS: IoU 1 no controle e 0,90909 ao acrescentar 5 px de largura; MRC: alteração plantada detectada no índice 200 de 400; OTA: 480 pixels discordantes, 176 de borda; VOTRA: 480 amostras métricas válidas no controle e zero na região da falha filtrada. Evidências publicadas nas quatro branches auxiliares e em auditoria/fisica_v1_r10_auxiliares.json. São dados rotulados, não capturas reais do simulador nem atualização dos pesos neurais. HIP não executado: nenhum executável independente confirmado.

## Pendências

Estabilidade temporal e precisão em escalas realistas de rigidez, flexão anisotrópica e histórico plástico por vinco, propagação espontânea de fissuras, esmagamento localizado acoplado, difusão de umidade e fluência irreversível, calibração experimental, validação integral do NERAEL Python, homologação visual e catálogo, integração ao simulador principal e instalador, treinamento de redes. Manter main intacta e PR draft.
