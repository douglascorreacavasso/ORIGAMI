# ORIGAMI — Laboratório de formas: prova R2 no navegador

Candidata de homologação do protótipo planar R1 exato, sem alterar a página ou o motor, main, site publicado ou instalação. Base R1 `1ba424aea60a6afefb9d460decf292fe759a6d6d`. O teste anterior (279 verificações geométricas e 12 DOM fixture) permanece registrado, não foi reexecutado nem somado à contagem nova.

**18/18 grupos aprovados** em Windows Server 2022, Microsoft Edge 159.0.4402.55, Playwright Core 1.51.1, pngjs 7.0.0. [CI real](https://github.com/douglascorreacavasso/ORIGAMI/actions/runs/51774105769), job 160058207182, commit testado `437cdd19b54e9157ec4bf8c0113caff783fa9ea1`. Três blobs conferidos na fonte/harness: HTML e módulo R1 mais teste. O servidor HTTP loopback entrega somente esses dois arquivos R1; quatro requisições locais, nenhuma externa e nenhum erro de script. O ambiente descartável público Windows standard não usou o computador de Douglas.

## Prova de interação e pixels

- Desktop 1366 × 900, grade de duas colunas; viewport compacto 390 × 844 em uma coluna, sem overflow horizontal.
- As quatro silhuetas autorais (janela, azulejo, vela triangular e fita) testadas pelos controles reais. Dobra por ponteiro e por coordenadas, dica, reinício, limite de movimentos, gestos inválidos não consumidos, ordem das camadas e desfazer uma ou duas dobras com reconstrução exata dos polígonos iniciais.
- Área material 10000, contorno-alvo/limites e IoU de conclusão verificados; a dobra por coordenadas exatas alcança 100,0%. Gestos de mouse/toque arredondados usam o critério de conclusão original (≥99,5%), sem alterar o motor.
- Amostras PNG renderizadas pelo navegador: papel antes [175,156,93,255], sobreposição após dobra [140,164,166,255] e área externa [11,38,55,255]. Não são SVGs reconstruídos pelo teste.
- Eventos de toque CDP no navegador real em viewport compacto: arrastar e cancelar o toque (emulação, não telefone físico). Dez capturas de tabuleiro no ZIP, arquivadas permanentemente em `screenshots/`, verificadas byte a byte pelo SHA-256 declarado no recibo.

[Artefato CI](https://github.com/douglascorreacavasso/ORIGAMI/actions/runs/51774105769/artifacts/17843744800), 91.613 bytes, SHA-256 `76c0b4640dc08d6c8272242d4a13ccc008efe6e3d4c925502eed187faf5535a4`. Retenção do artefato original até 01/01/2027; PNGs e `proof-r2.json` preservados neste candidato. A primeira CI [51773926194](https://github.com/douglascorreacavasso/ORIGAMI/actions/runs/51773926194) falhou antes dos testes por esperar visibilidade de uma opção HTML nativamente oculta (harness, não produto), contraprova preservada em `proof-first-harness-failure.json`. Corrigida somente a espera por presença; não relaxou critérios do produto. Fonte funcional R1 inalterada. 

## Limites

Homologação funcional limitada à bancada planar autoral isolada; não significa cópia ou teste de aplicativos de terceiros, aprovação estética de Douglas, integração com o site publicado, APK/EXE, dispositivo físico, dobrabilidade física, papel com espessura/colisão, montagem 3D ou recorte/encaixe. Sem promoção automática.
