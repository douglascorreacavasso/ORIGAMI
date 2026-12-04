# Mapa de código — C:\Users\Douglas\Documents\GitHub\ORIGAMI
Gerado em 02/12/2026 23:31 por mapa_codigo.py (só leitura). Leia isto antes de abrir arquivos.

**8 arquivos · 3324 funções · 11 classes · 90 ligações internas**

## Portas de entrada (rodam sozinhos)
- `index.html` — Origami Studio
- `simulador.html` — Simulador de Origami

## Centros (mais ligados: mexer aqui afeta muito)
- `nerael_origami_v04.py:executar` — 33 ligações
- `simulador.html:get` — 32 ligações
- `index.html:norm` — 16 ligações
- `nerael_origami_v04.py:popup_cadeia` — 14 ligações
- `js/dobra_motor.js` — 10 ligações
- `index.html` — 8 ligações
- `nerael_origami_v04.py:Faixa` — 8 ligações
- `nerael_origami_v04.py:material_por_gramatura` — 8 ligações
- `js/visao_origami.js` — 7 ligações
- `nerael_origami_v04.py:EngenheiroOrigami` — 6 ligações
- `nerael_origami_v04.py:popup_guia` — 6 ligações
- `nerael_origami_v04.py:EngenheiroOrigamiV04` — 5 ligações
- `nerael_origami_v04.py:popup_pagina` — 3 ligações
- `nerael_origami_v04.py:vao_livre_mm` — 3 ligações
- `nerael_origami_v04.py:EngenheiroOrigamiV04` — 3 ligações

## Bibliotecas externas mais usadas
 (85), binary-search-bounds (4), scipy (3), two-product (3), events (2), dtype (2), object-assign (2), fold (2), robust-sum (2), robust-subtract (2), robust-scale (2), __future__ (1), dataclasses (1), typing (1), numpy (1), xmldom (1), fs (1), http://bit (1), https://jsonlib (1), three-bmfont-text/shaders/sdf (1)

