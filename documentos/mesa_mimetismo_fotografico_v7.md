# Mesa de Mimetismo Fotográfico V7

## V6: resultados confirmados
A execução 49599557020 terminou com sucesso nos três jobs. Linux e Windows Server 2025, Chromium: 45 fotos, 180 condições fotométricas, 45 malhas, nenhum erro de interface ou geração. Em ambos, 17 pares com risco de folga em duas malhas, considerando papel de 0,25 mm e margem de 0,10 mm. Sem truncamento. Estes riscos não equivalem a interpenetração comprovada do sólido físico. As 600 verificações de reconstrução multivista também passaram; V1–V6 totalizam 15.983 verificações de núcleo. Não homologa o instalador nativo.

## V7: correção conservadora
A proposta busca reduzir os pares em risco alterando somente Z dos nós selecionados (ou dos nós envolvidos quando não há seleção), com limite configurável por nó. Preserva X/Y, triangulação e indicadores topológicos, rejeita novos pares em risco, contatos e defeitos adjacentes, e se abstém se a auditoria estiver incompleta, a lista de pares não couber no relatório, ou não houver melhoria. A busca é limitada e não garante ótimo global. Pode alterar a silhueta lateral e a espessura das dobras: não há aprovação visual automática. A interface calcula sem modificar o estado, exige confirmação e rejeita proposta obsoleta; a aplicação mantém histórico para desfazer. O botão original de exportação permanece; não houve remoção ou substituição automática de modelos.

## V7: auditoria do sólido STL
Novo botão de auditoria usa a superfície efetivamente espessada pelo método existente, verificando bordas abertas, degeneração, orientação, não-manifold, contatos e interseções adjacentes. A opção adicional de exportação auditada bloqueia sólidos com defeitos detectados ou auditoria incompleta. Não certifica impressão, espessura nas dobras, orientação física do papel, resistência ou colisões dinâmicas.

## Testes
1.053 verificações do núcleo V7 executadas sobre 150 cenários sintéticos (pares paralelos, limites de movimento, nós bloqueados, estado não mutado e ausência de risco) e três casos de sólido fechado, aberto e duplicado. Zero falhas. Teste de regressão: `node mesa_mimetismo/repair_v7.test.cjs`. A nova bateria Chromium, execução 49600318722, inclui os modelos com risco do acervo, revisão de proposta sem mutação, aplicação e desfazer quando houver melhoria, e auditoria dos sólidos espessados de todas as 45 máscaras. O resultado final da V7 ainda não foi confirmado no momento deste registro.

## Preservação e limitações
45 referências e traçados embutidos preservados byte a byte. Branch principal e instalador intactos. Nenhum treino com rótulos reais, alteração de pesos auxiliares ou identificação inequívoca de HIP. A pesquisa no repositório de documentação e README do RIP não confirmou que RIP seja HIP. Permanecem pendentes: revisão visual individual, reconstrução calibrada de vistas reais do mesmo objeto, espessura nas junções, montagem física e eventual correção de riscos que não possam ser solucionados por Z sem degradar o modelo.
