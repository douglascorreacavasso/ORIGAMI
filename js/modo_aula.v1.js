/* js/modo_aula.js */
// Modo Aula (Claude, 09/11): o Origami Studio virado ferramenta de professor.
// Pensado para um professor de inglês com crianças: o site fica em português e o inglês aparece como conteúdo da aula
// (passos em português e inglês com voz, vocabulário com pronúncia, quiz, ficha em PDF para imprimir e plano de aula).
// Nada vem da internet: as traduções foram escritas uma a uma para os passos das dobraduras do site e a voz é a do próprio navegador.
(function(){
"use strict";
var O=window.oficina;
function $(id){return document.getElementById(id);}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
function sem(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function embaralhar(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}

// ---------------------------------------------------------------- passos em inglês (um por um, para as dobraduras do site)
var PASSO_EN={
"Dobre o canto superior esquerdo até o centro.":"Fold the top left corner to the center.",
"Dobre o canto superior direito até o centro.":"Fold the top right corner to the center.",
"Leve a nova borda esquerda até o centro.":"Bring the new left edge to the center.",
"Leve a nova borda direita até o centro.":"Bring the new right edge to the center.",
"Dobre tudo ao meio para trás, em montanha.":"Fold everything in half backwards (mountain fold).",
"Dobre a primeira asa para o lado do bico.":"Fold the first wing down toward the nose.",
"Dobre na diagonal, formando um triângulo.":"Fold along the diagonal to make a triangle.",
"Leve a ponta direita até a borda esquerda.":"Bring the right point to the left edge.",
"Leve a ponta de cima até a borda de baixo.":"Bring the top point to the bottom edge.",
"Dobre a ponta da frente para baixo, sobre o copo.":"Fold the front point down over the cup.",
"Leve a borda de baixo até o centro.":"Bring the bottom edge to the center.",
"Leve a borda de cima até o centro.":"Bring the top edge to the center.",
"Leve o canto de baixo à esquerda até a borda de cima.":"Bring the bottom left corner to the top edge.",
"Leve o canto de cima à direita até a borda de baixo.":"Bring the top right corner to the bottom edge.",
"Dobre a ponta esquerda até formar o paralelogramo.":"Fold the left point to make a parallelogram.",
"Dobre a ponta direita. O módulo está pronto: as abas entram nas bolsas dos vizinhos.":"Fold the right point. The unit is ready: the flaps go into the pockets of the other units.",
"Leve a ponta direita para cima, passando do centro: é a primeira pétala.":"Bring the right point up, past the center: this is the first petal.",
"Leve a ponta de cima para o outro lado: é a segunda pétala.":"Bring the top point to the other side: this is the second petal.",
"Vire a pontinha de baixo para trás para arredondar a flor.":"Fold the little bottom point backwards to round the flower.",
"Leve a ponta direita para cima: é a primeira orelha.":"Bring the right point up: this is the first ear.",
"Leve a ponta de cima para o lado: é a segunda orelha.":"Bring the top point to the side: this is the second ear.",
"Dobre a ponta do focinho para dentro.":"Fold the tip of the nose inside.",
"Dobre a orelha direita para baixo.":"Fold the right ear down.",
"Dobre a orelha esquerda para baixo.":"Fold the left ear down.",
"Dobre a ponta do queixo para trás.":"Fold the chin point backwards.",
"Dobre a folha ao meio, de cima para baixo.":"Fold the sheet in half, from top to bottom.",
"Leve o canto de cima à esquerda até a linha do meio.":"Bring the top left corner to the middle line.",
"Leve o canto de cima à direita até a linha do meio.":"Bring the top right corner to the middle line.",
"Dobre para cima a faixa de baixo, só a camada da frente.":"Fold up the bottom strip, only the front layer.",
"Dobre para trás a pontinha da faixa que sobrou à esquerda.":"Fold back the little corner of the strip on the left.",
"Dobre para trás a pontinha da direita.":"Fold back the little corner on the right.",
"Vire o modelo.":"Turn the model over.",
"Dobre para cima a outra faixa.":"Fold up the other strip.",
"Dobre para trás a pontinha da esquerda.":"Fold back the little corner on the left.",
"Dobre para trás a pontinha da direita. O chapéu está pronto.":"Fold back the little corner on the right. The hat is ready.",
"Dobre o canto esquerdo de cima para formar o telhado.":"Fold the top left corner to make the roof.",
"Dobre o canto direito de cima para formar o telhado.":"Fold the top right corner to make the roof.",
"Dobre na diagonal.":"Fold along the diagonal.",
"Dobre a ponta direita para dentro.":"Fold the right point inside.",
"Dobre a ponta de cima para dentro.":"Fold the top point inside.",
"Dobre a ponta de cima, formando a cauda.":"Fold the top point to make the tail.",
"Dobre a ponta do outro lado para a frente.":"Fold the point on the other side to the front.",
"Dobre a ponta de cima até a borda.":"Fold the top point to the edge.",
"Dobre a ponta direita, formando a cauda.":"Fold the right point to make the tail.",
"Dobre a pontinha para trás.":"Fold the little point backwards.",
"Leve o canto de baixo até o centro.":"Bring the bottom corner to the center.",
"Leve o canto de cima até o centro.":"Bring the top corner to the center.",
"Leve o canto esquerdo até o centro.":"Bring the left corner to the center.",
"Leve o canto direito até o centro.":"Bring the right corner to the center.",
"Leve a ponta direita para cima.":"Bring the right point up.",
"Leve a ponta de cima para o lado.":"Bring the top point to the side.",
"Arredonde virando a ponta de cima para trás.":"Round it by folding the top point backwards.",
"Dobre na diagonal, formando um triângulo: é a vela.":"Fold along the diagonal to make a triangle: this is the sail.",
"Dobre a parte de baixo para cima, numa faixa: é o casco do barco.":"Fold the bottom part up into a strip: this is the hull of the boat.",
"Dobre para trás a pontinha do casco à direita.":"Fold back the little point of the hull on the right.",
"Dobre na diagonal e desdobre, deixando só o vinco.":"Fold along the diagonal and unfold, leaving only the crease.",
"Dobre na outra diagonal e desdobre.":"Fold along the other diagonal and unfold.",
"Dobre ao meio para trás (montanha) e desdobre.":"Fold in half backwards (mountain fold) and unfold.",
"Dobre ao meio no outro sentido, para trás, e desdobre.":"Fold in half the other way, backwards, and unfold.",
"Empurre as laterais para dentro pelos vincos e achate: é a base bomba d'água (um triângulo com duas abas de cada lado).":"Push the sides in along the creases and flatten: this is the water bomb base (a triangle with two flaps on each side).",
"Leve a ponta de baixo à esquerda, só da aba da frente, até a ponta de cima.":"Bring the bottom left point, only the front flap, up to the top point.",
"Faça o mesmo com a ponta da direita: forma um losango.":"Do the same with the right point: it makes a diamond.",
"Leve a ponta da esquerda do losango até o centro.":"Bring the left point of the diamond to the center.",
"Leve a ponta da direita até o centro.":"Bring the right point to the center.",
"Dobre para baixo as duas pontinhas soltas do alto.":"Fold down the two loose little points at the top.",
"Enfie a pontinha da esquerda no bolso do triângulo ao lado.":"Tuck the little left point into the pocket of the triangle next to it.",
"Enfie a pontinha da direita no outro bolso.":"Tuck the little right point into the other pocket.",
"Leve a ponta de baixo à esquerda, só da aba da frente, até a ponta de cima. (agora deste lado)":"Bring the bottom left point, only the front flap, up to the top point. (Now on this side.)",
"Assopre no furinho da ponta de baixo: o balão enche. (Forma 3D aproximada, ainda não homologada: o ar abre as dobras; o papel não deve se alongar.)":"Blow into the little hole at the bottom point: the balloon fills with air. (The 3D shape is approximate: real air stretches and wrinkles the paper.)",
"Com a cor para cima, dobre para trás o canto de baixo à esquerda, de meia altura até perto do meio da borda de baixo.":"With the color side up, fold back the bottom left corner, from half height to near the middle of the bottom edge.",
"Faça o mesmo com o canto de baixo à direita: o balão afina embaixo.":"Do the same with the bottom right corner: the balloon gets narrow at the bottom.",
"Dobre para trás uma pontinha do canto de cima à esquerda, para arredondar.":"Fold back a little tip of the top left corner to make it round.",
"Arredonde também o canto de cima à direita.":"Round the top right corner too.",
"Dobre para trás a faixinha de baixo: é a boca do balão, onde ficava a bucha.":"Fold back the little strip at the bottom: this is the mouth of the balloon.",
"Marque o primeiro gomo: dobre na linha de um terço e desdobre.":"Mark the first section: fold on the one-third line and unfold.",
"Marque o segundo gomo, na linha de dois terços.":"Mark the second section on the two-thirds line.",
"Dobre de leve os dois gomos para trás: o balão ganha volume e fica em pé. Pinte listras ou cole tirinhas de papel de seda.":"Gently fold the two sections backwards: the balloon gets bigger and stands up. Paint stripes or glue on strips of tissue paper.",
"Dobre para trás a pontinha da direita: é o chapéu de jornal.":"Fold back the little corner on the right: it is the newspaper hat.",
"Abra o chapéu por baixo, junte as duas pontas da aba e achate: vira um losango.":"Open the hat from the bottom, bring the two ends together and flatten it: it becomes a diamond.",
"Dobre a ponta de baixo, só a camada da frente, até a ponta de cima.":"Fold the bottom point, only the front layer, up to the top point.",
"Dobre a outra ponta de baixo até em cima: formou um triângulo.":"Fold the other bottom point up to the top: you made a triangle.",
"Abra o triângulo por baixo e achate de novo: um losango menor.":"Open the triangle from the bottom and flatten it again: a smaller diamond.",
"Puxe as duas pontas de cima, uma para cada lado: o barquinho abre. (Forma 3D aproximada: a mão curva o papel de verdade.)":"Pull the two top points apart, one to each side: the boat opens. (The 3D shape is approximate: your hands really curve the paper.)",
"Dobre na diagonal e desdobre.":"Fold along the diagonal and unfold.",
"Dobre na outra diagonal e desdobre: o centro fica marcado.":"Fold along the other diagonal and unfold: now the center is marked.",
"Leve o canto de baixo à esquerda até o centro.":"Bring the bottom left corner to the center.",
"Leve o canto de baixo à direita até o centro.":"Bring the bottom right corner to the center.",
"Leve o canto de cima à direita até o centro.":"Bring the top right corner to the center.",
"Leve o último canto até o centro: formou um losango.":"Bring the last corner to the center: you made a diamond.",
"De novo: leve a ponta de baixo até o centro.":"Again: bring the bottom point to the center.",
"Leve a ponta de cima até o centro.":"Bring the top point to the center.",
"Leve a ponta da esquerda até o centro: formou um quadrado.":"Bring the left point to the center: you made a square.",
"Dobre ao meio e desdobre (escreva números nos triângulos e cores nos quadrados).":"Fold in half and unfold. (Write numbers on the triangles and colors on the squares.)",
"Dobre ao meio no outro sentido e desdobre.":"Fold in half the other way and unfold.",
"Enfie os dedos embaixo dos quatro quadrados e empurre as pontas para o meio: o come-come abre e fecha.":"Put your fingers under the four squares and push the points to the middle: the fortune teller opens and closes.",
"Dobre a primeira faixa da esquerda para cima.":"Fold the first strip on the left over.",
"Dobre a pilha para trás (montanha) na próxima linha.":"Fold the stack backwards (mountain fold) on the next line.",
"Dobre a pilha para cima (vale) na próxima linha.":"Fold the stack forward (valley fold) on the next line.",
"Segure a última faixa e solte as outras: as pregas abrem em zigue-zague. Prenda uma ponta para virar leque.":"Hold the last strip and let the others go: the pleats open in a zigzag. Pinch one end to make a fan.",
"Dobre na diagonal para trás (montanha) e desdobre.":"Fold along the diagonal backwards (mountain fold) and unfold.",
"Dobre na outra diagonal para trás e desdobre.":"Fold along the other diagonal backwards and unfold.",
"Dobre ao meio e desdobre.":"Fold in half and unfold.",
"Junte as quatro pontas embaixo, empurrando os lados para dentro, e achate: é a base preliminar (um quadrado com abas).":"Bring the four points together at the bottom, pushing the sides in, and flatten: this is the preliminary base (a square with flaps).",
"Leve a borda da esquerda até o vinco do meio.":"Bring the left edge to the middle crease.",
"Leve a borda de baixo até o vinco do meio: é a base pipa.":"Bring the bottom edge to the middle crease: this is the kite base.",
"Dobre na linha de um terço de cima e desdobre.":"Fold on the top one-third line and unfold.",
"Dobre na linha de um terço de baixo e desdobre: a folha fica marcada em três partes.":"Fold on the bottom one-third line and unfold: the sheet is marked in three parts.",
"Leve a borda de cima até o primeiro vinco, marque e desdobre.":"Bring the top edge to the first crease, crease it and unfold.",
"Leve a borda de baixo até o outro vinco, marque e desdobre.":"Bring the bottom edge to the other crease, crease it and unfold.",
"Dobre a borda de cima até o vinco mais perto.":"Fold the top edge to the nearest crease.",
"Dobre de novo, no vinco: a faixa de cima fica com duas voltas.":"Fold again on the crease: the top strip is folded twice.",
"Dobre a borda de baixo até o vinco mais perto.":"Fold the bottom edge to the nearest crease.",
"Dobre de novo, no vinco: a faixa de baixo também fica com duas voltas.":"Fold again on the crease: the bottom strip is folded twice too.",
"Vire o papel.":"Turn the paper over.",
"Dobre o canto de cima à direita num triângulo pequeno.":"Fold the top right corner into a small triangle.",
"Dobre o canto de baixo à esquerda num triângulo pequeno.":"Fold the bottom left corner into a small triangle.",
"Dobre a parte de cima para baixo, no vinco de um terço.":"Fold the top part down on the one-third crease.",
"Dobre a parte de baixo para cima, no outro vinco: virou uma faixa.":"Fold the bottom part up on the other crease: now it is a strip.",
"Dobre a ponta da esquerda na diagonal.":"Fold the left point along the diagonal.",
"Dobre a ponta da direita na diagonal: o módulo listrado está pronto (um paralelogramo com bolsos).":"Fold the right point along the diagonal: the striped unit is ready (a parallelogram with pockets).",
"Dobre a pilha de pregas ao meio, de cima para baixo.":"Fold the stack of pleats in half, from top to bottom.",
"Andar 5: marque a diagonal de cada uma das 4 paredes, de baixo à direita para cima à esquerda — sentido contrário ao do andar 4 (zigue-zague).":"Floor 5: crease the diagonal of each of the 4 walls, from bottom right to top left — the opposite way from floor 4 (zigzag).",
"Andar 4: marque a diagonal de cada uma das 4 paredes, de baixo à esquerda para cima à direita — sentido contrário ao do andar 3 (zigue-zague).":"Floor 4: crease the diagonal of each of the 4 walls, from bottom left to top right — the opposite way from floor 3 (zigzag).",
"Andar 3: marque a diagonal de cada uma das 4 paredes, de baixo à direita para cima à esquerda — sentido contrário ao do andar 2 (zigue-zague).":"Floor 3: crease the diagonal of each of the 4 walls, from bottom right to top left — the opposite way from floor 2 (zigzag).",
"Andar 2: marque a diagonal de cada uma das 4 paredes, de baixo à esquerda para cima à direita — sentido contrário ao do andar 1 (zigue-zague).":"Floor 2: crease the diagonal of each of the 4 walls, from bottom left to top right — the opposite way from floor 1 (zigzag).",
"Andar 1: marque a diagonal de cada uma das 4 paredes, de baixo à direita para cima à esquerda.":"Floor 1: crease the diagonal of each of the 4 walls, from bottom right to top left.",
"Use uma tira de papel com 4 quadrados de largura mais uma aba estreita (um quarto de quadrado) e 5 quadrados de altura: a torre terá 4 paredes e 5 andares. Marque as 3 linhas entre as paredes (vale).":"Use a strip of paper 4 squares wide plus a narrow tab (a quarter of a square) and 5 squares tall: the tower will have 4 walls and 5 floors. Crease the 3 lines between the walls (valley).",
"Use uma folha retangular (A4 em pé). Dobre ao meio, de cima para baixo.":"Use a rectangular sheet (A4, portrait). Fold it in half, from top to bottom.",
"Dobre ao meio no outro sentido e desdobre: só para marcar a linha do meio.":"Fold it in half the other way and unfold: just to mark the middle line.",
"Faça um triângulo: leve o canto de cima à esquerda até a linha do meio.":"Make a triangle: bring the top left corner to the middle line.",
"Faça o outro triângulo: leve o canto de cima à direita até a linha do meio.":"Make the other triangle: bring the top right corner to the middle line.",
"Dobre a faixa de baixo para cima do triângulo, só a camada da frente.":"Fold the bottom strip up over the triangle, only the front layer.",
"Fica assim: um triângulo com a faixa dobrada na frente.":"It looks like this: a triangle with the strip folded in front.",
"Nas bordas, dobre para trás o triângulo que sobra da faixa, à esquerda.":"At the edges, fold back the little triangle left over from the strip, on the left.",
"E o da direita: um em cada lado.":"And the one on the right: one on each side.",
"Faça o mesmo deste lado: dobre a outra faixa para cima.":"Do the same on this side: fold the other strip up.",
"Dobre para trás o triângulo da borda à esquerda.":"Fold back the little triangle at the left edge.",
"E o da direita.":"And the one on the right.",
"Fica assim, como um chapéu.":"It looks like this, like a hat.",
"Abra o chapéu por baixo e volte a dobrar unindo as duas pontas da aba: achate.":"Open the hat from below and fold it again bringing the two ends of the brim together: flatten it.",
"Fica assim: um quadrado (losango).":"It looks like this: a square (diamond).",
"Volte a dobrar para cima a ponta de baixo, só a camada da frente.":"Fold the bottom point up again, only the front layer.",
"Faça o mesmo: dobre a outra ponta de baixo para cima. Formou um triângulo.":"Do the same: fold the other bottom point up. It made a triangle.",
"Junte estas duas partes: abra o triângulo por baixo, una as pontas e achate de novo. Fica um losango menor.":"Bring these two parts together: open the triangle from below, join the points and flatten again. It becomes a smaller diamond.",
"Segure as duas abas de cima e puxe devagar, uma para cada lado, como mostram as setas. O papel se ajeita sozinho, como um tecido, até o barco ficar achatado com a vela no meio. Depois aperte bem os vincos para ficarem retos. (No 3D a mão curva um pouco o papel: a forma é aproximada.)":"Hold the two top flaps and pull gently, one to each side, as the arrows show. The paper settles by itself, like cloth, until the boat is flat with the sail in the middle. Then press the folds well so they are straight. (In 3D your hands curve the paper a little: the shape is approximate.)",
"Abra o barco por baixo: coloque os polegares no fundo e afaste as duas paredes devagar. O barquinho fica em pé com a vela no meio. (No 3D a mão curva um pouco o papel: a forma é aproximada.)":"Open the boat from below: put your thumbs on the bottom and gently push the two walls apart. The paper boat stands up with the sail in the middle. (In 3D your hands curve the paper a little: the shape is approximate.)",
"Use uma tira de 4 quadrados mais uma aba estreita (um quarto de quadrado) para a cola: sem essa faixa a mais não há onde colar. Marque a linha da aba (vale).":"Use a strip of 4 squares plus a narrow tab (a quarter of a square) for the glue: without this extra strip there is nowhere to glue. Crease the tab line (valley).",
"Passe cola na aba e cole por dentro da primeira parede, com a borda da aba encostada no vinco: o anel fecha.":"Put glue on the tab and glue it inside the first wall, with the edge of the tab against the crease: the ring closes.",
"Gire o tampo: a caixa sobe um nível e trava em pé. (Forma 3D aproximada: entre o achatado e o em pé o papel se curva um pouco.)":"Twist the top: the box rises one level and locks standing. (The 3D shape is approximate: between flat and standing the paper bends a little.)",
"Dobre as paredes nas 3 linhas verticais até fechar um tubo quadrado e cole a aba POR DENTRO da primeira parede, com a borda da aba encostada no vinco (a aba é a folga de papel que fica colada). Segure até a cola pegar: sem colar não forma o túnel.":"Fold the walls on the 3 vertical lines until they close a square tube and glue the tab INSIDE the first wall, with the edge of the tab against the crease (the tab is the extra paper that gets glued). Hold it until the glue sets: without glue the tunnel does not form.",
"Antes de colar: a aba de cola é papel a mais, além da forma (o molde já conta com ela). Passe cola fina só na aba e deixe uns 2 mm sem cola junto do vinco: cola no vinco endurece o papel e a dobra não fecha.":"Before gluing: the glue tab is extra paper beyond the shape (the template already includes it). Spread a thin layer of glue only on the tab and leave about 2 mm without glue next to the crease: glue on the crease stiffens the paper and the fold will not close.",
"Espere a cola secar antes de dobrar ou fechar (cola branca: uns 15 minutos; cola em bastão: uns 5). Se dobrar com a cola úmida, a peça escorrega e o papel enruga.":"Wait for the glue to dry before folding or closing (white glue: about 15 minutes; glue stick: about 5). If you fold while the glue is wet, the piece slides and the paper wrinkles.",
"Dobre de leve os dois gomos para trás: o balão ganha volume e fica em pé. Pinte listras ou enfeite com tirinhas de papel de seda.":"Gently fold the two segments back: the balloon gains volume and stands up. Paint stripes or decorate it with strips of tissue paper.",
"Espere a cola secar antes de continuar.":"Wait for the glue to dry before you go on.",
"A parte colada fica mais grossa: a fita dupla-face tem quase a espessura de outra folha e muda a dobra. Prefira cola em bastão ou cola branca bem fina; marque o vinco (caneta sem tinta e régua) ANTES de colar as dobras que passam pela parte colada; e onde uma dobra passa por cima dela, dobre com 1 mm de folga para fora.":"The glued part gets thicker: double-sided tape is almost as thick as another sheet and changes the fold. Prefer a glue stick or a very thin layer of white glue; crease BEFORE gluing the folds that cross the glued part; and where a fold goes over it, fold with 1 mm of slack outward.",
"Passe cola em bastão (ou cola branca bem fina) na aba da direita. Evite fita dupla-face aqui: ela deixa a primeira parede mais grossa e a torre gira torta. Ainda não feche.":"Put glue stick (or a very thin layer of white glue) on the right tab. Avoid double-sided tape here: it makes the first wall thicker and the tower twists crooked. Do not close it yet.",
"Marque a linha da aba de cola, entre a quarta parede e a aba (vale).":"Crease the line of the glue tab, between the fourth wall and the tab (valley).",
"Marque as 4 linhas entre os andares (montanha).":"Crease the 4 lines between the floors (mountain).",
"Passe cola na aba da direita (cola branca ou bastão; fita dupla-face também serve). Ainda não feche.":"Put glue on the right tab (white glue or a glue stick; double-sided tape also works). Do not close it yet.",
"Dobre as paredes nas 3 linhas verticais até fechar um tubo quadrado e cole a aba POR DENTRO da primeira parede. Segure até a cola pegar: sem colar não forma o túnel.":"Fold the walls on the 3 vertical lines until they close a square tube and glue the tab INSIDE the first wall. Hold it until the glue sets: without glue the tunnel does not form.",
"Segure a base e gire o tampo: os andares descem e a torre fica achatada; gire de volta e ela sobe de novo. (Forma 3D aproximada: no meio do giro o papel se curva um pouco.)":"Hold the base and twist the top: the floors go down and the tower becomes flat; twist back and it rises again. (The 3D shape is approximate: halfway through the twist the paper bends a little.)",
"Dobre a primeira asa para o lado do bico (só as camadas de cima).":"Fold the first wing towards the nose (top layers only).",
"Dobre a outra asa para trás, espelhando a primeira (só as camadas de baixo).":"Fold the other wing to the back, mirroring the first (bottom layers only).",
"Abra as asas: a quilha fica em pé e as duas asas abrem iguais, levemente em V. O avião está pronto.":"Open the wings: the keel stands up and both wings open the same, slightly in a V. The plane is ready.",
"Dobre o primeiro andar (a faixa de baixo) para cima, sobre o segundo.":"Fold the first floor (the bottom strip) up onto the second.",
"Dobre a pilha para cima (vale) na próxima linha de andar.":"Fold the stack up (valley) at the next floor line.",
"Dobre a pilha para trás (montanha) na próxima linha de andar.":"Fold the stack back (mountain) at the next floor line.",
"Com a pilha dos andares fechada, marque a diagonal da primeira parede atravessando todas as camadas: aberta, cada andar fica com a diagonal no sentido contrário do vizinho.":"With the stack of floors closed, crease the diagonal of the first wall through all the layers: when open, each floor gets its diagonal the opposite way from its neighbour.",
"Marque a diagonal da parede segunda, no mesmo sentido, atravessando a pilha.":"Crease the diagonal of the second wall, in the same direction, through the stack.",
"Marque a diagonal da parede terceira, no mesmo sentido, atravessando a pilha.":"Crease the diagonal of the third wall, in the same direction, through the stack.",
"Marque a diagonal da parede quarta, no mesmo sentido, atravessando a pilha.":"Crease the diagonal of the fourth wall, in the same direction, through the stack.",
"Dobre a pilha sobre a primeira parede: a torre inteira vira um quadrado achatado.":"Fold the stack onto the first wall: the whole tower becomes a flat square.",
"Cole a última borda na primeira e gire o tampo: os 5 andares sobem juntos e a torre trava em pé. (Forma 3D aproximada: no meio do giro o papel se curva um pouco.)":"Glue the last edge to the first and twist the top: the 5 floors rise together and the tower locks upright. (The 3D shape is approximate: halfway through the twist the paper bends a little.)",
"Marque a diagonal da primeira parede: dobre do canto de baixo à esquerda ao canto de cima à direita e desdobre.":"Crease the diagonal of the first wall: fold from the bottom left corner to the top right corner and unfold.",
"Marque a diagonal da segunda parede, no mesmo sentido.":"Crease the diagonal of the second wall, in the same direction.",
"Marque a diagonal da terceira parede.":"Crease the diagonal of the third wall.",
"Marque a diagonal da quarta parede.":"Crease the diagonal of the fourth wall.",
"Dobre a quarta parede sobre a terceira (vale).":"Fold the fourth wall onto the third (valley).",
"Dobre a pilha sobre a segunda parede.":"Fold the stack onto the second wall.",
"Dobre a pilha sobre a primeira parede: a tira vira um quadrado achatado.":"Fold the stack onto the first wall: the strip becomes a flat square.",
"Cole a última borda na primeira para fechar o anel. Gire o tampo: a caixa sobe um nível e trava em pé. (Forma 3D aproximada: entre o achatado e o em pé o papel se curva um pouco.)":"Glue the last edge to the first to close the ring. Twist the top: the box rises one level and locks upright. (The 3D shape is approximate: between flat and upright the paper bends a little.)",
"Dobre o canto esquerdo da dobra do meio em 45°, atravessando todas as camadas.":"Fold the left corner of the middle fold at 45 degrees, through all the layers.",
"Dobre o canto direito da dobra do meio em 45°, também atravessando todas as camadas.":"Fold the right corner of the middle fold at 45 degrees, through all the layers too.",
"Abra as pregas em roda com a dobra do meio para baixo: os cantinhos fecham o fundo e as bordas livres viram a boca. (Forma 3D aproximada: o papel de verdade se curva.)":"Open the pleats in a circle with the middle fold at the bottom: the little corners close the base and the free edges become the rim. (The 3D shape is approximate: real paper curves a little.)"};
var NOME_EN={aviao:"Paper airplane",copo:"Paper cup",sonobe:"Sonobe unit",tulipa:"Tulip",raposa:"Fox face",cachorro:"Dog face",chapeu:"Newspaper hat",casa:"Little house",pinheiro:"Pine tree",peixe:"Fish",baleia:"Whale",
    envelope:"Envelope",coracao:"Heart",veleiro:"Sailboat",balao:"Water balloon",junino:"Festival balloon",barquinho:"Paper boat",comecome:"Fortune teller",sanfona:"Accordion fold (fan)",sonobe_listrado:"Striped Sonobe unit",tigela:"Pleated bowl",caixa_torcao:"Twist box (twist and it rises)",torre_torcao:"Twist tower (5 floors)",bomba:"Water bomb base",prelim:"Square base",pipa:"Kite base"};

// ---------------------------------------------------------------- vocabulário (português, inglês, figura)
var VOC=[
 ["Ações","dobrar","fold","📄"],["Ações","desdobrar","unfold","↩️"],["Ações","virar","turn over","🔄"],["Ações","abrir","open","📖"],["Ações","fechar","close","📕"],["Ações","achatar","flatten","👇"],
 ["Ações","empurrar","push","👉"],["Ações","puxar","pull","🤏"],["Ações","enfiar","tuck in","📥"],["Ações","levar","bring","➡️"],["Ações","segurar","hold","✋"],["Ações","colar","glue","🧴"],
 ["Ações","cortar","cut","✂️"],["Ações","assoprar","blow","💨"],["Ações","marcar o vinco","make a crease","📏"],["Ações","pintar","paint","🖌️"],
 ["Partes do papel","papel","paper","📃"],["Partes do papel","folha","sheet","📄"],["Partes do papel","canto","corner","📐"],["Partes do papel","borda","edge","▭"],["Partes do papel","ponta","point","🔺"],
 ["Partes do papel","centro","center","🎯"],["Partes do papel","metade","half","½"],["Partes do papel","lado","side","▮"],["Partes do papel","camada","layer","📚"],["Partes do papel","aba","flap","🏷️"],
 ["Partes do papel","bolso","pocket","👖"],["Partes do papel","vinco","crease","〰️"],["Partes do papel","faixa","strip","🎗️"],["Partes do papel","linha","line","➖"],
 ["Formas","quadrado","square","⬛"],["Formas","triângulo","triangle","🔺"],["Formas","retângulo","rectangle","▬"],["Formas","losango","diamond","🔷"],["Formas","círculo","circle","⚪"],
 ["Formas","estrela","star","⭐"],["Formas","coração","heart","❤️"],["Formas","cubo","cube","🧊"],["Formas","pirâmide","pyramid","🔼"],["Formas","paralelogramo","parallelogram","▱"],
 ["Direções","para cima","up","⬆️"],["Direções","para baixo","down","⬇️"],["Direções","esquerda","left","⬅️"],["Direções","direita","right","➡️"],["Direções","em cima","top","🔝"],
 ["Direções","embaixo","bottom","⤵️"],["Direções","para dentro","inside","📥"],["Direções","para fora","outside","📤"],["Direções","para trás","backwards","↪️"],["Direções","na frente","in front","🔜"],
 ["Direções","na diagonal","diagonal","↗️"],["Direções","ao meio","in half","✂️"],
 ["Dobras","dobra vale","valley fold","🔵"],["Dobras","dobra montanha","mountain fold","🔴"],["Dobras","pregas","pleats","〽️"],["Dobras","zigue-zague","zigzag","⚡"],
 ["Cores","vermelho","red","🟥"],["Cores","azul","blue","🟦"],["Cores","amarelo","yellow","🟨"],["Cores","verde","green","🟩"],["Cores","laranja","orange","🟧"],["Cores","roxo","purple","🟪"],
 ["Cores","rosa","pink","🌸"],["Cores","branco","white","⬜"],["Cores","preto","black","⬛"],["Cores","marrom","brown","🟫"],["Cores","cinza","gray","🐘"],["Cores","dourado","gold","🥇"],
 ["Números","um","one","1️⃣"],["Números","dois","two","2️⃣"],["Números","três","three","3️⃣"],["Números","quatro","four","4️⃣"],["Números","cinco","five","5️⃣"],["Números","seis","six","6️⃣"],
 ["Números","sete","seven","7️⃣"],["Números","oito","eight","8️⃣"],["Números","nove","nine","9️⃣"],["Números","dez","ten","🔟"],["Números","primeiro","first","🥇"],["Números","segundo","second","🥈"],["Números","último","last","🏁"],
 ["Modelos","barquinho","paper boat","⛵"],["Modelos","avião","airplane","✈️"],["Modelos","balão","balloon","🎈"],["Modelos","chapéu","hat","🎩"],["Modelos","casa","house","🏠"],["Modelos","peixe","fish","🐟"],
 ["Modelos","baleia","whale","🐋"],["Modelos","tulipa","tulip","🌷"],["Modelos","raposa","fox","🦊"],["Modelos","cachorro","dog","🐶"],["Modelos","envelope","envelope","✉️"],["Modelos","copo","cup","🥤"],
 ["Modelos","pinheiro","pine tree","🌲"],["Modelos","sapo","frog","🐸"],["Modelos","tsuru (garça)","crane","🕊️"],["Modelos","flor","flower","🌼"],
 ["Livro pop-up","livro","book","📖"],["Livro pop-up","página","page","📄"],["Livro pop-up","castelo","castle","🏰"],["Livro pop-up","torre","tower","🗼"],["Livro pop-up","muralha","wall","🧱"],
 ["Livro pop-up","ponte","bridge","🌉"],["Livro pop-up","portão","gate","🚪"],["Livro pop-up","bandeira","flag","🚩"],["Livro pop-up","árvore","tree","🌳"],["Livro pop-up","montanha","mountain","⛰️"],
 ["Livro pop-up","lua","moon","🌙"],["Livro pop-up","nuvem","cloud","☁️"],["Livro pop-up","gigante","giant","🧍"],["Livro pop-up","perna","leg","🦵"],["Livro pop-up","braço","arm","💪"],
 ["Livro pop-up","cabeça","head","🙂"],["Livro pop-up","espada","sword","🗡️"],["Livro pop-up","escudo","shield","🛡️"],["Livro pop-up","capa","cape","🦸"],["Livro pop-up","cidade","city","🏙️"]];
var FRASES=[["Pegue uma folha de papel.","Take a sheet of paper."],["Dobre o papel ao meio.","Fold the paper in half."],["Vire o papel.","Turn the paper over."],["Desdobre.","Unfold it."],
 ["Mostre o canto.","Show me the corner."],["Que cor é?","What color is it?"],["Que forma é essa?","What shape is this?"],["Muito bem!","Well done!"],["Mais uma vez.","One more time."],
 ["Devagar.","Slowly."],["Agora é a sua vez.","Now it's your turn."],["Este é o meu barquinho.","This is my paper boat."],["Ele é azul.","It is blue."],["Eu preciso de ajuda.","I need help."],
 ["Terminei!","I'm finished!"],["Abra o livro devagar.","Open the book slowly."],["O castelo sai da página!","The castle pops out of the page!"]];
// palavras que aparecem nos passos: mostradas como etiquetas embaixo do passo
var NOS_PASSOS=[[/\bdobr(e|a|ar)\b/,"dobrar","fold"],[/\bdesdobr/,"desdobrar","unfold"],[/\bleve\b/,"levar","bring"],[/\bvire\b|\bvirando\b/,"virar","turn over"],[/\babra\b/,"abrir","open"],
 [/\bachat/,"achatar","flatten"],[/\bempurr/,"empurrar","push"],[/\bpux/,"puxar","pull"],[/\benfi/,"enfiar","tuck in"],[/\bsegur/,"segurar","hold"],[/\bassopr/,"assoprar","blow"],
 [/\bcantos?\b/,"canto","corner"],[/\bsuperior\b/,"superior","top"],[/\binferior\b/,"inferior","bottom"],[/\bbordas?\b/,"borda","edge"],[/\bpont(a|as|inha|inhas)\b/,"ponta","point"],[/\bcentro\b/,"centro","center"],[/\bmeio\b/,"ao meio","in half / middle"],
 [/\bdiagonal\b/,"diagonal","diagonal"],[/\btriangulo\b/,"triângulo","triangle"],[/\bquadrados?\b/,"quadrado","square"],[/\blosango\b/,"losango","diamond"],[/\bparalelogramo\b/,"paralelogramo","parallelogram"],
 [/\bfaix(a|inha)\b/,"faixa","strip"],[/\babas?\b/,"aba","flap"],[/\bbols/,"bolso","pocket"],[/\bvinco/,"vinco","crease"],[/\bcamada\b/,"camada","layer"],[/\bmontanha\b/,"dobra montanha","mountain fold"],
 [/\bvale\b/,"dobra vale","valley fold"],[/\bcima\b|\balto\b/,"em cima","top / up"],[/\bbaixo\b/,"embaixo","bottom / down"],[/\besquerd/,"esquerda","left"],[/\bdireit/,"direita","right"],
 [/\btras\b/,"para trás","backwards"],[/\bdentro\b/,"para dentro","inside"],[/\bfrente\b/,"na frente","front"],[/\bpetala\b/,"pétala","petal"],[/\borelha\b/,"orelha","ear"],[/\bcauda\b/,"cauda","tail"],
 [/\bvela\b/,"vela","sail"],[/\bcasco\b/,"casco","hull"],[/\btelhado\b/,"telhado","roof"],[/\basa\b/,"asa","wing"],[/\bbico\b/,"bico","nose"]];
function palavrasDoPasso(t){var s=sem(t),out=[];NOS_PASSOS.forEach(function(w){if(w[0].test(s)&&!out.some(function(o){return o[1]===w[2];}))out.push([w[1],w[2]]);});return out;}
function passoEn(t){return PASSO_EN[t]||null;}

// ---------------------------------------------------------------- voz do navegador
// O áudio é a voz do próprio navegador (sem internet e sem serviço de fora). A qualidade depende da voz instalada:
//  - Microsoft Edge: vozes "Natural"/"Online" (neurais) — a melhor pronúncia em inglês;
//  - Chrome: vozes "Google US English" etc. (boas), ou as "Microsoft ... Desktop" do Windows (robóticas);
//  - navegador sem voz em inglês: antes o site lia o inglês com a voz portuguesa (pronúncia horrível). Agora ele não lê e avisa.
// A voz é escolhida por nota (neural > Google > outras; en-US > en-GB; "Desktop" por último) e o professor pode trocar no seletor.
var vozTicket=0,vozes=[],escolhida={};try{escolhida=JSON.parse(localStorage.getItem("origami_voz")||"{}");}catch(e){}
function carregarVozes(){try{vozes=speechSynthesis.getVoices()||[];}catch(e){}var s=document.getElementById("auVoz");if(s)preencherVozes(s);}
if(window.speechSynthesis){carregarVozes();speechSynthesis.onvoiceschanged=carregarVozes;}
function notaVoz(v,lang){var l=(v.lang||"").replace("_","-").toLowerCase(),n=v.name||"",b=lang.toLowerCase(),nota=0;if(l.indexOf(b.slice(0,2))!==0)return -1;
    nota+=l===b?30:(l.indexOf("en-gb")===0||l.indexOf("pt-")===0?20:10);if(/natural|online|neural/i.test(n))nota+=60;if(/google/i.test(n))nota+=40;if(/aria|jenny|guy|ryan|sonia|libby|emma|andrew|brian|ava|francisca|antonio|thalita/i.test(n))nota+=15;if(/desktop/i.test(n))nota-=25;if(/espeak|compact/i.test(n))nota-=15;return nota;}
function vozPara(lang){var k=lang.slice(0,2),fix=escolhida[k];if(fix){var f=vozes.filter(function(v){return v.name===fix;})[0];if(f&&notaVoz(f,lang)>=0)return f;}
    var cand=vozes.map(function(v){return {v:v,n:notaVoz(v,lang)};}).filter(function(x){return x.n>=0;}).sort(function(a,b){return b.n-a.n;});return cand.length?cand[0].v:null;}
function pararVoz(){vozTicket++;try{speechSynthesis.cancel();}catch(e){}}
function falar(txt,lang){var ticket=++vozTicket;if(!window.speechSynthesis){aviso("Síntese de voz indisponível.");return;}
    try{speechSynthesis.cancel();}catch(e){}
    function tentar(aguardou,excluir){if(ticket!==vozTicket)return;carregarVozes();
        if(!vozes.length&&!aguardou){setTimeout(function(){tentar(true,null);},450);return;}
        var v=excluir?vozes.filter(function(x){return x!==excluir&&notaVoz(x,lang)>=0;}).sort(function(a,b){return notaVoz(b,lang)-notaVoz(a,lang);})[0]:vozPara(lang);
        if(!v){aviso("Nenhuma voz compatível disponível para "+lang+". Use a instrução escrita.");return;}
        try{var u=new SpeechSynthesisUtterance(txt);u.lang=v.lang;u.voice=v;u.rate=lang.indexOf("en")===0?.92:.98;u.pitch=1;
            u.onerror=function(ev){if(ticket!==vozTicket||ev.error==="canceled"||ev.error==="interrupted")return;if(!excluir)tentar(true,v);else aviso("Não foi possível reproduzir a voz. Use a instrução escrita.");};
            speechSynthesis.speak(u);
        }catch(e){aviso("Não foi possível reproduzir a voz.");}
    }tentar(false,null);}
function preencherVozes(sel){var atual=sel.value;sel.innerHTML="";var en=vozes.map(function(v){return {v:v,n:notaVoz(v,"en-US")};}).filter(function(x){return x.n>=0;}).sort(function(a,b){return b.n-a.n;});
    if(!en.length){var o=document.createElement("option");o.value="";o.textContent="sem voz em inglês neste navegador (use o Edge)";sel.appendChild(o);sel.disabled=true;return;}sel.disabled=false;
    en.forEach(function(x,i){var o=document.createElement("option");o.value=x.v.name;o.textContent=(i===0?"★ ":"")+x.v.name.replace(/Microsoft |Google /,"").replace(/ - English.*$/,"")+" ("+x.v.lang+")"+(/natural|online|neural/i.test(x.v.name)?" · natural":/google/i.test(x.v.name)?" · boa":/desktop/i.test(x.v.name)?" · robótica":"");sel.appendChild(o);});
    sel.value=escolhida.en&&en.some(function(x){return x.v.name===escolhida.en;})?escolhida.en:en[0].v.name;}
function dicaVoz(){var ua=navigator.userAgent,edge=/Edg\//.test(ua),temNat=vozes.some(function(v){return /natural|online|neural/i.test(v.name)&&/^en/i.test(v.lang);});
    if(temNat)return "Voz natural em inglês encontrada: ótima para a aula.";if(edge)return "No Edge, as vozes \"Natural\" aparecem depois de alguns segundos; se não vierem, confira a conexão.";
    return "Para a melhor pronúncia em inglês, abra o site no Microsoft Edge (vozes \"Natural\"). No Chrome, prefira as vozes \"Google\".";}
function aviso(t){if(window.exportar&&window.exportar.aviso)window.exportar.aviso(t);}

// ---------------------------------------------------------------- estado
var st={aberto:false,aba:"passos",modelo:null,passos:[],i:0,ingles:true,letra:1,quiz:null,capturando:false};
function receitas(){var R=O.RECEITAS,l=[];Object.keys(R).forEach(function(k){if(k!=="livre"&&R[k].passos&&R[k].passos.length)l.push({k:k,n:R[k].nome});});return l;}
function nomeEn(k){var R=O.RECEITAS[k];return NOME_EN[k]||(R&&R.nome)||k;}
// fotos dos passos: o desenho 3D do próprio site, passo por passo (vai para a página Dobras com o modelo escolhido)
var capturaTicket=0;
function capturar(k,cb){var ticket=++capturaTicket;st.capturando=true;var aba=document.querySelector('#abas button[data-a="dobrar"]');if(aba)aba.click();
    function atual(){return ticket===capturaTicket&&st.aberto&&st.modelo===k;}
    function falha(e){if(!atual())return;st.capturando=false;cb(null,e);}
    setTimeout(function(){if(!atual())return;try{O.escolher(k);}catch(e){falha(e);return;}
        setTimeout(function(){if(!atual())return;var R,pr,f0,l=[],erro=null;
            try{R=O.renderizador();pr=R.getPixelRatio();var r=O.receita();if(O.atualId&&O.atualId()!==k)throw Error("Modelo divergente");
                R.setPixelRatio(Math.min(2.5,pr*1.8));f0=O.fundo?O.fundo().escolhido:null;if(f0)O.fundo("papel");
                for(var i=0;i<=r.passos.length;i++){O.ir(i);var q=window.exportar.quadro();var img=q.toDataURL("image/jpeg",.86);if(!img||img==="data:,")throw Error("Quadro vazio");
                    l.push({img:img,pt:i===0?"Papel aberto, com a cor para baixo.":r.passos[i-1].t,en:i===0?"Start with the paper open, color side down.":passoEn(r.passos[i-1].t)});}
            }catch(e){erro=e;}finally{try{if(R&&pr!==undefined)R.setPixelRatio(pr);}catch(e){erro=erro||e;}try{if(f0)O.fundo(f0);}catch(e){erro=erro||e;}}
            if(!atual())return;if(erro){falha(erro);return;}st.capturando=false;cb(l);
        },420);
    },380);}
// ---------------------------------------------------------------- tela
var CSS='#aulaBt{background:#16a34a;color:#fff;border:0;border-radius:8px;height:34px;padding:0 12px;font-weight:700;cursor:pointer;flex:0 0 auto}#aulaBt:hover{background:#15803d}'+
'#aula{position:fixed;inset:0;z-index:2147483000;background:#f7f3ea;color:#1b2433;display:flex;flex-direction:column;font-size:calc(16px*var(--aulaK,1))}#aula[hidden]{display:none}'+
'#aula header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;background:#1f3a5f;color:#fff}#aula header h2{margin:0;font-size:1.25em;flex:0 0 auto}#aula header select{font-size:.95em;padding:6px 8px;border-radius:8px;border:0;max-width:260px}'+
'#aula nav{display:flex;gap:6px;flex-wrap:wrap}#aula nav button,#aula .bt{font-size:.95em;border:0;border-radius:9px;padding:8px 13px;cursor:pointer;background:#e7ecf3;color:#1b2433;font-weight:600}#aula nav button.on{background:#facc15;color:#1b2433}'+
'#aula header .dir{margin-left:auto;display:flex;gap:6px;align-items:center}#aula .auVozL{display:flex;gap:4px;align-items:center;color:#fff;font-size:.9em}#aula .auVozL select{max-width:230px;font-size:.85em}#aula .auVozL button{background:#2f5687;color:#fff;border:0;border-radius:8px;padding:6px 9px;cursor:pointer}#aula header .dir button{background:#2f5687;color:#fff;border:0;border-radius:8px;padding:7px 11px;cursor:pointer;font-size:.95em}'+
'#aulaCorpo{flex:1;overflow:auto;padding:18px 22px}#aula .bt.prim{background:#2563eb;color:#fff}#aula .bt.verde{background:#16a34a;color:#fff}#aula .bt:disabled{opacity:.45;cursor:default}'+
'.auPasso{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px;align-items:start;max-width:1400px;margin:0 auto}.auPasso img{width:100%;max-height:calc(100vh - 120px);object-fit:contain;object-position:center;border-radius:14px;background:#1e293b;box-shadow:0 6px 24px rgba(0,0,0,.18)}'+
'.auNum{font-size:1em;color:#6b7280;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.auPt{font-size:1.6em;line-height:1.3;margin:.3em 0 .6em;font-weight:700}.auEn{font-size:1.5em;line-height:1.3;color:#1d4ed8;font-weight:700;margin:0 0 .5em}'+
'.auEn.oculto{color:transparent;background:repeating-linear-gradient(45deg,#dbe4f3 0 10px,#e8eef8 10px 20px);border-radius:8px;cursor:pointer}.auEn.oculto:after{content:"(toque para mostrar)";color:#64748b;font-size:.6em}'+
'.auBand{display:inline-block;font-size:.7em;background:#dbeafe;color:#1e3a8a;border-radius:6px;padding:2px 7px;margin-right:6px;vertical-align:middle}.auTags{display:flex;flex-wrap:wrap;gap:7px;margin:.4em 0 1em}'+
'.auTag{border:2px solid #cbd5e1;background:#fff;border-radius:999px;padding:5px 11px;font-size:.92em;cursor:pointer}.auTag b{color:#1d4ed8}.auNav{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:.6em}.auNav .bt{font-size:1.05em;padding:12px 18px}'+
'.auBolinhas{display:flex;gap:6px;flex-wrap:wrap;margin:.8em 0}.auBolinhas span{width:30px;height:30px;border-radius:50%;background:#e2e8f0;display:grid;place-items:center;font-size:.8em;font-weight:700;cursor:pointer}.auBolinhas span.on{background:#2563eb;color:#fff}'+
'.auGrupo{margin:0 0 1.3em}.auGrupo h3{margin:.2em 0 .5em;font-size:1.15em}.auCartas{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}'+
'.auCarta{background:#fff;border:2px solid #e2e8f0;border-radius:14px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-height:96px}.auCarta .f{font-size:1.7em}.auCarta .pt{font-size:1em;color:#475569}.auCarta .en{font-size:1.2em;font-weight:800;color:#1d4ed8}'+
'.auCarta.virada .en{color:transparent;background:#e8eef8;border-radius:6px}.auQuiz{max-width:860px;margin:0 auto;text-align:center}.auProva .pvBanco li{margin:0 0 .5em;font-size:.95em}.auProva .pvTipo{display:inline-block;background:#e8eef8;color:#1f3a5f;border-radius:6px;padding:0 .4em;font-size:.8em;margin-right:.3em}.auProva .pvOk{color:#15803d}.auProva .pvErro{color:#b91c1c}.auProva .auPlano label{display:inline-flex;flex-direction:column;gap:.2em;font-size:.9em}.auQuiz .perg{font-size:1.6em;font-weight:800;margin:.4em 0 .8em}.auOps{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
'.auOps button{font-size:1.25em;padding:18px 12px;border-radius:14px;border:3px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700}.auOps button.certo{border-color:#16a34a;background:#dcfce7}.auOps button.errado{border-color:#dc2626;background:#fee2e2}'+
'.auPlacar{font-size:1.1em;color:#475569}.auEstrelas{font-size:2.6em;letter-spacing:.1em}.auPlano{max-width:980px;margin:0 auto;background:#fff;border-radius:14px;padding:18px 24px;line-height:1.5}.auPlano h3{margin:1em 0 .3em}.auPlano li{margin:.2em 0}'+
'.auFicha{max-width:900px;margin:0 auto}.auFicha label{display:block;margin:.4em 0}.auNota{color:#64748b;font-size:.9em}.auCarreg{padding:40px;text-align:center;font-size:1.2em;color:#475569}'+
'@media (max-width:820px){.auPasso{grid-template-columns:1fr}.auOps{grid-template-columns:1fr}#aula header h2{font-size:1.05em}}';

function montar(){if($("aula"))return;var s=el("style");s.textContent=CSS+"#aula :focus-visible{outline:3px solid #b45309;outline-offset:3px}#aula .auNav button{min-height:44px}#aula .auBolinhas span{min-width:36px;min-height:36px}";document.head.appendChild(s);
    var b=el("button");b.id="aulaBt";b.type="button";b.title="Modo Aula: passo a passo em português e inglês, vocabulário com voz, quiz e ficha para imprimir";b.textContent="🗣 Inglês";b.onclick=abrir;
    var topo=$("topo"),ref=$("tutBotao")||$("idioma");if(topo&&ref)topo.insertBefore(b,ref);else if(topo)topo.appendChild(b);
    var a=el("div");a.id="aula";a.hidden=true;a.setAttribute("role","dialog");a.setAttribute("aria-modal","true");a.setAttribute("aria-label","Modo Aula");a.innerHTML='<header><h2>🎓 Modo Aula</h2><select id="auModelo" title="Modelo da aula"></select><nav id="auAbas">'+
        '<button data-a="passos">Passo a passo</button><button data-a="voc">Vocabulário</button><button data-a="quiz">Quiz</button><button data-a="prova">Prova por nível</button><button data-a="ficha">Ficha para imprimir</button><button data-a="plano">Plano de aula</button></nav>'+
        '<div class="dir"><label class="auVozL" title="Voz usada para ler o inglês">🔊 <select id="auVoz"></select><button id="auVozT" title="Ouvir esta voz">testar</button></label><button id="auMenos" title="Letra menor">A−</button><button id="auMais" title="Letra maior">A+</button><button id="auTela" title="Tela cheia (projetor)">⛶</button><button id="auFechar" title="Fechar o Modo Aula">✕ Fechar</button></div></header><div id="aulaCorpo" aria-busy="false"></div>';
    document.body.appendChild(a);
    receitas().forEach(function(r){var o=el("option");o.value=r.k;o.textContent=r.n+" · "+nomeEn(r.k);$("auModelo").appendChild(o);});
    $("auModelo").onchange=function(){carregarModelo(this.value);};
    Array.prototype.forEach.call(a.querySelectorAll("#auAbas button"),function(x){x.onclick=function(){st.aba=x.getAttribute("data-a");desenhar();};});
    preencherVozes($("auVoz"));$("auVoz").onchange=function(){escolhida.en=this.value;try{localStorage.setItem("origami_voz",JSON.stringify(escolhida));}catch(e){}falar("Fold the paper in half. Well done!","en-US");};$("auVozT").onclick=function(){falar("Fold the paper in half. Well done!","en-US");};
    $("auFechar").onclick=fechar;$("auMais").onclick=function(){st.letra=Math.min(1.8,st.letra+.15);a.style.setProperty("--aulaK",st.letra);};$("auMenos").onclick=function(){st.letra=Math.max(.75,st.letra-.15);a.style.setProperty("--aulaK",st.letra);};
    $("auTela").onclick=function(){try{if(document.fullscreenElement)document.exitFullscreen();else a.requestFullscreen();}catch(e){}};
    document.addEventListener("keydown",function(e){if(!st.aberto)return;if(e.key==="Escape"&&!document.fullscreenElement){e.preventDefault();fechar();return;}if(e.key==="Tab"){var fs=Array.from(a.querySelectorAll('button:not([disabled]),select:not([disabled]),input:not([disabled]),[tabindex="0"]')).filter(function(x){return x.getClientRects().length;});if(fs.length&&((e.shiftKey&&document.activeElement===fs[0])||(!e.shiftKey&&document.activeElement===fs[fs.length-1])||!a.contains(document.activeElement))){e.preventDefault();fs[e.shiftKey?fs.length-1:0].focus();}return;}if(st.aba==="passos"&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)){if(e.key==="ArrowRight"){e.preventDefault();ir(st.i+1);}if(e.key==="ArrowLeft"){e.preventDefault();ir(st.i-1);}}});}
var focoAnterior=null;function abrir(){montar();if(!st.aberto)focoAnterior=document.activeElement;st.aberto=true;$("aula").hidden=false;$("auFechar").focus();var at=null;try{at=O.atualId&&O.atualId();}catch(e){}var R=O.RECEITAS;var k=st.modelo||(at&&R[at]&&at!=="livre"&&R[at].passos.length?at:"barquinho");$("auModelo").value=k;if(k!==st.modelo||!st.passos.length)carregarModelo(k);else desenhar();}
function fechar(){st.aberto=false;capturaTicket++;st.capturando=false;$("aula").hidden=true;pararVoz();if(focoAnterior&&focoAnterior.isConnected)focoAnterior.focus();if(document.fullscreenElement)try{document.exitFullscreen();}catch(e){}}
function carregarModelo(k){if(!O.RECEITAS[k]||!O.RECEITAS[k].passos.length)return;pararVoz();st.modelo=k;st.passos=[];st.i=0;st.quiz=null;pv.prova=null;pv.i=0;pv.pontos=0;pv.resp=[];$("aulaCorpo").setAttribute("aria-busy","true");$("aulaCorpo").innerHTML='<div class="auCarreg">Preparando as figuras de cada passo...</div>';capturar(k,function(l){$("aulaCorpo").setAttribute("aria-busy","false");if(!l){$("aulaCorpo").innerHTML='<p role="alert">Não foi possível gerar as figuras deste modelo.</p><button id="auRepetir" class="bt">Tentar novamente</button>';$("auRepetir").onclick=function(){carregarModelo(k);};return;}st.passos=l;st.i=0;desenhar();});}
function desenhar(){Array.prototype.forEach.call(document.querySelectorAll("#auAbas button"),function(x){x.classList.toggle("on",x.getAttribute("data-a")===st.aba);});
    var c=$("aulaCorpo");if(st.capturando||!st.passos.length)return;c.innerHTML="";({passos:telaPassos,voc:telaVoc,quiz:telaQuiz,prova:telaProva,ficha:telaFicha,plano:telaPlano})[st.aba](c);}
function ir(i){if(!st.passos.length)return;pararVoz();st.i=Math.max(0,Math.min(st.passos.length-1,i));desenhar();}

function telaPassos(c){if(!st.passos.length){c.innerHTML='<div class="auCarreg">Preparando...</div>';return;}var p=st.passos[st.i],n=st.passos.length-1,d=el("div","auPasso");
    var tags=palavrasDoPasso(p.pt);d.innerHTML='<div><img alt="Passo '+st.i+'" src="'+p.img+'"></div><div><div class="auNum">'+(st.i===0?"Começo · Start":"Passo "+st.i+" de "+n+" · Step "+st.i+" of "+n)+'</div>'+
        '<div class="auPt"><span class="auBand">PT</span>'+esc(p.pt)+'</div>'+(p.en?'<div class="auEn'+(st.ingles?"":" oculto")+'" id="auEn"><span class="auBand">EN</span>'+esc(p.en)+'</div>':'<div class="auNota">Este passo foi criado por alguém e ainda não tem a frase em inglês. As palavras abaixo ajudam.</div>')+
        (tags.length?'<div class="auNota">Palavras deste passo (toque para ouvir):</div><div class="auTags">'+tags.map(function(t){return '<button class="auTag" data-en="'+esc(t[1])+'">'+esc(t[0])+' = <b>'+esc(t[1])+'</b></button>';}).join("")+'</div>':"")+
        '<div class="auNav"><button class="bt" id="auAnt">◀ Anterior</button><button class="bt prim" id="auProx">Próximo ▶</button><button class="bt verde" id="auOuveEn">🔊 Inglês</button><button class="bt" id="auOuvePt">🔊 Português</button><button class="bt" id="auEsconde">'+(st.ingles?"🙈 Esconder o inglês":"👀 Mostrar o inglês")+'</button></div>'+
        '<div class="auBolinhas">'+st.passos.map(function(_,i){return '<span class="'+(i===st.i?"on":"")+'" data-i="'+i+'">'+i+'</span>';}).join("")+'</div>'+
        '<div class="auNota auVozDica">'+esc(dicaVoz())+'</div><div class="auNota">Dica para a aula: esconda o inglês, leia a frase em voz alta e peça para as crianças fazerem o movimento antes de ver a figura. Setas do teclado também passam os passos.</div></div>';
    c.appendChild(d);Array.prototype.forEach.call(d.querySelectorAll(".auBolinhas span"),function(x){x.tabIndex=0;x.setAttribute("role","button");x.setAttribute("aria-label","Passo "+x.textContent);if(+x.getAttribute("data-i")===st.i)x.setAttribute("aria-current","step");x.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();x.click();}};});$("auAnt").disabled=st.i===0;$("auProx").disabled=st.i===n;$("auAnt").onclick=function(){ir(st.i-1);};$("auProx").onclick=function(){ir(st.i+1);};
    $("auOuveEn").disabled=!p.en;$("auOuveEn").onclick=function(){if(p.en)falar(p.en,"en-US");};$("auOuvePt").onclick=function(){falar(p.pt,"pt-BR");};$("auEsconde").onclick=function(){st.ingles=!st.ingles;desenhar();};
    var en=$("auEn");if(en)en.onclick=function(){if(en.classList.contains("oculto")){en.classList.remove("oculto");falar(p.en,"en-US");}};
    Array.prototype.forEach.call(d.querySelectorAll(".auTag"),function(t){t.onclick=function(){falar(t.getAttribute("data-en"),"en-US");};});
    Array.prototype.forEach.call(d.querySelectorAll(".auBolinhas span"),function(s){s.onclick=function(){ir(+s.getAttribute("data-i"));};});}

