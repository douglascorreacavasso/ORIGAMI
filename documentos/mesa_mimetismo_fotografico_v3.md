# Mesa de Mimetismo Fotográfico — evolução V3

## Escopo
Desenvolvimento incremental sobre V1–V2. Os 45 registros JPEG e traçados históricos permaneceram byte a byte idênticos na edição do HTML. A branch principal e o instalador não foram modificados por esta evolução.

## Ferramentas
- Revisão de traçado: segmentos nulos, duplicidades exatas, cruzamentos internos e pontos fora da grade; diagnóstico sem alteração automática.
- Auditoria 3D: sweep por caixas envolventes e teste de eixos separadores para contatos de triângulos não adjacentes, inclusive coplanares. Exibe pares testados, omitidos, inválidos, limite de processamento e exemplos. Pares com vértices compartilhados são excluídos; não verifica espessura, colisões durante animação ou todos os casos adjacentes. Ausência de contatos no escopo não constitui aprovação da malha.
- Espelho: rejeita eixo menor que uma unidade e clique no próprio eixo sem propagar exceção ao manipulador de eventos.
- Bancada multivista: carrega fotos locais, permite marcar o mesmo ponto e informar yaw, pitch, escala e centro na grade exibida. Ajuste ortográfico por mínimos quadrados. Rejeita geometria insuficiente e resíduos excessivos, exporta JSON com rastreabilidade. Não estima a câmera, não produz faces, não aplica profundidade automaticamente à máscara e não comprova medidas físicas.

## Testes executados
2.895 verificações sem falhas: 1.750 verificações de contato em 350 cenários sintéticos (translação e escala), 1.050 de ajuste e abstenção multivista, 90 sobre os 45 traçados reais e 5 casos específicos. 2.537 segmentos históricos: 72 cruzamentos internos em 21 referências, 64 ocorrências de duplicidade exata, nenhum segmento nulo ou ponto fora da grade. Cruzamentos e duplicidades são observações, não defeitos certificados; junções podem ser intencionais. Não foram removidos automaticamente.

Reprodução: `node mesa_mimetismo/geo_v3.test.cjs`. Resultados: `auditoria/mesa_foto_v3.json`. O núcleo equivalente foi executado no ambiente JavaScript; a interface não foi homologada no navegador. Não houve teste computacional dos pixels das 45 fotografias nesta execução do núcleo V3.

## Auxiliares
Experiências externas de pesquisa registradas em MRC, OTA e VOTRA, sem atribuir o cálculo ao motor destes programas e sem treinamento ou alteração de pesos. A auditoria Python V2 com CIS/MRC/OTA/VOTRA permanece no workflow, acrescida da bateria V3. A execução GitHub Actions 49485949530 foi observada em andamento; não pressupor seu resultado. HIP não foi localizado inequivocamente. Não houve execução independente do CIS nesta rodada.

## Homologação
Permanecem necessários: fotos de um mesmo objeto com vistas calibradas, auditoria de malhas reais, revisão de pares adjacentes e espessura, comparação visual dos painéis, teste do navegador/Windows e treino com conjunto rotulado e validação separada. Não publicar na main antes dessas verificações.
