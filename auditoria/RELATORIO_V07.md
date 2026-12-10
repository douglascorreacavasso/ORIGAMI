# ORIGAMI V07 — Torção e auditoria de contatos
Base: ORIGAMI_V06.zip. Não publicado no site remoto.

## Torção
A altura de caixa e torre passou a ser calculada por bisseção minimax, equilibrando os erros relativos das arestas laterais e diagonais para uma seção quadrada. Esta parametrização ainda não permite uma trajetória inteiramente isométrica. A aba da caixa agora usa os dois triângulos da parede receptora; o recorte UV limita a largura material da aba a 0,25. Antes a aba usava um único mapeamento afim incompatível com a parede torcida. A representação sem afastamento da aba pode produzir coincidência visual; a colagem física não foi homologada.

| Receita | Erro máximo anterior (amostra de receita) | Novo | Violações antes/depois |
|---|---:|---:|---:|
| Caixa | 21,2678% | 6,8259% | 32/451 → 33/456 |
| Torre | 13,6881% | 10,5706% | 48/398 → 48/398 |

O número de triângulos da caixa mudou devido à divisão da aba. O erro máximo da torre na receita inclui outras etapas/efeitos; não é o mesmo critério da pose ideal.

Teste pareado da geometria das paredes em 101 posições por receita e versão:
| Receita | Comparações por versão | Erro máximo antes | Depois | Estados melhores | Piores |
|---|---:|---:|---:|---:|---:|
| Caixa | 2424 | 10.955448% | 6.825904% | 99 | 0 |
| Torre | 12120 | 10.951444% | 6.823580% | 98 | 0 |

A caixa teve coincidência exata das âncoras da aba com a parede em 101 posições; isto não valida espessura, ausência de sobreposição visual ou colagem. A torre ainda tem deformações e afastamentos de representação. Ambas permanecem aproximadas.

## Barco: contatos
Novo auditor de cruzamentos transversais na malha-base de 2.560 triângulos das poses 20–21, com quatro controles conhecidos. Exclui pares que compartilham vértices, tangências, contatos coplanares, espessura e instantes não amostrados; não é detecção contínua de colisões. As duas variantes também diferem no afastamento de renderização da malha. Os resultados são diagnósticos, não contagens de defeitos únicos.

| Estado | Original | Candidato V06 |
|---|---:|---:|
| 20 / 0.25 | 2893 | 3573 |
| 20 / 0.50 | 2164 | 3532 |
| 20 / 0.75 | 1301 | 2510 |
| 20 / 1.00 | 2435 | 3073 |
| 21 / 0.00 | 2435 | 3073 |
| 21 / 0.20 | 1998 | 2514 |
| 21 / 0.40 | 1896 | 2222 |
| 21 / 0.55 | 1165 | 1771 |
| 21 / 0.70 | 1084 | 1865 |
| 21 / 0.85 | 1203 | 1850 |
| 21 / 1.00 | 1171 | 1420 |
| Soma das ocorrências | 19745 | 27403 |

Pares com caixas delimitadoras sobrepostas examinados: 259600 original, 288048 candidato. O candidato tem mais cruzamentos nos 11 estados (incluindo o limite repetido 20→21). Mantido como opção de diagnóstico, nunca promovido a padrão. A interface alerta sobre a reprovação de ambos. A geometria do barco não foi alterada nesta rodada. Não foi corrigida a cavidade nem a troca de representação no início do passo 20.

## Regressão
3.000 verificações legadas, 100 rodadas de 30 perfis, zero falhas; 41 receitas e 66 modelos pop-up avaliados pelos critérios legados. Sintaxe Node dos dois JS alterados verificada. Balão inalterado (64/1480 violações amostradas); tigela, Sonobe, máscaras e pop-ups não alterados. Sem homologação visual em navegador ou Windows; sem nova auditoria de 200 milhões. Site e cópia de computador atualizados; simulador legado não alterado.

## Reproduzir
- `node auditoria/v07_contatos.cjs auditoria/v07_contatos.json`
- `node auditoria/v07_torcao.cjs auditoria/v07_torcao_depois.json`
- para comparação anterior, defina `ORIGAMI_HTML` para index.html da V06 e execute o mesmo teste de torção.
- `node auditoria/ataques.cjs 100 auditoria/v07_regressao.json`
