# Física V1 — R5 (15/12/2026)

## Contato distribuído e pressão
`js/fisica_contato_v1.js` recebe velocidades 3D e massas positivas por nó, contatos prescritos com até três pesos baricêntricos por lado, normal orientada de B para A, área de contato fornecida, coeficiente de Coulomb e duração do passo. A projeção iterativa de impulsos resolve a velocidade relativa normal não negativa e limita a tangencial ao cone de atrito. Rejeita o estado candidato se o resíduo exceder a tolerância, houver energia cinética crescente ou resultado não finito. Não altera as velocidades de entrada. Pressão média é impulso normal / (dt × área); não é pressão de pico nem medida real, e áreas sobrepostas ou contatos redundantes podem comprometer a interpretação da distribuição. A triagem de esmagamento compara com limite informado ou declara desconhecido.

A aplicação dos impulsos é distribuída pelos pesos de cada lado e massas nodais livres. Não é descoberta automática de contato, solver completo de casca, correção posicional, CCD, suporte fixo, deformação permanente, nem garantia de não interpenetração ao integrar posições. Antes de conectar ao motor de dobradura, construir os contatos com geometria/áreas consistentes e aplicar os portões geométricos V08/V09.

## Calibração ambiental e compressão transversal
`js/fisica_calibracao_v1.js` interpola propriedades positivas fornecidas em uma grade retangular de umidade relativa (0–100%) e temperatura em °C, incluindo espessura, módulos MD/CD, cisalhamento e limite de compressão. Não extrapola. Também interpola curva monotônica de carregamento pressão × deformação compressiva transversal e calcula espessura residual sob carga. Não calcula recuperação, dano permanente, histerese, fluência, área variável nem mudança automática de malha. Não há perfis laboratoriais reais fornecidos nesta rodada.

## Interface
A bancada independente `fisica_laboratorio.html` passou de cinco a sete operações, com contato/pressão e compressão transversal. A calibração ambiental é uma API, ainda sem formulário próprio. Os exemplos continuam hipotéticos. O controlador foi testado com DOM simulado, não em navegador real, e não está incorporado ao instalador.

## Evidências executadas
- Contato: 6.004 verificações aprovadas; 1.500 pares de massas com referência analítica, conservação de momento linear, limite de atrito, energia e pressão; contatos acoplados, pesos distribuídos, separação sem atração e rejeição de não convergência.
- Calibração: 4.003 verificações aprovadas; 2.000 interpolações ambientais, 2.000 carregamentos de compressão, fora da faixa e grade inválida.
- Laboratório: 35 verificações aprovadas, incluindo as 25 anteriores.
Total desta rodada nas três baterias: 10.042 verificações, zero falhas. As 10 demais baterias da R4 não foram reexecutadas nesta R5; 75.623 é o total histórico R4, não resultado desta rodada.

```sh
node tests/fisica_v1_contato.test.cjs
node tests/fisica_v1_calibracao.test.cjs
node tests/fisica_v1_laboratorio.test.cjs
```

## Auxiliares
Reencontrado MRC no caminho programa/motores/MCR_V4/metodos_universais.py. Rotinas CIS/MRC/OTA/VOTRA transcritas das fontes recuperadas e executadas isoladamente em Python local com dados sintéticos. CIS: IoU 1 → 0,5 na redução artificial de altura. MRC: 300 pontos constantes sem mudança; mudança plantada identificada no índice 150. OTA: 360 pixels discordantes. VOTRA: 360 medidas válidas no controle e zero após filtro da falha. Registro nos quatro PRs auxiliares e em auditoria/fisica_v1_r5_auxiliares.json. Não houve treinamento de pesos nem execução de aplicativos completos; HIP não confirmado.

## Referências conceituais
- https://www.mmi.rwth-aachen.de/ba-ma-arbeiten/enhanced-sequential-impulse-projected-gauss-seidel-solver-for-real-time-multibody-dynamics-simulation/
- https://link.springer.com/article/10.1007/s10570-023-05168-x
- https://onlinelibrary.wiley.com/doi/10.1002/pts.2554

## Pendências de homologação
Contato automático e integração com simulador/instalador, esmagamento irreversível, ruptura e propagação, dados laboratoriais reais, execução Python NERAEL, regressão integral de catálogo, inspeção visual real, treinamento efetivo de redes, HIP. Preservar main e manter PR draft. Não declarar Física concluída.
