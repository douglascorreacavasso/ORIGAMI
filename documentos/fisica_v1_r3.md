# ORIGAMI — Física V1, rodada 3 (15/12/2026)

## Novidades
- `js/fisica_ortotropica_v1.js`: elasticidade ortotrópica linear sob tensão plana. Recebe E_MD, E_CD, G_MDCD, nu_MDCD, gramatura e espessura, calcula nu recíproco, matriz constitutiva, rigidez à flexão, módulo direcional, tensões, momentos e energia. Ângulos em radianos, deformação de cisalhamento de engenharia. Parâmetros são fornecidos, não estimados a partir da gramatura.
- `js/fisica_vinco_v1.js`: vinco elastoplástico perfeito com memória angular, retorno elástico, dissipação plástica, deslocamento plástico acumulado e limite angular. O acumulado é indicador de histórico, não previsão de fadiga. A função foldTransaction conecta a evolução do vinco à auditoria de colisão existente (folha_v09); só confirma o estado material após aceitação geométrica. O chamador deve preservar o mesmo eixo, sinal e estado angular ao longo da história.
- `js/papel_v03.js`: proteção adicional contra vetores com coordenadas ausentes, inclusive vértices excedentes. Duas falhas reproduzidas, corrigidas e registradas.

## Reprodução
Na raiz do repositório, com Node:
```sh
node tests/fisica_v1_ortotropica.test.cjs
node tests/fisica_v1_vinco.test.cjs
node tests/fisica_v1_esparsos.test.cjs
```
A regressão cumulativa também executou as cinco baterias documentadas na R2. Os resultados estão em auditoria/fisica_v1_r3_regressao.json: 62.086 verificações aprovadas em oito baterias, das quais 22.518 correspondem às três novas baterias. Foram 2.048 trajetórias no teste de colisão anterior, com 2.046 aceitas e duas rejeitadas, sem alteração frente ao baseline. Contagem de verificações, não de experimentos físicos ou ciclos autônomos.

## Auxiliares
CIS: seis ângulos sintéticos e distorção de largura de 10%; MRC: 240 observações e mudança de regime plantada no índice 120; OTA: 320 pixels discordantes; VOTRA: exclusão das 320 amostras métricas correspondentes. Executadas em Python local as rotinas isoladas transcritas do código consultado, não os aplicativos completos. Dados novos nos PRs auxiliares, sem alteração de pesos. HIP não localizado como executável; revisão matemática manual não equivale ao HIP.

## Limites e portão de qualidade
Ainda não há calibração com papel medido, previsão de ruptura/fadiga, atrito distribuído na malha, solver de casca não linear, homologação de todos os modelos, integração com a interface empacotada ou confirmação de testes Python completos do NERAEL. Não alterar main nem substituir instaladores até validação integral.