function telaVoc(c){var grupos=[];VOC.forEach(function(v){if(grupos.indexOf(v[0])<0)grupos.push(v[0]);});var topo=el("div","auNav");topo.innerHTML='<button class="bt" id="auVira">🃏 Esconder as palavras em inglês (jogo da memória)</button><span class="auNota">Toque numa carta para ouvir a palavra em inglês.</span>';c.appendChild(topo);
    var vir=false;grupos.forEach(function(g){var box=el("div","auGrupo");box.innerHTML="<h3>"+esc(g)+"</h3>";var cs=el("div","auCartas");VOC.filter(function(v){return v[0]===g;}).forEach(function(v){var k=el("div","auCarta");k.innerHTML='<span class="f">'+v[3]+'</span><span class="pt">'+esc(v[1])+'</span><span class="en">'+esc(v[2])+'</span>';k.onclick=function(){k.classList.remove("virada");falar(v[2],"en-US");};cs.appendChild(k);});box.appendChild(cs);c.appendChild(box);});
    var fr=el("div","auGrupo");fr.innerHTML="<h3>Frases para usar na aula</h3>";var fc=el("div","auCartas");FRASES.forEach(function(f){var k=el("div","auCarta");k.innerHTML='<span class="pt">'+esc(f[0])+'</span><span class="en">'+esc(f[1])+'</span>';k.onclick=function(){k.classList.remove("virada");falar(f[1],"en-US");};fc.appendChild(k);});fr.appendChild(fc);c.appendChild(fr);
    $("auVira").onclick=function(){vir=!vir;Array.prototype.forEach.call(c.querySelectorAll(".auCarta"),function(k){k.classList.toggle("virada",vir);});this.textContent=vir?"👀 Mostrar todas as palavras":"🃏 Esconder as palavras em inglês (jogo da memória)";};}

