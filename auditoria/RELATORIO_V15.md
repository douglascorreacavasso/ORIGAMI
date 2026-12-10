# ORIGAMI V15 — Recuperação de acervo e mesa de máscaras

## 1. Continuidade
Base: ORIGAMI_V14.zip. Comparação SHA-256: 658 arquivos anteriores, 652 idênticos, 6 atualizados, nenhum removido. Os motores físicos, as receitas e os porcos históricos permanecem. Foram acrescentados 55 arquivos antes do manifesto de continuidade. O ZIP interno para computador foi sincronizado com a nova página, módulos e dados. A comparação é de arquivos, não uma homologação integral da interface.

## 2. Acervo histórico
Foram recuperadas 42 fotografias e seu índice do ZIP interno histórico da V01, copiando os arquivos de imagem, sem redesenho. Foram incluídas as quatro referências enviadas pelo usuário: kitsune branca/vermelha, raposa laranja low-poly, médico da peste com olhos redondos e médico da peste branco com olhos poligonais. Cada referência possui um identificador independente. São 46 referências, incluindo uma imagem de objeto decorativo; não são 46 moldes originais vestíveis.

Foram congeladas 30 geometrias procedurais da V01 e acrescentadas seis geometrias de porco recuperadas na V14 à seleção da mesa (36 registros estáticos). Essas geometrias são históricas, não os arquivos originais de fabricantes. Não substituem as referências fotográficas nem o catálogo anterior. Algumas malhas históricas têm componentes separados e podem ser rejeitadas pelo novo fatiador até que as costuras sejam corrigidas. A versão infantil do porco conserva a irregularidade já indicada na V14.

O acervo usa arquivos locais, sem pesquisa de imagem ou geração de geometria para mostrar as fotografias. A licença de redistribuição das imagens históricas comerciais não está confirmada: uso local e revisão de direitos antes de publicação. Foram registrados links de fontes candidatas, incluindo Paper Replika, Paperized Crafts, Polygonal Paper, Pinshape, SuperColoring e Hekreations. A correspondência exata de todos os modelos não foi confirmada. A tentativa de baixar o PDF original do médico da peste falhou por DNS. Nenhum molde externo novo foi importado e não foram produzidas réplicas fiéis das 46 referências.

## 3. Mesa de construção
Abra index.html > Mesa de máscaras, ou mesa_mascaras.html diretamente. A mesa apresenta uma superfície humanoide inicial com duas aberturas, vértices indexados e faces triangulares. Permite arrastar vértices, editar profundidade, orbitar, usar vista frontal/lateral, estender uma borda com triângulo ou quadrilátero, subdividir ou recortar face, desfazer/refazer, carregar cópia da geometria histórica, importar OBJ e salvar/reabrir projeto JSON ou exportar OBJ. A edição não cria automaticamente anatomia fiel de uma fotografia. Não há biblioteca de sólidos 3D arrastáveis, edição livre de polígonos complexos ou simulação física de montagem nesta versão.

## 4. Fatiamento
A superfície é planificada preservando comprimentos de arestas. As costuras têm dois rótulos correspondentes e uma aba. A aba é testada em ambos os lados e reduzida se necessário; a planificação recusa sobreposição positiva e excesso de tamanho. O algoritmo tenta agrupar faces; se não conseguir, usa uma peça por face, com aviso. Se ainda falhar, recusa a exportação em vez de mudar a escala silenciosamente. As folhas A4, A3 ou Carta são distribuídas por retângulos delimitadores, com margem e largura final selecionáveis. Cada página possui SVG independente em dimensão física, régua de 5 cm e impressão a 100%. A escala física depende das configurações do navegador e da impressora.

Exemplo auditado: base de 22 cm, A4, margem 1 cm: 56 faces, 56 peças, 69 costuras, 5 páginas, erro máximo de comprimento 2,6645352591003757e-15 cm. Foi necessário o modo de segurança com faces individuais. A otimização para reduzir cortes e colagens ainda é necessária.

## 5. Testes
- 21/21 controles novos, incluindo 12 combinações tamanho/formato, comparação métrica, abas, rótulos, cobertura, limites e sobreposição.
- Auditoria histórica dos seis porcos e catálogo offline executada; os quatro principais permanecem, a irregularidade infantil continua sinalizada.
- Importador V14: 7/7. Vinco V14: 8/8.
- Regressão legada: 3.000 verificações, zero falhas.
- 69 scripts embutidos passaram no teste sintático.
- O Chromium headless excedeu o limite de execução; não houve homologação visual nem de interação completa. Não houve impressão física, montagem física, teste Windows real ou nova execução dos 200 milhões.
- A validação local não comprova encaixe humano, conforto, ventilação, resistência, visibilidade ou colisão global de montagem.

## 6. Prioridade seguinte
Obter os moldes originais com origem/licença confirmadas, armazenar a malha ou o molde original de cada variante, melhorar o agrupamento de faces e a montagem por costuras, e testar a interface em navegador real. Manter todo o histórico sem substituições silenciosas.
