# Barquinho por mecanismo de painéis rígidos (22/11/2026)

*Escrito pelo Claude. É programa meu de construção, não é capacidade do Nerael.*

## O que é
Os passos 20 (puxar as abas) e 21 (abrir o miolo por baixo) do barquinho do site saem daqui. Antes vinham de uma simulação de tecido, que esticava o papel até 21,8% e deixava mais de 600 triângulos atravessando outros. Agora cada pedaço do papel é uma placa dura que só gira nos vincos.

## A descoberta que resolve
A folha do barco achatado tem 18 regiões planas. Medindo quem liga em quem:

- **A vela é o quadrado central da folha** (lado = metade da largura), dobrado como base bomba d'água: frente, trás e duas abas de cada lado dobradas para dentro. O bico da vela é o centro do quadrado.
- **O casco é a moldura em volta do quadrado**, dobrada para cima no contorno dele. As quinas da moldura são a proa e a popa.
- **O forro** é a metade de dentro da moldura (uma aba dupla à esquerda e outra à direita).

## As fórmulas (em `mec.js`, função `pontos`)
`a` = um quarto da largura da folha (0,17678 com a folha A4 de altura 1).

- **Abrir o fundo** (`w` = meia abertura): os quatro cantos de baixo vão para (±a, ±w, 0) e o bico da vela desce para `zp = raiz(a² − w²)`. O meio de cada lado do quadrado sai da solução de duas distâncias iguais a `a`. O fundo vira dois bolsos em triângulo ligados no meio.
- **Do losango ao barco** (`psi` = giro da "porta" do forro em volta da aresta inclinada da vela): 180° é o losango do passo 19, 90° é o losango aberto com as duas pontas ainda juntas no bico, 41° é o barco aberto que o doug marcou, 0° é o barco achatado.
- **Ponta da proa**: fica no plano do meio, a `a·raiz(2)` do canto de baixo e a `a` do alto da porta. Das duas soluções uma é sempre o próprio bico da vela; a ponta de verdade é a outra, e só existe abaixo de 90°.
- **Meio da borda do casco**: fica no plano que corta o barco ao meio, a `a·raiz(2)` do canto de baixo e a `a` do alto da porta.

## Regras que saíram dos erros
1. Cada triângulo da malha tem de ficar inteiro dentro de um painel. Triângulo atravessando vinco "estica" até 70% quando o vinco dobra.
2. A espessura das camadas desloca o painel inteiro pela normal dele. Deslocar ponto a ponto entorta o painel (14,7% de "esticar" que não existia).
3. Com as pontas juntas e o barco todo esticado a borda do casco fica reta: a boca só abre se o barco encurtar.
4. Painel deitado (normal de lado para o plano do meio) precisa de regra própria para o lado da espessura, senão troca de lado de um quadro para o outro.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `mec.js` | regiões planas, papéis, coordenadas planas exatas e os pontos-chave (`pontos(w, psi)`) |
| `mec2.js` | malha nova nos vincos, espessura, `pose(w, psi)`, medidores de esticar e de papel atravessando |
| `gerar.js` | gera os quadros; com `--gravar` escreve `js/barco_mecanismo.js` do site |
| `atr2.js` | medidor igual ao da auditoria (aresta furando triângulo com mais de 0,6 mm) |
| `conf_losango.js` | compara o mecanismo com os quadros antigos da simulação |
| `mec3_experimento_forro_para_um_lado.js` | NÃO instalado: forro girando para um lado; atravessa a vela |
| `mec4_experimento_forro_por_dentro.js` | NÃO instalado (25/11): forro subindo por dentro como bolso, sem esticar; atravessa casco ou proa |
| `mec4_mapa_psi_phi.js` | mapa psi × phi do experimento acima (número = triângulos atravessando; "b" = forro abaixo do casco; "e" = erro de encaixe) |

Regerar: `node motores/barco_mecanismo/gerar.js --gravar` (na pasta do site). Opções por variável de ambiente: `PSI1` (fim do passo 20, padrão 41), `W2` (abertura final, padrão 0.05), `PSI2` (padrão 22).

Conferir: `node tests/auditar_quadros.js` e `node testar_dobras.js`.

## Medidas em 22/11 (auditoria de 19/11 refeita)
| | Antes | Agora |
|---|---|---|
| Papel atravessando, passo 20 | 607 | 0 |
| Papel atravessando, passo 21 | 648 | 0 |
| Papel esticando, passo 20 | 21,8% | 0,1% |
| Papel esticando, passo 21 | 10,6% | 0,1% |
| Fundo tampado no fim do passo 21 | 86% | 74% |

Barco pronto (A4): 17,4 cm de comprimento, 10,4 cm de boca, fundo aberto 3 cm, vela 5,0 cm (1,3 cm acima da borda), pontas 6,4 cm. Em 22/11 à tarde troquei a abertura final de 4,5 cm para 3 cm: com 4,5 cm e o casco mais fechado a vela ficava escondida atrás da borda.

