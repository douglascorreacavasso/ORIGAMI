# Mesa de Mimetismo Fotográfico V5

## Confirmação V4
GitHub Actions 49558067105 terminou com sucesso nos dois jobs. Chromium real (Ubuntu 24.04) processou 45/45 fotos, 180 condições fotométricas, gerou 45/45 malhas sem erro de execução, não registrou erros de página ou testes da interface. O artefato 16886288634 contém capturas e relatório. A auditoria Python com CIS/MRC/OTA/VOTRA também concluiu 45/45 fotos. Não houve aprovação visual nem medida de profundidade.

## V5 — colisões adjacentes
Novo núcleo de auditoria identifica triângulos com índices em comum e diferencia a junção permitida (vértice ou aresta), sobreposição além da junção, duplicidade e caso numericamente indeterminado. O teste combina recorte coplanar e intervalos na reta de interseção de planos; integra-se à revisão de malha existente. Não corrige automaticamente a geometria nem calcula espessura, colisão dinâmica ou tolerância de montagem. Executadas 4.803 verificações do núcleo em 300 cenários sintéticos (com troca de ordem dos pares) e três testes de relatório. A bateria V5 de Chromium executa a nova auditoria nas 45 malhas; seus resultados devem ser lidos nos logs, sem pressupor aprovação.

## Aprendizado supervisionado
A página rotular_v5.html permite revisar cada segmento histórico contra a fotografia, confirmar, rejeitar ou marcar como incerto, acrescentar justificativa, armazenar no navegador, exportar/importar JSON e remover rótulos. Nenhuma alteração no catálogo. As coordenadas e identificadores devem coincidir com o acervo. Não há rótulos humanos novos nesta rodada.
O treinador experimental usa extração MRC V6 em faixas de imagem ao redor do segmento, uma camada neural oculta de 12 unidades, normalização apenas no treino, classes balanceadas e holdout por ID de referência. Exige pelo menos seis referências e 60 rótulos binários, com duas classes nos dois grupos. Rótulos incertos não treinam. O teste sintético `--selftest` é separado; não representa aprendizado em fotos reais. Não substitui pesos dos motores auxiliares, não gera faces nem promove automaticamente o modelo. Referências do mesmo objeto em diferentes vistas ainda podem compartilhar informação: validação externa por objeto é necessária.

## Reprodução
`node mesa_mimetismo/adj_v5.test.cjs`
`python mesa_mimetismo/auditar_browser_v5.py` (Playwright/Chromium)
`python mesa_mimetismo/treinar_rotulos_v5.py --selftest`
`python mesa_mimetismo/treinar_rotulos_v5.py --labels origami-rotulos-v5.json --mrc ../MRC --out modelo-experimental.json` (NumPy, SciPy, OpenCV e checkout do MRC)
Execução V5 configurada: 49598346241. Sem homologação de Windows, treinamento real, integração HIP ou aprovação física. A branch principal e o instalador permanecem intactos.
