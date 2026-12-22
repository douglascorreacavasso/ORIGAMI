# ORIGAMI Studio — Mesa de Pop-up V1 (candidata)

Base preservada: c6d26d7df8c22c0488c831f4afeea99caf8f5c5a. Mesa de 180°.
Autor do projeto: Douglas Corrêa Cavasso. Contato e licença: repositório oficial.

## Uso
Abra a Mesa Pop-up no simulador existente, selecione 180° e expanda **Editor de fabricação**.
Adicione um V ou escolha uma peça: nome, cor, vínculo, direção e ponto de colagem; ajuste ângulos de cola e vinco dos dois lados; escolha uma superfície, edite o contorno exterior em coordenadas cm e adicione um desenho impresso no painel. Aplicar não recria o livro. Um desfazer local restaura a edição anterior se a cena não mudou. Furos internos, ferramentas livres e mecanismos especiais continuam no editor existente; não foram implementados neste painel. Antes de fabricar, execute **Auditar abertura e fechamento** e exporte o JSON.

## Testes reais
- Seis casos: cinco defeitos de contrato encontrados pelo HIP (NaN na abertura/vinco, contorno vazio, nulo e colinear) e controle válido. Corrigidos no resolvedor: entradas inválidas não geram malha.
- Teste de estresse: 2, 4, 8, 16 peças V simultâneas, 182 amostras por cena, ida e volta, sem divergência de geometria ou atravessamento detectado nas amostras. Controle com cruzamento, articulação inviável, pai ausente e ID duplicado detectados; orçamento reduzido retorna inconclusivo. Ver auditoria/popup_v1_estresse.json.
- Regressão existente: 66 modelos, 9 avisos antes do ajuste existente, 0 após, 0 exceções (escopo da bateria, não prova de ausência de colisões).
- Editor testado em Chromium em DOM isolado com motor original: inclusão de V, superfície degrau, corte cruzado bloqueado e desfazer. A interface real em Chromium/WebGL também abriu o painel 180°, executou a auditoria da cena padrão (0 achados) e habilitou o relatório JSON, sem pageerror. No 90°, CIS confirmou pixels idênticos ao baseline no Castelo Real. Isso não equivale a homologação de todos os controles ou do Windows.
- Regressão de sincronização e topologia também executadas; malhas históricas previamente problemáticas continuam reportadas pela própria bateria.

## Motores auxiliares (experimentos separados, main preservada)
- HIP/RIP: 10 funções analisadas pela AST, experiência com 9 nós, 8 arestas, 6 eventos: https://github.com/douglascorreacavasso/RIP-STUDIO-Planejamento-da-arquitetura-unificada/commit/d2ebfefba0d2523abc2a7d814407e28a1eba5b61
- MRC: 264 casos, 72/96 na reserva contra 60/96 da classe majoritária, 24 falsos negativos; regra estatística, não rede neural: https://github.com/douglascorreacavasso/MRC/commit/f8e2fbbedd5e87fb01a06db0736e7f53be50eb79
- OTA e VOTRA: 543 quadros RGB-D sintéticos do ORIGAMI de origem, 11 peças em cada cena, 0/181, 172/181 e 175/181 quadros com atravessamentos nos três cenários pelo detector nativo ORIGAMI. Geometria repetida por ângulo. https://github.com/douglascorreacavasso/OTA/commit/cb756186ccd932f92b071ff17e6ad5e51d02a27d e https://github.com/douglascorreacavasso/VOTRA-Vis-o-ptica-Tridimensional-em-Rob-s-e-Ambientes/commit/36ca0231ee0b18b7f3e0300b2a553b2cd99b92ed

- CIS: 5 pares de poses do Castelo Real no WebGL, pixels idênticos na ida e volta; controle de duplicação coincidente invisível à imagem, deslocado/recolorido alterou 2,258% dos pixels. Na candidata 180°, duas peças V e cinco poses também tiveram diferença de pixels de 0% (auditoria/popup_v1_cis_candidato.json). Sete episódios em cinco nós do diário de aprendizado estatístico: https://github.com/douglascorreacavasso/CIS/commit/a89cac9b03e36c2c9fdbd521ed7f0e7dc2959006

## Limites e reprodução
Amostragem de 0,6° a 180°; não detecta todo contato coplanar, atrito, espessura, interseção intencional de fatias do mesmo ID ou colisão entre amostras. Não há certificação física nem treino neural comprovado. O roteiro de evidência preserva resultados sem alterar pesos de produção.
Execute `node tests/popup_auditoria_v1.test.cjs` e `node auditoria/regressao_popup.cjs` após a integração do HTML. O patch de integração é reproduzível a partir da revisão base: `git apply auditoria/popup_v1_index.patch` (somente se ainda não aplicado). Para o teste isolado do editor use Python + Playwright e Chromium, `python tests/popup_editor_v1_ui.py`.
O instalador Windows anterior permanece preservado; esta candidata ainda não é um novo EXE homologado. Rollback: retornar à revisão base ou manter a branch principal.
