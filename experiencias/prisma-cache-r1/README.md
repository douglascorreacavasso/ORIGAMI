# ORIGAMI → PRISMA R5 — Prévia de pose aprovada (candidata)
 
 Experimento local e isolado, duas placas rígidas virtuais, não dobra física real. Não altera o motor ORIGAMI, a interface existente, os projetos Sonobe/barco/Hogwarts ou os candidatos anteriores. Não instala nenhum programa.
 
 ## Bases exatas
 
 - ORIGAMI motor original bff9fc643ca1f2e431256c5c6ad92cbb440ea898, blob e6276c9bdecbc9c7829839b8e8fbce40d381dd35, SHA256 939994d04ff94782dab20fbdbd63114b9b102795d895a0c166fabd349d0363fc. O branch candidate/fiscal-fold-audit-20261223 mantém o mesmo blob.
 - PRISMA R4 em DOCUMENTA-O-BASE commit abd72018f2af46fcfb5aec3f242987b26129d410, caminho programas/PRISMA-Render-Studio/R4/render_cache.py, SHA256 ebf5d4fcf653df5cf4aeef1c017a3a7f3502b8d0e95747995bf349cf25f70bad. R4 valida o próprio R3. Nenhuma alteração no cache R4, sua quota ou seus testes.
 
 ## O que é reutilizado
 
 make_pose.cjs usa D.papel, D.posar e D.auditarIntegridade do motor real para duas poses prescritas, ângulos 35° e 65°, folha virtual 1,05×0,75, vinco a 43%. Verifica a rotação analítica e registra um recibo JSON com origem, ângulo, SHA da geometria e contadores do motor. Uma chamada do motor por pose. Não há solver de forças, colisões físicas, espessura ou dinâmica real.
 
 origami_cache.py valida novamente em Python a geometria real do recibo: regiões UV distintas, quatro cantos, perímetro convexo, posição analítica, distância entre todos os pares, junção do vinco. Só aceita os dois casos estritos. Exige aprovação explícita do SHA do recibo de pose antes de criar uma prévia candidata. A origem registrada não equivale a uma assinatura criptográfica de um servidor: o chamador local é confiável; a verificação independente rejeita geometria alterada, inclusive quando recalculado o hash do recibo.
 
 O renderizador usa faces 3D efetivamente produzidas pelo motor, projeção ortográfica 2D, preenchimento e contorno com Pillow, uma vez para o enquadramento, e o worker/FFmpeg do PRISMA para gerar uma prévia estática MP4 H.264 320×180, 12 fps, 1 segundo, **sem áudio**. Não é reprodução integral de uma sequência animada. A prévia candidata recebe aprovação separada do SHA de saída. Reutilização verifica bytes e recibos, sem recalcular a pose nem executar encode/probe/decode. A mudança de enquadramento invalida somente o render; usar outro ângulo exige outro recibo do motor. A quota e o bloqueio de corrupção do PRISMA permanecem ativos.
 
 ## Reproduzir em cópia isolada
 
 Pré-requisitos: Node, Python, Pillow, FFmpeg/ffprobe locais (sem baixar dependências automaticamente). O Node verifica os bytes do motor em js/dobra_motor.js no checkout ORIGAMI. Defina PRISMA_R4_DIR como o diretório R4 da cópia autorizada de DOCUMENTA-O-BASE, no qual R3 está na pasta irmã original.
 
     cd experiencias/prisma-cache-r1
     export PRISMA_R4_DIR=/copia/autorizada/PRISMA-Render-Studio/R4
     python -B test_origami_cache.py
 
 Gera apenas dois recibos de pose novos e três prévias sintéticas, em contexto temporário. O arquivo de prova agregado é seguro para publicação; não publique imagens, vídeos, recibos de usuários ou projetos reais. A chamada Python é OrigamiGateway.render_or_reuse(ticket), seguida por candidate_bytes, aprovação humana do SHA por approve, e approved_bytes. O contrato exige schema origami.prisma-pose-ticket/1, identidade origami-rigid-preview-demo, solver_receipt_json, solver_receipt_sha256, approved_solver_sha256, solver_approved, view e params. Os parâmetros são restritos a 320×180, 12 fps, 1 s, CRF18–32 e vistas 25/50 de azimute, 22/35 de elevação. Os campos não aceitam comando, URL, caminho ou mídia arbitrária. As aprovações no teste são exclusivamente de fixtures sintéticas; dados reais exigem ação do titular.
 
 ## Evidência
 
 14/14 gates, CPU1, 3,193164 s. Dois resultados nativos de 35°/65°, cada um com 12 pares de pontos na auditoria, erros de posição/rigidez/vinco na ordem de 1e-16 unidades virtuais. O caso com deslocamento e SHA recalculado foi recusado pelo gate independente.
 
 Primeira prévia 35°, vista 25°: 4.623 bytes, SHA e7ce26984b2b2803cc4681d0dfdf8a3f1bf3aa79af578880ad59106359736aa0; 0,52282 s gateway, 0,51999 s render. Hit aprovado 0,002632 s, zero novas chamadas do solver, encode, probe, decode. Reinício 0,000277 s, sem render ou solver novo; consultas de versão na inicialização separadas. Vista 50° produz outro SHA sem nova chamada ao motor; pose 65° produz outro SHA com uma chamada nova ao motor (total exato 2). Corrupção recusada sem reprocessamento, autorização ausente ou hash divergente recusados.
 
 As três prévias reais foram inspecionadas localmente; nenhuma imagem ou MP4 publicado. Os tempos são desta pequena fixture, não estimativas de desempenho geral. Prova JSON e código apenas. Próximo passo: adaptar receitas reais autorizadas depois de sua homologação individual e renderizar sequências salvas, cautelando camadas, abas e geometria complexa. Não é integração ativada no aplicativo do usuário.
