# Histórico de versões

## 2026-12-06 — tela de Dobras nova, idioma pelo fuso e aulas

### Melhorias
- **Aba Dobras redesenhada:** o 3D fica sozinho na tela e o passo a passo virou uma lista única (número, desenho do passo, título e medidas). Os botões de Animar ficam no alto da lista, porque a sequência e a animação eram a mesma coisa repetida.
- **"Dobrar você mesmo" virou uma aba própria:** o estúdio 2D sai da tela do 3D e abre quando você escolhe essa aba.
- **Cores do papel em bolinhas** ao lado do nome do modelo; tipos de linha num canto pequeno no alto.
- **Detalhes e Arquivos recolhidos:** Medidas, Estatísticas, Camadas neste passo e Papel abrem num balão e fecham ao clicar fora (ou com Esc). Salvar projeto, baixar arquivo e o livro ficam no botão ⬇ Arquivos.
- **Varredura de repetições no site inteiro:** saíram textos e números repetidos nos cartões dos passos, na sequência das máscaras, no modular (nível, tempo e total) e as informações do projeto que cortavam as abas do topo. A busca ficou estreita e cresce ao clicar.
- **Saíram os botões do topo** "mãos", "moldar" e "21 dobras auditadas". Os relatórios continuam na pasta `feedback/`.
- **Idioma pelo fuso horário:** quem abre do Brasil vê português; de outro país, inglês. O endereço com `?idioma=en` ou `?idioma=pt` manda.
- **Conserto:** o site em inglês travava (o tradutor regravava o mesmo texto sem parar). Corrigido.
- **Aula de português para quem fala inglês** (🎓 Learn Portuguese): 12 frases, gírias da Bahia, do Nordeste, de Minas e do Sul, nomes da pipa, quiz de 10 perguntas e voz.
- **Modo aula pulsante:** o botão 🎓 pulsa até o primeiro uso; ⏩ pula 3 passos; PageDown e PageUp avançam e voltam.
- **Folha para recortar e colar:** legenda com desenhos, 5 passos e o molde, pronta para imprimir.
- **Botão 🗣 Inglês** no modo aula (antes era só um ícone).
- Tour de balões e manual atualizados com a tela nova.

## 2026-12-02 — primeira publicação pública consolidada

- site estático preparado para GitHub Pages;
- botão de download da versão local para Windows, Linux e macOS;
- simulação e rastreamento estrutural da malha 3D;
- ferramentas de dobra com mãos, dedo, giroscópio e vistas 360°;
- exportação de vincos em SVG, DXF e FOLD;
- axiomas de Huzita–Justin e geração de manuais;
- modo de aula, voz, vocabulário e quiz;
- documentação padrão de publicação, contribuição, segurança e créditos.

### Limitações conhecidas

- algumas formas 3D finais ainda usam aproximações e podem apresentar interseções ou deformações;
- o Tsuru ainda precisa de refinamento no posicionamento interno do pescoço e na abertura das asas;
- a primeira execução de certos cálculos no site pode baixar o ambiente Pyodide;
- no celular é exibida uma página de orientação; a experiência completa é destinada a tablet e computador.
