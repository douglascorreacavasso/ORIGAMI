# Mesa de Mimetismo Fotográfico V6

## Evidência confirmada da V5
A execução 49598346241 terminou com sucesso nos dois jobs. Chromium: 45 fotos, 180 condições fotométricas, 45 malhas, 17.015 pares de triângulos adjacentes avaliados, zero sobreposições além da junção, duplicidades e casos indeterminados registrados. Nenhum erro de página/interface. Não é aprovação visual. O classificador experimental foi treinado em 240 exemplos sintéticos, com 80 exemplos reservados de grupos distintos: 40 verdadeiros positivos, 40 verdadeiros negativos, zero falsos positivos/negativos. Não houve treinamento com fotos rotuladas, nem promoção de pesos.

## V6 — espessura e folga
A mesa permite informar espessura do papel e margem em milímetros (valores iniciais ilustrativos de 0,25 e 0,10). O núcleo utiliza caixas envolventes ampliadas e distância mínima entre triângulos sem vértice compartilhado (distâncias vértice/triângulo, aresta/aresta e contato). Distância inferior ou igual à soma da espessura uniforme e margem é risco conservador; não implica necessariamente penetração de um sólido real. Registra pares, distâncias, contatos, entradas inválidas e limites de processamento. O mínimo reportado refere-se aos pares examinados, não à malha inteira. Não considera deformação, dobradiças, compressão nem a espessura nas junções adjacentes. Não altera nem repara a geometria automaticamente.

Foram executadas 3.003 verificações sintéticas do núcleo em 300 cenários, com translações, escalas, contatos e separações conhecidas; nenhuma falha.

## V6 — reconstrução de malha multivista
A nova página importa registros de pontos V3, permite informar faces triangulares explicitamente, reconstrói pontos por ajuste ortográfico, oferece prévia giratória, relatório JSON e OBJ experimental. Bloqueia OBJ quando há correspondências sem solução, faces omitidas, duplicidades, degeneração, orientação incompatível, não-manifold, contatos não adjacentes, sobreposições adjacentes, indeterminação ou limite de auditoria. Não inferir faces ocultas; calibração e correspondências são responsabilidade do conjunto de entrada. A prévia não mede fidelidade a fotografias reais. Exportação não significa homologação física, especialmente quando há aberturas.

## Regressão e plataformas
`node mesa_mimetismo/v6.test.cjs` inclui as 3.003 verificações de folga e 600 verificações adicionais de malhas multivista sintéticas. A matriz Chromium Linux/Windows testa as 45 referências e 180 variantes fotométricas, a auditoria de folga e a exportação OBJ de um exemplo sintético. Execução 49599557020 iniciada; não presumir aprovação antes dos resultados finais. Windows Chromium não homologa o instalador nativo.

## Preservação e pendências
As 45 referências embutidas foram preservadas byte a byte. A branch main e os instaladores não foram substituídos. Ainda faltam validação visual individual, calibração com fotografias do mesmo objeto, correção de interseções sem perda anatômica, modelagem de espessura nas junções, treinamento real supervisionado e integração HIP (repositório não localizado inequivocamente). Não houve alteração nos pesos de CIS, MRC, OTA ou VOTRA.
