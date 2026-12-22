# ORIGAMI × CIS — benchmark visual de máscaras a partir de fotos

**Dados.** Referências oficiais embutidas no ORIGAMI `c6d26d7df8c22c0488c831f4afeea99caf8f5c5a`, arquivo `mesa_mimetismo/src/references.json`, IDs 1, 4 e 18. As fotografias não são copiadas aqui; o roteiro as usa em memória a partir da cópia oficial. Seleção: dois volumes (gato e raposa) e uma máscara de olhos (borboleta), cujo histórico diz apenas “Aprovado para iniciar 3D”. As anotações manuais estimam o contorno de papel e olhos tal como **vistos na foto**, não profundidade. As fotos não fornecem boca aberta identificável; não pontuamos boca nelas. A fixture PNG sintética, de autoria deste teste, tem 2 olhos e boca vazados definidos pelas mesmas coordenadas do oráculo.

**Entradas distintas.** `auto`: importar foto numa mesa nova, aguardar o detector de segmentos da interface, aceitar os segmentos e tentar gerar faces. `rastreio_historico`: usar as linhas humanas já embutidas; não é detecção automática. O encaixe da malha não é deslocado, girado ou escalado para maximizar a nota. Uma saída sem malha conta como falha de geração e não entra em médias dos casos concluídos; não é “zero defeitos”.

**Métricas.** IoU do material global, IoU do material em torno de cada abertura e MAE RGB + manchas de pixels divergentes pelo CIS oficial sobre as imagens binárias alinhadas. Não use a ausência de pixels como sinônimo de um buraco correto: IoU de abertura só é calculado se o anel de papel que a circunda estiver pelo menos 70% coberto. É uma barreira explícita de diagnóstico, não certificação de corte ou montagem. Relatar sempre o número de casos válidos, não só a média. O conjunto é pequeno e não deve ser usado para treinar e testar no mesmo grupo.

## Rodar

1. Sirva o ORIGAMI localmente na porta 53219 e rode `python roda_baseline.py CAMINHO_DO_ORIGAMI/mesa_mimetismo/src/references.json [--chromium /caminho/chromium]` (Python, Pillow, Playwright).
2. Com `comparar_capturas.py` do CIS original na revisão `07e3182be9fc62fd3257e64cc961e58abcd5e0c5`: `python pontuar.py baseline-geometria.json --cis /caminho/CIS/comparar_capturas.py --saida baseline-metricas.json` (Python, NumPy, Pillow).
3. Um candidato usa estrutura `{ "1": { "candidato": { "ok": true, "nodes": [[u,v], ...], "faces": [[indice, ...], ...] } } }` (também chaves 4, 18 e sintetica). Índices inteiros a partir de zero; coordenadas normalizadas pelo quadro da foto, origem no topo esquerdo, malha sem faces sobre as aberturas. Fornecer projeção 2D obtida efetivamente da geometria final, não uma segmentação ideal no lugar da malha.

## Resultado medido

O baseline também chama `ORIGAMI_TEST.mesh()` e inverte seu centramento/escala para reprojetar os triângulos na foto. Nas quatro cenas, a malha automática saiu do exportador; isso não certifica que a silhueta, os vazados ou a montagem estejam corretos. As modalidades `*_faces_planas` e `*_malha` nunca devem ser somadas como casos diferentes.

| Referência | IoU malha automática atual | IoU malha do traçado histórico | IoU segmentação 2D nova | IoU dos olhos E/D, segmentação nova |
| --- | ---: | ---: | ---: | --- |
| Gato (1) | 0,35032 | 0,85743 | 0,65219 | 0,00000 / 0,14953 |
| Raposa (4) | 0,10650 | 0,85130 | 0,51248 | 0,17890 / 0,04276 |
| Borboleta (18) | 0,08794 | 0,82788 | 0,62606 | 0,15612 / 0,77395 |
| Sintética | 0,89781 | N/A | 1,00000 | 1,00000 / 1,00000; boca 1,00000 |

E/D são lados esquerdo e direito **da imagem**. Nos olhos/boca da sintética, o baseline automático preencheu o interior (IoU de abertura 0 nos três). A nova segmentação melhorou o contorno geral em todas as amostras, mas fica abaixo do traçado histórico e não preservou os dois olhos reais com qualidade consistente. Uma boa primeira ação é apresentar cada abertura como sugestão não confirmada e exigir edição/revisão quando faltar suporte local ou a concordância for baixa. O banco é pequeno e não mede generalização. Para o candidato segmentador em raster, aceite `{"ok":true,"raster":"arquivo.png"}` na modalidade `segmentacao_2d`, branco=papel e preto=fundo/vazado; o resultado indicará `malha_valida:null`.
