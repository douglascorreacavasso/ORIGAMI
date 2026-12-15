# Mesa Modular V1
Base 63096edb30e43e60496b150934fbd2d997904057. Corrige ordem desconectada nas molduras tabua_icosa, tabua_cubocta, tabua_dodeca. Limita passos e protege contra respostas assíncronas antigas e temporizadores de modelos anteriores. Não altera geometrias.
Teste executado em JavaScript com funções extraídas e assertivas equivalentes: 23 modelos, 2091 módulos, 3924 conexões previstas. Pequenos (até 30): 13; médios (31–120): 3; grandes: 7.
Reproduzir: node tests/mesa_modular_v1.test.cjs.
A publicação direta do index de 8,65 MB falhou por erro de transporte. Para integrar a cópia embutida, executar node scripts/sincronizar_mesa_modular_v1.cjs e testar em navegador antes de promover a main. O script é fornecido, não executado no repositório.
CIS, MRC, OTA, OCROTA e VOTRA localizados mas não executados; HIP não localizado pelo nome. Sem treinamento neural, ensaio de retenção física, colisões, teste de navegador ou regressão completa. Editor livre ainda não implementado. Dados de auditoria são topológicos e não comprovam estabilidade física.
