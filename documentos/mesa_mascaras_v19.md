# Mesa de Máscaras V19 — primeira rodada de revisão
15/12/2026. Candidata, sem substituição do acervo e sem homologação física.

## Alterações
- Auditoria da malha indexada antes do fatiamento: forma/índices, topologia orientada, abertura para vestir, conectividade e contato entre faces na escala final. Limites de cálculo são tratados como inconclusivos, não como aprovação.
- Validação independente da distribuição antes de liberar SVG e impressão (margens, espaçamento, cobertura, erro métrico e área).
- Botão de diagnóstico e JSON local. Arraste cancelado restaura a malha; histórico de arraste limitado a 40; mudanças de parâmetros invalidam o molde.
- Mantidos os motores antigos, originais e histórico. A edição de um modelo problemático continua possível; o fatiamento não é liberado sem aprovação.
- Critérios não asseguram ausência de qualquer colisão: a auditoria opera na superfície neutra, com tolerância numérica, não modela espessura física, abas em movimento ou montagem completa.

## Evidências executadas
- `node testes/mesa_auditoria_v19.js` — 255/255 verificações em V8 (240 perturbações determinísticas, formas, topologia, contato e molde).
- `auditoria/mesa_mascaras_v19.json` — 36 geometrias históricas avaliadas separadamente: 6 aprovadas na verificação limitada e 30 bloqueadas (29 têm componentes separados, incluindo uma com outros defeitos; duas têm topologia inválida, com uma sobreposição entre categorias). Não excluir ou substituir nenhum modelo.
- `auditoria/mesa_mascaras_v19_papel.json` — 6/9 combinações de papel e escala geraram molde aprovado, sem aumento de folhas frente ao V16; 3 combinações não geraram molde (A4 18 e 26 cm; Carta 26 cm). Isso é uma limitação do motor existente, não um teste aprovado. Não houve redução de folhas no exemplo nem prova de ótimo global. Erro métrico máximo dos casos gerados: 7,11e-15 cm.
- Código JS da interface analisado sintaticamente, não executado em navegador nesta rodada. Sem captura visual, instalação, impressão real ou auditoria completa de montagem.

## Integrações e experiência
CIS, MRC, OTA e VOTRA localizados e README consultados; OCROTA localizado; HIP não identificado inequivocamente na busca. Não houve execução, inferência, treino neural ou alteração de pesos desses motores. Os JSONs são registros de experiência geométrica, candidatos a dados de avaliação, não treinamento executado nem rótulos de fidelidade visual. Não foram publicados dados nos auxiliares sem validação da compatibilidade de seus esquemas.
Próximas verificações necessárias: execução real dos auxiliares em fotos e malhas pareadas, reproduzir a impressão e a montagem, tratar costuras de componentes separados sem remodelar originais, melhoria de orientação das peças grandes, verificação visual e empacotamento desktop.
