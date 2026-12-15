# Módulo 19 — Estúdio de Criação Livre V1 (candidato)

Abra `estudio_livre.html` na pasta do projeto, com `js/dobra_motor.js` e `js/estudio_livre_v1.js`. Não substitui o editor de Dobras anterior. A página de entrada e o pacote desktop original não foram modificados nesta rodada.

## Recursos

- Desenho de eixo por dois pontos e escolha explícita do lado móvel, entrada numérica e grade de encaixe.
- Geração de eixos vertical/horizontal/diagonal, vale/montanha, vinco sem dobra persistente e filtro de camadas.
- Seleção de passos, substituição, exclusão, transformação do eixo (translação, rotação, reflexão) e inversão do lado.
- Histórico de até 50 alterações, desfazer/refazer, importação e exportação JSON, exportação SVG do padrão de vincos.
- Prévia ortográfica da geometria do motor, azimute, elevação e andamento da animação.
- Operações transacionais: reexecução da sequência antes de aceitar edição/importação; limite de 32 passos e 128 faces; rejeição de entradas inválidas, falta de vinco útil, área perdida, falha de acomodação ou auditoria geométrica reprovada.
- Unidade de folha do motor = 20 cm neste editor. Dimensões aceitas de 2 a 40 cm. Transformações usam unidades do motor.

## Testes reproduzíveis

```sh
node tests/estudio_livre_v1.js
node tests/estudio_livre_estresse_v1.js
```

Executados no runtime JavaScript com o código do motor obtido do GitHub: 240 operações sintéticas aceitas, 263 asserções na bateria funcional; 192 tentativas adicionais em 24 projetos, 126 aceitas e 66 rejeitadas. Um dos bloqueios ocorreu em um quadro intermediário (25%); os demais, por eixo sem vinco útil/camada inexistente. Profundidade máxima efetivamente aceita no estresse: seis passos. A segunda bateria verificou preservação do estado em todas as rejeições. Consulte os dois JSON de auditoria e o JSONL com 192 experiências sintéticas.

## Integrações externas e aprendizado

CIS (interface local Python), MRC (núcleos MCR_V4/MCR_V6), OTA (percepção visual), OCROTA e VOTRA foram localizados ou tiveram documentação consultada. HIP não foi identificado inequivocamente. Nenhum desses programas foi executado neste ambiente. O teste do motor nativo é independente, não é substituto de CIS, MRC, HIP, OTA ou VOTRA. O JSONL contém rótulos de aceitação do algoritmo, não verdade física, imagens rotuladas ou resultados de treinamento. Nenhum peso neural foi alterado. A integração futura requer contratos de entrada/saída específicos e resultados reproduzíveis, sem promover automaticamente o que não foi validado.

## Limites para homologação

- A interface passou apenas na análise sintática do script; não houve navegador real, screenshots, WebGL, verificação de acessibilidade ou testes manuais.
- A projeção usa ordenação de polígonos por profundidade média, não z-buffer. Pode representar oclusões incorretamente.
- A auditoria de três amostras intermediárias não prova ausência de colisões em toda a trajetória, nem fabricação física. O motor atual pode corrigir folgas e apresentar aproximações.
- O editor trata dobragem simples/linhas de vinco; não implementa ainda curvas, cortes, edição livre de malha, vincos locais arbitrários ou sistema de física contínua.
- Não houve regressão de todo o acervo, integração ao menu principal ou atualização do pacote de instalação. Manter candidato separado até validação externa e visual.
