# Contornos editáveis de máscara no ORIGAMI

API browser: carregue `mascara-contorno.js`; execute
`OrigamiMaskSegmentV1.segmentar(ctx.getImageData(0,0,w,h), opts)`.
O resultado `contornos` contém `{id, tipo: 'externo'|'furo', pontos:[[xPx,yPx],...]}`,
com anéis fechados implicitamente. Não crie linhas de corte sem confirmação do usuário.
O grafo também contém `nodes` (coordenadas normalizadas e em pixels),
`edges`, área assinada, `mask` (Uint8Array 0/1), avisos e confiança heurística
não calibrada. Exteriores têm área assinada positiva no sistema de coordenadas de imagem.
As arestas são apenas contornos candidatos, não vincos nem triangulação.

Ordem de fontes: máscara binária fornecida por `opts.foregroundMask` (uma
amostra por pixel), alpha se a margem é majoritariamente transparente, modelo
de cor de fundo pela margem. `opts.threshold` ajusta o limiar do fundo de cor;
`opts.minArea` remove primeiro plano fragmentado, não preenche automaticamente
buracos. O modo alpha usa limiar 32/255. Redimensionar fotos grandes a 400–800 px
antes da triagem é recomendado; tamanho máximo 4 MP e 300 mil lados de contorno.
Escala para impressão, identificação de olho e boca, vincos, estrutura e
geometria 3D exigem outras entradas/motores; este código não é neural.

## Repetir

    node teste.cjs
    python validar_catalogo.py /caminho/ORIGAMI/assets/referencias_mascaras_gpt

As 46 imagens de catálogo foram carregadas como RGBA no Pillow e passadas
ao módulo real do Node, com lado maior limitado a 400 px. O relatório inclui
hash da entrada, contagens e diagnósticos, e a prancha mostra 12 sobreposições.
As regiões de primeiro plano mostraram cabelo, pescoço, roupa e sombras
fundidos ao papel em vários exemplos. Furos de fundo podem ser
distintos de aberturas do objeto, mas brilho, sombra e textura também
produzem falsos furos. A presença de anéis válidos não comprova fidelidade.
Na interface, mantenha revisão manual obrigatória e prefira máscara fornecida
ou transparência quando disponível.
