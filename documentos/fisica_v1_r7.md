# ORIGAMI Física V1 — R7 (15/12/2026)

## Dinâmica e contato automático
`js/fisica_dinamica_v1.js` conecta três motores existentes: V08 (integridade da métrica), V09 (auditoria contínua da trajetória linear) e contato V1 (impulsos nodais). A função detect usa caixas envolventes, pares de triângulos não incidentes, projeções vértice–face e distância aresta–aresta; deduplica suportes baricêntricos e rejeita pares sem resolução, interpenetração inicial e excesso de orçamento. A função advance recebe folhas indexadas, posições, velocidades e massas livres; aplica gravidade opcional, ativa os contatos cuja aproximação pela normal congelada alcançaria a folga mínima no passo, resolve os impulsos e propõe novas posições. O estado é confirmado somente se as métricas de todas as folhas e a auditoria da trajetória forem aprovadas. Em caso de rejeição, conserva as folhas originais. A tolerância de comprimento é limitada a 1e-5 no passo integrado.

Foi demonstrada a detecção de três contatos em triângulos paralelos, um contato aresta–aresta, o bloqueio de atravessamento mesmo sem contato detectado no início, e a ausência de impulso prematuro em aproximação insuficiente. São casos sintéticos. Não há certificação geométrica formal, reconstrução exata do manifold, forças internas de casca, nós fixos, resolução posicional, subpassos adaptativos ou integração ao simulador empacotado. O detector não gera impulsos em pares com vértices compartilhados; a auditoria V09 analisa recursos não incidentes nesses pares, mas exclui a vizinhança infinitesimal do vinco. A área de cada contato é nominal, explicitamente fornecida, não medida ou inferida da malha. Pressão média não representa pico de pressão. Contatos ambíguos e falta de convergência devem ser rejeitados, nunca considerados prova de segurança.

## Umidade e fluência
`js/fisica_umidade_v1.js` usa relaxação exponencial da fração de umidade rumo a um equilíbrio fornecido e deformação higroscópica distinta MD/CD. A fluência viscoelástica recuperável usa um termo retardado de Kelvin independente por direção e uma componente elástica instantânea, com tensões prescritas constantes por intervalo. Calcula fatores de comprimento livre, histórico e descarregamento, sem alterar a geometria inextensível das dobraduras. Exige parâmetros fornecidos, não converte RH diretamente em teor de água, não calcula difusão espacial, restrições, anisotropia acoplada ou fluência irreversível. Exemplos são hipotéticos.

## Laboratório
`fisica_laboratorio.html` oferece doze operações, incluindo passo dinâmico e umidade/fluência. O teste do controlador executou tanto CommonJS quanto a ordem de scripts globais do HTML, com DOM simulado. Não houve inspeção visual em navegador real, nem mudança no instalador.

## Evidência
- 62.086 verificações R1–R3 reexecutadas com baseline main em V08/V09.
- 37.924 verificações R4–R6 reexecutadas.
- 3.209 dinâmica, 9.600 umidade e 128 interface (64 por modo de carregamento).
- Total final 112.947 verificações aprovadas, zero falhas nas 17 baterias JS selecionadas, incluindo a execução dupla da interface. Duas falhas do candidato inicial R7 (contato prematuro e tolerância excessiva) reproduzidas e corrigidas; não somar o candidato reprovado ao total final.
- Das 2.048 trajetórias históricas V09 auditadas, 2.046 aceitas e duas rejeitadas, mantendo o baseline.

Reprodução:
```sh
node tests/fisica_v1_dinamica.test.cjs
node tests/fisica_v1_umidade.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```
Relatórios: auditoria/fisica_v1_r7_regressao_a.json, _b.json, fisica_v1_r7_dinamica.json, fisica_v1_r7_umidade.json, fisica_v1_r7_laboratorio.json.

## Auxiliares
Rotinas transcritas das fontes atuais CIS/MRC/OTA/VOTRA executadas isoladamente em Python no container (NumPy 2.3.5, OpenCV 4.13.0). CIS: erro de largura de 4 px, IoU 1 para 0,90909. MRC: mudança de regime plantada no índice 180 de 360 observações. OTA: 400 pixels discordantes e 160 pixels de borda; VOTRA: 400 amostras no controle, zero após o filtro da falha. Asserções passaram, fixtures e hashes de origem publicados nos quatro repositórios auxiliares. Sem treinamento neural de pesos ou captura real do ORIGAMI. Busca de HIP não localizou repositório executável independente confirmado; RIP não foi presumido equivalente.

## Pendências
Propagação espontânea de fissuras, tensões internas em toda a malha e solver de casca, pressão/espessura localizada acoplada à geometria, calibração física, adaptação ao simulador 3D e instalador, regressão integral de catálogo, execução completa de NERAEL Python e treinamento efetivo dos auxiliares. Git direto no container retornou erro DNS para github.com; não foi possível clonar e rodar NERAEL integralmente. Manter main intacta e PR draft.
