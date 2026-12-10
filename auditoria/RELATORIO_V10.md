# ORIGAMI V10 — Contato acoplado e pressão estimada
Base: ORIGAMI_V09.zip. Novo módulo experimental `js/folha_v10.js`; não altera as animações legadas.

## Regras e fórmulas
- Cada contato é definido por dois pontos materiais interpolados: A = soma(w_i x_i), B = soma(w_j x_j), com pesos baricêntricos não negativos que somam 1. Não soldar os dois lados. Normal n orientada de B para A. Folga g = n·(A−B)−h.
- Velocidade relativa u = soma(s_i v_i), com pesos s positivos no lado A e negativos no lado B. Massa inversa efetiva K = soma(s_i²/m_i). Aplicar cada impulso J a todos os vértices envolvidos: Δv_i = s_i J/m_i. Vértices fixos têm massa inversa zero.
- Normal: J_n >= 0; impor u·n >= −g/Δt se g >= 0. Para uma penetração preexistente, alvo de velocidade de separação = −beta*g/Δt; não significa que a posição foi reparada. Atrito: projetar impulso tangencial acumulado no disco ||J_t|| <= μ J_n. Resolver todas as restrições em varreduras sucessivas com atualização compartilhada das velocidades (Gauss-Seidel projetado).
- Arestas materiais opcionais: impor (v_a−v_b)·(x_a−x_b)/||x_a−x_b|| = 0. Isso é conservação instantânea do comprimento, não uma garantia de conservação após integração temporal.
- Pressão média estimada por contato = J_n/(Δt*A). A área A precisa ser fornecida ou estimada; não representa um campo contínuo de tensão. Unidades SI se todos os parâmetros estiverem em SI.
- Descoberta: busca candidatos vértice-face próximos por caixa envolvente e projeção baricêntrica; exclui a vizinhança material imediata; divide a área material lumped do vértice entre suas incidências detectadas. Pode contar superfícies redundantes; não detecta aresta-aresta, cruzamentos distantes, nem resolve a normal ambígua quando já há coincidência. Orçamento excedido é inconclusivo. Manter o auditor V09 para trajetórias.
- Vinco ideal: para largura material w e ângulo θ, raio neutro R=w/|θ|, raio interno R−h/2 e externo R+h/2. Rejeitar raio interno não positivo. Deformação de fibra externa = h|θ|/(2w); é uma estimativa geométrica de flexão, não uma autorização para esticar a superfície neutra ou um modelo de ruptura calibrado.

## Implementação
`solve` resolve velocidades e impulsos acoplados para contatos fornecidos e arestas opcionais. `discover` identifica candidatos próximos. `crease` calcula o raio ideal. `demo` executa pilha de três camadas. O painel de folha única do site inclui um botão que executa essa demonstração real, sem alterar a receita aberta. O módulo não gera as posições de uma animação. Não foi integrado ao solver do barco. Não há validação visual, de GPU ou de Windows nesta rodada.

## Evidências
`node auditoria/v10_contato.cjs`: 15/15 controles, incluindo 500 variantes de duas interfaces acopladas, resíduo máximo 4,440892098500626e-16, 340 ocorrências de deslizamento entre os 1000 contatos dessas variantes. A demonstração transmite 1 N·s nas duas interfaces e estima 10.000 Pa por interface (Δt=0,01 s, área=0,01 m²), com aderência no caso testado. Verificados distribuição baricêntrica, momento total sem ancoragem, contato sem atração, aproximação, restrições instantâneas de aresta, pinos incompatíveis, raio de vinco, descoberta de três contatos e orçamento inconclusivo. `v09_folha.cjs`: 14/14; `v08_folha.cjs`: 19/19. `ataques.cjs 100`: 3.000 verificações legadas, zero falhas. Resultados JSON na pasta auditoria.

## Limites
Os testes de pilhas são controles numéricos isolados, não representam as camadas reais do barco. Não houve reconstrução de suas etapas 19–21, nem alterações nas receitas, máscaras, pop-ups ou Sonobe. O próximo requisito é integrar posições e velocidades com projeção global de métrica, raio de dobra e verificação contínua de contato, regenerando os contatos a cada subpasso e rejeitando o movimento quando não houver solução válida. Não repetir 200 milhões de ataques com banco antigo.
