# ORIGAMI V04 — correções e regressões
10/12/2026. Base: V03 R04. Insumos: auditoria local de 200 milhões de ataques e suas propostas. Esta revisão modifica o código do site e a distribuição para computador, não o site hospedado.

## Escopo e decisões
- O papel não é elástico no modo padrão. A dobradiça elástica antiga tornou-se opt-in; a projeção angular de raios compartilhados em colapsos de vértice é usada para reduzir a alteração do comprimento material. A tolerância do ensaio estrito de comprimento é 1e-5 relativo (0,001%). Este não é um limite físico de ruptura universal.
- Os cinco casos complexos ainda não atendem a esse critério. Não foi criada uma animação substituta arbitrária para esconder o problema.
- Reparo topológico das máscaras: tenta trocar a diagonal local de faces degeneradas apenas preservando a área e mantendo faces não degeneradas; normaliza a orientação das faces adjacentes. Não desloca vértices para forçar uma aprovação.
- Seis perfis anatômicos individualizados: cavalo, javali, elefante, mamute, mosquito e médico da peste. São desenhos originais, não cópias verificadas de moldes de terceiros. Há links de referência em cinco famílias (alguns são galerias). A revisão visual individual das 240 famílias, a fidelidade às imagens e a homologação das aberturas/abas continuam pendentes.
- Novas variantes: cavalo de cabeça alongada, javali com focinho largo e presas, elefante de orelhas amplas (cinco versões de cada). Quatro novas receitas declarativas: base livro, base porta dupla, base blintz e carteira de três faixas.
- Pop-ups: limpeza de pontos coincidentes/redundantes dos contornos em coordenadas materiais, antes da rotação. A distância entre vértices é testada; não certifica colisão ou fechamento físico.
- Barco: candidato experimental opcional, não substitui por padrão o caminho anterior. Solver alterna projeções de arestas compartilhadas por 1500 iterações em 117 quadros de malha. Só conserva um candidato se reduzir simultaneamente os erros máximo e RMS do quadro; quatro quadros mantêm os dados originais. Não garante contatos, volume, fidelidade visual ou interseções durante a interpolação.

## Receitas
Cada passo foi amostrado em 0, 25, 50, 75 e 100%, com seleção de polígonos e triangulação em leque; mede distância 3D comparada às coordenadas materiais. O desligamento das tiras elásticas altera o número de triângulos, portanto as duas baterias não são comparações pareadas de cada triângulo. São 37 receitas originais, das quais 32 ficaram sem violação na amostra; as quatro complementares também ficaram sem violação. A animação padrão do barco foi testada (não o candidato).

| Receita | Antes: violações/amostras | Depois: violações/amostras | Maior erro relativo depois |
|---|---:|---:|---:|
| torre_torcao | 48/398 | 48/398 | 13.6881284% |
| caixa_torcao | 118/525 | 32/451 | 21.2678125% |
| tigela | 374/1192 | 112/1040 | 64.8137842% |
| sonobe_listrado | 224/1004 | 0/875 | 3.99680289e-13% |
| veleiro | 84/181 | 0/110 | 1.33226763e-13% |
| balao | 330/1600 | 78/1480 | 42% |
| junino | 90/697 | 0/620 | 3.21964677e-13% |
| barquinho | 1151/2628 | 675/2177 | 59.1298078% |
| comecome | 154/788 | 0/675 | 7.77156117e-14% |
| chapeu | 156/648 | 0/530 | 1.22124533e-13% |
| sanfona | 180/584 | 0/430 | 8.8817842e-14% |
| bomba | 14/100 | 0/100 | 2.48058907e-07% |
| prelim | 15/100 | 0/100 | 1.00691677e-08% |
| prelim_esmagada | 56/184 | 0/130 | 8.8817842e-14% |
| pipa | 42/86 | 0/45 | 3.33066907e-14% |
| passaro | 15/290 | 0/290 | 1.00691677e-08% |
| tsuru | 117/1305 | 0/1265 | 1.00691677e-08% |
| dobra_natal_arvore | 136/478 | 0/385 | 9.88098492e-13% |
| dobra_natal_gorro | 96/316 | 0/240 | 3.77475828e-13% |
| dobra_natal_papai | 96/465 | 0/390 | 3.10862447e-13% |
| dobra_natal_sino | 122/492 | 0/400 | 2.18713936e-12% |
| dobra_natal_envelope | 130/432 | 0/345 | 2.66453526e-13% |
| dobra_natal_bota | 92/273 | 0/200 | 4.88498131e-13% |
| dobra_natal_rena | 118/463 | 0/385 | 1.92956762e-11% |
| dobra_natal_casinha | 56/202 | 0/150 | 1.55431223e-13% |
| dobra_natal_vela | 104/331 | 0/255 | 1.88737914e-13% |
| dobra_natal_estrela | 126/536 | 0/435 | 1.11022302e-13% |
| dobra_ano_chapeu | 136/494 | 0/405 | 1.44328993e-12% |
| dobra_ano_coracao | 154/918 | 0/825 | 1.36557432e-12% |
| dobra_ano_taca | 112/362 | 0/280 | 6.88338275e-13% |
| dobra_ano_cristal | 156/531 | 0/415 | 2.99760217e-13% |
| dobra_ano_relogio | 126/536 | 0/435 | 6.66133815e-14% |
| dobra_ano_envelope_sorte | 126/536 | 0/460 | 3.77475828e-13% |
| dobra_ano_garrafa | 92/384 | 0/310 | 3.55271368e-13% |
| dobra_ano_leque | 180/584 | 0/430 | 8.8817842e-14% |
| dobra_ano_balao | 90/318 | 0/240 | 2.22044605e-13% |
| dobra_ano_moeda | 154/713 | 0/610 | 1.08801856e-12% |
| v04_livro | nova | 0/20 | 1.11022302e-14% |
| v04_portas | nova | 0/70 | 4.4408921e-14% |
| v04_blintz | nova | 0/105 | 4.4408921e-14% |
| v04_carteira | nova | 0/70 | 2.22044605e-14% |

