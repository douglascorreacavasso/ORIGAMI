# Mesa de Pop-up V1 — correções candidatas

A atualização direta do index (8,65 MB) falhou com erro de transporte HTTP/2. Os patches têm verificação da base original e são idempotentes. Execute na raiz de uma cópia desta branch, com Node.js:

```sh
node scripts/aplicar_mesa_popup_v1_recortes.cjs
node scripts/aplicar_mesa_popup_v1_coincidencias.cjs
node testes/mesa_popup_v1_recortes.cjs
node testes/mesa_popup_v1_mecanismos.cjs
```

Não mesclar/publicar como versão homologada sem executar os scripts, verificar o diff do index, executar os testes e validar a interface em navegador e os auxiliares reais. Os testes não demonstram a ausência geral de atravessamentos. Dados em `auditoria/mesa_popup_v1_20261215.json` são evidências experimentais, não treinamento de redes neurais. Os contornos dos furos e as exportações não foram corrigidos nesta rodada. A base permanece intacta.
