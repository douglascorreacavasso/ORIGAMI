# ORIGAMI V06 — Continuidade material e transições
Base: ORIGAMI_V05.zip. Não publicado no site remoto.

## Tigela
Novo candidato opcional: primeiro abre a sanfona, depois levanta as paredes mantendo um vetor transversal comum, por fim gira os painéis em torno das pregas. Os cantos interiores compartilham pontos calculados por reflexão no plano dos três pontos de ancoragem. Folha ideal de espessura zero; as duas metades podem coincidir, os cantos extremos não recebem o mesmo mecanismo dos cantos interiores. Não certifica volume, contatos, correspondência ao passo anterior ou fidelidade à receita. Versão padrão V05 preservada. O botão experimental no site seleciona o novo candidato.

Em 41 posições da última etapa, 11.808 comparações de arestas/diagonais por versão:
| Modelo | Violações dimensionais (>1e-5) | Maior distância entre vértices materiais coincidentes (unid. da folha) | Erro relativo máximo |
|---|---:|---:|---:|
| Padrão | 6528 | 0.124 | 0.9075196 |
| V05 experimental | 0 | 0.2527968 | 8.44e-15 |
| V06 experimental | 0 | 1.31e-16 | 4.00e-15 |
A distância inclui afastamentos de visualização por espessura nas versões anteriores, enquanto o candidato V06 não aplica afastamento. Não equivale a teste de vedação ou ausência de colisões. O teste de receita em cinco estados de cada passo também registrou 0/1040 violações com V06 experimental.

## Barco
Mantidos os 117 quadros do candidato V05. Gerados 114 pontos intermediários com até 300 iterações de projeção sobre 3920 arestas cada. Só aceitos quando não pioram o erro máximo/RMS nos três pontos de teste do intervalo e o deslocamento é <= .01 unidade. 100/114 aceitos; os restantes usam interpolação original. Comparação pareada da malha-base (não da renderização) em 342 estados intermediários:
| Série | Estados | Melhoraram | Pioraram | Erro máximo antes | Erro máximo depois |
|---|---:|---:|---:|---:|---:|
| q20 | 114 | 102 | 0 | 18.9895% | 15.4502% |
| q21 | 120 | 111 | 0 | 15.1180% | 12.7433% |
| abertura | 108 | 87 | 0 | 27.1459% | 19.6537% |
As métricas dos pontos intermediários são diferentes das métricas dos 117 quadros da V05. A interpolação continua não física; não houve teste integral de colisão. O candidato fica opcional.

O controle de nível de abertura agora usa o ponto final do candidato selecionado, em vez do ponto final original. Quatro níveis de referência também foram submetidos à projeção: 3 melhoraram e 1 foi mantido. Nível 100 usa exatamente o último quadro do candidato; removida a troca abrupta em 99,9%. Teste direto da função pose3d do site: cinco níveis finais coincidem com as referências selecionadas; as transições 20→21 e 21A→21B coincidem nos limites testados; 36 pontos intermediários da abertura correspondem aos dados V06. Não certifica a continuidade entre passo 19 e passo 20, o caminho de todos os níveis ou a aparência da cavidade.

## Regressão e limites
3000 verificações (100 rodadas de 30 perfis), sem falhas nos critérios legados. Sintaxe dos motores modificados verificada pelo Node. Sem homologação gráfica no navegador/Windows, sem repetição dos 200 milhões. Nenhuma alteração nas máscaras, Sonobe, balão, torção ou pop-ups nesta rodada. A tigela e o barco permanecem não certificados fisicamente. A versão do site index.html e o pacote de computador incluído foram atualizados; simulador.html legado não foi alterado.

## Reproduzir
- `node auditoria/v06_tigela.cjs auditoria/v06_tigela.json`
- `node auditoria/v06_barco_controles.cjs auditoria/v06_barco_controles.json`
- `node auditoria/ataques.cjs 100 auditoria/v06_regressao.json`
- `python auditoria/barco_v06_solver.py` (somente desenvolvimento, NumPy/Numba; os resultados JS já estão incluídos).
