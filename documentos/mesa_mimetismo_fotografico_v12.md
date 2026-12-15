# Mesa de Mimetismo Fotográfico V12

## Evidência V11 confirmada
A execução 49637112938 concluiu os três jobs em Linux/Windows. As 45 fotos e malhas foram processadas, 180 condições fotométricas, zero erros de interface. Das 39 malhas bloqueadas na V10, 28 tiveram propostas melhores: nove recuperaram um candidato de sólido a 1,2 mm (10, 15, 16, 18, 20, 21, 37, 38, 42), 19 melhoraram parcialmente e 11 permaneceram sem melhoria (1, 3, 4, 7, 8, 9, 27, 36, 43, 44, 46). O total de vértices críticos caiu de 155 para 96 nas propostas. Somados aos seis candidatos V10, há 15 referências com candidatos geométricos a 1,2 mm, sendo nove dependentes de revisão/aplicação das propostas. Nenhuma referência foi substituída.

## Busca complementar V12
A V12 usa a V11 como ponto de partida e preserva imediatamente os candidatos completos. Para os demais casos, testa regiões críticas e movimentos individuais adicionais em Z, sem acumular deslocamento além do limite em relação à geometria ORIGINAL. Por padrão, 2 mm por nó; até 60 tentativas adicionais. Mantém X/Y, triangulação, seleção e indicadores topológicos, rejeita novas junções críticas e novos pares de risco detectados. Pode abster-se ou retornar proposta parcial. Não equivale a reconstrução fiel da profundidade.

## Comparação visual
Nova bancada no editor apresenta a fotografia original e projeções frontal, lateral e oblíqua antes/depois, na mesma escala por par, marcando nós alterados. O PNG pode ser salvo localmente. A imagem não constitui calibração da câmera ou confirmação de fidelidade lateral. Propostas são revisáveis, exigem confirmação, rejeitam estado obsoleto e permitem desfazer. A regressão Chromium salva um PNG por proposta V12 disponível no acervo.

## Atributos reais MRC e preparação para aprendizado
Foi refatorada a extração de atributos do classificador V5 em função reutilizável; valida 18 atributos finitos de cada segmento e registra hashes do HTML, extrator MRC e, quando houver, arquivo de rótulos. O comando `python mesa_mimetismo/treinar_rotulos_v5.py --feature-selftest --mrc ../mrc --out atributos.json` testa o extrator nas fotografias reais e mede diferença ao inverter extremos de um segmento. Não inventa rótulos e não treina modelo. O teste sintético anterior permanece separado. Registros da experiência confirmada V11 publicados em CIS, MRC, OTA e VOTRA, com blobs e execução de origem; nenhum peso alterado.

## Testes e status
760 verificações de núcleo V12 executadas em 40 superfícies agudas sintéticas e três limites de movimento, sem falhas: preservação de resultados V11, limite absoluto, ausência de novas junções críticas, abstenção e não mutação. Total acumulado das baterias: 21.422 verificações, não casos independentes de fabricação. A execução final 49641073699 inclui regressão de 45 referências, comparação V11/V12 nas 39 bloqueadas, PNG, aplicação/desfazer e extração MRC. Ainda sem resultado final confirmado neste registro.

## Limites
Catálogo de 45 referências preservado byte a byte. Main e instaladores intactos. Permanecem pendentes validação visual individual, treinamento real supervisionado, reconstrução calibrada de vistas reais, recuperação das demais malhas, integração HIP e homologação do instalador nativo. Não confundir um candidato geométrico com aprovação visual ou física.
