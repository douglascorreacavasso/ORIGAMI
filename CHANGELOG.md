# Histórico de versões

## 2026-12-22 — motor COSTURA: vinco sempre fechado

- Novo motor M18 COSTURA, dentro de `js/motores_exatos.js` e embutido no `index.html`. Ele acha sozinho as duas bordas de cada vinco e fecha a fresta que a espessura do papel deixava, em todos os origamis e em qualquer ponto do movimento.
- Barquinho: a vela (abinha do meio) e as pontas do casco não aparecem mais separadas.
- Fresta maior que a espessura do papel não é escondida: conta como rasgo. Hoje só o balão tem isso (passos 11, 12, 19, 20 e 21).
- Teste novo: `node tests/costura.test.cjs`.
- Instalador do Origami Studio passa para 0.1.1, já com os motores exatos, as máscaras facetadas, o voo e a gravidade do papel.

## 2026-12-22 — máscaras facetadas, avião em fatias e gravidade do papel

- Novo `js/mascaras_facetadas.js` (embutido): 189 máscaras com facetas grandes numa malha só; focinho, orelhas, chifres e juba nascem do rosto. A versão antiga fica no botão "Anterior". Porcos com as regras do Douglas e as máscaras de asa, capuz e capacete não mudaram.
- Novo `js/voo_alisio.js` (embutido logo depois de `voo_fisica.js`): massa pelas camadas da folha dobrada, cada fatia da asa com o próprio vento, vento que cresce com a altura, chão, umidade e altitude, asa que cede. Botões "Acertar para ir longe" e "Acertar para ficar no ar". Planador Delta, Asa Larga e Acrobático ganharam o clipe de que precisam para planar.
- Novo `js/gravidade_papel.js` (embutido): na aba de física, peso do próprio origami, equilíbrio, vento que derruba, carga e queda com o ar.
- Calibrado com dados publicados de placa de papel e de túnel de vento. Rigidez da asa e carga das paredes são estimativas.
- Teste novo: `node tests/motores_papel.test.cjs`.

## 2026-12-22 — motores exatos no site

- Novo `js/motores_exatos.js`, também embutido no `index.html`: motores M11, M13, M15 e M16 do pacote MOTORES-ORIGAMI, mais o M17 (parede de papel que curva). O motor antigo continua nas dobras simples e é a reserva se o novo falhar.
- Barquinho: passos 5 a 21 sem esticar nem atravessar; o controle "Abertura do miolo" vale também com o passo terminado.
- Tsuru: pétalas, pernas (que não se mexiam nos passos 12 e 13), pescoço, rabo, cabeça e asas. Bases preliminar, pássaro e bomba d'água sem atravessar.
- Caixa de torção: o passo da cola agora mostra o tubo fechando; o giro curva as paredes. Torre de torção: diagonais sem rasgar a folha e giro com paredes curvas.
- Tigela: a versão V06, que não estica, virou a oficial. Come-come: sem atravessar no fim.
- Ainda aproximado: balão (bolsos dos passos 11, 12, 19 e 20; encher, passo 21, estica até 15%), torre (até 9% no meio do giro) e o começo da abertura da tigela.
- Teste novo: `node tests/motores_exatos.test.cjs`.

## 2026-12-11 — integração seletiva da versão do E

- Mantida a geometria e toda a validação da versão aprovada no Git.
- Restaurada como capacidade adicional a geração determinística de desenhos impressos em peças e páginas de pop-up: círculos, quadrados, estrelas, fogos e fitas.
- As APIs `enfeite2D`, `espalhar` e `enfeitesPolis` foram acrescentadas ao motor separado e ao motor incorporado no `index.html`.
- Teste dirigido da integração e bateria histórica de 1.000.020 ataques passaram sem falhas.

## V07 — torção e contatos
- Altura minimax de caixa e torre, aba da caixa acompanha ambos os painéis.
- Auditoria de cruzamentos do barco e alerta de reprovação das duas malhas.
- Registros em auditoria/RELATORIO_V07.md.


## V06 — continuidade material
- Tigela: candidato fino com pontos compartilhados e painéis de comprimento fixo.
- Barco: pontos intermediários opcionais e controle de abertura coerente com o candidato.
- Registros reproduzíveis em auditoria/RELATORIO_V06.md.


## 2026-12-07 (madrugada) — modular de verdade, Guiado no site publicado e botões do voo

### Site publicado (GitHub)
- **Guiado e volta ao catálogo:** no site publicado o estilo do caminho Guiado não ia junto (o arquivo `css/simples.css` é carregado só quando a pessoa clica em Guiado e o gerador da versão site apagava a pasta `css`). Por isso o Guiado aparecia sem estilo e o catálogo parecia desconfigurado. Agora o arquivo vai junto.
- O link "Manual curto em documento" do topo dava erro (o arquivo não ia para o site). Agora vai.

