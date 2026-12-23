# Experimento independente: FISCAL + ORIGAMI

Não modifica o motor de dobra, não ativa FISCAL por padrão, não instala nada. Candidato diagnóstico offline, exclusivamente papel virtual. Base ORIGAMI `bff9fc643ca1f2e431256c5c6ad92cbb440ea898`, JS blob `e6276c9bdecbc9c7829839b8e8fbce40d381dd35`. FISCAL 0.1.0, commit MOTRIZ `b7d5206a0f1d61c960220101b72b2efe4ba90fc2`, Python blob `79530f9764589c513b55d84c7b6995df087b04b3`, contrato `2339a11a336245bef7a3963a3f22ebe471a81c89`. Use diretório local somente com fonte autorizada e pin verificado; não baixa dependências.

```sh
node experiencias/fiscal-ab/auditar.cjs < casos.json
node experiencias/fiscal-ab/auditar.cjs --fiscal --motor-dir /diretorio/local/fiscal/0.1.0 < casos.json
FISCAL_DIR=/diretorio/local/fiscal/0.1.0 node experiencias/fiscal-ab/testar.cjs
```

Entrada: lista de {id,mode,faces}, cada face {pts:[[x,y,z,u,v],...]}. Só mode "thin" habilita FISCAL (modelo ideal de espessura nula, faces convexas e planas correspondentes; indicação do chamador, não inferida). Quadros em camadas, folga desconhecida e pontes não são equivalentes. Diagnóstico não decide a geometria nem modifica estado. Python 3.10+ disponível localmente, Node; variável ORIGAMI_PYTHON na CLI. Sem rede. Não afirmar física real.

## Evidência

96 adversários/controles virtuais (4 pares dimensionais, 4 ângulos, deformação/rasgo/transformação rígida, 8 controles geométricos de cruzamento, 4 malformações, 20 quadros nativos em camadas). Posições de 16 dobras verificadas independentemente por rotação analítica de eixo; coordenadas oriundas de API real `posar`, `quadro`, e `auditarIntegridade`. 16 transformações rígidas positivas e contraprovas de deformação. Testados quatro exemplos oficiais FISCAL (4/4). Ambiente Node v24.24.0, Python 3.12.16.

| Comparação | Corretos |
|---|---:|
| Integridade nativa | 73/96 |
| Nativa + custo de abertura de costura < 5e-5 em papel fino | 93/96 |
| Validação topológica + nativa + FISCAL estrito | 96/96 |
| FISCAL cru, somente entradas estritas válidas | 72/72 |
| Abstenções em camada intencional | 20/20 |

FN = defeito não sinalizado, FP = papel aceito como válido pelo oráculo mas sinalizado. O ganho de três casos restante é exclusivamente do preflight topológico (degenerado, vértice repetido, autointerseção), não ganho isolado de FISCAL. Sem abstenção, FISCAL reprovaria 16/20 quadros de camadas que o motor nativo aceitou. Assim **rejeitada promoção a gate padrão**, preservada apenas inspeção independente opt-in. Costura nativa usa tolerância diferente da métrica do FISCAL; números não extrapoláveis a escalas ou receitas arbitrárias. Fonte e testes nativos não alterados; regressão experimental cobre 20 quadros nativos, não toda a suíte das receitas existentes. FISCAL não mede energia, materiais, espessura, fricção, dinâmica ou certificação física. Limite 250 casos, 600 faces por caso, 64 vértices por face; faces convexas estritas. Limites não são prova de desempenho no máximo. Erros no FISCAL não são aprovações. Nenhum dado privado, hardware, câmera ou fabricação. 