// quiz: 10 perguntas, misturando palavras do modelo, vocabulário geral, "ouça e escolha" e "qual frase é este passo"
function novoQuiz(){var doModelo=[];st.passos.forEach(function(p){palavrasDoPasso(p.pt).forEach(function(t){if(!doModelo.some(function(x){return x[1]===t[1];}))doModelo.push(t);});});
    var base=VOC.map(function(v){return [v[1],v[2],v[3]];}),Q=[],usadas={};
    function tira(lista){for(var g=0;g<40;g++){var w=lista[Math.floor(Math.random()*lista.length)];if(w&&!usadas[w[1]]){usadas[w[1]]=1;return w;}}return lista[0];}
    function erradas(certa,campo){return embaralhar(Array.from(new Set(base.map(function(v){return v[campo];}).filter(function(v){return v!==certa[campo];})))).slice(0,3);}
    for(var i=0;i<10;i++){var tipo=i%4,w;
        if(tipo===3&&st.passos.length>3){var ps=st.passos.filter(function(p,j){return j>0&&p.en;}),p=ps[Math.floor(Math.random()*ps.length)];if(p){var outras=embaralhar(Array.from(new Set(Object.keys(PASSO_EN).map(function(k){return PASSO_EN[k];}).filter(function(x){return x!==p.en;})))).slice(0,3);Q.push({t:"passo",img:p.img,perg:"Qual frase em inglês combina com a figura?",certa:p.en,ops:embaralhar(outras.concat([p.en])),fala:null});continue;}}
        w=tira(tipo===0&&doModelo.length?doModelo.map(function(x){return [x[0],x[1],"📄"];}):base);
        if(tipo===1)Q.push({t:"pt",perg:"O que quer dizer “"+w[1]+"”?",certa:w[0],ops:embaralhar(erradas(w,0).concat([w[0]])),fala:w[1]});
        else if(tipo===2&&vozPara("en-US"))Q.push({t:"ouvir",perg:"🔊 Ouça e escolha a palavra certa",certa:w[1],ops:embaralhar(erradas(w,1).concat([w[1]])),fala:w[1],auto:true});
        else Q.push({t:"en",perg:(w[2]&&w[2]!=="📄"?w[2]+" ":"")+"Como se diz “"+w[0]+"” em inglês?",certa:w[1],ops:embaralhar(erradas(w,1).concat([w[1]])),fala:null});}
    return {Q:Q,i:0,pontos:0,respondida:false};}
