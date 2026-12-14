# V25 — guarda de ordem material (experimental)

Base da publicação: branch main, histórico registrado como V07. A V24 local ainda não foi sincronizada integralmente. Esta contribuição é independente, não altera a animação ou os motores existentes e não contém imagens ou dados pessoais do vídeo.

A guarda recebe posições inicial e final da mesma malha e testemunhas explícitas de ordem: um vértice material, três índices de uma face orientada, sinal do lado permitido e folga solicitada. Para uma trajetória linear, o produto misto orientado é um polinômio cúbico. São avaliados os extremos no intervalo [0,1], incluindo as raízes da derivada. Uma cota superior da norma da normal da face, obtida por coeficientes de Bernstein, permite uma verificação conservadora de folga. Contato limítrofe ou inconclusivo é rejeitado pelo portão, sem ser rotulado automaticamente como atravessamento.

Resultados dos controles executados no motor JavaScript desta publicação: 10/10, incluindo 500 translações comuns determinísticas (duas classificações por variação). O caso de controle tem extremos estáticos válidos, mas troca de lado no meio da trajetória; a guarda bloqueia e mantém o estado anterior.

Reprodução: `node auditoria/v25_layer_controls.cjs`.

Limites: não é CCD completo, não mede deformação, não identifica automaticamente a ordem real das camadas, não prova que uma troca de lado cruza o interior do triângulo, e não é certificação numérica exata. Deve ser combinado com o auditor de contato, conservação dimensional e regras físicas da folha única. Ainda não foi integrado à animação nem testado nos estados reais dos passos 20 e 21. O barco permanece reprovado. Nenhuma versão anterior foi substituída nesta branch.
