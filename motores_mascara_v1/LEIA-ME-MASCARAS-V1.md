# ORIGAMI Studio · Reconstrução de máscaras por foto — V1 candidata

Projeto de Douglas Corrêa Cavasso. Base preservada: ORIGAMI c6d26d7.
Não é um instalador nem uma versão homologada para fabricação.

## Aplicação

- A Mesa V06 continua com as ferramentas existentes, histórico, importação e referências.
- Em **Adicionar máscara**, escolha a imagem. Abra **Reconstrução por imagem · prévia** e use **Sugerir a partir da foto atual**. O motor local ao navegador estima silhueta, triângulos e relevo; você vê a prévia e confirma (ou descarta). Desfazer recupera o traçado anterior.
- Em **Volume 3D**, ajuste as faces, aberturas e profundidade. Os vazados reconhecidos são candidatos, não cortes aprovados. Confirme dimensões e geometria.
- **Reconstruir com motores locais + neural** surge somente quando o servidor local está rodando e configurado com os pesos. O serviço roda em loopback, usa CROTA real para contorno, OTA/VOTRA para qualidade da observação e API neural VOTRA RelativeDepthQ4 para profundidade relativa (Depth Anything V2 Small, pesos Q4). Não envia imagens para serviços externos.
- Sem servidor/pesos, o modo navegador continua funcionando; não há chamada neural fictícia.

## Instalação de desenvolvimento (Linux testado; Windows não homologado)
Requer Python 3.12, Node.js, Git e dependências de `requirements-mascaras-v1.txt`.
Obtenha as cópias oficiais OTA, VOTRA e OCROTA nas revisões OTA 55d09ce, VOTRA 5a1c63c (API neural nativa) e OCROTA d89f0a78.
`python depth-neural/baixar_pesos.py` traz somente o modelo público fixado e verifica SHA-256.
```sh
python -m pip install -r requirements-mascaras-v1.txt
python depth-neural/baixar_pesos.py
python servidor_mascaras.py --ota CAMINHO_OTA --votra CAMINHO_VOTRA --crota CAMINHO_OCROTA --pesos depth-neural
```
Abra http://127.0.0.1:8787/ . A tela hospedada estaticamente não executa Python; ela permanece no motor heurístico incorporado. O modo de alta qualidade também funciona pela CLI `reconstruir_local.py`: gere JSON e importe na Mesa. `reconstruir_rgbd.py` usa RGB, máscara binária, matriz de profundidade alinhada .npy em metros e intrínsecos fx fy cx cy, além de identificação/calibração de origem; importa XY em mm e Z relativo ao plano mediano; regiões sem observação são bloqueadas. O painel rotula a origem RGB-D declarada.

## Provas executadas

- 46 imagens do catálogo: contornos detectados em 46, aberturas candidatas em 45, mas texturas e fundo confundem o algoritmo; 30/46 com escore heurístico inferior a .50. Não representa homologação visual.
- 13 verificações sintéticas do contorno + malha com triangulação Earcut 2.2.4.
- Chromium com API real: 4/4 imagens produziram malhas e preservaram o traçado antes da confirmação. Teste visual CIS com reprojeção da malha final, não só a segmentação:
  * gato: IoU global 0,350 → 0,649
  * raposa: 0,107 → 0,522
  * borboleta: 0,088 → 0,626
  * sintético: 0,898 → 0,979, três aberturas preservadas, IoU local ~0,92–0,93.
- O contorno dos olhos nas fotografias reais permanece inconsistente, pior que traços humanos históricos; não há alta fidelidade final ainda.
- Motor neural Depth Anything V2 Small Q4 executado com CPU em três fotos de referência, mapas relativos não constantes. Teste completo na página via serviço local + os três auxiliares: referência 42 gerou 171 nós, 212 triângulos, prévia sem mutação, entrada no Volume 3D. Relevo normalizado de 52,8 mm para a largura nominal; **não é medida real**.
- OCROTA: 92,64%→95,77% de IoU no controle sintético v01-gato; referência real sem anotação não permite IoU absoluto.
- OTA/VOTRA: duas vistas métricas sintéticas da geometria oficial v01-gato, 3.814 voxels comuns; controle estéreo mediana 1,20000005 m para 1,2 m, 98,41% cobertura. Importação real na Mesa do controle RGB-D plano: largura 291,6667 mm, Z=0, 3 aberturas, sem recalcular relevo. Não é captura física.
- UI: prévia, confirmação/undo, grafo inválido bloqueado, metadados exigidos no RGB-D, falhas de rede tratadas; não certifica fabricação.

## Fontes e licenças

- Código ORIGAMI: licença original; Earcut 2.2.4 (ISC, licença ao lado do código).
- Depth Anything V2 Small: https://github.com/DepthAnything/Depth-Anything-V2 (Apache-2.0); ONNX Q4 https://huggingface.co/onnx-community/depth-anything-v2-small-ONNX/tree/c3b6764/onnx (Apache-2.0). Pesos não inclusos; script fixa revisão e SHA.
- Os experimentos usam fotos já no catálogo oficial ou fixture sintética; não anexamos novas fotografias de terceiros.
- Nenhuma promessa de inferir a parte de trás a partir de uma única imagem; nem simulação, nem métrica visual prova adequação física.

Rollback: manter a versão original ou restaurar o diretório da revisão c6d26d7; históricos locais precisam de backup antes de mudar a página/endereço.

VOTRA neural publicado: https://github.com/douglascorreacavasso/VOTRA-Vis-o-ptica-Tridimensional-em-Rob-s-e-Ambientes/commit/5a1c63cbbf2fe4b25b40fe43277d0f1427247d53 . A revisão anterior aceita o adaptador legado local com os mesmos pesos, apenas como fallback.

Repetição independente após publicação VOTRA: a revisão 5a1c63c foi clonada diretamente da branch oficial; a operação completa do botão local no Chromium repetiu 171 nós, 212 triângulos, rótulo RGB estimado e chamada explícita à API nativa VOTRA. Não foi usado o adaptador legado nesta repetição. Evidência em testes/resultado-servidor.json.

OCROTA neural experimental: https://github.com/douglascorreacavasso/OCROTA/tree/lab/contorno-neural-v1 (db091f71). MLP e U²-NetP foram executados lado a lado; o GrabCut + tracker manteve melhor resultado nos controles utilizados. O ORIGAMI conserva o caminho estável de contorno, sem promover uma segmentação pior. Os candidatos permanecem disponíveis no OCROTA para novas comparações.
