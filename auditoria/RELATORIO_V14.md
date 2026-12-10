# ORIGAMI V14 — Recuperação dos porcos, importação e superfícies papercraft

## Recuperação histórica
As seis geometrias recuperadas do código V01, arquivadas em `dados/porcos_historicos_v01.json`, foram restauradas sem redesenho. São geometrias produzidas pelo código histórico; os arquivos comerciais originais mencionados pelo usuário não foram localizados. As quatro entradas principais têm seus IDs anteriores e seus parâmetros de largura preservados. As revisões procedurais V13 foram mantidas como alternativas, não apagadas. A enciclopédia agora carrega dados locais embutidos, sem depender de fetch ou rede. Teste em VM: 240 famílias, 1.314 registros, seis porcos visíveis, zero fetches. Não é homologação visual do navegador.

| Modelo recuperado | Faces | Peças A4 calculadas | Topologia e auditoria local de molde |
|---|---:|---:|---|
| Porco gordo, narinas redondas | 188 | 16 | aprovado |
| Porco magro, narinas quadradas | 180 | 12 | aprovado |
| Porco de focinho longo, narinas triangulares | 178 | 15 | aprovado |
| Porco gordo, narinas de pedra e olhos finos | 184 | 16 | aprovado |
| Porco infantil plano | 112 | 7 | irregularidade topológica histórica; preservado e sinalizado |
| Porco low-poly anterior | 148 | 10 | aprovado |

A auditoria local verifica topologia, faces duplicadas, cobertura das peças, compatibilidade de comprimento das costuras, presença de marca de destino, sobreposição no molde e peças grandes. Não prova ausência de colisão na montagem, encaixe humano, conforto, resistência de abas ou fidelidade visual.

## Importação de superfície
Importação OBJ local temporária por sessão, preservando coordenadas e polígonos originais; triangulação exclusivamente de polígonos planos convexos. Malhas côncavas não trianguladas, não planares, duplicadas, inválidas ou com componentes separados sem costura declarada são recusadas. Uma máscara deve ter superfície aberta; um objeto decorativo pode ter superfície fechada. O importador não transforma automaticamente uma cabeça fechada em máscara; aberturas dos olhos, ventilação, escala e montagem ainda precisam de validação. O arquivo de origem permanece no registro de sessão e não é substituído por um desenho procedural. Sete controles do importador passaram. Não houve teste de interação em navegador real.

## Regra de design para as próximas migrações
1. Priorizar a malha original de uma máscara já existente e preservar a silhueta e a estrutura facetada; nenhuma geração substitui um original.
2. Quando for necessário criar máscara inédita, usar base humanoide aberta com landmarks de olhos, nariz, maçãs, mandíbula e contorno. Deformar a base pela referência frontal/lateral, simplificar respeitando a silhueta e manter as aberturas humanas. Não reproduzir textura/fur do animal; estilizar a forma. Esta estratégia ainda é especificação, não motor automático implementado.
3. A superfície deve ter conectividade e orientação coerentes, sem duplicações internas. Cada face plana corresponde a papel. A visualização de ambos os lados da mesma face não cria uma segunda peça física.
4. Planificar por arestas preservando comprimentos; costuras com pares e abas; montar na ordem de conectividade e validar dimensões e colisões. A planificação e auditoria local existem, a homologação de montagem ainda não.
5. Separar máscaras, objetos decorativos de colagem e origami sem cola.

## Fontes externas
- Médico da peste, Julius Perdana / Paper-Replika: PDF e PDO vestível 1:1; licença CC BY-NC-SA 3.0 indicada, termos adicionais do autor restringem publicação; usar página original. https://paper-replika.com/index.php/celebration/plague-doctor-wearable-mask-paper-craft?start=1
- Raposa: https://mypapercraft.net/fox-mask-paper-craft/ (redistribuição não confirmada).
- Touro: https://www.supercoloring.com/media/paper-craft/2445630/bull-mask-3d-papercraft-model (CC BY 4.0 indicada).
- Lobo: https://www.supercoloring.com/media/paper-craft/2342663/wolf-mask-3d-papercraft (CC BY-NC 4.0 indicada).
- Panda: https://www.supercoloring.com/media/paper-craft/2445612/3d-papercraft-of-panda-mask (CC BY 4.0 indicada).
- Cute Pig Grab3D: https://grab3d.com/models/animals/cute-pig/ (CC0, 10.752 triângulos), somente fonte para objeto decorativo, não máscara nem origami. Não planificado.
- Low Poly Pig Grab3D excluído da seleção de novos modelos por decisão do usuário.
Os links foram registrados na biblioteca separada. Tentativas de download dos arquivos PDO, PDF e GLB falharam por indisponibilidade de rede/DNS do ambiente. Não foram incorporados arquivos externos nem reproduzidas suas geometrias. A máscara atual do médico da peste, a raposa, o touro, o lobo e o panda ainda não foram reconstruídos a partir desses arquivos.

## Continuidade do motor de folha única
Preservados os módulos V08–V13. Novo módulo V14 de faixa de vinco de largura finita, com segmentos materialmente rígidos. Quatro primeiras dobras (barquinho, livro, porta dupla, carteira) fecharam a 180° no protótipo, 181 estados por receita e 8 controles aprovados. Não valida múltiplas dobras, espessura sólida completa ou abertura final do barco. O painel V14 é separado da animação padrão.

## Testes
V08–V13: 78 controles especializados anteriores executados novamente, sem falhas; V14 vinco: 8/8; importador: 7/7. 3.000 verificações de regressão legada sem falhas. O teste offline do catálogo passou. Não houve homologação visual, montagem física, Windows real nem nova execução dos 200 milhões. Os resultados não são certificado de ausência de regressão para todas as interfaces.