## Barco — métricas da malha-base (não do modelo renderizado)

| Série | Quadros | Candidatos aceitos | Máximo antes | Máximo no conjunto entregue |
|---|---:|---:|---:|---:|
| q20 | 39 | 39 | 12.0843% | 2.9263% |
| q21 | 41 | 38 | 6.3505% | 5.6288% |
| quadros | 37 | 36 | 12.2127% | 6.4857% |

3.920 arestas materiais. Todos os máximos acima ainda excedem a tolerância. Não comparar diretamente esses números com os erros das amostras renderizadas. Não foi comprovada a abertura do fundo, a continuidade das cores, a ausência de atravessamentos nem a montagem física Sonobe. O candidato pode ser alternado no aviso das etapas finais do barco.

## Máscaras e pop-ups
- 1242 malhas geradas (1.227 originais + 15 complementares), 0 reprovadas no critério topológico do auditor. Isso não significa ausência de todos os defeitos geométricos ou visuais.
- castelo_grande: 13 ângulos, 2275 arestas de contorno, 15028 diagonais comparadas, 0 violações, 0 distâncias de referência nulas excluídas, 0 divergências de correspondência.
- giro_caixa: 13 ângulos, 689 arestas de contorno, 8099 diagonais comparadas, 0 violações, 0 distâncias de referência nulas excluídas, 0 divergências de correspondência.

## Regressão complementar
100 rodadas, 3000 verificações em 30 perfis, 0 falhas. Alguns critérios usam dados de catálogo pré-calculados. Não houve nova bateria de 200 milhões. A validação visual pelo Chromium foi bloqueada por política do ambiente (ver v04_navegador.json); instalação real no Windows não homologada.

## Reprodução local
Na raiz do projeto com Node.js já instalado:

```sh
node auditoria/v04_receitas.cjs auditoria/v04_receitas_novo.json
node auditoria/v04_mascaras.cjs auditoria/v04_mascaras_novo.json
node auditoria/v04_popup.cjs auditoria/v04_popup_novo.json
node auditoria/ataques.cjs 100 auditoria/v04_regressao_novo.json
```

O relatório anterior à V04 foi produzido contra o index.html da V03 R04. Para reproduzi-lo com os scripts V04, aponte ORIGAMI_HTML para o index antigo. Os resultados posteriores das receitas unem a bateria geral e a repetição dos cinco casos após o segundo ajuste. A auditoria de máscaras abrange as malhas geradas, não a usabilidade de todos os moldes. O solver experimental é incluído como fonte; requer NumPy/Numba e entrada com uv, tri, q20, q21 e quadros em JSON. Não é necessário para abrir o site. Não há instalação automática de dependências.

## Arquivos e distribuição
Alterados: js/dobra_motor.js, js/receitas_basicas.js, js/origami_v02.js, js/mascaras_enciclopedia.js, js/popup180.js e js/oficina.js, também incorporados ao index.html. Novo js/barco_v04_candidato.js. Distribuição local download/OrigamiStudio_Computador.zip atualizada com os mesmos motores. A pasta desenvolvimento conserva os snapshots legados. Os BATs R04 de recuperação/execução foram removidos desta distribuição para não misturar checkpoints V03 e V04; seus relatórios antigos devem ser preservados. O arquivo de simulação separado simulador.html permanece legado, sem homologação nesta rodada.
