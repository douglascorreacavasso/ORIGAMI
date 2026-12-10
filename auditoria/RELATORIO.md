# ORIGAMI STUDIO — Auditoria adversarial e correções

**09/12/2026 | revisão de auditoria 01 | fonte: ORIGAMI.rar enviado**

## Escopo e limites

Foram extraídos 1.381 itens sem erro. O `index.html` contém o motor real do site; o motor separado e o pacote local têm versões diferentes. Foram usados 30 perfis determinísticos de teste (não 30 agentes de IA autônomos). Cada rodada executa os 30 testes. A meta de 1.000.000 de rodadas completas (30 milhões de ataques) não foi concluída. A execução final contém 33.334 rodadas e 1.000.020 verificações, das quais todas passaram nos critérios implementados. Houve também uma execução intermediária independente de 1.000.020 verificações e dois pilotos de 3.000 verificações cada. Os testes de catálogo amostram estados previamente calculados; não são um milhão de animações novas nem um milhão de correções. As correções foram feitas entre baterias, não após cada ataque. O navegador Chromium bloqueou o endereço local por política de administrador; não houve teste visual interativo, de instalação nem de publicação. Nenhuma alteração foi enviada ao GitHub.

## Baterias

| Bateria | Rodadas | Ataques | Falhas nos critérios |
|---|---:|---:|---:|
| Antes | 100 | 3.000 | 600 |
| Piloto após primeira correção | 100 | 3.000 | 0 |
| Regressão intermediária | 33.334 | 1.000.020 | 0 |
| Regressão final | 33.334 | 1.000.020 | 0 |

A regressão final durou 33,878 s (tempo do laço, sem a preparação), com semente 20261209. São 37 receitas, 331 passos, 368 estados contando as folhas iniciais e 66 modelos V, com 396 quadros amostrados. Os testes de estados verificam invariantes limitados, não fidelidade integral aos manuais.

## Falhas corrigidas

1. Reflexão sobre eixo de comprimento zero produzia NaN: rejeição explícita por RangeError.
2. Corte com eixo nulo duplicava a folha: rejeição explícita.
3. Eixo de magnitude muito pequena mudava o resultado de corte: normalização da direção; reflexão e resolvedor usam direção unitária. A regressão antiga revelou arestas repetidas em polígonos de recorte; elas são ignoradas no recorte interno para preservar as receitas existentes.
4. Peça filha antes da peça pai na lista era posicionada na página em vez de no suporte correto: resolução recursiva por dependência.
5. Pai ausente era tratado silenciosamente como página: diagnóstico grave e exclusão da geometria e abas inválidas.
6. Hierarquia cíclica era aceita: detecção de ciclo e invalidação de dependências. IDs duplicados também são rejeitados.
7. A validação por peça analisava a filha isoladamente; agora filtra os avisos da cena completa. A validação cruzada independente de V sobre V é marcada como não realizada, em vez de concordância de 100% por suposição.

Alterações aplicadas no index.html e nas duas cópias avulsas do motor quando cabível, e nos scripts do ZIP de instalação local. O ZIP interno passou verificação de integridade e testes pontuais dos motores corrigidos. As versões não foram instaladas em Windows/macOS/Linux.

## 30 perfis

| # | Perfil | Falhas antes (100) | Falhas final (33.334) |
|---:|---|---:|---:|
| 1 | Reflexão: eixo nulo rejeitado | 100 | 0 |
| 2 | Corte: eixo nulo não duplica folha | 100 | 0 |
| 3 | Reflexão dupla conserva ponto | 0 | 0 |
| 4 | Corte invariável à escala do eixo | 100 | 0 |
| 5 | Corte conserva área UV | 0 | 0 |
| 6 | Dobra simples conserva área material | 0 | 0 |
| 7 | Dobra simples vira apenas a aba | 0 | 0 |
| 8 | Vinco não altera estado final | 0 | 0 |
| 9 | Virar duas vezes conserva papel | 0 | 0 |
| 10 | Camadas: folha plana | 0 | 0 |
| 11 | Animação: pontos finitos em dobra simples | 0 | 0 |
| 12 | Papel: espessuras e retorno de estado | 0 | 0 |
| 13 | Receitas: coordenadas finitas | 0 | 0 |
| 14 | Receitas: conservação área UV | 0 | 0 |
| 15 | Receitas: isometria (tolerância 1% folha) | 0 | 0 |
| 16 | Receitas: instrução textual presente | 0 | 0 |
| 17 | Receitas: continuidade plana (1 mm/folha 20 cm) | 0 | 0 |
| 18 | Receitas: ordenação das camadas planas | 0 | 0 |
| 19 | Huzita 2: ponto sobre ponto | 0 | 0 |
| 20 | Huzita 4: perpendicular pelo ponto | 0 | 0 |
| 21 | Pop-up: página com vetores unitários | 0 | 0 |
| 22 | Pop-up V: vínculo e ângulo da cola | 0 | 0 |
| 23 | Pop-up hierarquia: ordem filho/pai não muda geometria | 100 | 0 |
| 24 | Pop-up hierarquia: pai ausente detectado | 100 | 0 |
| 25 | Pop-up hierarquia: ciclo detectado | 100 | 0 |
| 26 | Pop-up tenda: comprimento painel constante | 0 | 0 |
| 27 | Pop-up plataforma: seis painéis e altura pernas | 0 | 0 |
| 28 | Colagem: instruções incluem secagem e folga | 0 | 0 |
| 29 | Topologia: tetraedro fechado / triângulo aberto | 0 | 0 |
| 30 | Catálogo pop-up: geometria finita e solução angular | 0 | 0 |

