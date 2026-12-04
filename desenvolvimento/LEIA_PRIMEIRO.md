# Desenvolvimento do Origami Studio

Esta pasta contém as fontes separadas usadas para revisar e corrigir os motores de dobra sem editar diretamente o site empacotado.

- `js/`: motor, receitas, mapa oficial dos 21 passos e auditores;
- `motores/barco_mecanismo/`: mecanismo rígido dos passos 20 e 21 e experimentos documentados;
- `tests/`: testes estruturais e gerador de feedback passo a passo.

Gerar a auditoria completa do barco:

```text
node desenvolvimento/tests/gerar_feedback_barco_completo.js
```

Saída: `desenvolvimento/tests/saida/barco_21_passos/feedback_barco_21_passos.html`.

O relatório separa duas verificações que não devem ser confundidas:

- **contrato geométrico**: área preservada, movimento esperado, repetibilidade e números finitos;
- **malha física**: papel sem esticar mais de 8%, sem separar o mesmo ponto mais de 3 mm e sem faces atravessando outras faces.

Em 03/12/2026, as 21 imagens foram geradas. O contrato aprovou 19 etapas, mas a auditoria física aprovou somente a etapa 1. As demais continuam marcadas para correção; o site não as apresenta como concluídas.
