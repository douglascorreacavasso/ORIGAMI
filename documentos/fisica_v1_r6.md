# Física V1 — R6 (15/12/2026)

## Ruptura prescrita
`js/fisica_ruptura_v1.js` separa uma folha triangulada em dois componentes independentes por caminho simples de arestas internas, de uma borda à outra. O caminho é fornecido pelo chamador, não calculado a partir das tensões. A energia necessária é comprimento do caminho × energia de rasgo por unidade de comprimento (J/m, fornecida). A operação é rejeitada se faltar energia, o caminho não separar exatamente duas peças, a topologia ou a métrica não forem aceitas pelo V08 ou a área não for conservada. Cada peça retém seus índices de origem, faces, posições e massa derivada da gramatura. Não altera a folha de entrada. As bordas recém-separadas ainda coincidem espacialmente: não há solver de abertura da fissura, propagação espontânea, rasgo interno incompleto, remalhamento ou colisão pós-ruptura. Os componentes não são inseridos automaticamente no simulador.

## Esmagamento e recuperação
`js/fisica_esmagamento_v1.js` implementa modelo unidimensional de compressão transversal controlada por pressão, com elasticidade linear, escoamento e endurecimento linear positivo. A deformação plástica acumulada não diminui durante descarga, a componente elástica se recupera, e o estado mantém dissipação em J/m³. Rejeita pressão inválida ou deformação acima do limite fornecido sem comprometer o estado anterior. Não representa esmagamento localizado, histerese viscoelástica, fluência, dano de fibras ou mudanças na área. Os parâmetros precisam de calibração experimental; exemplos são hipotéticos.

## Laboratório
`fisica_laboratorio.html`: dez operações, incluindo ruptura prescrita, carga/descarga e interpolação ambiental. Status distingue candidato rejeitado de cálculo concluído e de consulta fora da calibração. Interface independente, controlador testado com DOM simulado, sem validação em navegador ou instalador.

## Testes
Nesta rodada: 24.464 verificações aprovadas, zero falhas, em cinco baterias (3.603 ruptura, 10.802 esmagamento, 6.004 contato reexecutado, 4.003 calibração reexecutada, 52 controlador). 600 grades sintéticas para ruptura e 1.800 conjuntos para compressão. As demais baterias históricas não foram reexecutadas. Relatório: auditoria/fisica_v1_r6_regressao.json.
```sh
node tests/fisica_v1_ruptura.test.cjs
node tests/fisica_v1_esmagamento.test.cjs
node tests/fisica_v1_contato.test.cjs
node tests/fisica_v1_calibracao.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```

## Auxiliares
Executadas em Python local as transcrições isoladas das rotinas recuperadas CIS/MRC/OTA/VOTRA, com NumPy 2.3.5 e OpenCV 4.13.0, dados sintéticos e helper RGB local. CIS: deslocamento de 6 px, IoU 1→0,6; MRC: mudança plantada no índice 160 de 320; OTA: 384 pixels discordantes; VOTRA: 384 amostras válidas no controle, zero na região com falha filtrada. Registros publicados em quatro branches auxiliares. São casos rotulados, não treinamento de pesos ou validação visual da ruptura real. HIP continua sem executável confirmado.

## Pendências
Detecção automática de contato, solver de casca e integração de posições, propagação de fissura por critérios de tensão/energia, dinâmica de umidade/fluência, calibração laboratorial, integração ao simulador e instalador, execução integral NERAEL Python, regressão de catálogo e treinamento de pesos. Manter main e modelos aprovados intactos; PR em draft.
