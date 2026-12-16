# Mesa de Máscaras 3D — critérios de conclusão 100%
Meta: concluir o escopo original sem substituir o acervo aprovado nem confundir implementação, ensaio numérico e homologação. A porcentagem não é calculada por commits ou quantidade de testes. Todos os critérios abaixo precisam de evidências atuais.

| Área | Estado após rodada 11 | Critério de aceite restante |
|---|---|---|
| Edição de nós, faces, arestas e polígonos | Implementada em parte; suítes focais verdes | Exercitar todos os comandos em navegador real, importação/exportação, desfazer/refazer, malhas degeneradas e regressão das demais mesas. |
| Continuidade, conectores e costuras | Parcial | Demonstrar conexões contínuas sem travessias, montagem acessível e tolerância física em protótipos; não aceitar apenas ausência de contato numérico. |
| Profundidade, colisões e reparo | Parcial | Resolver ou justificar todos os bloqueios de cada candidata; testar trajetórias e espessura real de papel, inclusive vincos. |
| Focinho, olhos, boca, orelhas e proporções | Parcial | Validar por referências fotográficas identificadas, anotadas e comparadas; detectar estruturas duplicadas e preservar aberturas funcionais. |
| Espelhamento e reconstrução ausente | Parcial | Reconstruir além de uma face com nós existentes, validar superfícies novas em vários ângulos e confirmar anatomia; rejeitar hipóteses ambíguas. |
| Marcações anatômicas | Importação/exportação implementada e ensaiada | Validar persistência em navegador; transferência segura entre revisões de topologia exige mapeamento explícito. |
| Planificação, escala e impressão | Parcial | Executar A4/A3/Carta em modelos representativos válidos, verificar metragem, margens, abas, desperdício, montagem e régua física; provar melhoria A4 versus baseline. |
| Física e materiais | Parcial | Calibrar gramatura, espessura, rigidez, atrito e colisões contra papel real; validar modelo volumétrico das dobras. |
| CIS, MRC, HIP, OTA/CROTA e VOTRA | Parcial | Identificar HIP e executar integrações completas com entradas/saídas verificadas, rastreio de versão e auditoria 360° do acervo. Rodada 4 executou módulos de quatro auxiliares, não as integrações completas. |
| Aprendizado | Pendente | Treinar mecanismos compatíveis com exemplos rotulados, separar treino/teste, comparar baseline em dados reservados e persistir apenas ganhos comprovados nos respectivos repositórios. |
| Navegador | Pendente | CI Chromium real verde, desktop e celular, capturas efetivas e revisão visual de cada ferramenta. Smoke test não substitui essa revisão. |
| Homologação física e publicação | Pendente | Montar exemplares, conferir escala/encaixe, preservar modelos aprovados, regressão de toda a aplicação, CI verde e revisão do PR antes do merge. |

## Evidências atuais
- 176 testes em 18 suítes focais, 4.500 ensaios sintéticos ao longo das suítes; todos executados nesta rodada em grupos no ambiente JS.
- Reconstrução: uma hipótese geométrica encontrada e aceita no morcego em cópia; não é homologação anatômica.
- Marcações: restauradas somente para geometria e escala idênticas; proteção recalculada sem confiar em relatório importado.
- Runner Node, smoke test Chromium e workflow publicados. Resultado de CI não confirmado.
- Acervo original intacto. Não publicar como versão homologada enquanto qualquer critério acima estiver pendente.

