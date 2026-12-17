# 10 — ORIGAMI Studio | Dossiê de finalização — 17/12/2026

**Autor:** Douglas Corrêa Cavasso. **Estado:** versão pública experimental; projeto em finalização, não homologado. [Site](https://douglascorreacavasso.github.io/ORIGAMI/) · [Código](https://github.com/douglascorreacavasso/ORIGAMI) · [Base documental](https://github.com/douglascorreacavasso/DOCUMENTA-O-BASE).
Snapshot auditado: [b24e132](https://github.com/douglascorreacavasso/ORIGAMI/commit/b24e132cf9639ba1ab130948cd1bbcdd596c6aa6). Este adendo preserva o Word histórico e as revisões anteriores; não os substitui.

## 1. Objetivo e público
Ambiente de origami e papercraft para criação, simulação, ensino e fabricação de modelos em papel. Unificar receitas, edição 2D/3D, física, máscaras, reconstrução por referência, pop-ups, modelos modulares, voo e aula. Público: docentes, estudantes e criadores. Preservar identidade visual e ferramentas aprovadas; não expandir o escopo durante a finalização.

## 2. Arquitetura observada
- Interface web autônoma: index.html, simulador.html, mesa_mascaras.html, mesa_mimetismo/; scripts incorporados e externos, Three.js; versão computador ZIP com servidor Python e banco persistente.
- Geometria: js/dobra_motor.js, receitas_basicas.js, origami_v02.js, geo_calculos.js; folha_v08/v09 e demais módulos de folha; barco_folha_v18, barco_camadas_v19 e candidatos históricos.
- Máscaras: js/mascaras.js, mascaras_enciclopedia.js, mascaras_superficie_v14.js, mascaras_contato_v1.js; dados/mascaras_fixadas_v15.js e dados/mascaras_enciclopedia.json. Mesas de papel, encaixe e montagem V15–V18; branch V19 e Mesa 3D.
- Pop-up: js/popup180.js. Imagem: visao_origami.js, visao_trabalhador.js. Oficina: js/oficina.js. Física Python: nerael_origami_v04.py; branch Física R16 experimental. Ativos FOLD e catálogo empacotados.
- Persistência: navegador e banco local; exportação de arquivos conforme funcionalidade. Não presumir paridade entre website e ZIP.
- Sincronização principal: scripts/sincronizar_inline.cjs atualiza apenas origami_v02.js e mascaras_superficie_v14.js; workflow não cobre as demais integrações.

## 3. Inventário funcional e pendências
| Área | Evidência / pendência |
|---|---|
| Catálogo | PR 3, busca e integridade; homologar acervo |
| Dobras | barco 20–21; triagem de outros modelos |
| Dobrar Você Mesmo | PR 2; validação e histórico |
| Simulador 3D | PR 4; WebGL e colisões |
| Livro 180° e Pop-up | PRs 5,7; nove avisos prévios, revisar mecanismos |
| Imagem | PR 6; baixo contraste, OCR e perspectiva |
| Mesa de Mimetismo | PR 8; importação, referências e revisão visual |
| Física | PR 9; autocontato, atrito, casca contínua |
| Mesa de Máscaras | PR 10; superfície, continuidade, impressão |
| Laboratório de Mimetismo | PR 11; homologação |
| Manuais | PR 12; impressão e exportação |
| Modo Aula | PR 13; idioma, voz, PDF |
| Projetos e Banco de Dados | PR 14; recuperação real |
| Mesa Modular | PR 15; sequência de encaixe |
| Mesa de Dobraduras | PR 16; vincos e manipulação |
| Origami Modular | PR 17; 14 modelos com arestas desiguais >1% |
| Mesa Pop-up | PR 18; recortes e coincidências |
| Mesa de Máscaras 3D | PR 19; anatomia, contato, montagem |
| Mimetismo Fotográfico | PR 20; referências reais calibradas |
| Voo | PR 21; integração e regressão |
| Estúdio Livre | PRs 22 e 24; reconciliar candidatos |
| Desenho do Zero | PR 23; edição, persistência |
| Camadas | PR 1; candidato V25 ainda experimental |
| Distribuição | site atualizado em 16/12, ZIP alterado em 10/12; sem release oficial observado |

Todas as 24 PRs estavam em rascunho no snapshot; melhorias isoladas não equivalem a defeitos reproduzidos na versão publicada. Não integrar indiscriminadamente. [PRs](https://github.com/douglascorreacavasso/ORIGAMI/pulls).

## 4. Dobras e física: prioridade P0
Contrato histórico do barco: 19/21 etapas aprovadas geometricamente; 20 e 21 reprovadas. Passo 19 precisa de estado inicial materialmente válido. V19: 55 vértices, 88 triângulos, 812 pares sobrepostos em projeção, 3.080 restrições; 881 violadas no candidato de levantamento; 0/11 estados passaram contato positivo. Certificado restrito ao problema linear de projeção fixa, não prova impossibilidade da dobradura física. Relatórios históricos mencionam salto de forro 105,1 mm e fundo 74% obstruído. Não promover teletransporte, deslocamento visual ou troca de malha.
Física R13: passos 7/8, 215 cruzamentos amostrados reduzidos a zero, porém continuidade piorou; candidato rejeitado. R16: 828 verificações de contato com plano fixo sem atrito aprovadas; não demonstra autocontato. Próximos incrementos: identidade UV e topologia, raio finito dos vincos, flexão, deslizamento e contato unilateral entre superfícies, trajetória adaptativa, reversão de candidato inválido. Validar abertura do fundo e 360°, sem cortes, estiramento indevido ou interpenetração.
Triagem de 15/12: 53 receitas, 387 passos, 1.935 quadros, 33 sinais em 9 modelos; verificar Sonobe 7; chapéu 5/6/9/10; torre 11; caixa 10; tigela 11; balão 21; barco 7/8/11/12/20; come-come 14; tsuru 15/18. Receita embutida de 20 passos não comprova roteiro de 21. Sinal não é falha visual confirmada.

## 5. Máscaras: prioridade P0
Preservar 36 históricas e aprovadas; dois reparos candidatos (caveira e porco infantil recuperado) não substituíram originais. Enciclopédia: 240 famílias x 5 = 1.200; regressão preservou todas as geometrias e 2.214.670 faces. Triagem de contatos: 167 sem proximidade detectada, 327 para revisão, 706 inconclusivas; 7.943.231 pares examinados. Contato pode ser intencional; ausência de sinal não certifica montagem.
PR 19 rodada 17: 259 testes e 4.950 ensaios acumulados relatados; recuperação R15 elevou elegibilidade topológica de 6 para 9/36, contatos superficiais 1.164→694 e volumétricos 1.086→638. Ajuste de profundidade R17 aceitou 33/36 candidatos com alvos sintéticos, não fotos reais. Critérios: profundidade para cabeça, focinho único e fechado, olhos e orelhas proporcionais, simetria, continuidade, costuras, aberturas, espessura e montagem sem atravessar; escala e abas A4/A3/Carta, verificação física. Preservar porco e neve aprovados; comparar todas as candidatas antes/depois e vistas 360°.
Retomar fila de 706 inconclusivas; usar auditor incremental com checkpoint, geometria e versões fixadas, não alterar originais. Após completar, classificar contatos por intenção de montagem, revisar anomalias internas e promover somente candidatas homologadas.

## 6. Integração e qualidade
25 branches e 24 PRs abertas; 851 entradas no snapshot. Divergência observada: Mesa V19 +7/-44, Mesa 3D +160/-38, Física +237/-44. Consolidar em branch isolada com SHA de base, revisar sobreposição por arquivo, portar patches pequenos, reconciliar PRs concorrentes e sincronizar todos os blocos pertinentes. Não alterar main funcional antes de regressão integral.
Ordem: (1) baseline e backup; (2) física/camadas; (3) barco; (4) outras dobras sinalizadas; (5) máscaras V19/3D; (6) acervo histórico e enciclopédia; (7) mimetismo; (8) pop-up, modular, simulador e voo; (9) editores; (10) dados, manuais e aula; (11) regressão, capturas reais, distribuição e aceite.
Auxiliares CIS, MRC, OTA e VOTRA: evidências de rotinas executadas em escopos limitados; MRC treinado em objetivo isolado com desempenho inferior ao controle, pesos não promovidos. OCROTA e HIP: integração integral não comprovada, HIP sem repositório identificado. Registrar entradas, saídas, versões, métricas e comparação independente; não alegar treinamento a partir de testes sintéticos.
Aplicar PTSA e protocolo universal: preservação, rastreabilidade, logs, rollback, testes limpos, evidências antes/depois. Testes geométricos, de trajetória, interface real, persistência, importação/exportação, impressão, instalação limpa; regressão de todos os modelos aprovados. Não confundir número de testes com percentual de conclusão.

## 7. Operação e distribuição
Site: abrir no navegador de computador. Modo aula: instruções PT/EN, voz, vocabulário, quiz e fichas. Celular: aviso de não suporte declarado no README; não transformar em defeito sem mudança de requisito. Local: ZIP existente, BAT no Windows, shell em Linux/macOS e Python 3 conforme README. Após consolidação, reconstruir ZIP, avaliar instalador único MSI/EXE Windows, preservar dados em atualização, publicar release com hashes e rollback, documentação e capturas reais. Não declarar instalador entregue antes de gerar e testar. Identidade visual e ícone já existentes devem ser mantidos.

## 8. Fluxo de uso e fechamento
Entrada (receita, folha ou foto) → edição/geração → malha material → simulação/auditoria → revisão de contatos e continuidade → comparação visual → planificação/exportação → montagem ou aula → persistência.
Fechamento técnico: baseline → dois núcleos P0 (barco e máscaras) → integração controlada → regressão → homologação visual/física → distribuição web/local.
Aceite final: barco 21/21 com continuidade e trajetória demonstradas; máscaras históricas aprovadas preservadas e bloqueios justificados; fila da enciclopédia resolvida ou explicitamente delimitada; PRs reconciliadas; testes atuais verdes; revisão do usuário; pacote atualizado. Não publicar como final enquanto houver bloqueios críticos.

## 9. Evidências e limites
[Relatório V19](https://github.com/douglascorreacavasso/ORIGAMI/blob/b24e132cf9639ba1ab130948cd1bbcdd596c6aa6/auditoria/RELATORIO_V19.md) · [Dobras V1](https://github.com/douglascorreacavasso/ORIGAMI/blob/b24e132cf9639ba1ab130948cd1bbcdd596c6aa6/documentos/DOBRAS_V1_2026-12-15.md) · [Triagem máscaras](https://github.com/douglascorreacavasso/ORIGAMI/blob/b24e132cf9639ba1ab130948cd1bbcdd596c6aa6/auditoria/enciclopedia_contatos_consolidado_20261216.json) · [PR 19](https://github.com/douglascorreacavasso/ORIGAMI/pull/19) · [PR 9](https://github.com/douglascorreacavasso/ORIGAMI/pull/9).
A rodada R01 local teve reexecução de 615 verificações sintéticas do auditor incremental, teste CLI de retomada/trava/checksum e seis asserções de mapa Git sintético; não executou o acervo real. Não houve homologação física, execução completa do programa, nova captura de tela ou comprovação de instalação. Este documento é um dossiê técnico de continuidade, não certificado de conclusão.
