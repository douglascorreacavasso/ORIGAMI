# Mesa de Mimetismo — V07 candidata

Base: 63096edb30e43e60496b150934fbd2d997904057. Preserva o catálogo e histórico V06. Corrige importações assíncronas obsoletas, limita arquivos a 25 MiB e imagens a 80 MP, evita dimensões nulas, limpa calibração e sugestões ao trocar foto, valida escala/eixo, e acrescenta evidência de reconstrução ao JSON e auditoria. A foto importada continua sendo uma cópia JPEG reduzida; não é uma referência métrica.

Validação nesta rodada: 45/45 traçados catalogados geraram faces e triângulos no motor puro; 4005 verificações sintéticas (ida/volta ortográfica, espelho, escala inválida e classificação). Consulte auditoria/mesa_mimetismo_v07.json. Nenhuma avaliação visual independente, simulação DOM, prova de colisões globais, aprendizado neural ou execução dos auxiliares foi realizada. CIS, MRC, OCROTA e VOTRA tiveram documentação consultada; HIP não identificado. Não publicar como homologado sem testes de interface, importação concorrente real, comparação fotográfica e revisão do usuário.

Reproduzir: node tests/mesa_mimetismo_v07.test.cjs. Recriar HTML: python mesa_mimetismo/build_local.py.