## Rodada 12 — atualização de evidências
- CI anterior falhou na instalação por incompatibilidade Ubuntu 26.04 / Playwright 1.51.1, não nos 176 testes. Fixado Ubuntu 24.04; execução 49917374060 passou as 18 suítes e o fluxo de reconstrução Chromium real em 1440×1000 e 390×844, com capturas no artefato 17054261968. Essa execução antecede os novos motores da rodada 12.
- Física: prismas rígidos de espessura nominal, auditoria SAT estática de faces sem nó comum; 36 modelos × quatro espessuras, 144 auditorias. Persistem bloqueios e faces incidentes excluídas. Vincos, materiais, abas, trajetória e montagem física continuam pendentes.
- Impressão: busca multirresolução com verificação de transformação rígida de todas as peças, abas, linhas e rótulos. Sete layouts A4 válidos (base + seis históricos), 30 rejeitados por topologia. 18 folhas antes/depois; três layouts reduziram altura ocupada, nenhum reduziu quantidade de folhas. Ainda não há prova de maximização A4 nem impressão física.
- 21 testes novos, 200 ensaios sintéticos adicionais; total acumulado 197 testes e 4700 ensaios. Smoke test real ampliado para novos controles; resultado da revisão mais recente ainda não confirmado. Demais critérios mantidos.

## Rodada 13 — conectores e vincos
- CI da rodada 12 confirmado: execução 49918980068, 20 suítes/197 testes/4700 ensaios e Chromium real em desktop e celular para reconstrução, volume e impressão; artefato 17053288718. A revisão da rodada 13 ainda precisa de resultado de CI.
- Motor de conectores projeta a aba na face receptora e reduz sua largura em cópia, preservando escala, polígonos das faces, costuras e folhas. Nos sete layouts A4 elegíveis: 624 costuras, 367 abas ajustadas, 429→68 abas com parte externa à face receptora, 58→33 pares de abas sobrepostas na mesma face, 18 folhas mantidas. Colombina passou no critério geométrico de abas; demais ainda têm bloqueios. Os limiares não são medidas de resistência adesiva.
- Estimativas de dobra cilíndrica para 558 vincos: raio configurável, espessura nominal, comprimento de arco neutro e deformação relativa. Não calibradas para papel; não alteram molde nem simulam trajetória, flexibilidade ou ruptura. 13 testes novos aprovados; 210 testes acumulados, 4700 ensaios sintéticos. A homologação física, reconstrução anatômica, continuidade dos 30 modelos bloqueados e integrações/treinamento permanecem pendentes.

## Rodada 14 — continuidade incremental
- CI rodada 13 confirmado: execução 49920546333, 21 suítes/210 testes/4700 ensaios, Chromium desktop/celular incluindo conectores, artefato 17054004764.
- Motor de pontes por bordas em componentes distintos, com seleção explícita, preservação de nós/faces anteriores, proteção regional, teste superficial e volumétrico de novos bloqueios. 36 modelos, 49214 comparações de bordas, 109 hipóteses ensaiadas, 183 triangulações, 14 pontes candidatas em 9 modelos; componentes 149→135. Um novo modelo (coelho) passou no critério topológico, 29 continuam bloqueados. Não houve alteração do acervo original.
- Coelho: duas pontes reproduzidas, 3→1 componentes, auditoria superficial sem bloqueios, A4=2 folhas, A3=1, Carta=2, 51 peças e 90 costuras. Correção de defeito encontrado na auditoria de abas quando uma costura une faces da mesma peça. Nos três formatos, 56→16 abas fora da face receptora e 10→9 pares sobrepostos. Não homologado fisicamente ou anatomicamente.
- 12 novos testes (11 continuidade e 1 regressão conectores), 100 ensaios sintéticos adicionais. Total acumulado 222 testes, 4800 ensaios. Fluxo Chromium ampliado; resultado da revisão nova não confirmado. Integrações auxiliares, aprendizado, anatomia por foto, continuidade dos demais modelos e homologação física ainda pendentes.

## Rodada 15 — recuperação encadeada
- CI rodada 14 confirmado: execução 49922224532, 22 suítes/222 testes/4800 ensaios, Chromium desktop e celular com continuidade, artefato 17055958173.
- Novo motor de recuperação encadeada: reparo em profundidade, pontes e faces refletidas em cópia, limites de deformação cumulativos, preservação dos índices anteriores e nós protegidos, dupla auditoria após cada etapa. 36 modelos, 27 com avanços, 53 etapas aceitas (24 reparos, 24 pontes, 5 faces), componentes 149→125, pares superficiais 1164→694, pares volumétricos 1086→638. Topologia aceita em 9 contra 6 originais; gato, coelho e tigre candidatos planificáveis em 2 A4 cada. 27 modelos ainda não passam pelo critério topológico. Resultados do ambiente JS, com duas dependências reproduzidas (V17 sem funções SVG não usadas); reprodução integral de arquivos publicados em Node incluída no CI, ainda sem conclusão observada.
- 11 testes novos e 50 ensaios sintéticos aprovados, total acumulado 233 testes e 4850 ensaios. Interface e smoke test ampliados, sintaxe e IDs conferidos. Não houve aprovação anatômica/física, treinamento neural, execução nova dos auxiliares ou alteração do catálogo original.

