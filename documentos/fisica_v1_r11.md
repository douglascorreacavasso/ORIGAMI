# ORIGAMI Física V1 — R11 (16/12/2026)

## Correção reproduzida de deriva numérica
A amostra R10 de uma folha em translação sob gravidade, passo 0,02 s, foi reexecutada com o código anterior e o candidato. A maior velocidade artificial no plano caiu de 0,00016048031784644617 m/s para zero. O defeito energético caiu de aproximadamente 3,00947e-12 J para -6,26804e-20 J. A correção em fisica_membrana_v1.js neutraliza componentes do tensor de Green inferiores ou iguais a oito epsilons de máquina (cerca de 1,78e-15), não deformações físicas acima desse limiar. O teste de regressão em 100 passos de 0,02 s confirma movimento rígido balístico sem deriva e sem alteração das coordenadas no plano. Não é certificação de estabilidade explícita para malhas deformadas.

## Integração implícita
fisica_implicita_v1.js usa Euler para trás, potencial incremental, Newton por diferenças finitas, Cholesky com regularização e busca de passo; resolve uma folha de até 48 graus de liberdade livres, com apoios estacionários, gravidade e cargas constantes. Verifica resíduo das forças e deslocamento representável, rejeita aumento de energia não explicado por trabalho externo e aplica auditoria contínua V09 à trajetória proposta. Em caso de rejeição conserva o estado original. Amortecimento numérico inerente ao Euler para trás; não é integrador de alta ordem, não tem resposta implícita a contatos persistentes, não é escalável a malhas grandes.
100 passos sucessivos de casca com apoio (0,001 s cada), resíduo máximo 3,8911e-8 N; passo de 0,02 s convergiu em 15 iterações no cenário testado. Casos balísticos comparados com a referência do próprio método, não com trajetória exata em tempo contínuo.

## Flexão conforme as fibras
fisica_casca_v1.js aceita bendingModel='orthotropic' e orientação global ou por face. Calcula a rigidez direcional para curvatura cilíndrica perpendicular à aresta a partir de D11, D12, D22 e D66; usa média harmônica ponderada pela altura dos dois triângulos. O modo escalar anterior permanece como padrão. Trata-se de aproximação discreta por aresta, não uma casca ortotrópica plenamente calibrada. Os 500 casos sintéticos verificam energia, direção, periodicidade, limite isotrópico e orientação diferente por face.

## Bancada
19 operações, incluindo flexão direcional e integração implícita. Ajuste preventivo de largura para viewport móvel. A interface continua independente do simulador distribuído. O teste real de Chromium foi criado, incluindo desktop, mobile, ausência de erro JS e rejeição de JSON inválido. Chromium executado de fato em Windows: 19 operações, zero erros JS, teste de largura mobile aprovado e duas capturas geradas no CI. Capturas disponíveis no artefato 17051253554; ainda não inspecionadas visualmente de forma manual.

## Verificações
14.860 verificações V8 em sete baterias numéricas selecionadas, incluindo 4.902 membrana, 3.500 casca, 2.500 flexão ortotrópica, 1.504 casca dinâmica, 1.252 relaxamento, 802 integração implícita e 400 deriva. Zero falhas nessas baterias. Os 100 passos rígidos e os 100 passos de casca são cenários distintos.
CI Windows criado (.github/workflows/fisica-v1.yml), com Node, baseline main, NERAEL Python e Chromium. Primeira execução 49912147588: 132.293 verificações em 26 baterias JS passaram, inclusive controlador de 19 operações (107 verificações); etapa posterior de catálogo falhou por ausência de js/regras_cola.js, preexistente também em main. O carregamento Node foi ajustado para tratar essa dependência opcional da mesma forma que o navegador, com aviso explícito; não inventa regras de cola. Reexecutado o ensaio de sete receitas/225 quadros em V8: quatro atravessamentos antigos preservados no gabarito, dois no passo 7 e dois no passo 8 do barquinho, todos em u=0,5. Não confundir regressão igual ao baseline com ausência de atravessamentos.
Após correção, os runs 49912642310 e 49912699260 concluíram com sucesso. No segundo (commit 12c061980a6b0f0b299170b1f28c650bcea75c8e), 132.293 verificações JS em 26 baterias, seis testes Python do NERAEL e as 19 operações no Chromium passaram. Catálogo: regressão de 225 quadros e quatro atravessamentos conhecidos, não aprovação física. Artefato de evidência com três arquivos: https://github.com/douglascorreacavasso/ORIGAMI/actions/runs/49912699260/artifacts/17051253554. A conexão Git local continua impedida por DNS, mas o CI Windows supriu a execução das seis provas Python selecionadas. Não equivale a cobertura integral de todos os caminhos NERAEL. Relatório auditoria/fisica_v1_r11_ci.json.

## Auxiliares
Foram transcritas e realmente executadas rotinas isoladas de CIS, MRC, OTA e VOTRA em Python local, NumPy 2.3.5 e OpenCV 4.13.0, a partir dos hashes de fonte conferidos. CIS não distingue a deriva original nas caixas em escala de 500 px/m (IoU arredondado 1 nos dois casos); detecta erro artificial de 5 px (IoU 0,90909). MRC distingue mudança de velocidade artificial plantada no índice 200 de 400. OTA sinaliza 480 pixels discordantes e 176 de borda no mapa sintético; VOTRA exclui as 480 medições após filtro. Os dados foram publicados nas branches auxiliares, sem treinamento efetivo de pesos, sem execução dos aplicativos completos e sem captura real do ORIGAMI. HIP não executado: executável independente não confirmado.

## Critérios de conclusão (sem porcentagem arbitrária)
1. Estabilidade e precisão: ensaios prolongados e variados, integração implícita escalável, contato persistente e comparação com referências físicas.
2. Materiais: memória plástica dos vincos integrada à casca, propagação de fissuras, esmagamento localizado, difusão espacial, fluência irreversível, calibração experimental.
3. Integração: conexão às ferramentas reais do simulador, não apenas bancada, preservar modos inextensíveis.
4. Catálogo: eliminar atravessamentos, validar todas as receitas e fases com imagens reais e trajetórias contínuas.
5. NERAEL e interface: testes integrais Python e navegador no Windows; analisar capturas reais.
6. Auxiliares: execução dos programas completos, HIP confirmado, aprendizagem efetiva demonstrada.
7. Distribuição: reconstrução de instalador e teste limpo/atualização/rollback com Release publicada, sem substituir a versão aprovada antes da homologação.

PR #9 permanece draft; main intacta. O projeto ainda não atingiu 100% de desenvolvimento ou homologação.
