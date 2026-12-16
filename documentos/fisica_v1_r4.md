# Física V1 — R4 (15/12/2026)

## Entregas
- Flambagem: carga crítica de Euler de faixa ideal, quatro condições de apoio, orientação MD/CD, limite de compressão opcional; placa retangular ortotrópica alinhada simplesmente apoiada sob compressão uniforme MD. Busca modal inteira com H=D12+2D66>=0. Não prevê pós-flambagem, esmagamento, imperfeições ou colapso da malha.
- Fadiga: regra linear de Miner para curva amplitude angular × ciclos até falha e ciclos fechados fornecidos pelo usuário. Interpolação log-log, sem extrapolação. A curva deve corresponder ao mesmo papel, vinco, ângulo médio, umidade e condições de ensaio. O resultado é triagem, não vida útil comprovada. O modelo não conta ciclos automaticamente nem considera sequência de carga. Orçamentos opcionais de energia plástica e deslocamento plástico permitem rejeitar uma dobra sem comprometer a geometria ou o histórico. Não inventa rasgo.
- Laboratório: abra `fisica_laboratorio.html` na raiz desta branch. Cinco operações conectadas aos módulos de cálculo, exemplos hipotéticos editáveis em JSON, resultados e erros. Bancada separada, sem alteração da interface empacotada ou do catálogo. Controlador testado com DOM simulado; navegador e aparência ainda não homologados.

## Evidências
11 baterias JavaScript executadas em V8, total 75.623 verificações, zero falhas. 13.537 verificações nas três novas baterias (7.504 flambagem, 6.008 fadiga, 25 controlador). Regressão V08/V09 comparada a main. O relatório `auditoria/fisica_v1_r4_regressao.json` contém os números. Os casos são sintéticos; não são testes laboratoriais independentes. Reproduzir na raiz:
```sh
node tests/fisica_v1_flambagem.test.cjs
node tests/fisica_v1_fadiga.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```

## Referências
- Equação modal ortotrópica: https://www.mdpi.com/2076-3417/13/10/6244
- Regra de Miner e limitações de sequência: https://help.solidworks.com/2024/English/SolidWorks/cworks/c_Theory_of_Cumulative_Damage.htm

## Pendências e bloqueios
Nesta R4 não houve nova execução dos auxiliares: tentativa de leitura do módulo MRC V4 retornou 404; acesso ao GitHub por git no container sem resolução DNS. Os registros R3 permanecem preservados, sem novos dados de treino ou atualização de pesos. HIP continua sem executável confirmado. Faltam integração completa com o simulador 3D e instalador, solver de contato distribuído, ruptura, pressão/esmagamento, calibração real, validação Python NERAEL e regressão do catálogo inteiro. Manter draft, não substituir main.
