# ORIGAMI Studio — Laboratório de formas R1 (24/12/2026)

Candidata autoral, isolada da versão publicada do site. Não é port dos aplicativos nem uma reprodução demonstrada da jogabilidade deles. As referências autorizadas por Douglas foram inspecionadas somente pelas fichas e capturas oficiais (sem APK, sem mídia de terceiros no pacote):

- 32 [Paperama](https://play.google.com/store/apps/details?id=com.fdgentertainment.paperama): captura mostra folha, contorno pontilhado, pontuação, contador de dobras, desfazer/dica; a descrição indica quebra-cabeças de dobrar. A inspiração funcional deste R1 é a sequência limitada de dobras esquemáticas com comparação de silhueta. Não sabemos como o jogo calcula a pontuação ou implementa a física.
- 33 [Papercraft 3D](https://play.google.com/store/apps/details?id=com.papercraft.simulation): captura mostra modelo tridimensional de papel e gesto de dobra. Inspiração futura de montagem em faces/abas, não implementada neste R1.
- 34 [Art Puzzle: DIY Craft Master](https://play.google.com/store/apps/details?id=com.kvfungames.craftdesignstudio): captura promocional mostra tesoura, peças, flores e modelos, sugerindo recorte, colagem e montagem. Inspiração futura de encaixe/recorte em etapas, não implementada neste R1.

## Encaixe na arquitetura própria

README do ORIGAMI (main bff9fc643ca1f2e431256c5c6ad92cbb440ea898) declara editor de dobras, banco local e simulador 3D. A cópia de referência própria `nerael_origami_v04.py` contém `Faixa` (orientação cumulativa de painéis; exportação FOLD), `EngenheiroOrigamiV04` e pop-ups. A candidata não altera esse motor, suas convenções, ensino, exportação, catálogo, sites ou dados. R1 é uma bancada educacional planar complementar. O possível próximo gate é ligar esta página opcionalmente ao catálogo do site e validar com navegador real, após avaliação de Douglas.

## Mecânica original

- Arraste um ponto da folha a um destino, ou digite origem e destino. A mediatriz do segmento define o vinco. Recorte convexo de cada camada, reflexão da parte móvel, inversão da ordem da pilha móvel. O gesto inválido, externo ou sem separação não consome dobra.
- Quatro desafios geométricos originais: janela estreita, azulejo, vela triangular, fita. Limite por desafio, dica textual, desfazer e reiniciar. Solução: IoU >= 99,5% após pelo menos uma dobra.
- IoU = área da interseção / área da união da silhueta com o alvo. A união poligonal é integrada em intervalos de x entre vértices e cruzamentos de arestas; evita contar camadas sobrepostas duas vezes. Faltas e excessos são exibidos. Conservação de área material verificada em cada passo.
- Apenas geometria de papel ideal plano, sem rigidez, auto-contato, espessura, colisão, exportação FOLD, montagem 3D ou validação mecânica. Não afirma paridade com Paperama. Não contém arte, personagens, texto de tela, código ou layout do jogo.

## Como executar

Node 18+ para os testes. Para a página: `python -m http.server 8123` neste diretório e abrir `http://localhost:8123`. Não depende de CDN/rede, salvo o servidor que entrega os próprios arquivos HTML/JS. Em navegador o gesto usa transformação de coordenadas SVG e captura de ponteiro; o fluxo por teclado usa coordenadas.

```sh
node test-fold.mjs
node test-ui.mjs
```

Resultados em servidor: 279/279 verificações geométricas, inclusive 100 oráculos independentes (contagem de células unitárias), 120 vincos orientados de ângulo variado, 40 sequências inéditas (120 movimentos válidos) e regressões dirigidas. Erro máximo de área dos 120 vincos orientados: 7,28e-12, área inicial 10000. 12/12 testes DOM fixture com JS e marcação reais, incluindo controle por teclado, eventos de ponteiro, invalidação, limite e cancelamento. Chromium local bloqueado: wrapper /usr/bin/chromium sem binário /usr/lib/chromium/chromium. Portanto não há homologação de navegador, estética, celular ou integração no site. Os 291 resultados são testes de código/fixture, não jogo original, e nenhum material privado foi publicado. Consulte os JSON de provas.

Nenhum main/instalador alterado. O protótipo é experimental; nenhuma promoção automática.