function telaQuiz(c){if(!st.quiz)st.quiz=novoQuiz();var z=st.quiz;z.respondida=false;var box=el("div","auQuiz");c.appendChild(box);
    if(z.i>=z.Q.length){var est=z.pontos>=9?"⭐⭐⭐":z.pontos>=6?"⭐⭐":z.pontos>=3?"⭐":"🌱";box.innerHTML='<div class="auEstrelas">'+est+'</div><div class="perg">Você acertou '+z.pontos+' de '+z.Q.length+'!</div><p>'+(z.pontos>=9?"Excelente! Great job!":z.pontos>=6?"Muito bem! Well done!":"Bom começo! Vamos treinar mais? Let's practice!")+'</p><button class="bt prim" id="auDeNovo">Jogar de novo</button>';
        $("auDeNovo").onclick=function(){st.quiz=novoQuiz();desenhar();};falar(z.pontos>=6?"Well done!":"Good try!","en-US");return;}
    var q=z.Q[z.i];box.innerHTML='<div class="auPlacar">Pergunta '+(z.i+1)+' de '+z.Q.length+' · Pontos: '+z.pontos+'</div>'+(q.img?'<img alt="" src="'+q.img+'" style="max-width:420px;width:100%;border-radius:12px;margin:.6em 0">':"")+'<div class="perg">'+esc(q.perg)+'</div>'+(q.fala?'<p><button class="bt verde" id="auOuveQ">🔊 Ouvir de novo</button></p>':"")+'<div class="auOps"></div><p id="auRes" style="min-height:1.6em;font-size:1.2em;font-weight:700"></p>';
    var ops=box.querySelector(".auOps");q.ops.forEach(function(o){var b=el("button");b.textContent=o;b.onclick=function(){if(z.respondida)return;z.respondida=true;var ok=o===q.certa;if(ok)z.pontos++;b.classList.add(ok?"certo":"errado");Array.prototype.forEach.call(ops.children,function(x){if(x.textContent===q.certa)x.classList.add("certo");});
        $("auRes").textContent=ok?"✔ Isso mesmo! Correct!":"✘ Quase! A resposta certa é: "+q.certa;falar(ok?"Correct!":(q.t==="pt"?"Try again next time":q.certa),"en-US");z.i++;var prox=el("button","bt prim");prox.textContent="Próxima pergunta";Array.prototype.forEach.call(ops.children,function(x){x.disabled=true;});prox.onclick=function(){if(st.aberto&&st.quiz===z&&st.aba==="quiz"){z.respondida=false;desenhar();}};box.appendChild(prox);prox.focus();};ops.appendChild(b);});
    if(q.fala){$("auOuveQ").onclick=function(){falar(q.fala,"en-US");};if(q.auto)setTimeout(function(){if(st.aberto&&st.aba==="quiz"&&st.quiz===z&&z.Q[z.i]===q)falar(q.fala,"en-US");},350);}}