### Modular (Sonobe)
- **Dobra do módulo corrigida:** as pontas eram dobradas só pela metade. Agora é o Sonobe clássico: a ponta inteira vai até a borda oposta (o triângulo da aba), vinca e desdobra, e o quadrado do meio dobra ao meio pela diagonal em 90°. A receita antiga ficou guardada como variante "SONOBE-003 (ponta parcial, a validar)", fora do menu.
- **Quadradinho do passo acende:** o cartão do passo que está acontecendo agora fica com borda âmbar, pulsa e mostra "agora"; os já feitos ganham ✓; a tira anda sozinha junto com a montagem guiada.
- **A aba entrando no bolso:** cada encaixe tem duas fases. O módulo chega de fora e depois a aba (amarela, piscando) desliza no plano da face e entra no bolso (azul) pela boca (linha vermelha), seguindo uma seta laranja. A câmera vai devagar para a frente dessa face. Uma legenda em cima da vista 3D diz o que está acontecendo ("1 · Aproxime...", "2 · A aba entra no bolso...", "✓ Encaixado; fechou uma pirâmide").
- Cada encaixe dura 2,5 s (antes 1,4 s) e a montagem guiada espera 3,3 s por módulo.

### Voo do avião
- **Botões como num tocador:** ▶ "Iniciar voo" começa do início do percurso; durante o voo vira "Voando..."; ❚❚ pausa onde está e o ▶ vira "Continuar" (segue de onde parou); ■ cancela e volta ao início; no fim do percurso o ▶ vira "↻ Voar de novo" e já começa do início.

## 2026-12-06 (noite) — enciclopédia de máscaras, livro "Como montar" do pop-up e vídeos

### Máscaras
- **Enciclopédia no catálogo:** 240 famílias de máscaras, cada uma com 5 variações (V1 plana até V5 fechada atrás), busca por nome, grupos que abrem e fecham, barra de variações e a receita de cada uma.
- **Olhos sempre quadrados ou retangulares** em todas as máscaras.
- **Porco nas regras novas:** orelhas em folha dos lados, focinho redondo comprido com 2 furos (quadrado, triângulo, pedra ou redondo), bochechas largas; versões gorda, magra, de focinho longo, de olhos finos e a infantil plana em camadas coladas.
- **Raposa, caveira, coelho e médico da peste refeitos** pelo mesmo motor da enciclopédia.
- **Molde para imprimir com abas de cola numeradas** e marca roxa de onde cada aba cola; folha A4 ou A3 (A3 usa metade das folhas).
- **▶ Montar:** animação de montagem em um passo, peça por peça.
- O texto "vinque" virou "marque o vinco" em todo o site.

### Pop-up
- **Botão grande "📖 Como montar":** abre um livro com capa, materiais, cada peça com medidas, cortes, vincos (montanha e vale), ângulos, onde colar e onde vai fita dupla face ou pingos de cola. Vira as páginas com as setas e imprime. O botão fica no alto da coluna da esquerda, logo abaixo do nome do pop-up, e o livro abre por cima de tudo (o botão Modo aula não cobre mais o contador de páginas).

### Vídeos
- **🎬 Baixar vídeo da animação completa:** na ficha do catálogo, no passo a passo e no pop-up. Grava do papel aberto ao modelo pronto (dobras, modulares, pop-ups e voo) e baixa o vídeo.
- **Pausa na gravação:** o tempo da gravação para enquanto a animação está pausada (voo, simulação e vídeo de postagem); botão ⏸ ao lado do Parar.

### Dobras
- **Barquinho, passos 20 e 21 sem manchas vermelho e branco:** as camadas ficavam no mesmo lugar no 3D e a placa de vídeo escolhia a cor ao acaso; agora cada camada fica na altura dela (pedaços colados: 140 para 43 no passo 20, 116 para 38 no passo 21).
- **Camadas de verdade:** o número de camadas de cada passo agora é quantas folhas um alfinete atravessa no ponto mais grosso (antes contava alturas diferentes e mostrava 17 e 21 no barco; agora no máximo 16).
- **Dobrar você mesmo:** 3D com cubo de giro e botão para travar o giro.
- **Modulares:** começam do módulo 1, "Continuar" anima, montagem em ordem.

### Catálogo e manual
- Ficha do modelo com botões mais claros: Começar, Passo a passo e manual, Ver variações, Simular, Dobrar você mesmo.
- Manual: apagar e trazer de volta páginas, página em branco, tela cheia com a barra fixa, setas do teclado e clique nas metades para virar a página.

