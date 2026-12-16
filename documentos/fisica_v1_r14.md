# ORIGAMI Física V1 — R14 (16/12/2026)

## Fratura automática discreta
js/fisica_fratura_v1.js avalia a casca elástica e gera caminhos simples, de borda a borda, sobre arestas internas da malha. Seleciona somente arestas que excedam resistência nominal de flexão fornecida (6 |momento| / comprimento / espessura²). Calcula energia de flexão armazenada em cada aresta e custo por comprimento de fratura fornecido. Busca limitada, com rejeição se o orçamento for esgotado. Escolhe candidato por excedente energético e verifica a separação em duas peças com o motor R6. Recalcula as energias das peças, conserva massa e posições e aceita somente se a energia liberada verificada cobrir o custo. Não injeta energia nem desloca a geometria artificialmente.

É uma aproximação de fratura frágil discreta, limitada a folhas inextensíveis e arestas existentes; não é propagação contínua da ponta de fissura, rasgamento de membrana esticada ou modelo de fratura real calibrado. O excedente de energia é reportado sem conversão automática em movimento. As peças retornadas são cascas estáticas; não recebem implicitamente velocidades, cargas, apoios ou histórico plástico. Não há auditoria de contato pós-fratura. Não integra o catálogo.

## Dinâmica higromecânica
js/fisica_higro_dinamica_v1.js avança difusão, atualização de fluência e deformação própria por face e Euler implícito no mesmo intervalo. Subpassos prescritos (máximo 256), sincronização dos tempos e confirmação transacional: se qualquer fase falhar, retorna folha, campo e histórico originais, sem avanço temporal. Registra balanço de água, resíduo mecânico e energia por subpasso. Mantém a limitação de uma folha com até 48 graus de liberdade livres. Acoplamento escalonado, não solução monolítica nem balanço termodinâmico completo. Não resolve contato persistente.

## Verificações
- Fratura: 2.403 verificações aprovadas, incluindo 300 configurações de dobradiça e um caminho automático de duas arestas, com rejeição por resistência, energia e orçamento.
- Dinâmica higromecânica: 420 verificações aprovadas em 60 cenários, absorção, movimento, apoios, histórico e rollback.
- Total novo: 2.823 verificações em V8, sem falhas. Exemplos das duas operações adicionais executados em V8. Bancada agora contém 25 operações.
- CI R13 confirmado: 141.465 verificações JS, 29 baterias, seis testes Python e 23 operações Chromium sem erros; quatro atravessamentos antigos do catálogo. Relatório auditoria/fisica_v1_r13_ci.json.
- CI R14 run 49919119927 confirmado SUCCESS no commit 888e91cf48819a4d7507b3364bd8b86699c9af5c: 144.300 verificações JS em 31 baterias, seis testes Python, 25 operações Chromium sem erros e largura mobile aprovada. Catálogo: 225 quadros e quatro atravessamentos conhecidos ainda presentes. Capturas automatizadas no artefato 17055082201, não inspecionadas manualmente. Relatório auditoria/fisica_v1_r14_ci.json.

## Auxiliares
Rotinas isoladas de CIS, MRC, OTA e VOTRA executadas em Python local sobre dados sintéticos. CIS distinguiu deslocamento artificial de 3 pixels (IoU 0,88679); MRC distinguiu transição energética no índice 200 de 400; OTA marcou 600 pixels discordantes e 200 de borda; VOTRA excluiu as 600 amostras inválidas. Dados publicados nos quatro branches de experiência. Não são imagens reais do simulador nem treinamento neural. HIP não confirmado.

## Critérios restantes
Fratura de membrana deformável, evolução da ponta de fissura e dinâmica pós-ruptura; esmagamento localizado e espessura acoplada; dinâmica elastoplástica; escalabilidade e contato persistente; balanço termodinâmico e calibração física; correção simultânea de costuras e atravessamentos do barquinho; integração ao simulador principal e homologação de todo catálogo; execução dos auxiliares completos e treinamento neural; instalador, release, atualização e rollback. Main preservada e PR draft. Não declarar conclusão integral.
