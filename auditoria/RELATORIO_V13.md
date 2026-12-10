# ORIGAMI V13 — Migração material inicial e preservação de regressões

## Entrega
Módulo adicional `js/folha_v13.js`, botão de prévia material do primeiro vinco no painel V12 existente, auditor `auditoria/v13_receitas.cjs` e resultados. O código legado e os motores V08–V12 permanecem intactos. O modo padrão não foi substituído.

## Regras
- Identidade material fixa: malha indexada com os vincos ortogonais suportados pré-inseridos, sem cortar a folha.
- Primeiro prefixo de instruções com p/q/mover, eixo horizontal ou vertical atravessando a folha e sem seleção de camadas. Não interpreta os demais passos.
- Prévia usa a rotação rígida V09 e sua auditoria conservadora da trajetória. A prévia não modifica o estado comprometido, nem avança a receita.
- Uma operação completa só pode avançar se toda a rotação solicitada for aceita. Redução de movimento não equivale a conclusão. Um vinco que deve retornar também exige validação de ida e volta.
- Limitação: a espessura finita e a dobra a 180 graus ainda não possuem solução física; no controle, a solicitação de 180 graus foi reduzida a 90 graus pelo motor existente e a transação integral foi recusada.

## Resultados
7/7 controles novos. Primeira dobra real de quatro receitas (barquinho, base livro, porta dupla, carteira de três faixas): prévia de 120 graus aceita; 1 componente material por folha; nenhuma operação completa confirmada. Barquinho: 6 vértices, 4 triângulos, área material 0,7071067811865476 em unidades normalizadas; 120 prévias (1–120 graus), erro relativo máximo de 2,220446049250313e-16. Prefixos ortogonais reconhecidos: 1/21, 1/1, 3/3, 3/3 respectivamente. Reconhecimento de prefixo não equivale a execução de todos os passos. A base blintz é rejeitada por não suportar ainda o primeiro vinco diagonal. Nenhuma receita migrada integralmente.

Regressão executada nesta rodada: V08 19/19, V09 14/14, V10 15/15, V11 12/12, V12 11/11, total 71/71 controles anteriores; V13 7/7; 3.000/3.000 verificações legadas. 66 scripts internos do index verificados sintaticamente. Testes locais Node.js, não homologação visual ou física do papel real.

## Preservação
Autocorreção transacional V08–V12: implementada e aprovada nos controles existentes, homologação global parcial. Não reclassificar implementação como removida por exigir testes novos. A comparação SHA-256 com V12 deve manter todos os arquivos originais, ressalvadas as alterações declaradas no index, changelog e ZIP desktop. O manifesto acompanha a entrega. Não há certificação de ausência de regressões fora dos testes executados.

## Próximo problema físico
Desenvolver dobra com faixa curva de raio finito e espessura de camada, respeitando comprimento da superfície neutra e autocontato, e depois migrar o segundo passo do barco. Não houve mudanças em máscaras, pop-ups, Sonobe, geometria legada do barco ou execução de 200 milhões de ataques. A abertura dos passos 19–21 permanece pendente.