## Auditoria geométrica aprofundada — barco

O motor de desenvolvimento conserva 19 dos 21 passos aprovados pelo teste legado. O teste legado continua apontando 20 e 21 como pendentes. No código do site, foi executada também a receita com o contexto de navegador simulado em Node (sem DOM/WebGL), incluindo `BARCO_MIOLO` da versão de 07/12. Foram medidos 15 quadros dos passos 19–21 pelo auditor do projeto, em cinco tempos por passo. Os valores são indicadores do auditor, não validação experimental em papel; separação de camadas pode influenciar a métrica de corte, e contagem de atravessamentos é de pares triangulados, não de rasgos únicos.

| Passo | Progresso | Polígonos | Esticar máx. % | Corte mm | Pares atravessando | Fundo tampado % |
|---:|---:|---:|---:|---:|---:|---:|
| 19 | 0.00 | 28 | 0 | 18.1 | 0 | — |
| 19 | 0.25 | 28 | 0 | 16.5 | 0 | — |
| 19 | 0.50 | 28 | 0 | 14.8 | 0 | — |
| 19 | 0.75 | 28 | 0 | 21.7 | 0 | — |
| 19 | 1.00 | 28 | 0 | 22.6 | 0 | — |
| 20 | 0.00 | 28 | 0 | 22.6 | 0 | 100 |
| 20 | 0.25 | 2810 | 81.3 | 0 | 830 | 91 |
| 20 | 0.50 | 2810 | 64.6 | 0 | 671 | 40 |
| 20 | 0.75 | 2810 | 63.2 | 0 | 167 | 100 |
| 20 | 1.00 | 2810 | 75.9 | 0 | 621 | 88 |
| 21 | 0.00 | 2810 | 75.9 | 0 | 621 | 88 |
| 21 | 0.25 | 2810 | 76.6 | 0 | 530 | 90 |
| 21 | 0.50 | 2810 | 79.1 | 0 | 405 | 90 |
| 21 | 0.75 | 2810 | 73.4 | 0 | 520 | 96 |
| 21 | 1.00 | 2810 | 75.2 | 0 | 485 | 97 |

**Não corrigido:** passos 19–21 ainda não reproduzem fisicamente a abertura. O passo 20 tem pico de 81,3% de deformação e 830 pares de triângulos atravessando no quadro 0,25. O passo 21 termina com 97% de fundo tampado segundo o auditor. Não se deve tratar o resultado como um barco fisicamente aprovado. A próxima intervenção exige continuidade de malha, restrições de comprimento e colisões com ordem de camadas e um solucionador de abertura de bolso, além de comparar com o manual e com a dobradura real.

## Octaedro estrelado e Sonobe

O grafo real de `ordenarSonobe` confirma 12 módulos, 8 pirâmides, 24 ligações dirigidas (3 por pirâmide e 2 entradas/2 saídas por módulo). No entanto, `modInsercao` seleciona apenas uma ligação por etapa. Nove módulos exigem múltiplas ligações a peças já colocadas; o último requer quatro. A animação não comprova a passagem física das abas pelo interior de bolsos com espessura. Ainda não corrigido: representação geométrica de bolsos, volume de abas, deformação e inserções múltiplas sem atravessamento.

