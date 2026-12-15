# Voo V1 — 15/12/2026

## Evidências
Comparação executada diretamente no motor JavaScript extraído de index.html (blob eed121195a7df39e540f13d9133e1607767a087f). Cinco modelos padrão, 108 combinações por modelo: 540 casos, 523.538 amostras da versão candidata.
- Antes: 540 trajetórias sem t=0; 277 sem amostra final no tempo informado; 27 com amostra abaixo do solo.
- Candidato: zero violações dos invariantes testados; 315 finais por contato do centro de massa com o solo, 225 por limite de 40 s. Erro máximo da norma do quatérnio: 4,44e-16.
- Dados individuais: voo_v1_2026-12-15.json. Os resultados são sintéticos, não observações experimentais.

## Integração
O motor original está embutido no HTML monolítico. A tentativa de atualizar o HTML completo pelo conector expirou. Este ramo contém o patch aplicável e o teste, mas não modifica o HTML automaticamente. Para aplicar:
```sh
node scripts/aplicar_voo_v1.cjs
node --test tests/voo_v1.test.cjs
```
O patch verifica unicidade dos trechos antes de escrever; se houver alterações concorrentes, falha sem alterar o arquivo. Revisar o diff e os testes das outras mesas antes de integrar. O teste também pode aplicar o patch em memória para validar o candidato sem mudar o HTML.

## Escopo e limites
Corrige amostras inicial/final, interpola contato do centro de massa com o chão, calcula tempo em estol proporcional ao intervalo, elimina corrente vertical artificial decorrente apenas de temperatura e separa enquadramento visual da força física. A bateria não acionou alteração de distância pela borda no motor antigo; não é prova de reprodução desse defeito. Não houve teste de navegador, de malha completa, do contato das pontas das asas, de dobraduras nem calibração aerodinâmica real. A atualização do instalador também está pendente. A animação por quadros usa intervalo nominal de 20 ms, com último intervalo potencialmente menor.

## Auxiliares
CIS, MRC, OTA e VOTRA foram localizados no GitHub; HIP não foi identificado. Não houve execução desses programas nem treinamento ou atualização de pesos. Os registros são candidatos a dados de regressão e não devem ser considerados treinamento validado. Não substituir os acervos existentes.
