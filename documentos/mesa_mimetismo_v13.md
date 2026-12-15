# V13 — proposta de correspondência fotométrica
A partir de um marco manual de origem e uma câmera alvo calibrada, busca em faixa de profundidade do nó atual. Correlaciona patches locais normalizados (ZNCC), rejeita baixa textura, baixa correlação, ambiguidade e ausência de alternativa distante. Somente proposta; usuário precisa adotar e depois validar a reprojeção. Sem classificação anatômica automática. Fotografias ficam na sessão. A origem é preservada ao trocar de câmera, mas invalidada por estado de geometria incompatível. Não treina rede neural.
## Testes executados
7 casos e 500 deslocamentos sintéticos (corretos 500, abstenções 0, incorretos 0). Foram decodificados 45 JPEGs reais e testados cinco pontos fixos por foto em quatro transformações sintéticas da mesma foto: 900 casos. Não são pares multivista reais.
| condição | correto | incorreto | abstenção |
|---|---:|---:|---:|
| shift | 160 | 0 | 65 |
| dim | 138 | 1 | 86 |
| noise | 129 | 1 | 95 |
| occlusion | 0 | 20 | 205 |
Oclusão: qualquer proposta é erro, pois o marco foi ocultado. Correto nas demais condições significa ≤1 px na grade reduzida de análise, não na imagem original. Os erros são preservados no relatório. Nenhuma promoção a modo automático. Testes puros JS; sem homologação DOM, motores auxiliares ou calibração real. Uso: Volume 3D > Marcos multivista > Marcação visual > Sugerir correspondência. Capture origem, troque câmera, importe foto, sugira, revise círculo magenta, adote e recalcule. 
