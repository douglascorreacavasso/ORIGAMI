# Modo Aula V1 — 15/12/2026
Estado: candidato de código publicado para revisão, não homologado e não integrado ao index público.

A fonte existente é o script inline js/modo_aula.js dentro de index.html. O envio do index inteiro (aprox. 8,66 milhões de caracteres) falhou com erro de conexão h2; a leitura posterior confirmou que a branch ainda contém o blob original. O candidato separado preserva o conteúdo anterior e permite integração local com verificação de compatibilidade.

## Alterações
- A figura usa contain em vez de cover (evita recorte por CSS; verificação visual ainda pendente).
- Captura com identificador de solicitação, rejeição de modelo divergente, cancelamento de solicitação obsoleta, tratamento de falhas e restauração do fundo e pixel ratio.
- Passo inicial zero, reinício de prova/quiz ao trocar modelo e bloqueio do desenho durante a captura.
- Seleção de voz compatível, cancelamento de solicitação antiga, aviso quando indisponível e alternativa de pergunta escrita no quiz sem voz.
- Opções distintas, avanço explícito após resposta, proteção de áudio agendado, divisão por zero protegida.
- Diálogo com nome acessível, controle de foco, teclas de navegação, bolinhas operáveis por teclado e foco visível.

## Evidência
Consulte auditoria/modo_aula_v1.json. Teste executado com JavaScript em ambiente isolado, dados sintéticos extraídos do dicionário de tradução: 1000 quizzes (10000 questões) em cada versão, zero questões com alternativas duplicadas ou resposta correta ausente/repetida em ambos os casos; 2000 questões auditivas sem voz no original, zero no candidato. Teste de captura com motor e relógio simulados: 1000 pares de troca de modelo, fechamento durante captura e falha de quadro com restauração de estado passaram. Não é evidência de qualidade da geometria ou de uso humano.

Reproduzir na raiz:
    node testes/modo_aula_v1.cjs
    python scripts/aplicar_modo_aula_v1.py
    python scripts/aplicar_modo_aula_v1.py --apply

O último comando modifica apenas o bloco de aula se corresponder à versão revisada. Revisar diff, testar em navegador, e regenerar pacote desktop antes de publicar. O script de integração ainda não foi executado sobre checkout local nesta sessão. Não executar o JS candidato como segundo script simultâneo ao original.

## Auxiliares: evidência e limitações
CIS: README e INTERFACE consultados; motor exige ambiente local e captura real. Evidência candidata: corte CSS da imagem. MRC: README consultado; observação candidata: alternativas e disponibilidade de áudio. HIP: repositório inequívoco não localizado. OTA, OCROTA e VOTRA: README consultados; não houve execução dos motores ópticos nem comparação de quadros renderizados com papel real. Nenhum treino de rede neural, atualização de pesos ou melhoria de auxiliares foi comprovado. Não gravar estes resultados como aprendizado dos usuários ou como treinamento realizado. Não foram exportados nomes, notas ou dados pessoais de alunos.

## Critérios ainda pendentes
CIS: capturas reais com zoom 100–200%, alto contraste e diferentes proporções; MRC: auditoria de traduções e bancos A1–C1; HIP: pré-requisitos e sequência pedagógica; OTA/OCROTA + VOTRA: referências e quadros alinhados, validação geométrica com calibração quando métrica. Testar pronúncia por idioma e voz real, PDFs, leitores de tela, uso por teclado, FPS/memória/latência, conteúdo da aula de português, empacotamento e regressões completas. Preservar acervo e pesos existentes; só promover resultados verificáveis.
