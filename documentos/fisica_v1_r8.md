# ORIGAMI Física V1 — R8 (15/12/2026)

## Tensões e forças internas
O módulo `js/fisica_membrana_v1.js` calcula a deformação de Green–Lagrange de cada triângulo a partir das coordenadas materiais UV em metros e das posições 3D. Usa a matriz constitutiva ortotrópica de tensão plana existente, orientação das fibras global ou por face, tensões de segunda Piola–Kirchhoff, energia elástica e forças internas nodais como gradiente negativo da energia. Distribui a massa de cada triângulo entre seus vértices e soma as contribuições. A deformação é independente de rotações rígidas; as tensões retornadas estão no referencial material e não são tensões de Cauchy. Rejeita topologia inválida e deformações acima da faixa de pequenas deformações especificada (limite máximo admitido pela API: 0,05).

O cálculo é uma membrana elástica, não uma casca completa: não inclui flexão interna entre elementos, enrugamento, forças de vincos, ruptura espontânea ou condições de contorno. A energia e as forças internas são diagnósticos para uma configuração dada, ainda não aplicados à integração dinâmica. Não substituir a restrição de inextensibilidade do modo dobradura por elasticidade sem uma separação explícita dos modos. Parâmetros dos exemplos são hipotéticos, não calibração.

## Dinâmica adaptativa
`js/fisica_adaptativa_v1.js` encapsula o passo R7. Em caso de rejeição por trajetória, métrica ou não convergência, divide o intervalo ao meio, sujeito a profundidade, orçamento de tentativas e duração mínima. Se todos os subpassos forem aprovados, confirma o intervalo completo; caso contrário restaura a entrada e contabiliza os subpassos descartados. Mantém as verificações de integridade e colisão de R7. Não calcula o instante exato do impacto nem resolve penetração inicial, cascas deformáveis ou contatos persistentes por correção de posições.

## Bancada e verificações
A bancada independente oferece 14 operações, incluindo tensões e forças da membrana e avanço adaptativo. Foram testados o carregamento CommonJS e os scripts globais na ordem do HTML, com DOM simulado; não houve inspeção visual em navegador real.

Nesta rodada, 29.277 verificações finais aprovadas em seis baterias selecionadas:
- Membrana: 4.902 (700 configurações sintéticas e duas verificações de rejeição).
- Subpassos: 2.503 (500 colisões sintéticas e três verificações adicionais).
- Regressões: 12.507 ortotropia, 6.004 contato, 3.209 dinâmica.
- Controlador: 152 (76 em cada modo de carregamento).

Reprodução na raiz:
```sh
node tests/fisica_v1_membrana.test.cjs
node tests/fisica_v1_adaptativa.test.cjs
node tests/fisica_v1_ortotropica.test.cjs
node tests/fisica_v1_contato.test.cjs
node tests/fisica_v1_dinamica.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```
Relatórios JSON em auditoria/fisica_v1_r8_*. A execução desta rodada usou V8 e funções de teste recuperadas do GitHub. Não reexecutou todas as outras baterias históricas.

## Auxiliares
Foram efetivamente executadas em Python local transcrições das rotinas CIS, MRC, OTA e VOTRA recuperadas dos repositórios, com NumPy 2.3.5 e OpenCV 4.13.0: CIS detectou 3 px de largura acrescentada (IoU 0,95238); MRC detectou alteração plantada no índice 200 de 400; OTA detectou 432 pixels discordantes e 168 pixels de borda; VOTRA excluiu as 432 amostras da região com falha após o filtro OTA. Registros sintéticos publicados nos respectivos branches auxiliares; não são capturas reais do ORIGAMI nem atualização de pesos de redes neurais. HIP independente não confirmado; não executado.

## Pendências
Integração das forças internas com um solver de casca e restrições, flexão interelementar, propagação espontânea de fissuras, esmagamento localizado com atualização geométrica, fluência irreversível, difusão espacial de umidade, calibração real, homologação de navegador/catálogo/instalador e treinamento efetivo de pesos. Git direto no container continua falhando por DNS; NERAEL Python integral não executado. Manter PR em draft e main intacta.
