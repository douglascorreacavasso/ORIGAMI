# Mesa de Mimetismo Fotográfico V4

## Novidades
- Modo cromático opcional, com sensibilidade 8–180 (padrão 28). Combina gradientes da luminância com diferenças de cor; descarta impulsos cromáticos isolados em vizinhança homogênea e requer apoio na direção tangente. Mantém a opção original por padrão. Candidatos adicionais não são dobras confirmadas.
- Bancada de auditoria com quatro painéis: original, traçado, luminância e luminância + cor. Magenta identifica candidatos adicionais. Exporta PNG e JSON com concordância unilateral comparativa. Aumento de concordância não mede falsos positivos nem implica melhoria semântica.
- Bateria Chromium real criada para as 45 fotos em quatro condições fotométricas (180 combinações planejadas), geração de relevo, auditoria de malha e capturas reais de três referências e painel cromático. A primeira tentativa foi bloqueada antes do navegador por incompatibilidade Playwright com Ubuntu 26.04. Corrigido para Ubuntu 24.04; nova execução 49558067105 ainda em andamento no momento deste registro.

## Evidências confirmadas
A execução 49485949530 confirmou 45/45 fotos processadas pelo lote Python com funções oficiais CIS/MRC/OTA/VOTRA e zero erros de segmentação registrados. O artefato 16853108050 contém painéis e relatório, não inspecionados individualmente nesta rodada. Registro preservado no ORIGAMI e nos quatro auxiliares, sem alterar seus motores. A execução 49557825387 confirmou novamente 45/45 fotos e 1.440 verificações cromáticas novas (240 cenários sintéticos), com o núcleo V1 real; acumulado de 7.577 verificações sem falhas nessa bateria. Isso não prova que a segmentação ou a reconstrução sejam corretas.

`node mesa_mimetismo/color_v4.test.cjs` reproduz a bateria cromática. `python mesa_mimetismo/auditar_browser_v4.py` requer Playwright e Chromium instalados. Consulte auditoria/mesa_foto_v4_execucao.json e os logs.

O acervo de 45 referências permanece idêntico. Não houve atualização neural, treino, calibração, homologação de Windows nem localização inequívoca de HIP. A branch main e o instalador não foram substituídos.
