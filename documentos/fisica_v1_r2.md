# Física V1 — rodada 2 (15/12/2026)

Candidato separado de main, sem homologação integral. Preserva o acervo e os testes anteriores.

## Capacidades
- `js/folha_v09.js`: contactFriction aplica Coulomb local com coeficientes estático e cinético informados, massa efetiva escalar, impulso normal fornecido, energia dissipada e velocidade tangencial residual. O impulso normal não é calculado por esta função. Não é solução global de atrito de malha.
- `js/fisica_material_v1.js`: material e strip fornecem massa, densidade, peso, rigidez de placa e de viga, tensão axial, tensão superficial de flexão e triagem de limites fornecidos. Sem parâmetros medidos, o limite é desconhecido. Não prevê rasgo, flambagem, plasticidade ou ruptura efetiva. Módulo de cálculo separado: ainda não conectado à interface empacotada.

Exemplo: `require('./js/fisica_material_v1.js').strip({gramatura_g_m2:80,espessura_m:0.0001,modulo_Pa:2e9},{largura_m:.21,comprimento_m:.297})`. Módulo elástico e espessura ilustrativos, não especificação de um papel real.

## Reprodução local
Na raiz, com Node:
```sh
node tests/folha_v08_integridade.test.cjs
node tests/folha_v09_auditoria.test.cjs
node tests/fisica_v1_papel.test.cjs
node tests/fisica_v1_atrito.test.cjs
node tests/fisica_v1_material.test.cjs
```
Para comparar a auditoria V09 com baseline, fornecer como argumento caminho para a versão anterior de folha_v09.js com sua dependência folha_v08.js disponível ao lado.

Resultados desta rodada: 8.219 + 4.114 + 7.214 + 8.008 + 12.013 = 39.568 verificações JS aprovadas; execução das funções de teste em V8. Das 2.048 trajetórias de dobra auditadas, 2.046 foram aceitas e duas rejeitadas, idênticas ao baseline. Não contar verificações como ciclos de pesquisa independentes. Em atrito, 4.000 casos verificam nova API, não são falhas antigas corrigidas; duas falhas de overflow realmente foram reproduzidas e corrigidas.

CIS/MRC/OTA/VOTRA: os números registrados na R1 foram reproduzidos nesta rodada em Python local com rotinas transcritas e dados sintéticos. Proveniência corrigida nos registros de treinamento dos respectivos repositórios. HIP não localizado como executável. Sem treino de pesos. Sem capturas 3D reais.

NERAEL Python: candidato R1 ainda requer execução integral da suíte (container sem acesso de rede para obter o arquivo). Sem validação experimental de material, contato de malha global com atrito, ou regressão completa de catálogo. Não mesclar nem gerar instalador de produção apenas com estas evidências.
