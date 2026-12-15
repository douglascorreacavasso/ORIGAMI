# Mesa de Mimetismo Fotográfico V9

## Diagnóstico confirmado da V8
Execução 49605948058: três jobs concluídos com sucesso. Linux e Windows processaram 45 referências e 180 condições fotométricas, geraram 45 malhas e não registraram erros de interface. Apenas as referências 12, 17 e 32 satisfizeram os critérios de espessamento V8 a 1,2 mm; nenhuma adicional passou na redução experimental até 0,3 mm. As outras 42 foram bloqueadas. O método V7 havia liberado 15 modelos pela auditoria geométrica, sem exigir a mesma faixa de projeção nas normais. Os critérios não são equivalentes e as opções V7/V8 permanecem disponíveis. Não aprovar automaticamente os 42 bloqueados.

## Novo motor V9
A busca preserva a estratégia V8 como primeira opção em cada espessura e acrescenta três inicializações de um solucionador por projeção iterativa em restrições: normal média, planos incidentes e direção média global. Cada vértice interno busca respeitar simultaneamente a faixa de deslocamento normal de 80–125% da espessura nominal, com limite de comprimento de quatro vezes a espessura. Usa pequena margem numérica interna; revalida as restrições no resultado e executa as auditorias geométricas V3/V5/V7. Se as restrições forem incompatíveis ou a geometria falhar, a busca se abstém. Não garante ótimo global nem espessura física medida. Não altera vértices externos, acervo ou espessura nominal configurada. Redução somente com autorização.

## Diagnóstico e exportação
A interface oferece uma busca V9 separada, exportação de diagnóstico JSON com tentativas e motivos, e STL do candidato efetivamente auditado. Categorias: vertex_link (leque não manifold), edge_topology (aresta/orientação), degenerate (degeneração), construction (falha de construção), projection (restrições de projeção), geometry (auditoria geométrica) e projection_and_geometry (ambas). Bloqueia resultados obsoletos. As causas podem coexistir em diferentes tentativas; não constituem uma classificação anatômica.

## Testes
1.205 verificações executadas no núcleo JavaScript recuperado do GitHub: 150 cenários de restrições angulares, preservação da superfície externa, dobras, auditoria, prioridade V8, restrições incompatíveis e casos de redução autorizada. Zero falhas. Total acumulado V1–V9: 19.205 verificações, não casos independentes de fabricação.
Reprodução: `node mesa_mimetismo/solid_v9.test.cjs`.
A execução 49618267187 examina 45 malhas em Linux/Windows, compara V8/V9, exige preservação dos candidatos V8, lista causas de bloqueio por referência e testa exportação JSON/STL. Resultado final ainda não confirmado nesta documentação.

## Limitações e preservação
45 registros embutidos intactos. Main, instaladores e pesos auxiliares intactos. Não houve treinamento com fotos rotuladas, aprovação visual/física ou execução HIP. Não reduzir critérios para declarar conclusão. Próxima investigação baseada no diagnóstico real dos bloqueios, não em quantidade de testes sintéticos.
