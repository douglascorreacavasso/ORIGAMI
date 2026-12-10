# ORIGAMI V11 — Integração física transacional da folha única

Base: ORIGAMI_V10.zip. O novo módulo `js/folha_v11.js` integra os módulos V08–V10 sem alterar as receitas legadas. É um protótipo em unidades SI quando as coordenadas e massas fornecidas estiverem nessa escala.

## Regras e algoritmo

1. Validar topologia, comprimentos materiais e contato inicial. Uma entrada inválida é rejeitada, não considerada reparada.
2. Calcular velocidades após aceleração, respeitando os vértices fixos (massa inversa nula).
3. Descobrir candidatos vértice–face próximos; resolver impulsos normais, atrito de Coulomb e restrições instantâneas de aresta em conjunto (V10).
4. Predizer `q = x + v*dt` e projetar as arestas compartilhadas para os comprimentos materiais com pesos de massa inversa. A correção de uma aresta afeta as demais; iterar globalmente.
5. Conferir toda a trajetória linear entre x e q. Para cada aresta, `r(t)=a+t*b`, `|r(t)|²=|a|²+2t(a·b)+t²|b|²`. O comprimento mínimo é avaliado em `t=clamp(-a·b/|b|²,0,1)` e o máximo nos extremos. Rejeitar alongamento e encurtamento fora da tolerância (padrão 1e-5 relativo).
6. Auditar contato ao longo da trajetória (V09, conservador e aproximado). Se qualquer critério falhar ou for inconclusivo, reduzir dt à metade, recalcular tudo ou rejeitar.
7. Atualizar velocidades a partir do deslocamento efetivamente aceito. Para um intervalo completo, `advance` encadeia subpassos; se não conseguir completar, retorna o estado inicial integralmente. Não altera os arrays fornecidos.

## Evidências reproduzíveis

`node auditoria/v11_integracao.cjs` — 12 controles aprovados. Em folha conectada de três painéis em U (8 vértices, 6 triângulos), com folga inicial 0,011 m e espessura parametrizada de 0,010 m (valores artificiais de teste), 6 candidatos de contato, dos quais 2 produziram impulso normal positivo. Folga final no ponto monitorado: 0,010200000256 m. Erro relativo máximo final: 1,599999741586089e-7.

Passo solicitado de 0,020 s reduzido a 0,005 s após duas rejeições dimensionais; erro relativo máximo na trajetória aceita 3,124946976851284e-6. Quando limitado a um subpasso, o intervalo inteiro é rejeitado e restaurado.

120 variações de velocidade de uma folha de dois painéis: 120 subpassos aceitos; 94 exigiram redução de dt; erro relativo máximo na trajetória 9,937827210815264e-6. São controles simples, não 120 receitas completas. A verificação analítica detectou encurtamento de 100% numa interpolação linear entre extremos isométricos de uma rotação de 180 graus.

Regressão: 19 controles V08, 14 V09, 15 V10 (incluindo o teste de 500 variações de pressão), e 100 rodadas de 30 perfis legados (3.000 verificações), sem falhas nos critérios cobertos. 66 scripts embutidos e o novo módulo passaram em `node --check`.

## Integração e limites

Painel Folha única V11 na página de dobraduras inclui controle isolado de integração. Não substitui as animações legadas. A verificação de trajetória linear é exata apenas para o comprimento das arestas, não um CCD exato de superfícies. O contato entre arestas ainda depende do auditor conservador; o solver de impulsos usa candidatos vértice–face e pode rejeitar contatos coplanares/adjacentes válidos. Não há modelo calibrado de plasticidade do vinco, ruptura, pressão contínua ou energia global. O modelo de papel não deve ser considerado fisicamente certificado. O barco, máscaras, pop-ups, Sonobe e as outras receitas complexas não foram alterados nesta rodada. Não houve homologação visual do navegador, Windows ou nova execução de 200 milhões.

Próximo objetivo: descoberta de contatos por aresta–aresta e aceleração espacial; integrar vincos materiais com trajetórias angulares e migrar a primeira dobra simples real antes de reconstruir a abertura do barco.
