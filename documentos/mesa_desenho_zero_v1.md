# Mesa de Desenho do Zero V1 — desenvolvimento experimental

## Alterações
- O botão Desenho do zero abre um projeto vazio; a base humanoide anterior permanece disponível em botão próprio. Nenhuma referência incorporada foi removida.
- Retângulo, triângulo, elipse de 32 segmentos e polígono regular de 3–64 lados; inserção central com seleção para movimentação. As dimensões são unidades de desenho, não milímetros.
- Seleção de todos/limpeza, prévia de preenchimento das faces fechadas e auditoria de segmentos duplicados, nulos, nós isolados e pontas abertas.
- Validação estrutural de desenhos importados e dos estados de histórico em checkpoints no modo draw. A operação de inserção é rejeitada antes de alterar o grafo quando ultrapassa limites.
- Lápis, caneta, borracha, inserção, união, espelhamento, volume e exportadores preexistentes continuam no motor V06. Não foram reimplementados; interação, persistência e exportadores ainda exigem regressão real em navegador.

## Reproduzir
Na raiz do clone desta branch, com Node.js: `node testes/mesa_desenho_zero_v1.cjs`.
A bateria extrai e executa funções puras do próprio HTML: 373 verificações, 373 passaram, sem falhas observadas. Veja `auditoria/mesa_desenho_zero_v1.json`.
A grade 12×12 produziu 144 faces e 288 triângulos. O teste de capacidade atingiu 2.200 segmentos e rejeitou a inserção adicional sem alterar a entrada. O roundtrip JSON testa dados geométricos sintéticos, não a gravação real do aplicativo.

## Limitações e dependências
CIS, MRC, OTA e VOTRA foram localizados e sua documentação consultada. OCROTA foi localizado; HIP não foi identificado com segurança. O ambiente não conseguiu clonar o repositório por DNS; o acesso ao código e a publicação foram feitos pelo conector GitHub. Os motores auxiliares não foram executados; nenhuma inferência, retreinamento ou atualização de pesos foi comprovada. As amostras sintéticas registradas são evidências de teste, não resultados de aprendizado. Não foram alterados os repositórios auxiliares.
Não houve execução DOM/navegador, screenshots, teste de dispositivos, recuperação IndexedDB real, homologação PDF/OBJ/STL, colisões 3D globais, ensaio físico ou reconstrução fotográfica. A malha pode ser plana até a edição de relevo; não é um sólido fisicamente homologado.
A publicação é isolada em branch/PR de revisão, sem merge na main nem atualização do pacote desktop. A homologação visual e as integrações obrigatórias são critérios pendentes antes de liberar a versão.