## O que falta
- **Forro no começo do passo 20.** No losango de verdade o forro fica pendurado para baixo do fundo da vela. No mecanismo ele já começa em pé, encostado na vela. Na troca do passo 19 para o 20 ele pula 10 cm, escondido dentro do losango fechado. O caminho certo é ele girar para um lado; não existe caminho rígido simétrico. A tentativa está em `mec3_experimento_forro_para_um_lado.js`.
- **Forro (25/11), o que já se sabe.** Medido no próprio site (`tests/auditar_quadros.js`, passo 20, "salto 105.1 mm"): só o forro pula; o resto fica a menos de 7 mm do losango. O losango do passo 19 está certo: o canto do forro (meio da borda comprida da folha) fica na ponta de baixo, junto do meio do casco, porque no chapéu o canto de cima dobra até o meio da faixa. No barco esse canto tem de ir para dentro da vela, no bico.
  - Tentativa de 25/11 (`mec4_experimento_forro_por_dentro.js`, NÃO instalado): a ponta do forro gira no plano do meio pelo lado da proa (`phi` 0 = pendurado, 90 = na linha do fundo, 180 = no bico) e cada triângulo do forro dobra numa linha provisória do canto reto até o meio da diagonal (o forro abre como um bolso). O pedaço da proa do forro pode soltar do casco. Resultado: o papel não estica (0,03%, só a espessura) e o encaixe fecha sem erro em quase todos os estados, mas o mapa `mec4_mapa_psi_phi.js` (psi 180 a 40 × phi 0 a 180) não tem nenhum caminho sem papel atravessando: com phi entre 10° e 80° o bolso fura o casco e a faixa de baixo; entre 100° e 170° fura a proa. Só phi 0, 90 e 180 ficam limpos.
  - Por que não dá com placas duras: no ponto M (onde as duas abas e os dois forros se encontram, 4 ângulos de 90°) as placas só dobram em linha reta. Num corte qualquer entre o canto da vela e M, o forro de cada lado tem de passar para o lado de dentro da sua aba, e os dois forros se cruzam no meio; com as abas juntas no espinho não sobra espaço. É o mesmo resultado da conferência com o Rabbit Ear de 16/11: "os passos 20 e 21 só funcionam com o papel curvando". O caminho de verdade é deixar a vela abrir por baixo e as abas curvarem perto de M enquanto o forro entra. É trabalho grande e está pendente.
  - Por isso o site continua com o salto escondido (0 papel atravessando, 0,1% de esticar). Trocar por um caminho que atravessa seria piorar uma medida que hoje está em zero.
- **Passos 1 a 19**: continuam com o "mesmo ponto em dois lugares" de até 5 cm por causa da altura das camadas (item 1 da auditoria de 19/11). Não foi mexido aqui.

Cópias do que havia antes: `js/receitas_basicas.js.antes_mecanismo_22nov`, `index.html.antes_mecanismo_22nov`, `testar_dobras.js.antes_mecanismo_22nov`.

## 29/11 — pedido do doug de 22/11: "fundo não abre" e "move em bloco, a dobra não fica maleável" (NADA instalado no site)
- **Fundo**: o mecanismo aceita abrir o fundo até w=0,12 (7 cm) sem atravessar e sem esticar (`W2=… node gerar.js`), mas com w≥0,1 o barco fica curto e alto (vira um losango em pé); w=0,05 (3 cm) é o mais parecido com barco. Imagem de comparação: scratchpad mec_w.png (não guardada).
- **`maleavel.js`** (experimento): troca a quina do vinco por um arco de círculo com o mesmo comprimento do papel (não estica), largo no meio da dobra e zero com o papel aberto ou deitado; soma de todos os vincos da placa, sumindo nas pontas do vinco. Medido (`medir_maleavel.js`, NS=8): FAIXA 0,012 → 0 arestas furando, esticar 0,2 mm (só em arestas minúsculas), MAS a curva sai 0,3 mm da placa dura: invisível. FAIXA 0,016+ já atravessa no fim do passo 20. Conclusão: arredondar o vinco não resolve o "bloco".
- **`flex.js`** (experimento): malha fina (placas unidas pelo papel) seguindo o mecanismo como guia macio + faixa mole + não atravessar (lado lembrado). Resultado ruim: as camadas se misturam (centenas de arestas furando, papel amassado). Causa principal: a malha fina une as placas que no mecanismo têm a espessura separando (pontos do vinco ficam ora numa camada, ora noutra) e o forro ainda tem de "pular" 10 cm.
- **O que falta de verdade**: as ABAS curvarem no meio (perto do ponto M) enquanto o forro entra, como o papel real (Rabbit Ear, 16/11: "os passos 20 e 21 só funcionam com o papel curvando"). Precisa de um caminho desenhado à mão (painéis com linhas de curva novas nas abas, tipo os vincos provisórios do mec4) ou de um vídeo/gravação do doug fazendo os passos 20–21 na página tecido.html com as ferramentas (segunda mão, linha de dobra) para servir de guia.
