# ORIGAMI · Aberturas de uma máscara binária revisada

Candidata experimental, baseada em 1f8c46a19d9483bff7a87068381df3ea42b6e13b.
Não substitui o ramo anterior, o fluxo RGB automático, o servidor de modelos
ou o instalador. Na Mesa de Mimetismo, carregue uma fotografia e, em
**Reconstrução por imagem · prévia**, escolha **Carregar recorte binário revisado**.
O arquivo é PNG opaco e sem cinza: branco é papel, preto representa fundo e
vazados; exige dimensões e alinhamento idênticos aos da foto (até 1.048.576
pixels, PNG até 10 MB). O arquivo é lido localmente, sem envio ao servidor.
Revise a prévia e só então confirme, como rascunho. Use Desfazer para recuperar
o traçado anterior; abortos não aplicam nenhuma mudança.

A V1 descartava aberturas abaixo de max(8 pixels, 0,1% da área exterior),
inclusive quando a máscara binária era fornecida. Este modo opt-in não
reaplica esse piso, não remove ilhas silenciosamente, rejeita caso ambíguo,
e garante equivalência nos centros dos pixels antes de aceitar a simplificação
do contorno. Divide juntas T colineares para que as malhas preservem o suporte
ao redor dos vazados. Limites conservadores: uma silhueta, até 12 vazados e
160 vértices de contorno; se o recorte não couber sem perder equivalência, há
abstenção. A imagem original não é apagada ou regravada. Máscara revisada não
é rótulo automático nem medição de relevo. A equivalência da frente não
homologa espessura, reverso, resistência, vincos ou fabricação.

## Evidência

- Chromium de verdade, importação e aplicação da prévia com a mesma máscara
  para a V1 e a candidata; material medido na reprojeção da **malha exportada**:
  14 controles sintéticos, incluindo controle sem vazados, com 39 vazados
  conhecidos. V1: 13/39 e 302 pixels divergentes; candidata: 39/39 e 0 pixels
  divergentes nos centros dos pixels. O CIS oficial comparou PNGs alinhados
  sem reajuste. Controles de dimensões não correspondentes e ilhas recusados.
- Caminho RGB automático preservado: 4/4 malhas do teste integrado (gato,
  raposa, borboleta e sintético), idênticas ao JSON histórico. Nas fotos reais,
  as anotações são aproximadas e os olhos permanecem inconsistentes (inclui
  raposa sem vazados). Este trabalho **não corrige a segmentação automática**
  nem publica nova métrica em foto real. O recorte revisado tem intervenção humana.
- MRC nativo, _regras1, 108 casos sintéticos (72 treino/36 reserva por família):
  achou o sinal por área em 36/36, assim como o piso exato da V1. Não promovido,
  sem interpretação probabilística ou alteração do fluxo.
- OCROTA d89f0a78: regressão no controle sintético v01-gato, IoU
  0,926388→0,957686; não atesta os olhos reais.
- OTA 55d09ce/VOTRA 5a1c63c: controle de duas vistas sintéticas, 3.814 voxels
  comuns e estéreo de 1,2 m recuperado com mediana 1,2000000477 m e 98,41%
  de cobertura. Não é captura física. Nenhum treino ou peso novo nesta rodada.

```sh
python mesa_mimetismo/build_local.py
python motores_mascara_v1/testes/teste-mascara-revisada.py --cis CAMINHO_CIS/comparar_capturas.py --chromium CAMINHO_CHROMIUM --output resultado.json
python motores_mascara_v1/testes/triagem-mrc-mascara.py --mrc CAMINHO_MRC/programa/ferramentas/padroes_auto.py --output mrc.json
```

CIS fonte comparador oficial 07e3182be9fc62fd3257e64cc961e58abcd5e0c5
(blob 1d8344c5f7b7215f033ea2572470ce4f384c1bad).
MRC fonte de triagem f8e2fbbedd5e87fb01a06db0736e7f53be50eb79
(blob fb00f4e6884bc57ec393d0094dec86d6265b237e).