## Arquivos e o que tem dentro
### dependencies/gif.worker.js  (3 linhas)
> # sourceMappingURL=gif.worker.js.map
- funcao `a()` linha 1
- funcao `c()` linha 1
- funcao `b()` linha 1
- funcao `f()` linha 1
- funcao `w()` linha 1
- funcao `x()` linha 1
- funcao `u()` linha 1
- funcao `A()` linha 1
- funcao `z()` linha 1
- funcao `t()` linha 1
- funcao `p()` linha 1
- funcao `v()` linha 1
- funcao `l()` linha 1
- funcao `C()` linha 1
- funcao `I()` linha 1
- funcao `J()` linha 1
- funcao `K()` linha 1
- funcao `L()` linha 1
- funcao `C()` linha 1
- funcao `D()` linha 1
- funcao `E()` linha 1
- funcao `F()` linha 1
- funcao `G()` linha 1
- funcao `H()` linha 1
### index.html  (9065 linhas)
> Origami Studio
- funcao `aviso()` linha 282
- funcao `script()` linha 284
- funcao `carregar()` linha 285
- funcao `viaPython()` linha 290
- funcao `resposta()` linha 293
- funcao `pronto()` linha 340
- funcao `chaves()` linha 356
- funcao `gravar()` linha 362
- funcao `exportar()` linha 368
- funcao `importar()` linha 370
- funcao `resumo()` linha 371
- funcao `na()` linha 379
- funcao `D()` linha 379
- funcao `N()` linha 379
- funcao `S()` linha 380
- funcao `Ab()` linha 380
- funcao `Bb()` linha 381
- funcao `ia()` linha 382
- funcao `n()` linha 382
- funcao `O()` linha 382
- funcao `bb()` linha 382
- funcao `Va()` linha 383
- funcao `Cb()` linha 383
- funcao `ze()` linha 383
- funcao `mf()` linha 383
- funcao `nf()` linha 384
- funcao `of()` linha 384
- funcao `pf()` linha 384
- funcao `qf()` linha 384
- funcao `rf()` linha 384
- funcao `sf()` linha 384
- funcao `tf()` linha 385
- funcao `uf()` linha 385
- funcao `vf()` linha 385
- funcao `Fe()` linha 385
- funcao `Ge()` linha 385
- funcao `He()` linha 385
- funcao `wf()` linha 386
- funcao `xf()` linha 386
- funcao `yf()` linha 386
- … mais 1476
### js/dobra_motor.js  (1041 linhas)
> Motor de dobras por camadas (Claude, 08/11). Separado da tela para poder ser testado no Node (node testar_dobras.js).
- funcao `lado()` linha 24
- funcao `refletir()` linha 25
- funcao `mix()` linha 26
- funcao `cortarEm()` linha 28
- funcao `cortar()` linha 33
- funcao `areaEm()` linha 34
- funcao `area()` linha 35
- funcao `areaUV()` linha 36
- funcao `papel()` linha 37
- funcao `copiar()` linha 38
- funcao `faixaC()` linha 39
- funcao `centro()` linha 40
- funcao `recortar()` linha 42
- funcao `resolver()` linha 45
- funcao `escolhida()` linha 49
- funcao `dobrar()` linha 60
- funcao `presas()` linha 91
- funcao `abaSegura()` linha 100
- funcao `aplicar()` linha 109
- funcao `dentro()` linha 129
- funcao `caixa()` linha 130
- funcao `virar()` linha 131
- funcao `base2()` linha 134
- funcao `coords()` linha 135
- funcao `aplicarAfim()` linha 136
- funcao `inverte()` linha 138
- funcao `remapear()` linha 140
- funcao `sub3()` linha 154
- funcao `cruz()` linha 154
- funcao `unit()` linha 155
- funcao `posar()` linha 156
- funcao `casco()` linha 169
- funcao `distBorda()` linha 173
- funcao `triangular()` linha 174
- funcao `inflar()` linha 176
- funcao `frame3()` linha 182
- funcao `matQuat()` linha 183
- funcao `quatRot()` linha 187
- funcao `slerp()` linha 189
- funcao `movRigido()` linha 193
- … mais 102
### js/pacote_assets.js  (6 linhas)
> Asset 12
### js/visao_origami.js  (366 linhas)
> Visão do Origami Studio (Claude, 08/11). Sem modelo externo: só geometria e contas sobre os pixels.
- funcao `lum()` linha 11
- funcao `otsu()` linha 12
- funcao `vizinhos()` linha 15
- funcao `morf()` linha 20
- funcao `kmeansFundo()` linha 23
- funcao `porFoco()` linha 26
- funcao `mascaraSemMoldura()` linha 35
- funcao `mascara()` linha 40
- funcao `recorte()` linha 74
- funcao `paineis()` linha 75
- funcao `dividir()` linha 76
- funcao `manchas()` linha 83
- funcao `paineis0()` linha 92
- funcao `difere()` linha 94
- funcao `corDeFundo()` linha 98
- funcao `perfil()` linha 99
- funcao `vaos()` linha 106
- funcao `corta()` linha 109
- funcao `inclinacao()` linha 125
- funcao `nota()` linha 129
- funcao `pontosMascara()` linha 133
- funcao `pontosFaces()` linha 138
- funcao `prof()` linha 144
- funcao `dentroPoli()` linha 151
- funcao `momentos()` linha 152
- funcao `canon()` linha 155
- funcao `comparar()` linha 160
- funcao `alinhar()` linha 163
- funcao `tenta()` linha 164
- funcao `preparar()` linha 175
- funcao `branco()` linha 178
- funcao `contorno()` linha 183
- funcao `rdp()` linha 187
- funcao `poligono()` linha 189
- funcao `classificar()` linha 191
- funcao `candidatos()` linha 198
- funcao `add()` linha 201
- funcao `mexe()` linha 217
- funcao `unit()` linha 219
- funcao `casco()` linha 220
- … mais 21
### js/visao_trabalhador.js  (5 linhas)
> Trabalhador da leitura de manual (Claude, 08/11): roda a busca de dobras fora da tela, para a página não travar.
### nerael_origami_v04.py  (836 linhas)
> NERAEL Origami V03 — programa integrado para faixa articulada com painéis rígidos.
- classe `Faixa()` linha 18
- classe `Material()` linha 154
- classe `EngenheiroOrigami()` linha 183 — Uma capacidade executável: geometrias -> massa/inércia -> energia -> física -> projeto.
- funcao `laminado(camadas, poisson)` linha 376 — Teoria clássica de laminados: linha neutra pelo centroide de E·t; D = Σ Eᵢ/(1−ν²) (tᵢ³/12 + tᵢ·dᵢ²). Devolve t, g/m², D 
- funcao `lista_materiais()` linha 391
- funcao `material_por_gramatura(perfil, gramatura, espessura, modulo, largura_vinco, dissipacao, sentido, umidade_extra_pct)` linha 404 — Gramatura g/m² + espessura m -> Material SI. densidade = (g/m²)/1000/espessura. sentido: MD (a favor da fibra) ou CD (co
- funcao `massa_folha_g(largura_mm, altura_mm, gramatura)` linha 436
- classe `EngenheiroOrigamiV04()` linha 442 — Faixa articulada com material POR PAINEL, cargas, vento em SI e dinâmica de Lagrange completa.
- funcao `popup_paralelo(altura_mm, profundidade_mm, largura_mm, pagina_mm, abertura_graus)` linha 601 — Mecanismo paralelo: o paralelogramo mantém o topo paralelo à base. altura = trecho na parede, profundidade = trecho no c
- funcao `popup_pagina(mecanismos, largura_pagina_mm, pagina_mm)` linha 618 — Vários mecanismos na mesma dobra: [{'nome','x_mm','largura_mm','altura_mm','profundidade_mm'}]; confere sobreposição.
- funcao `popup_cadeia(pecas, pagina_mm, largura_pagina_mm, passo_graus)` linha 633 — Peças ligadas umas às outras, em corte lateral. Cada peça: {'nome','x','w','h','d','liga','sobre','extra'}.
- funcao `vao_livre_mm(perfil, limite_flecha, sentido)` linha 719 — Maior vão que a folha sustenta sem curvar demais sob o próprio peso. Viga engastada: flecha = q·L⁴/(8·D), com flecha/L =
- funcao `popup_guia(mecanismos, perfil, pagina_mm, largura_pagina_mm, aba_mm)` linha 726 — Passo a passo de recortar e colar, com medidas. Cada mecanismo é uma tira: frente = altura, teto = profundidade, duas ab
- funcao `modular_bom(faces, arestas, vertices, regra, lado_folha_mm, gramatura)` linha 759 — Lista de materiais de um poliedro modular. Regra declarada pelo usuário: 'por_aresta' ou 'por_face'.
- funcao `executar(comando)` linha 769 — Porta única para o Nerael: {'op': ..., parâmetros}. Toda saída declara a versão e os limites.
### simulador.html  (34394 linhas)
> Simulador de Origami
- funcao `aviso()` linha 15
- funcao `script()` linha 17
- funcao `carregar()` linha 18
- funcao `viaPython()` linha 23
- funcao `resposta()` linha 26
- funcao `p()` linha 1722
- funcao `w()` linha 1722
- funcao `ga()` linha 1722
- funcao `ha()` linha 1722
- funcao `b()` linha 1722
- funcao `ia()` linha 1722
- funcao `ja()` linha 1722
- funcao `ka()` linha 1722
- funcao `la()` linha 1722
- funcao `ma()` linha 1722
- funcao `na()` linha 1722
- funcao `oa()` linha 1722
- funcao `pa()` linha 1722
- funcao `qa()` linha 1722
- funcao `ra()` linha 1722
- funcao `sa()` linha 1722
- funcao `ta()` linha 1722
- funcao `ua()` linha 1722
- funcao `va()` linha 1722
- funcao `wa()` linha 1722
- funcao `xa()` linha 1722
- funcao `ya()` linha 1722
- funcao `za()` linha 1722
- funcao `B()` linha 1722
- funcao `E()` linha 1722
- funcao `K()` linha 1722
- funcao `M()` linha 1722
- funcao `d()` linha 1722
- funcao `N()` linha 1722
- funcao `O()` linha 1722
- funcao `P()` linha 1722
- funcao `g()` linha 1722
- funcao `S()` linha 1722
- funcao `V()` linha 1723
- funcao `$()` linha 1723
- … mais 1537