## Rodada 16 — auditoria óptica e treinamento experimental
- CI rodada 15 confirmado: execução 49925421504, 23 suítes/233 testes/4850 ensaios, recuperação do acervo reproduzida integralmente em Node, Chromium desktop/celular com recuperação, artefato 17058206626.
- Auditoria 360 executada com seis snapshots de módulos públicos dos repositórios CIS, OTA, VOTRA e MRC, hashes de origem conferidos; 36 modelos e 432 renders de 128×128, com duas vistas sem superfície visível. Job auxiliares360 aprovado na execução 49928378107, artefato 17059456385. CIS: 428/432 correções exatas de defeitos injetados no fundo, preservação de foreground protegido; OTA: 1.419.038 amostras utilizáveis de 1.434.632 amostras métricas de referência VOTRA. MRC: perfis recorrentes superaram a média em 6/36 modelos para a fração utilizável.
- Treinamento real isolado do núcleo neural MRC: 334 vistas de treino, 96 reservadas por grupo de modelo, 30 épocas, 10.020 atualizações, MSE 0,0003491582 contra 0,0003273398 da média. Resultado inferior ao controle, estado não promovido. Experiências registradas nos quatro repositórios auxiliares, sem alterar motores nem pesos de produção. Sem treinamento neural CIS/OTA/VOTRA ou reconhecimento anatômico automático. HIP não localizado.
- Leitor JSON óptico na Mesa 3D com validação de consistência/proveniência declarada, 12 ângulos, identificação de pior vista e vistas vazias, sem modificar malha. 12 novos testes aprovados; acumulado 245 testes, 4850 ensaios. Chromium ampliado para importação, novo resultado focal ainda não confirmado. Auditoria em render sintético não substitui câmera, inferência de profundidade, revisão anatômica ou fabricação. Nenhum original substituído.

## Rodada 17 — referências fotográficas calibradas
- CI da rodada 16 confirmado: execução 49928695196, 24 suítes/245 testes/4850 ensaios, Chromium desktop/celular incluindo importação óptica; ambos os jobs aprovados.
- Novo motor de ajuste em Z com pontos correspondentes anotados em referências frontal e lateral ortográficas/retificadas, calibração métrica explícita, validação de correspondência XY e altura, preservação da topologia e nós protegidos, propagação local e auditoria superficial/volumétrica. Exportação de modelo JSON, importação, confirmação, prévia, aplicação reversível. Não processa diretamente pixels de fotografias, não estima perspectiva nem reconhece anatomia.
- 36 modelos históricos com projeções sintéticas de quatro pontos cada e deslocamento alvo conhecido +1 mm: 144 pontos, 180 tentativas, 33 candidatas aceitas, três rejeitadas (Batman, Papai Noel, Rena de Natal), média do erro RMS de profundidade 0,1000→0,04931 cm, sem novos bloqueios nos critérios testados. Não constitui validação com fotos reais. 14 novos testes e 100 ensaios sintéticos aprovados; acumulado 259 testes/4950 ensaios. CI ampliado para novo fluxo, resultado ainda não confirmado.
- HIP: CATALOGO-CORRIGIDO.txt do DOCUMENTA-O-BASE confirma nome e escopo de criação automatizada de programas, sem repositório próprio identificado e relação com RIP histórico não reconciliada. Não substituir automaticamente por RIP. Nenhuma nova execução neural ou alteração de pesos nesta rodada. Originais intactos, sem homologação física.