// --- Prova por nível (js/aula_perguntas.js): banco grande por nível de inglês × modelo; professor vê tudo com gabarito e gera prova aleatória menor
function ctxProva(){var S=window.studio,cat=[];try{(S.catalogoLista()||[]).forEach(function(m){if(m.tipo==="ref")return;cat.push({n:m.n,en:NOME_EN[m.id]||NOME_EN[(m.modelo||"").replace("180:","")]||null,cat:m.cat,p:m.p,tipo:m.tipo,dif:m.dif});});}catch(e){}
    return {modelo:st.modelo,nomePt:O.RECEITAS[st.modelo].nome,nomeEn:nomeEn(st.modelo),passos:st.passos.filter(function(p,i){return i>0&&p.en;}).map(function(p){return p.en;}),VOC:VOC,PASSO_EN:PASSO_EN,catalogo:cat};}
var pv={nivel:"A1",n:10,prova:null,i:0,pontos:0,resp:[],professor:false,aluno:""};
function telaProva(c){var AP=window.aulaPerguntas;if(!AP){c.innerHTML="<p>O banco de perguntas não carregou (js/aula_perguntas.js).</p>";return;}var d=el("div","auProva");c.appendChild(d);
    if(pv.prova&&!pv.professor){telaProvaAluno(d);return;}
    var ctx=ctxProva(),banco=AP.banco(ctx,pv.nivel),tipos={};banco.forEach(function(x){tipos[x.tipo]=(tipos[x.tipo]||0)+1;});
    d.innerHTML='<div class="auPlano"><h3 style="margin-top:0">Prova de inglês por nível · '+esc(O.RECEITAS[st.modelo].nome)+' / '+esc(nomeEn(st.modelo))+'</h3>'+
    '<p>O banco deste modelo e deste nível tem <b>'+banco.length+' perguntas</b> ('+Object.keys(tipos).map(function(k){return k+": "+tipos[k];}).join(", ")+'). A prova pega algumas ao acaso, em ordem trocada, variando os tipos: cada aluno recebe uma prova diferente da mesma lista.</p>'+
    '<div class="linha" style="display:flex;gap:14px;flex-wrap:wrap;align-items:end"><label>Nível de inglês<select id="pvNivel">'+AP.NIVEIS.map(function(n){return '<option value="'+n.k+'"'+(n.k===pv.nivel?" selected":"")+'>'+n.n+'</option>';}).join("")+'</select></label>'+
    '<label>Perguntas na prova<select id="pvN">'+[5,10,15,20,30].map(function(n){return '<option'+(n===pv.n?" selected":"")+'>'+n+'</option>';}).join("")+'</select></label><label>Nome do aluno (opcional)<input id="pvAluno" value="'+esc(pv.aluno)+'" placeholder="ex.: Ana" style="min-width:160px"></label>'+
    '<button class="bt prim" id="pvGerar">🎲 Gerar prova para o aluno</button><button class="bt" id="pvProf">'+(pv.professor?"Esconder o banco (área do professor)":"👩‍🏫 Área do professor: ver banco e gabarito")+'</button><button class="bt" id="pvPdf">⤓ Prova + gabarito em PDF</button></div>'+
    '<p class="auNota">'+esc((AP.NIVEIS.filter(function(n){return n.k===pv.nivel;})[0]||{}).d||"")+' · A nota do site é só uma referência: o professor confere as respostas e dá a nota final.</p></div>';
    $("pvNivel").onchange=function(){pv.nivel=this.value;pv.prova=null;desenhar();};$("pvN").onchange=function(){pv.n=+this.value;};$("pvAluno").oninput=function(){pv.aluno=this.value;};
    $("pvGerar").onclick=function(){pv.prova=AP.prova(ctxProva(),pv.nivel,pv.n);pv.i=0;pv.pontos=0;pv.resp=[];pv.professor=false;desenhar();};
    $("pvProf").onclick=function(){pv.professor=!pv.professor;desenhar();};
    $("pvPdf").onclick=function(){pdfProva(AP.prova(ctxProva(),pv.nivel,pv.n));};
    if(pv.professor){var t=el("div","auPlano");t.innerHTML='<h3 style="margin-top:0">Banco completo · '+esc(pv.nivel)+' · '+banco.length+' perguntas (resposta certa em negrito)</h3><ol class="pvBanco">'+banco.map(function(x){return '<li><span class="pvTipo">'+esc(x.tipo)+'</span> '+esc(x.perg)+'<br><small>'+x.ops.map(function(o){return o===x.certa?"<b>✔ "+esc(o)+"</b>":esc(o);}).join(" · ")+'</small></li>';}).join("")+'</ol>';d.appendChild(t);}}
