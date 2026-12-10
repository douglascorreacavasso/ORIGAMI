# ORIGAMI V05 — segunda rodada física
Base: V04. Não é homologação visual ou física completa. O site hospedado não foi alterado.

## Alterações efetivas
- Colapsos rombo e de vértice: removida a troca do indicador de cor no meio do movimento quando a ordem dos vértices materiais não é invertida. O teste de paridade (área UV orientada × indicador de face) verificou 300 polígonos do barco, bomba e preliminar em cinco estados de cada colapso: zero divergências. Não certifica renderização final nem todas as receitas.
- Barco: removida a solicitação redundante de afastamento local por painel em duas etapas da malha compartilhada. Comparação pareada V04/V05 em nove estados (gap .0012) resultou em métricas idênticas: continuidade dos pontos coincidentes nos passos 20 e 21 já existia nessa configuração; não contar como nova melhoria. Passo 19: arestas preservadas mas separações até .0168 unidade. Passos 20–21: erro máximo de arestas até 79.13%, sem aprovação física. O candidato experimental foi recalculado a partir da V04 em 117 quadros, 3920 arestas, 3000 iterações adicionais, alternando a ordem das restrições. Só aceita redução simultânea de erro máximo e RMS e deslocamento até .02 unidade em relação ao candidato anterior. 117/117 aceitos. Não certifica ausência de colisões, continuidade entre quadros, abertura interna, cor ou equivalência à receita. O botão de comparação ativa o candidato V05, mantendo identificador interno legado para compatibilidade.
- Tigela: candidato com cadeia de segmentos de largura material constante, quadros de painel ortonormais e cantos girando rigidamente em torno dos vincos. 0/1040 violações dimensionais contra 112/1040 no padrão. Contudo, a maior separação de pontos materiais coincidentes, amostrada em cinco estados da última etapa, aumentou de .088296 para .233230 unidade. Candidato opcional; padrão V04 mantido. Não aprovar a tigela integralmente.
- Balão: 64 violações dimensionais/1480 amostras contra 78/1480 V04; erro máximo permanece 42%. A inflação ainda não é física.
- Caixa e torre por torção: 32/451 e 48/398 violações, respectivamente, sem melhora. A aproximação por anéis quadrados e altura interpolada não satisfaz simultaneamente arestas e diagonais; requer novo mecanismo. Não foi substituída por um falso giro rígido.
- Sonobe: destaque azul acompanha o bolso receptor quando o módulo novo recebe a aba de um módulo anterior, com destaque amarelo separado. Legenda lista todas as ligações previstas e não anuncia travamento físico como comprovado. Trajetória continua ilustrativa; não há solver de multiencaixe ou retenção.
- Máscaras: dez famílias com perfis morfológicos originais individualizados (gato, coelho, raposa, lobo, tigre, leão, urso, panda, cervo, rinoceronte). 50 variantes testadas, 0 falhas no auditor topológico. Não houve comparação visual com referência externa ou reprodução fiel de imagens; não declarar fidelidade ou beleza. Mantidas as correções anteriores e o catálogo; não houve nova varredura integral das 1242 máscaras.

## Barco candidato: comparação mesma malha-base, V04 candidato → V05 candidato
| Série | Quadros | Erro máximo V04 | Erro máximo V05 |
|---|---:|---:|---:|
| q20 | 39 | 2,9263% | 1,2351% |
| q21 | 41 | 5,6288% | 3,4679% |
| quadros | 37 | 6,4857% | 5,1660% |
A tolerância permanece 0,001%. Não comparar diretamente com a geometria renderizada. As 117 correções são experimentais.

## Testes e limites
- 600 verificações dos 30 perfis de regressão, zero falhas no critério legado (antes do último ajuste de interface e do seletor experimental da tigela).
- Sintaxe dos quatro motores JS modificados e candidato conferida. Testes executam os motores incorporados ao HTML em VM Node; não são teste de cliques ou de renderização real no navegador. A bateria completa do barco excedeu o limite; a auditoria dirigida de nove estados foi executada, resultados v05_barco.json e v05_barco_antes.json.
- Não repetidos os 200 milhões de ataques. Não homologado instalador no Windows. Nenhuma dependência nova para uso do site.

## Reprodução
`node auditoria/v05_mascaras.cjs auditoria/v05_mascaras_novo.json`
`node auditoria/v05_cor.cjs auditoria/v05_cor_novo.json`
`node auditoria/v05_barco.cjs auditoria/v05_barco_novo.json`
`ORIGAMI_IDS=tigela,balao,caixa_torcao,torre_torcao node auditoria/v04_receitas.cjs auditoria/v05_receitas_novo.json`
Para testar o candidato da tigela, definir ORIGAMI_TIGELA_V05=1 e ORIGAMI_IDS=tigela antes de chamar o auditor. O solver Python adicional recebe JSON com uv, tri e candidate (q20, q21, quadros), usa NumPy e Numba somente para desenvolvimento. O candidato gerado acompanha o site em JS.