## 2026-12-06 — tela de Dobras nova, idioma pelo fuso e aulas

### Melhorias
- **Aba Dobras redesenhada:** o 3D fica sozinho na tela e o passo a passo virou uma lista única (número, desenho do passo, título e medidas). Os botões de Animar ficam no alto da lista, porque a sequência e a animação eram a mesma coisa repetida.
- **"Dobrar você mesmo" virou uma aba própria:** o estúdio 2D sai da tela do 3D e abre quando você escolhe essa aba.
- **Cores do papel em bolinhas** ao lado do nome do modelo; tipos de linha num canto pequeno no alto.
- **Detalhes e Arquivos recolhidos:** Medidas, Estatísticas, Camadas neste passo e Papel abrem num balão e fecham ao clicar fora (ou com Esc). Salvar projeto, baixar arquivo e o livro ficam no botão ⬇ Arquivos.
- **Varredura de repetições no site inteiro:** saíram textos e números repetidos nos cartões dos passos, na sequência das máscaras, no modular (nível, tempo e total) e as informações do projeto que cortavam as abas do topo. A busca ficou estreita e cresce ao clicar.
- **Saíram os botões do topo** "mãos", "moldar" e "21 dobras auditadas". Os relatórios continuam na pasta `feedback/`.
- **Idioma pelo fuso horário:** quem abre do Brasil vê português; de outro país, inglês. O endereço com `?idioma=en` ou `?idioma=pt` manda.
- **Conserto:** o site em inglês travava (o tradutor regravava o mesmo texto sem parar). Corrigido.
- **Aula de português para quem fala inglês** (🎓 Learn Portuguese): 12 frases, gírias da Bahia, do Nordeste, de Minas e do Sul, nomes da pipa, quiz de 10 perguntas e voz.
- **Modo aula pulsante:** o botão 🎓 pulsa até o primeiro uso; ⏩ pula 3 passos; PageDown e PageUp avançam e voltam.
- **Folha para recortar e colar:** legenda com desenhos, 5 passos e o molde, pronta para imprimir.
- **Botão 🗣 Inglês** no modo aula (antes era só um ícone).
- Tour de balões e manual atualizados com a tela nova.

## 2026-12-02 — primeira publicação pública consolidada

- site estático preparado para GitHub Pages;
- botão de download da versão local para Windows, Linux e macOS;
- simulação e rastreamento estrutural da malha 3D;
- ferramentas de dobra com mãos, dedo, giroscópio e vistas 360°;
- exportação de vincos em SVG, DXF e FOLD;
- axiomas de Huzita–Justin e geração de manuais;
- modo de aula, voz, vocabulário e quiz;
- documentação padrão de publicação, contribuição, segurança e créditos.

### Limitações conhecidas

- algumas formas 3D finais ainda usam aproximações e podem apresentar interseções ou deformações;
- o Tsuru ainda precisa de refinamento no posicionamento interno do pescoço e na abertura das asas;
- a primeira execução de certos cálculos no site pode baixar o ambiente Pyodide;
- no celular é exibida uma página de orientação; a experiência completa é destinada a tablet e computador.


## 09/12/2026 — revisão adversarial parcial

- Eixos de dobra inválidos e escala da direção corrigidos; hierarquia pop-up validada por dependência; relatórios de validação cruzada corrigidos.
- 1.000.020 verificações na regressão final (33.334 rodadas de 30 perfis); veja `auditoria/RELATORIO.md`.
- Barco 19–21 e encaixes múltiplos Sonobe continuam em validação física.

## V02 - 09/12/2026
Primeira leva de correcoes fisicas, mascaras e montagem. Ver auditoria/RELATORIO_V02.md.

## V03 — auditoria local de 200 milhões
- Regra de papel inextensível aplicada à animação rígida das máscaras. Executor local CPU/CUDA opcional sem instalação automática; ver `auditoria/RELATORIO_V03.md`.

## V04 - 10/12/2026
- Dobra elastica desativada por padrao; projecao angular de vincos compartilhados.
- Quatro receitas complementares, reparo topologico, seis perfis anatomicos e 15 variantes.
- Limpeza de contornos dos pop-ups.
- Candidato experimental do barco, sem homologacao fisica.
- Resultados reproduziveis em auditoria/RELATORIO_V04.md.

## V05
Colapsos: paridade de cor material; candidato de barco com projeção adicional; candidato de tigela opcional; dez perfis de máscaras; indicação de conexões Sonobe sem certificar inserção. Ver auditoria/RELATORIO_V05.md.