function telaProvaAluno(d){var P=pv.prova;if(pv.i>=P.length){var pct=P.length?Math.round(100*pv.pontos/P.length):0,nota=pct/10;
        d.innerHTML='<div class="auQuiz"><div class="auEstrelas">'+(pct>=90?"⭐⭐⭐":pct>=60?"⭐⭐":pct>=30?"⭐":"🌱")+'</div><div class="perg">'+(pv.aluno?esc(pv.aluno)+", ":"")+'você acertou '+pv.pontos+' de '+P.length+' ('+pct+'%).</div><p><b>Nota do site: '+String(nota).replace(".",",")+'</b> · nível '+esc(pv.nivel)+' · a nota final é do professor.</p>'+
        '<ol style="text-align:left;max-width:760px;margin:1em auto">'+pv.resp.map(function(r,i){return '<li class="'+(r.ok?"pvOk":"pvErro")+'">'+esc(P[i].perg)+'<br><small>'+(r.ok?"✔ "+esc(r.dada):"✘ você marcou “"+esc(r.dada)+"”; certa: <b>"+esc(P[i].certa)+"</b>")+'</small></li>';}).join("")+'</ol>'+
        '<p><button class="bt prim" id="pvOutra">🎲 Outra prova (mesma lista, outra ordem)</button> <button class="bt" id="pvVoltar">Voltar</button></p></div>';
        $("pvOutra").onclick=function(){pv.prova=window.aulaPerguntas.prova(ctxProva(),pv.nivel,pv.n);pv.i=0;pv.pontos=0;pv.resp=[];desenhar();};$("pvVoltar").onclick=function(){pv.prova=null;desenhar();};falar(pct>=60?"Well done!":"Good try!","en-US");return;}
    var q=P[pv.i],box=el("div","auQuiz");d.appendChild(box);
    box.innerHTML='<div class="auPlacar">'+(pv.aluno?esc(pv.aluno)+" · ":"")+'Nível '+esc(pv.nivel)+' · Pergunta '+(pv.i+1)+' de '+P.length+'</div><div class="perg">'+esc(q.perg)+'</div>'+(q.fala?'<p><button class="bt verde" id="pvOuve">🔊 Ouvir</button></p>':"")+'<div class="auOps"></div><p id="pvRes" style="min-height:1.6em;font-size:1.2em;font-weight:700"></p>';
    var ops=box.querySelector(".auOps"),resp=false;q.ops.forEach(function(o){var b=el("button");b.textContent=o;b.onclick=function(){if(resp)return;resp=true;var ok=o===q.certa;if(ok)pv.pontos++;pv.resp.push({dada:o,ok:ok});b.classList.add(ok?"certo":"errado");Array.prototype.forEach.call(ops.children,function(x){if(x.textContent===q.certa)x.classList.add("certo");});
        $("pvRes").textContent=ok?"✔ Correct!":"✘ A resposta certa é: "+q.certa;pv.i++;var prox=el("button","bt prim");prox.textContent="Próxima pergunta";Array.prototype.forEach.call(ops.children,function(x){x.disabled=true;});prox.onclick=function(){if(st.aberto&&st.aba==="prova"&&pv.prova===P)desenhar();};box.appendChild(prox);prox.focus();};ops.appendChild(b);});
    if(q.fala){$("pvOuve").onclick=function(){falar(q.fala,"en-US");};if(q.auto)setTimeout(function(){if(st.aberto&&st.aba==="prova"&&pv.prova===P&&P[pv.i]===q)falar(q.fala,"en-US");},350);}}