| Módulo | Ligações com módulos anteriores |
|---:|---:|
| 1 | 0 |
| 2 | 1 |
| 3 | 2 |
| 4 | 1 |
| 5 | 2 |
| 6 | 2 |
| 7 | 2 |
| 8 | 2 |
| 9 | 3 |
| 10 | 2 |
| 11 | 3 |
| 12 | 4 |

## Pop-up

Nos 66 modelos V brutos (sem o ajuste automático já existente na UI), nove tinham avisos para páginas de 21 × 29,7 cm: sete excediam a borda e dois tinham adesão insuficiente. A busca de colisões e passagens sob a página em seis ângulos não encontrou casos nesses modelos, mas não cobre todos os ângulos, espessuras, colisões dentro da mesma peça ou todos os demais motores. Não é garantia de fechamento físico.

| Modelo | Avisos brutos |
|---|---|
| heroi | Herói: com o livro fechado ela sai 6.3 cm por cima ou por baixo da página. |
| castelo | Torre da frente: com o livro fechado ela sai 1.5 cm por cima ou por baixo da página. |
| coracao | Coração: com o livro fechado ela sai 1.9 cm por cima ou por baixo da página. |
| arvore | Árvore: com o livro fechado ela sai 5.2 cm por cima ou por baixo da página. |
| balao | Balão: com o livro fechado ela sai 5.1 cm por cima ou por baixo da página. |
| estrela | Estrela: com o livro fechado ela sai 3.9 cm por cima ou por baixo da página. |
| casa | Casa: com o livro fechado ela sai 2.1 cm por cima ou por baixo da página. |
| x_dois_v | V oposto (puxado pelo cume): a aba de cola do lado esquerdo fica só 52% sobre o papel de V grande (perto da ponta da folha): a peça fica solta no ar.; V oposto (puxado pelo cume): a aba de cola do lado direito fica só 48% sobre o papel de V grande (perto da ponta da folha): a peça fica solta no ar. |
| x_torre | Prédio de cima (V oposto): a aba de cola do lado esquerdo fica só 81% sobre o papel de Prédio de baixo (V grande): a peça fica solta no ar.; Prédio de cima (V oposto): a aba de cola do lado direito fica só 71% sobre o papel de Prédio de baixo (V grande): a peça fica solta no ar. |

O fluxo da UI aplica `popupMotores.ajustar` ao abrir modelos. Foi reproduzido em página de 20 × 28 cm: 9 modelos com avisos antes, 0 após o ajuste existente, sem exceções. Isso não é uma nova correção de dimensões; é validação do mecanismo já presente. A correção nova é a hierarquia e a veracidade da validação cruzada. O resultado aprofundado registra o hash de uma revisão intermediária; a revisão final adiciona apenas proteções e relatórios pop-up, não modifica o barco nem o módulo Sonobe.

## Reprodução

Execute na raiz com Node.js 22 (sem instalar pacotes):

```sh
node auditoria/ataques.cjs 33334 auditoria/minha_regressao.json
node auditoria/ataques.cjs 1000000 auditoria/milhao_rodadas.json
node auditoria/profundidade.cjs
node auditoria/regressao_popup.cjs
node desenvolvimento/tests/barco_21_passos.js
node desenvolvimento/tests/rastreador_malha.js
```

A opção 1.000.000 de rodadas é um comando fornecido para completar a meta, não uma execução já feita. O runner guarda totais por agente e até cinco exemplos das falhas, e o hash SHA-256 da fonte testada. As sondagens aleatórias variam a entrada numérica e amostram o catálogo; estados e ângulos do catálogo são pré-calculados uma vez por execução. Não há registros individuais para todas as aprovações, mas a semente permite reprodução. Os scripts não modificam automaticamente o código. Testes legados e arquivos de feedback foram preservados; histórico `.git` excluído do ZIP de distribuição.

## Arquivos de evidência

- `auditoria/antes.json`, `depois_piloto.json`, `regressao_intermediaria.json`, `resultado.json`: contagens e exemplos.
- `auditoria/profundidade.json`: quadros, grafo Sonobe, avisos pop-up.
- `auditoria/regressao_popup.json`: modelos e ajustes reais e testes de hierarquia.
- `auditoria/regressao_barco.txt`: resultado dos testes legados.
- `auditoria/navegador.json`: bloqueio do teste interativo.

**Status:** revisão parcial corrigida, não versão certificada. Permanecem problemas físicos de fidelidade, visualização e verificação de montagem, e falta completar a meta integral de rodadas.