## V08
Motor experimental de folha material indexada, auditoria de topologia/métrica/contato em trajetória e avanço transacional com redução de movimento. Regras de migração de 41 receitas / 342 passos; painel de auditoria no site. Não altera o motor de animação padrão nem certifica barco, atrito ou contato integral. Ver auditoria/RELATORIO_V08.md.

## V09 — Contato de faces vizinhas
- Novo módulo experimental de vinco angular, auditoria de características não incidentes e lei local de atrito.
- 14 controles novos e 3000 verificações legadas; barco permanece não aprovado.
- Reparado erro de sintaxe herdado no gerador de manuais embutido.

## V10
- Módulo experimental de pressão estimada, atrito e restrições de velocidade acopladas; descoberta de contatos próximos e raio ideal de vinco. 15 controles e 500 variantes; não substitui a animação.

## V11 — integração física transacional (experimental)
- Integração de velocidades, autocontato, impulsos, projeção material, auditoria de trajetória e retorno integral do estado em caso de falha.
- Novo controle isolado no painel da folha única; 12 controles específicos e 3.000 verificações legadas aprovadas. Receitas legadas inalteradas.

## V12 — experimental
- BVH para descoberta estática de contatos, stencils de aresta-aresta e integração opcional com V11.
- 11 novos controles, diagnóstico de dois quadros do barco; abertura física continua reprovada.


## V13 — Migração material inicial
- Novo adaptador de receitas ortogonais com prévia física e commit integral; preserva V08–V12.
- 71 controles anteriores e 7 novos aprovados; 3000 verificações legadas.
- Sem homologação de dobra fechada; não substitui o motor anterior.

## V14 — recuperação de catálogo e importação de superfície
- Restauração histórica dos seis porcos e carregamento offline da enciclopédia; preservadas revisões anteriores.
- Importador OBJ experimental, auditoria de moldes e biblioteca separada de fontes externas.
- Primeiro vinco com faixa de largura finita (180°), experimental.
- Ver auditoria/RELATORIO_V14.md.

## V15 — Acervo recuperado e mesa de máscaras
- 42 fotografias históricas recuperadas do ZIP interno e 4 referências do usuário mantidas separadamente.
- 36 registros de geometria histórica congelada, sem substituir o catálogo V14.
- Mesa de superfícies indexadas, edição de vértices, extensões, recortes, OBJ, projeto local, fatiamento e impressão A4/A3/Carta.
- Auditoria de abas, costuras, dimensões e distribuição; fallback de faces individuais.
- Não houve importação dos moldes comerciais originais, homologação visual ou física.

## V16 — Mesa: agrupamento, formas e guia de montagem
- Mantém os motores e o catálogo V15. Novo fatiador experimental com dez limites de agrupamento, rotação de peças e empacotamento por retângulos livres.
- Três critérios de seleção e opção explícita para retornar ao fatiador V15.
- Cinco formas conectadas a uma aresta de borda e guia topológico de montagem exportável.
- 32 controles da V16, 21 controles da V15 e 3.000 verificações de regressão executados. Sem homologação física ou visual integral.

## V17 — encaixe por contorno e montagem geométrica
- Encaixe com contornos e abas, 24 rotações, margem configurável e ocupação por folha; 22 cm em duas A4 com margem de 5 mm (15 peças, 28 costuras).
- Preserva estratégias V15 e V16 e acervo; visualização geométrica das dobras das peças, perfis da base humanoide e biblioteca local de OBJ originais.
- Testes em auditoria/RELATORIO_V17.md; homologação física/visual integral pendente.

## V18 — contato contínuo, barco e montagem
- Reconstrução material plana do passo 19; auditoria integral dos 117 quadros legados dos passos 20–21/miolo, todos ainda reprovados.
- Busca experimental de reparo com restrições de contato + arestas; não promove estados/trajectórias inválidos.
- Memória angular de vinco, manipulação suave e soltura testadas no primeiro vinco.
- Auditoria de dobramento e aproximação translacional de peças de máscaras; prévia de movimentos aprovados, sem homologação de abas/cola.
- Preservação da V17 e dos motores anteriores. Consulte `auditoria/RELATORIO_V18.md`.

## V19 — ordem material das camadas do barco
- Reconstrói as relações de empilhamento do passo 19 por coordenadas materiais e sobreposição de triângulos.
- Verifica um certificado numérico de incompatibilidade do método de deslocamento somente em altura, com a projeção plana e ordem existentes. Não constitui prova de impossibilidade de dobrar o barco.
- Mantém a geometria ideal do colapso e audita a identidade material, dimensões e contatos. Não promove nenhum estado inválido à animação.
- Adiciona auditoria independente e preserva os motores anteriores; veja `auditoria/RELATORIO_V19.md`.
