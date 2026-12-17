# 10 — ORIGAMI | Finalização R03 — 17/12/2026

Continuidade do [dossiê de finalização](https://github.com/douglascorreacavasso/ORIGAMI/blob/main/documentos/FINALIZACAO_ORIGAMI_2026-12-17.md). Trabalho na [PR 25](https://github.com/douglascorreacavasso/ORIGAMI/pull/25), em rascunho; não alterar os modelos aprovados.

## Evidência real desta rodada
- As 36 malhas históricas originais foram processadas com os motores reais de topologia e distância, comparando auditor legado e incremental: 36/36 resultados iguais, 39.124 pares, 272 checkpoints de retomada, 36/36 geometrias preservadas. 27 contatos a revisar, 7 sem proximidade detectada, 1 bloqueada por topologia (caveira), 1 malha inválida (porco infantil). Contato não equivale a penetração confirmada.
- CI GitHub Actions [50114180140](https://github.com/douglascorreacavasso/ORIGAMI/actions/runs/50114180140), concluído SUCCESS: 11 verificações de fila, 615 sintéticas de auditor incremental, regressão histórica em Node com SHA-256 nativo, duas execuções sucessivas do CLI sobre acervo real V3. Primeira: 1/226 concluída, 12.243 pares; segunda: 2/226 concluídas, 24.619 pares acumulados, ambas com contatos a revisar. Checkpoint no artefato 17144661854. Ainda não é conclusão de toda fila.
- Auditoria de 706 variantes (226 V3, 240 V4, 240 V5): workflow matricial publicado no commit 051a3d0845be7558b6eee916cd11124d97b6b341; conclusão não presumida. Resultados devem ser lidos dos artefatos e logs antes de atualizar totais.
- Barco: reexecução dos fontes separados V19, com receita de 20 passos e sem ativos legados 3D embutidos, confirmou 55 vértices, 88 triângulos, 812 pares sobrepostos, 3.080 restrições, 248 ocorrências de coeficientes nulos, certificado de projeção fixa válido, 881 restrições violadas. 21/21 amostras métricas do passo 19 aprovadas, 0/21 no teste de contato. Candidato rejeitado. Não resolve o roteiro de 21 passos nem certifica 20/21.
- Novo protótipo analítico de vinco cilíndrico de raio finito: superfície neutra contínua, comprimento de arco preservado, espessura local, raio interior positivo e separação 2R a 180°. 3.424 verificações executadas no V8 (ângulos, derivadas, espessuras, continuidade e parâmetros inválidos). Não resolve autocontato global, redes de vincos ou abertura completa do barco.

## Arquivos
- [Regressão real de máscaras](https://github.com/douglascorreacavasso/ORIGAMI/blob/finalizacao/r02-auditoria-mascaras/auditoria/finalizacao_r03_mascaras_historicas.json)
- [Diagnóstico do barco](https://github.com/douglascorreacavasso/ORIGAMI/blob/finalizacao/r02-auditoria-mascaras/auditoria/finalizacao_r03_barco_base.json)
- [Vinco de raio finito](https://github.com/douglascorreacavasso/ORIGAMI/blob/finalizacao/r02-auditoria-mascaras/desenvolvimento/finalizacao/vinco_raio_finito.cjs)
- [Workflow da fila](https://github.com/douglascorreacavasso/ORIGAMI/blob/finalizacao/r02-auditoria-mascaras/.github/workflows/finalizacao-fila-integral.yml)

## Próximos critérios de aceite
Concluir triagem e distinguir contatos de montagem; validar candidatos de máscara por referência real, espessura, impressão e montagem. Integrar discretização conforme da faixa curva e múltiplos vincos a uma folha indexada; resolver configuração inicial 19 com autocontato e ordem material e, depois, trajetória 20→21. Não promover geometria com cortes, saltos ou interpenetração. Reconciliar branches e realizar regressão integral antes de publicar. A main recebeu externamente ferramentas de geração de instalador no commit a87f8a93; não há evidência nesta rodada de geração ou homologação de MSI/EXE. Nenhuma alteração de interface ou acervo efetuada nesta rodada. Clonagem direta local indisponível por DNS; verificações reais de geometria executadas em V8 e CI.