function pdfProva(P){if(!window.pdfManual){aviso("O gerador de PDF não carregou.");return;}var nm=esc(O.RECEITAS[st.modelo].nome),ne=esc(nomeEn(st.modelo)),cab=function(t){return '<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #1f3a5f;padding-bottom:8px;margin-bottom:14px"><div><div style="font-size:13px;color:#64748b;font-weight:700;letter-spacing:.06em">'+t+' · INGLÊS NÍVEL '+esc(pv.nivel)+'</div><div style="font-size:24px;font-weight:800">'+nm+' · <span style="color:#1d4ed8">'+ne+'</span></div></div><div style="font-size:30px">📝</div></div>';};
    var linhas='<div style="display:flex;gap:18px;margin:0 0 16px">'+["Nome / Name","Turma / Class","Data / Date"].map(function(x){return '<div style="flex:1;border-bottom:1.5px solid #94a3b8;padding-top:14px;font-size:12px;color:#64748b">'+x+'</div>';}).join("")+'</div>';
    var letras="abcd",pags=[],porPag=P.length<=10?P.length:Math.ceil(P.length/2);
    for(var i=0;i<P.length;i+=porPag){pags.push(pagina(cab("PROVA")+(i===0?linhas:"")+'<ol start="'+(i+1)+'" style="font-size:14px;line-height:1.4">'+P.slice(i,i+porPag).map(function(q){return '<li style="margin:0 0 10px"><b>'+esc(q.perg)+'</b>'+(q.fala?' <i style="color:#64748b">(o professor lê: “'+esc(q.fala)+'”)</i>':"")+'<br>'+q.ops.map(function(o,k){return '<span style="display:inline-block;margin:3px 14px 0 0">( ) '+letras[k]+') '+esc(o)+'</span>';}).join("")+'</li>';}).join("")+'</ol>'));}
    pags.push(pagina(cab("GABARITO DO PROFESSOR")+'<p style="color:#64748b;font-size:13px">Nota sugerida: acertos ÷ '+P.length+' × 10. O professor ajusta pela pronúncia, participação e explicações.</p><ol style="font-size:14px;line-height:1.5">'+P.map(function(q){return '<li>'+esc(q.perg)+'<br><b style="color:#15803d">✔ '+letras[q.ops.indexOf(q.certa)]+') '+esc(q.certa)+'</b> <small style="color:#64748b">('+esc(q.tipo)+')</small></li>';}).join("")+'</ol>'));
    var tmp=el("div");tmp.style.cssText="position:fixed;left:-30000px;top:0;width:794px";document.body.appendChild(tmp);pags.forEach(function(p){tmp.appendChild(p);});var cvs=[];
    try{pags.forEach(function(p){cvs.push(window.pdfManual.paginaParaCanvas(p,794,1.6));});}finally{document.body.removeChild(tmp);}
    window.pdfManual.pdf(cvs,{papel:"A4",titulo:"Prova "+pv.nivel}).then(function(b){window.exportar.baixar(b,window.exportar.nomeArq("prova_ingles_"+pv.nivel+"_"+sem(O.RECEITAS[st.modelo].nome).replace(/[^a-z0-9]+/g,"_"),"pdf"));aviso("Prova e gabarito salvos na pasta de downloads ("+pags.length+" páginas).");}).catch(function(e){aviso("Não consegui gerar o PDF: "+e);});}
// ficha para imprimir (PDF): vocabulário para completar, ligar as palavras, passos em inglês com lacunas e gabarito
function palavrasDaFicha(){var l=[];st.passos.forEach(function(p){palavrasDoPasso(p.pt).forEach(function(t){if(!l.some(function(x){return x[1]===t[1];})&&t[1].indexOf("/")<0)l.push(t);});});
    VOC.forEach(function(v){if(l.length<10&&v[0]==="Formas"&&!l.some(function(x){return x[1]===v[2];}))l.push([v[1],v[2]]);});return l.slice(0,10);}
