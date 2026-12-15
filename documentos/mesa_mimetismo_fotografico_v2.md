# Mesa de Mimetismo Fotográfico — evolução V2

A branch experimental mantém os 45 JPEGs e traçados originais byte a byte. Não substitui a versão aprovada.

## Melhorias
- Concordância unilateral entre traçado e gradientes, respeitando a rotação da foto e recusando comparação direta após frontalização.
- Simetria aparente por distância de segmentos e eixo vertical, sem interpretar vistas laterais/oblíquas como defeitos.
- Auditoria da malha com componentes conectados por vértices, duplicidades, degeneração, orientação e vértices não usados. Colisões globais não testadas.
- Bancada de comparação visual original/traçado/gradientes e exportação PNG/JSON; execução em navegador ainda não homologada.
- Auditoria Python em lote: CIS (YIQ/SSIM), MRC (extratores e simetria nas vistas frontais), OTA (GrabCut ROI), VOTRA (inspeção com profundidade desconhecida), painéis PNG. MRC e CIS não são substitutos de validação geométrica; não há calibração.
- Workflow de auditoria com as quatro dependências, sem publicação automática de fotografias fora do ORIGAMI.

## Evidência executada
1738 verificações no núcleo V2 sem falhas, incluindo 135 verificações em 45 traçados históricos (2537 segmentos; 22 frontais, 18 oblíquos, 5 laterais). As demais são sintéticas. Não houve leitura computacional de pixels das 45 fotografias nesta execução. Três referências foram inspecionadas visualmente: gato 01, borboleta 18 e raposa 46, sem aprovação de fidelidade. V1: 1504 verificações sintéticas anteriores.

27 cenas sintéticas adicionais foram executadas com funções individuais extraídas de CIS, MRC, OTA e VOTRA. CIS: concordância perceptual e SSIM não diminuíram quando aplicada restauração ideal conhecida. OTA: IoU 1,0 em formas simples e ROI fornecida. MRC: 27 matrizes finitas. VOTRA: 27 casos sem falsa profundidade métrica. Esses resultados não homologam os aplicativos completos e não constituem treino neural. Registros nos quatro repositórios: documentos/ORIGAMI_MIMETISMO_V2_EXPERIENCIA.json.

## Reprodução
`node mesa_mimetismo/audit_v2.test.cjs`
`python mesa_mimetismo/auditar_auxiliares.py --cis ../CIS --ota ../OTA --votra ../VOTRA --mrc ../MRC --out resultado_foto_v2`
Dependências: NumPy, SciPy e OpenCV; os caminhos devem corresponder aos checkouts reais. O workflow está configurado; sua execução e resultados não foram confirmados nesta rodada. HIP não foi localizado inequivocamente. Treinamento neural, verificação de colisões 3D globais, profundidade e revisão no Windows permanecem pendentes.
