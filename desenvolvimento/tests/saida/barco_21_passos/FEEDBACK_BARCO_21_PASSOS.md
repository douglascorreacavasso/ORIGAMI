# Barquinho — auditoria dos 21 passos da malha

Contrato geométrico: **19/21 aprovado(s)**. Malha física: **1/21 aprovada(s)**.

Critérios físicos: estiramento ≤ 8%, separação do mesmo ponto da malha ≤ 3 mm e nenhuma interseção entre faces.

| Passo | Tipo | Esticar | Corte | Atravessa | Contrato | Malha física |
|---:|---|---:|---:|---:|---|---|
| 1 | Dobra simples | 0% | 1.2 mm | 0 | aprovado | aprovada |
| 2 | Marcar vinco e desdobrar | 0% | 3.5 mm | 0 | aprovado | corrigir |
| 3 | Dobra simples | 0% | 3.6 mm | 0 | aprovado | corrigir |
| 4 | Dobra simples | 0% | 5.1 mm | 0 | aprovado | corrigir |
| 5 | Dobra simples | 0% | 5.5 mm | 0 | aprovado | corrigir |
| 6 | Conferência visual | 0% | 5.5 mm | 0 | aprovado | corrigir |
| 7 | Dobra simples | 0% | 7.7 mm | 0 | aprovado | corrigir |
| 8 | Dobra simples | 0% | 7.7 mm | 0 | aprovado | corrigir |
| 9 | Virar o modelo | 0% | 7.7 mm | 0 | aprovado | corrigir |
| 10 | Dobra simples | 0% | 7.9 mm | 0 | aprovado | corrigir |
| 11 | Dobra simples | 0% | 9.5 mm | 0 | aprovado | corrigir |
| 12 | Dobra simples | 0% | 10.1 mm | 0 | aprovado | corrigir |
| 13 | Conferência visual | 0% | 10.1 mm | 0 | aprovado | corrigir |
| 14 | Abrir e reencaixar painéis | 0% | 10.1 mm | 0 | aprovado | corrigir |
| 15 | Conferência visual | 0% | 8.3 mm | 0 | aprovado | corrigir |
| 16 | Dobra simples | 0% | 13.1 mm | 0 | aprovado | corrigir |
| 17 | Virar o modelo | 0% | 13.1 mm | 0 | aprovado | corrigir |
| 18 | Dobra simples | 0% | 18.1 mm | 0 | aprovado | corrigir |
| 19 | Abrir e reencaixar painéis | 0% | 22.6 mm | 0 | aprovado | corrigir |
| 20 | Mecanismo 3D | 0.1% | 12.5 mm | 0 | pendente | corrigir |
| 21 | Mecanismo 3D | 0.1% | 1 mm | 0 | pendente | corrigir |

## Pendências físicas
- **Passo 2:** mesmo ponto da malha separa 3.5 mm (limite 3 mm)
- **Passo 3:** mesmo ponto da malha separa 3.6 mm (limite 3 mm)
- **Passo 4:** mesmo ponto da malha separa 5.1 mm (limite 3 mm)
- **Passo 5:** mesmo ponto da malha separa 5.5 mm (limite 3 mm)
- **Passo 6:** mesmo ponto da malha separa 5.5 mm (limite 3 mm)
- **Passo 7:** mesmo ponto da malha separa 7.7 mm (limite 3 mm)
- **Passo 8:** mesmo ponto da malha separa 7.7 mm (limite 3 mm)
- **Passo 9:** mesmo ponto da malha separa 7.7 mm (limite 3 mm)
- **Passo 10:** mesmo ponto da malha separa 7.9 mm (limite 3 mm)
- **Passo 11:** mesmo ponto da malha separa 9.5 mm (limite 3 mm)
- **Passo 12:** mesmo ponto da malha separa 10.1 mm (limite 3 mm)
- **Passo 13:** mesmo ponto da malha separa 10.1 mm (limite 3 mm)
- **Passo 14:** mesmo ponto da malha separa 10.1 mm (limite 3 mm)
- **Passo 15:** mesmo ponto da malha separa 8.3 mm (limite 3 mm)
- **Passo 16:** mesmo ponto da malha separa 13.1 mm (limite 3 mm)
- **Passo 17:** mesmo ponto da malha separa 13.1 mm (limite 3 mm)
- **Passo 18:** mesmo ponto da malha separa 18.1 mm (limite 3 mm)
- **Passo 19:** mesmo ponto da malha separa 22.6 mm (limite 3 mm)
- **Passo 20:** mesmo ponto da malha separa 12.5 mm (limite 3 mm); Forro salta 105,1 mm: placas rígidas não têm caminho simétrico sem atravessar; precisa curvatura real das abas.
- **Passo 21:** Fundo termina 74% tampado na medida atual; depende da correção física iniciada no passo 20.