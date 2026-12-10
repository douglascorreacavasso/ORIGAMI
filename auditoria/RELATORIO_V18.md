# ORIGAMI V18 — contato contínuo na montagem e reconstrução material do barco

Base: ORIGAMI_V17.zip. Objetivo prioritário: passos 20 e 21 do barco sem atravessamento, com folha única e flexibilidade residual. **O objetivo integral ainda não foi atingido.** A visualização antiga permanece apenas como referência, com aviso. O motor físico novo não aceita estados iniciais inválidos, nem promove candidatos de reparo estático sem uma trajetória válida.

## Barco
- `barco_folha_v18.js`: reconstrução de uma referência plana do passo 19 a partir dos polígonos com coordenadas materiais da própria receita. Uma folha, uma borda, 55 vértices, 88 triângulos, 142 arestas, área material 0,7071067811865477 em unidades normalizadas. Descontinuidade máxima 3,93e-16 e erro relativo máximo de comprimento 2,78e-15. A referência contém camadas coincidentes: **não** é uma configuração física válida com espessura positiva.
- Auditoria dos 117 quadros nativos (39 q20, 41 q21, 37 quadros de abertura do miolo), sem deslocamento artificial de visualização. Nenhum passa no critério dimensional de 1e-5 nem no contato de superfícies neutras com margem de 0,0001 unidade. O auditor interrompe na primeira ocorrência em cada quadro; isso não mede todos os contatos. O quadro inicial de q20 apresenta erro máximo de 12,08434596% e 3.919 das 3.920 arestas reprovadas.
- `barco_reparo_v18.js`: busca offline de candidatos na malha material simplificada de 55 vértices. Interpola o alvo por UV a partir da malha fina; usa eixos separadores dos triângulos para sugerir deslocamentos em pares não incidentes, regularização suave e projeção global das arestas. Vértices materiais são únicos. Só guarda candidatos que melhoram ou mantêm simultaneamente os erros máximo/RMS e a contagem de contatos bloqueados/inconclusivos. Não aplica os reparos à animação e não aprova uma trajetória a partir de um quadro inválido. Contato adjacente é auditado, mas não solucionado diretamente pela fase de separação.

| Alvo simplificado | Erro máximo antes | Depois | Pares bloqueados antes | Depois |
|---|---:|---:|---:|---:|
| q20 quadro 0 | 4,407% | 1,184% | 569 | 104 |
| q20 quadro 19 | 6,566% | 2,042% | 346 | 169 |
| q20 quadro 38 | 89,913% | 10,404% | 224 | 58 |
| q21 quadro 20 | 90,441% | 11,003% | 187 | 57 |
| q21 quadro 40 | 83,733% | 7,934% | 151 | 52 |
| Miolo quadro 36 | 84,861% | 9,225% | 151 | 47 |

Os índices começam em zero. São medições pareadas da mesma malha simplificada; não comparáveis diretamente aos erros da malha nativa de 1.361 vértices. A simplificação pode perder vincos e curvatura. Seis alvos melhoraram nas métricas selecionadas, zero estados estáticos aprovados e zero trajetórias de abertura aprovadas. Não houve certificação de cavidade, estabilidade, cores ou forma final.

## Flexibilidade sem ruptura
Força de manipulação suave: aceleração proporcional à diferença entre alvo e ponto, limitada por um teto e amortecimento. Energia de memória do vinco: E = soma(0,5*k*L*wrap(theta-theta0)^2). O gradiente angular é aproximado por diferenças centrais. Não há travamento rígido por padrão. Usa o integrador transacional V12 e suas restrições de comprimento e contato. Testes: dobra simples, soltura com redução da energia de flexão e primeiro vinco real do barco V14 (20 triângulos), aceito no movimento de 1 ms e na soltura de 1 ms, erro relativo máximo final 5,82e-13. Parâmetros são experimentais, sem calibração física de papel. Não aplicável ao final do barco enquanto a configuração inicial for inválida.

## Montagem das máscaras
`montagem_colisao_v18.js` usa trajetória contínua de dobramento de cada peça, com limites conservadores de velocidade, e SAT temporal para a aproximação translacional das peças já dobradas. Eixos incluem normais, cruzamentos de arestas e eixos coplanares. Contato terminal em fronteira comum é idealizado e permitido somente se a auditoria de características não incidentes não encontrar sobreposição e a janela de contato ocorrer no final. Demais pares usam margem positiva. Examina a trajetória, não apenas os extremos. Testa 14 direções de aproximação; se não encontrar uma válida, a montagem é bloqueada no módulo. Não certifica todas as possíveis rotações, abas, ferramentas, espessura da costura, cola, ou fechamento de costuras restantes sem movimento de peças. Os painéis são superfícies neutras; não é um solver completo de casca.

Teste com o molde V17 de 22 cm (duas A4, 15 peças): 15/15 trajetórias de dobramento e 14/14 aproximações translacionais aprovadas nos critérios limitados. A interface acrescenta auditoria, exportação JSON e prévia da aproximação validada; mantém visualização V17. Teste de duas peças confirma que o caminho pelo lado errado é bloqueado, enquanto o caminho pelo lado correto termina na costura. Teste de duas superfícies com extremos livres detecta atravessamento no meio da trajetória.

## Validação e preservação
12/12 novos controles V18; seis casos de reparo offline verificados; 16/16 testes V17; 78 controles V08–V13 (19+14+15+12+11+7); 3.000/3.000 verificações de regressão legada. A execução em sequência atingiu o limite durante a bateria V14, portanto não foram contabilizados V14–V16 como repetidos integralmente nesta rodada. 83 scripts da página principal e 15 da mesa passaram na sintaxe. Não houve homologação visual no navegador ou Windows, impressão física ou nova auditoria de 200 milhões. Motores e catálogo anteriores mantidos; os novos módulos não substituem o barco legado nem os motores V17 de impressão. A V18 não é a versão final do barco. Próximo requisito indispensável: reconstruir uma configuração espessa do passo 19, respeitando ordem das camadas e curvatura dos vincos, e continuar os passos 20 e 21 a partir de estados fisicamente válidos.