var VERBOS=/^(fold|bring|unfold|turn over|open|flatten|push|pull|tuck in|hold|blow)$/;
/* a lacuna prefere um substantivo (corner, edge, point...): com o verbo primeiro, quase todas as frases viravam "____ the ..." com "fold" */
function lacuna(en,ws){var alvo=null;ws=ws.filter(function(w){return !VERBOS.test(w[1]);}).concat(ws.filter(function(w){return VERBOS.test(w[1]);}));ws.some(function(w){var re=new RegExp("\\b"+w[1].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i");if(re.test(en)){alvo=w[1];return true;}return false;});
    if(!alvo)return {t:en,r:null};return {t:en.replace(new RegExp("\\b"+alvo+"\\b","i"),"________"),r:alvo};}
function pagina(html){var d=el("div");d.style.cssText="width:794px;min-height:1123px;box-sizing:border-box;padding:46px 54px;background:#fff;color:#111827;font-family:Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.45";d.innerHTML=html;return d;}
function htmlFicha(opc){var k=st.modelo,R=O.RECEITAS[k],ws=palavrasDaFicha(),nm=esc(R.nome),ne=esc(nomeEn(k)),cab='<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #1f3a5f;padding-bottom:8px;margin-bottom:14px"><div><div style="font-size:13px;color:#64748b;font-weight:700;letter-spacing:.06em">FICHA DE ATIVIDADE · ORIGAMI EM INGLÊS</div><div style="font-size:26px;font-weight:800">'+nm+' · <span style="color:#1d4ed8">'+ne+'</span></div></div><div style="font-size:30px">✂️📄</div></div>',
    linhas='<div style="display:flex;gap:18px;margin:0 0 16px">'+["Nome / Name","Turma / Class","Data / Date"].map(function(x){return '<div style="flex:1;border-bottom:1.5px solid #94a3b8;padding-top:14px;font-size:12px;color:#64748b">'+x+'</div>';}).join("")+'</div>';
    var p1=cab+linhas+'<h3 style="margin:6px 0 8px;font-size:18px">1. Escreva a palavra em inglês · <i>Write the word in English</i></h3><table style="width:100%;border-collapse:collapse;font-size:16px">'+ws.map(function(w,i){return '<tr><td style="padding:9px 6px;border-bottom:1px solid #e2e8f0;width:44%">'+(i+1)+'. '+esc(w[0])+'</td><td style="padding:9px 6px;border-bottom:1px solid #e2e8f0"><div style="border-bottom:1.5px dashed #94a3b8;height:20px"></div></td></tr>';}).join("")+'</table>';
    var emb=embaralhar(ws.map(function(w){return w[1];}));p1+='<h3 style="margin:22px 0 8px;font-size:18px">2. Ligue as palavras · <i>Match the words</i></h3><div style="display:flex;justify-content:space-between;font-size:16px">'+
        '<div>'+ws.slice(0,6).map(function(w){return '<div style="margin:9px 0;padding:6px 12px;border:1.5px solid #cbd5e1;border-radius:8px;min-width:170px">'+esc(w[0])+' ●</div>';}).join("")+'</div>'+
        '<div>'+emb.filter(function(e){return ws.slice(0,6).some(function(w){return w[1]===e;});}).map(function(e){return '<div style="margin:9px 0;padding:6px 12px;border:1.5px solid #cbd5e1;border-radius:8px;min-width:170px">● '+esc(e)+'</div>';}).join("")+'</div></div>';
    var gab=[],ps=st.passos.slice(1),pags=[pagina(p1)],porPag=4;
    for(var a=0;a<ps.length;a+=porPag){var h=(a===0?'<h3 style="margin:0 0 10px;font-size:18px">3. Siga os passos e complete a frase · <i>Follow the steps and fill in the blank</i></h3>':'<div style="font-size:13px;color:#64748b;margin-bottom:8px">'+nm+' · continuação</div>')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">';
        ps.slice(a,a+porPag).forEach(function(p,j){var n=a+j+1,l=p.en?lacuna(p.en,ws):{t:"",r:null};if(l.r)gab.push(n+". "+l.r);h+='<div style="border:1.5px solid #e2e8f0;border-radius:10px;padding:10px"><img src="'+p.img+'" style="width:100%;border-radius:8px;display:block"><div style="font-weight:800;margin:6px 0 2px">Passo '+n+' · Step '+n+'</div><div style="font-size:13px;color:#475569">'+esc(p.pt)+'</div>'+(p.en?'<div style="font-size:15px;color:#1d4ed8;font-weight:700;margin-top:4px">'+esc(l.t)+'</div>':"")+'</div>';});
        pags.push(pagina(h+'</div>'));}
    var g='<h3 style="margin:0 0 8px;font-size:18px">Gabarito do professor · <i>Answer key</i></h3><p style="color:#64748b;font-size:13px">Recorte ou dobre esta parte antes de entregar a ficha.</p><h4 style="margin:10px 0 4px">1 e 2. Vocabulário</h4><ol style="columns:2;font-size:15px">'+ws.map(function(w){return '<li>'+esc(w[0])+' = <b>'+esc(w[1])+'</b></li>';}).join("")+'</ol><h4 style="margin:10px 0 4px">3. Lacunas dos passos</h4><p style="font-size:15px">'+(gab.join(" · ")||"(sem lacunas)")+'</p>';
    if(opc&&opc.plano)g+='<hr style="margin:18px 0;border:0;border-top:1px solid #e2e8f0">'+htmlPlano(true);pags.push(pagina(g));return pags;}
function telaFicha(c){var f=el("div","auFicha");f.innerHTML='<div class="auPlano"><h3 style="margin-top:0">Ficha para imprimir (PDF)</h3><p>A ficha do modelo <b>'+esc(O.RECEITAS[st.modelo].nome)+'</b> tem: vocabulário para escrever em inglês, ligar as palavras, os passos com a figura e uma frase em inglês com lacuna, e o gabarito do professor no fim.</p>'+
    '<label><input type="checkbox" id="auComPlano" checked> Colocar o plano de aula junto com o gabarito</label><label>Papel <select id="auPapel"><option value="A4">A4</option><option value="carta">Carta</option></select></label><p><button class="bt prim" id="auPdf">⤓ Baixar a ficha em PDF</button></p><p class="auNota" id="auPdfMsg"></p></div>';c.appendChild(f);
    $("auPdf").onclick=function(){var bt=this;if(!st.passos.length){aviso("Espere as figuras dos passos ficarem prontas.");return;}bt.disabled=true;bt.textContent="Gerando a ficha...";
        setTimeout(function(){var pags=htmlFicha({plano:$("auComPlano").checked}),cvs=[],tmp=el("div");tmp.style.cssText="position:fixed;left:-30000px;top:0;width:794px";document.body.appendChild(tmp);
            var imgs=[];pags.forEach(function(p){tmp.appendChild(p);Array.prototype.forEach.call(p.querySelectorAll("img"),function(i){imgs.push(i);});});
            Promise.all(imgs.map(function(i){return i.complete?Promise.resolve():new Promise(function(ok){i.onload=i.onerror=ok;});})).then(function(){
                try{pags.forEach(function(p){cvs.push(window.pdfManual.paginaParaCanvas(p,794,1.6));});}finally{document.body.removeChild(tmp);}
                var nome=sem(O.RECEITAS[st.modelo].nome).replace(/[^a-z0-9]+/g,"_");
                return window.pdfManual.pdf(cvs,{papel:$("auPapel").value,titulo:"Ficha - "+nome}).then(function(b){window.exportar.baixar(b,window.exportar.nomeArq("ficha_aula_"+nome,"pdf"));$("auPdfMsg").textContent="Ficha com "+cvs.length+" páginas salva na pasta de downloads.";});})
            .catch(function(e){$("auPdfMsg").textContent="Não consegui gerar a ficha: "+e;}).then(function(){bt.disabled=false;bt.textContent="⤓ Baixar a ficha em PDF";});},40);};}

// plano de aula pronto para o modelo escolhido (o professor pode copiar e mudar)
function htmlPlano(curto){var k=st.modelo,R=O.RECEITAS[k],n=R.passos.length,ws=palavrasDaFicha(),fold=Math.max(10,Math.min(25,n*2)),min=5+fold+8+5+2; /* o tempo total é a soma do roteiro */
    return (curto?'<h3 style="margin:0 0 6px;font-size:18px">Plano de aula</h3>':'<h3 style="margin-top:0">Plano de aula: '+esc(R.nome)+' · '+esc(nomeEn(k))+'</h3>')+
    '<p><b>Turma:</b> crianças de 6 a 10 anos · <b>Duração:</b> cerca de '+min+' minutos · <b>Material:</b> uma folha quadrada de 15 cm por aluno (e mais algumas de reserva), lápis de cor.</p>'+
    '<h4 style="margin:.8em 0 .2em">Objetivos</h4><ul><li>Entender e seguir instruções simples em inglês (“Fold…”, “Turn over…”, “Bring … to the center”).</li><li>Aprender as palavras: '+ws.map(function(w){return "<b>"+esc(w[1])+"</b>";}).join(", ")+'.</li><li>Falar uma frase sobre o próprio trabalho: “This is my '+esc(nomeEn(k).toLowerCase())+'. It is blue.”</li></ul>'+
    '<h4 style="margin:.8em 0 .2em">Roteiro</h4><ol><li><b>Aquecimento (5 min):</b> mostre a figura pronta no telão e pergunte “What is it?”. Apresente as palavras no Vocabulário tocando nas cartas para ouvir.</li>'+
    '<li><b>Dobrar juntos ('+fold+' min):</b> no Passo a passo, esconda o inglês, leia a frase em voz alta, faça o gesto e peça para a turma repetir a frase e fazer a dobra (método de resposta física). Depois mostre a figura para conferirem.</li>'+
    '<li><b>Jogo (8 min):</b> faça o Quiz com a turma em grupos; cada grupo responde em voz alta antes de tocar.</li><li><b>Apresentação (5 min):</b> cada criança mostra o seu modelo e diz a frase “This is my … It is …”.</li><li><b>Fechamento (2 min):</b> entregue a ficha impressa para casa.</li></ol>'+
    '<h4 style="margin:.8em 0 .2em">Para adaptar</h4><ul><li><b>Menores:</b> use só as cores, as formas e “fold / open / turn over”. Faça as dobras grandes no papel A4.</li><li><b>Maiores:</b> peça para escreverem os passos em inglês sem olhar e ditarem para um colega.</li>'+
    '<li><b>Livro pop-up:</b> use o castelo ou o gigante do catálogo (Pop-up 180°) para ensinar castle, tower, bridge, giant, leg e arm, e grave o vídeo do livro abrindo.</li></ul>'+
    '<h4 style="margin:.8em 0 .2em">Como saber se aprenderam</h4><ul><li>A criança faz a dobra certa só ouvindo a frase em inglês.</li><li>Acerta pelo menos 6 de 10 no Quiz e completa a ficha.</li></ul>';}
function telaPlano(c){var d=el("div","auPlano");d.innerHTML=htmlPlano(false)+'<p><button class="bt" id="auCopiar">📋 Copiar o plano</button> <span class="auNota" id="auCopMsg"></span></p>';c.appendChild(d);
    $("auCopiar").onclick=function(){var t=d.innerText.replace(/📋 Copiar o plano.*$/s,"").trim();try{navigator.clipboard.writeText(t).then(function(){$("auCopMsg").textContent="Copiado. Cole no seu editor de texto.";});}catch(e){$("auCopMsg").textContent="Não consegui copiar; selecione o texto e copie.";}};}

var t=setInterval(function(){if($("topo")&&O&&O.RECEITAS&&window.exportar){clearInterval(t);montar();}},400);
window.modoAula={abrir:function(k){abrir();if(k&&k!==st.modelo){$("auModelo").value=k;carregarModelo(k);}},fechar:fechar,st:st,aba:function(a){st.aba=a;desenhar();},falar:falar,PASSO_EN:PASSO_EN,NOME_EN:NOME_EN,VOC:VOC,palavrasDoPasso:palavrasDoPasso,htmlFicha:htmlFicha,novoQuiz:novoQuiz};
if(window.OrigamiI18n)OrigamiI18n.aplicar();
}());

