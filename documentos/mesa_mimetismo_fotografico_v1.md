# Mesa de Mimetismo Fotográfico V1 — rodada experimental

A mesa V06 permanece como base. As 45 referências JPEG embutidas foram preservadas byte a byte. A detecção de candidatos passa a usar diagnóstico de contraste, saturação aproximada, filtro conservador de impulsos e limiar adaptativo; a supressão de picos de Hough considera a periodicidade angular. A nova bancada foto_v1.html permite marcar quatro cantos, retificar apenas um plano, comparar e exportar PNG para importação manual. O original permanece separado.

## Reprodução
`node mesa_mimetismo/foto_v1.test.cjs` reproduz a bateria de 1.504 verificações sintéticas; o núcleo equivalente foi executado no ambiente JavaScript do assistente. Ver `auditoria/mesa_foto_v1_sintetico.json`. A distribuição de cenas é sintética e não mede qualidade sobre o acervo real; nenhuma imagem foi visualmente aprovada nesta rodada. Os scripts novos e a integração em navegador ainda exigem teste de execução e regressão completos.

## Auxiliares
Foram consultadas as documentações de CIS, MRC, OTA e VOTRA. HIP não foi localizado de forma inequívoca. Nenhum motor externo foi executado nem houve treinamento neural, atualização dos pesos ou publicação de aprendizado nos auxiliares. O JSON de auditoria e a bateria constituem evidências de engenharia sintética, não um conjunto rotulado de fotos. A profundidade monocular não é métrica, a homografia não substitui reconstrução 3D, e o espelhamento continua sendo uma hipótese sobre partes ocultas. Não foram alterados os métodos V06 de espelhamento, profundidade e malha.

A versão de computador e a branch principal não foram alteradas nesta rodada. A aprovação visual deve comparar referências reais, vistas múltiplas e erros de reprojeção, preservar os modelos anteriores e registrar falhas antes de promover esta versão.
