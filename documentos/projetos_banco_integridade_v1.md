# Projetos e Banco de Dados V1 — homologação parcial

## Achados no código anterior
- O POST de /api/banco atualizava ultimo antes de receber confirmação. Falhas silenciosas podiam impedir novas tentativas.
- O carregamento inicial sobrescrevia dados locais diferentes com os do disco.
- A importação escrevia chave a chave sem validar o conjunto nem reverter alterações anteriores em caso de quota.
- O unload enviava beacon sem confirmação; não é garantia de durabilidade.
- A Mesa de Mimetismo possui checkpoints próprios e IndexedDB, fora desta migração.

## Entrega
js/banco_integridade.js: validação e serialização estável, conflitos, reversão de importação e fila serial de confirmação. js/banco_local_v1.js: integração proposta, mantém contrato bancoLocal e /api/banco, suspende gravação diante de divergência inicial, permite exportar a cópia de disco, oferece backup antes de importação conflitante, exige confirmação positiva do servidor e repete falhas. Não elimina registros por suposta duplicidade. Não trata o checkpoint como backup comprovado antes de o usuário efetivamente guardar o arquivo.

## Reproduzir
- node tests/test_banco_integridade_v1.cjs
- node scripts/integrar_banco_v1.cjs --check
- node scripts/integrar_banco_v1.cjs (somente em checkout controlado; revisar diff).
O index de ~8,65 milhões de caracteres não pôde ser atualizado pelo conector (erro HTTP/2). O script de integração foi testado sobre o texto real do index em memória, com verificação de idempotência e recusa do bloco desconhecido. O index remoto continua inalterado.

## Evidência e limites
18 asserções aprovadas; 10.000 roundtrips sintéticos incluindo coordenadas e faces, sem renderização; storage e transporte simulados. Não houve teste de navegador real, quota real, interrupção de processo, durabilidade do disco, CAS entre processos ou plataformas. A fila serializa somente dentro da instância; não resolve disputas de diferentes clientes. A API real precisa confirmar formato ok:true e semântica de exclusão/atualização antes da integração. O ZIP desktop não foi reconstruído.

CIS, MRC, OTA e VOTRA foram localizados e seus READMEs examinados; CIS INTERFACE.md consultado. OCROTA localizado. HIP não identificado inequivocamente. Motores externos não executados; sem treinamento neural, sem publicação de pesos e sem validação visual. As amostras sintéticas do teste são candidatas para experiências futuras, não evidências de treinamento. Para homologação: executar CIS em imagens autorizadas, MRC em duplicidades/corrupção, HIP em persistência, OTA/OCROTA + VOTRA em renderizações antes/depois com parâmetros idênticos; executar recuperação, concorrência com revisão otimista, falha de energia e compatibilidade em ambientes reais. Não enviar bancos, imagens privadas, tokens ou credenciais ao GitHub.

Branch isolada, sem merge em main. Não distribuir como atualização homologada.
