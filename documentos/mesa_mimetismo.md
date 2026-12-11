# Origami Studio — Mesa de Mimetismo V06
Idealização e desenvolvimento: Douglas Corrêa Cavasso, com apoio de IA.

## Uso (PT-BR)
Abra [a mesa](../mesa_mimetismo/index.html) no navegador. A página é autônoma, sem instalação de runtime. Antes da troca da V05, exporte o backup com histórico; endereços diferentes podem ter armazenamento separado. As duas mesas, as 45 referências, o histórico, a seleção e o zoom anteriores foram preservados.

- **Olhos/boca**: selecione nós do contorno e clique no interior. As faces internas são removidas da superfície e dos formatos de saída.
- **Reconstruir frente**: informe a rotação e inclinação aproximadas da fotografia. O cálculo inverte uma projeção ortográfica usando o Z editável. Em seguida, marque um eixo por dois cliques e escolha qual lado preservará. O espelho corta as arestas que cruzam o eixo e replica o lado escolhido.
- **Giroscópio**: porta SVG do giroscópio original das dobras, com paleta e rótulos do projeto, 26 direções e arraste contínuo. Não usa o renderer THREE original.
- **Mover 3D**: arraste nós na vista frontal ou diagonal. Puxar modifica Z. Dividir face: dois nós não adjacentes. Unir faces: dois nós da aresta comum, somente se coplanares. Planificar seleção: ajuste Z por mínimos quadrados. Revisar: diagnóstico de degeneração e incidência de arestas.
- **Conector +/−**: clique numa borda externa livre. O motor cria um pequeno anel de base de aproximadamente 12 mm (se a aresta for longa) e furo octogonal de 5 mm entre vértices. O anel entra no OBJ/STL; o papel recebe peça única, com furo de recorte e código de união. Aberturas e conectores fazem parte do JSON.
- **Ctrl+Z / Ctrl+Y**: histórico preservado. Use JSON/backup externo.

## Status
Protótipo de avaliação, não entrega final homologada. 45/45 referências geraram superfícies e planificação; não representa aprovação visual nem garante que todas as peças caibam em A4. Chromium Linux com armazenamento simulado, porque navegação HTTP estava bloqueada. Windows nativo, IndexedDB real, fabricação, resistência do conector e colisões 3D globais não homologados. O ajuste frontal depende dos ângulos e da estimativa de profundidade; não reconstrói com exatidão informação oclusa. O conector é limitado a bordas externas livres. Interface PT-BR; tradução integral ainda não realizada.

## English
Open the [editing desk](../mesa_mimetismo/index.html) in a modern browser. Export a backup before switching versions. V06 adds editable apertures, arbitrary-axis mirroring, approximate frontal reprojection, a floating draggable orientation cube, node/face editing, planar fitting, topology diagnosis and perforated edge-mounted tie connectors in paper and 3D export. This is an evaluation prototype, not a fully certified release. The interface is currently Portuguese-only.
