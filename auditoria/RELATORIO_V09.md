# ORIGAMI V09 — Autocontato de faces vizinhas e trajetória angular
Base: ORIGAMI_V08.zip. Esta revisão adiciona um módulo experimental, não substitui o motor legado de receitas e não constitui um solver físico completo.

## Alterações
- `js/folha_v09.js`: amplia a auditoria a características não incidentes de faces que compartilham vértices ou arestas. Contato material no próprio vinco é esperado; são avaliados vértices contra faces, arestas disjuntas e cruzamentos de arestas não incidentes. A espessura na vizinhança imediata do vinco não é modelada. Distâncias em ponto flutuante, sem predicados exatos. Não constitui garantia formal de ausência de interseções.
- `auditPath`: caixas envolventes conservadoras, limites de velocidade e subdivisão temporal; orçamento excedido ou incerteza rejeitam o movimento. A trajetória angular de `hinge` utiliza Rodrigues com velocidade limitada por raio × ângulo. Um vinco que atravessa arestas materiais não subdivididas é rejeitado. As ligações entre vértices permanecem intactas.
- `fold`: tenta o ângulo integral e reduz por metade em caso de falha; aceita apenas se comprimento e contatos passam nos critérios cobertos. Retém a folha anterior se nenhuma tentativa passa. A trajetória angular é isométrica para o caso de uma dobra rígida admissível; não trata abertura de cavidade com múltiplos vincos acoplados.
- `frictionImpulse`: protótipo isolado da lei de Coulomb, limita a norma do impulso tangencial a mu vezes o impulso normal. Não estima pressão, não resolve contatos em conjunto, não integra as forças à malha ou ao navegador.
- `index.html`: painel V09 usa a auditoria de contato ampliada e oferece controle isolado de uma folha de dois painéis. Não altera as animações das receitas. ZIP local atualizado com os mesmos scripts.

## Regras
1. A folha possui uma única conectividade e coordenadas materiais UV invariantes; R(e,theta) gira apenas o lado definido do vinco, mantendo o eixo fixo.
2. Contatos entre primitivas distintas não unem vértices. Compartilhar vértices materiais não exclui automaticamente as faces da auditoria; características incidentes continuam excluídas para preservar a dobradiça ideal.
3. Avanço angular: testar theta, theta/2, theta/4 etc., com rollback se nenhuma proposta satisfaz as restrições. Isso reduz o movimento, não cria uma trajetória alternativa de fechamento.
4. Atrito local: ||J_t|| <= mu*J_n; a pressão e o acoplamento global ficam pendentes. Um vinco real dobrado a 180° com papel espesso requer raio de dobra e ordem de camadas; neste protótipo a sobreposição exata é rejeitada.

## Evidências reproduzíveis
- `node auditoria/v09_folha.cjs`: 14/14 controles, incluindo vizinhos sobrepostos, cruzamento transversal de faces com vértice comum, colisão intermediária, orçamento, rotação rígida, rollback e lei local de atrito. Uma dobra de 180° sobrepõe superfícies e é reduzida para 90°. 361 estados de uma rotação rígida, incluindo o endpoint de contato (teste dimensional apenas). 120 ângulos adicionais, 1080 estados dimensionais; erro relativo máximo 3,33e-16, 120 transações aceitas (não certifica todas as dobras reais).
- `node auditoria/v09_barco.cjs`: 8 estados suportados (4 originais, 4 candidatos); nenhum passa métrica ou contato. Em 4 dos 8, a primeira ocorrência bloqueada envolve faces com um vértice material comum. Dois estados de início do passo 20 não possuem a mesma representação indexada e não foram examinados; não computados como falha ou aprovação. Interrompe na primeira ocorrência, não conta todas as colisões.
- `node auditoria/v08_folha.cjs`: 19/19 controles.
- `node auditoria/ataques.cjs 100 auditoria/v09_regressao.json`: 3000 verificações legadas, 0 falhas.
- Encontrado e corrigido erro herdado em `telas_manual.js` embutido no HTML: tags de carregamento de candidatos do barco inseridas dentro da string de impressão. Mantida a inclusão correta no documento principal. Sintaxe de todos os scripts inline e módulo Node verificada após reparo. Sem homologação visual ou Windows. Não repetiu os 200 milhões de ataques.

## Limites e próxima etapa
O barco continua inválido: não há trajetória contínua aceita desde o colapso anterior. O novo módulo ainda não resolve a pressão e o atrito simultaneamente, não permite contato físico completo com espessura nos vincos e não migrou as 41 receitas. A próxima etapa deve representar a curvatura física, ordem de camadas e restrições de contato no mesmo problema global, começando antes do passo 19. Máscaras, Sonobe, pop-ups, balão, torção e tigela não foram modificados nesta rodada. As verificações de fidelidade visual continuam pendentes.
