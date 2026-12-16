# Auditoria 360° — módulos auxiliares fixados
O script `auditoria/mesa_mascaras_3d_auxiliares360.py` usa seis snapshots públicos dos repositórios do mesmo proprietário, com hashes Git conferidos antes da execução. A origem, módulo e hash constam no próprio script e no relatório. As cópias servem exclusivamente para reprodução de ensaios, não substituem a instalação dos programas auxiliares nem alteram seus repositórios originais.

## Reproduzir
Em checkout da branch, executar com Node 22 e Python 3.11:
```sh
python -m pip install numpy==2.2.6 opencv-python-headless==4.12.0.88
python auditoria/mesa_mascaras_3d_auxiliares360.py
```
Saídas: relatório JSON e uma prancha de 12 vistas por modelo em `evidencias-ci/auxiliares360/`. O GitHub Actions publica o artefato independente do teste Chromium.

## Critérios e limitações
- CIS: conservar pixels protegidos e testar correção de defeito conhecido em fundo homogêneo; não constitui detecção automática de defeito anatômico.
- OTA: avaliar confiabilidade de mapas de profundidade sintéticos fornecidos pelo render; não executa inferência monocular.
- VOTRA: verificar quantidade de amostras métricas e distribuição de distâncias, sem câmera física.
- MRC: comparar perfis recorrentes de vistas e experimentar o núcleo neural `fresh/update` em objetivo isolado, com 30 épocas e grupos inteiros reservados para teste (variações recuperadas de porco agrupadas). A métrica é fração utilizável de profundidade, não acerto anatômico.
- Não promover estado experimental se MSE no conjunto reservado não superar a média do treinamento. Mesmo com ganho, o estado precisa de validação independente em fotografias reais antes de produção.
- Não escrever resultados nos repositórios auxiliares até confirmação dos logs e métricas. HIP continua não identificado; não confundir com RIP.
