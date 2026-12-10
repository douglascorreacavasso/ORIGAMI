# ORIGAMI V12 — Descoberta espacial e contato entre arestas

Base: ORIGAMI_V11.zip. Escopo: extensão experimental do ciclo de integração; não migra as receitas legadas.

## Alterações reais
- `js/folha_v12.js`: índice espacial BVH (árvore de volumes delimitadores), consulta de vértices/faces e pares de arestas sem extremos materiais comuns. Distância mínima entre segmentos por minimização sobre o quadrado de parâmetros [0,1]², incluindo extremos e caso paralelo. Contatos distribuídos pelos pesos de interpolação de cada segmento. Deduplicação de stencils aproximada e ordem determinística. Normal ambígua e orçamento excedido não aprovam descoberta.
- `js/folha_v11.js`: função de descoberta selecionável; padrão anterior preservado. A V12 usa as restrições de velocidade da V10, projeção de posições da V11 e a auditoria de trajetória V09. Não substitui o auditor de trajetória pela busca estática.
- `index.html`: painel V12 e botão de teste de folha em U.

## Fórmulas
Para duas arestas, A(s)=a+s(b-a), B(t)=c+t(d-c), 0<=s,t<=1. Minimizar ||A(s)-B(t)||², incluindo mínimos em cada borda do domínio. A normal de contato é (A-B)/||A-B|| quando a distância é não nula. Distribuir impulso pelos pesos (1-s,s) e (1-t,t). Gap = distância menos espessura. Área para pressão é estimada pela partição da área material tributária dos vértices, não medida de área real de contato.

## Controles executados
`node auditoria/v12_arestas.cjs`: 11/11. 500 pares de segmentos (60.500 comparações com grade discreta, não oráculo exato); 100 poses perturbadas de folha em U, 1.890 contatos idênticos entre BVH e método exaustivo. A malha de 288 triângulos obteve 17.405 verificações de candidatos versus 256.608 exaustivas; a malha plana de 3.200 triângulos obteve 174.933 contra 29.193.600 combinações potenciais (não executadas exaustivamente). Não é benchmark de tempo nem aceleração garantida no caso denso.
Folha em U: 13 stencils, 3 impulsos normais positivos, 1 em contato entre interiores das arestas; folga final 0,010200000256 (unidade do controle); erro relativo máximo 1,59999974e-7. Preserva uma componente material. Testes de rollback por orçamento, normal ambígua e integração simples passaram.
`node auditoria/v12_barco.cjs`: diagnóstico de 2 estados originais de abertura (20/50%,21/50%). Respectivamente 117/72 candidatos vértice-face e 650/316 candidatos de arestas; 3917/3918 arestas violam a métrica. Ambos recusados antes da integração. Contatos candidatos não equivalem a colisões. Não houve correção da receita do barco.
Regressão: V08 19/19, V09 14/14, V10 15/15, V11 12/12; 100 rodadas de 30 perfis, 3000 verificações sem falhas. Scripts internos analisados sintaticamente; nenhuma homologação visual em navegador ou Windows. Sem repetição de 200 milhões.

## Limites
Não é CCD exato nem solver de casca completo. Descoberta por pose, não atualização contínua dos contatos no interior de um subpasso. A auditoria de trajetória existente continua conservadora e parcial. Não resolve todos os contatos de vinco adjacente, nem pressão real de contato, plasticidade, raio de vinco na malha ou abertura física. Mantida a receita padrão do barco e demais receitas, máscaras, Sonobe e pop-ups sem alterações nesta rodada. Próximo passo: reconstruir uma trajetória válida desde os passos anteriores à abertura; não projetar uma malha já inválida e declarar sucesso.
