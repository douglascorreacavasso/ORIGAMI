# Mesa de Mimetismo Fotográfico V8

## V7: resultados confirmados
GitHub Actions 49600318722 concluiu os três jobs. Em Chromium Linux e Windows: 45 fotografias, 180 condições, 45 malhas sem erros de geração/interface. As propostas Z nas referências 04 e 30 reduziram, respectivamente, 1 e 16 pares em risco para zero no escopo de folga (0,25 mm de papel e 0,10 mm de margem). Aplicação e desfazer foram testados; nenhuma mudança foi incorporada ao catálogo. A auditoria do STL de 1,2 mm pelo método anterior liberou 15 modelos e bloqueou 30. Bloqueio é evidência de problema geométrico ou de auditoria incompleta, não uma classificação visual.

## V8: espessamento de junções
Novo núcleo alternativo ajusta os deslocamentos dos vértices internos aos planos normais das faces incidentes, com regularização e limite de deslocamento nas quinas. Valida a conectividade do leque de faces de cada vértice (incluindo junção não-manifold por vértice), orientação, degeneração e arestas; preserva os vértices da superfície externa. Compara dois ajustes por planos e a normal média. Cada sólido fechado é submetido às auditorias V3/V5/V7. A projeção do deslocamento sobre as normais originais deve estar entre 80% e 125% da espessura nominal; isso não é uma medição real de espessura ou garantia física.

A busca começa na espessura solicitada. Somente com opção explícita habilitada, testa até quatro níveis menores até o mínimo informado. Nunca troca automaticamente a espessura configurada ou o modelo original. A exportação separada _V8.stl usa exatamente o candidato auditado e rejeita estado ou parâmetros obsoletos; exige confirmação se houve redução. As exportações anteriores permanecem disponíveis.

## Verificações
964 verificações executadas com os núcleos JS do GitHub: 120 cenários de planos e dobras de 90 graus, preservação da superfície, auditoria e busca; casos adicionais de junção não-manifold, superfícies paralelas com conflito e redução expressamente permitida. Zero falhas. Total V1–V8: 18.000 verificações de núcleo, não casos independentes de fabricação.

Reprodução: node mesa_mimetismo/solid_v8.test.cjs. A regressão Chromium V8 examina 45 malhas na espessura de 1,2 mm e, separadamente, testa redução até 0,3 mm quando a espessura original não passa. Classifica candidatos na medida solicitada, reduzidos ou bloqueados e verifica exportação STL. Execução 49605948058 iniciada, resultado final ainda não confirmado neste registro. Redução na bateria é exclusivamente experimental, não autorização para uso em produção.

## Limitações
Sem certificação de fabricação, análise de resistência, colisão dinâmica ou validação visual das máscaras. Treino real rotulado, HIP e instalador nativo continuam pendentes. Os 45 registros originais foram preservados byte a byte; main e instalador intactos. Nenhuma alteração dos pesos auxiliares.
