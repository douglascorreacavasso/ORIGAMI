# Estado do projeto

Atualizado em 11/12/2026.

## Integração seletiva do E (11/12)

- O motor aprovado do Git foi preservado.
- A versão do E acrescentou desenhos impressos sobre peças e páginas de pop-up, com geração repetível por semente.
- A integração está coberta por `auditoria/integracao_enfeites_e.cjs` e pela bateria de 1.000.020 ataques sem falhas.

## Novo nesta versão (06/12, noite)

- enciclopédia de máscaras: 240 famílias × 5 variações no catálogo, com busca, variações V1 a V5 e receita;
- todas as máscaras com olhos quadrados ou retangulares; porco refeito (gordo, magro, focinho longo, olhos finos, infantil plana);
- molde com abas de cola numeradas e marca de onde colar, folha A4 ou A3, animação ▶ Montar;
- pop-up: botão grande "📖 Como montar" com livro (peças, medidas, cortes, vincos, ângulos, cola e fita);
- botão "🎬 Baixar vídeo da animação completa" (catálogo, passo a passo, pop-up); a gravação não conta tempo na pausa;
- barquinho, passos 20 e 21: fim das manchas vermelho e branco; número de camadas agora é a grossura real do papel.

## Novo antes, no mesmo dia (06/12)

- aba Dobras redesenhada: o 3D fica sozinho; passo a passo e animação viraram uma lista só, com Animar no alto;
- "Dobrar você mesmo" (estúdio 2D) em aba própria;
- cores do papel em bolinhas; Detalhes (medidas, estatísticas, camadas, papel) e Arquivos (salvar, baixar, livro) recolhidos em balões;
- varredura de textos e números repetidos no site inteiro;
- saíram os botões do topo "mãos", "moldar" e "21 dobras auditadas" (os relatórios continuam em `feedback/`);
- idioma pelo fuso horário, conserto do travamento em inglês, aula de português, modo aula pulsante e folha para recortar e colar.

Detalhes no `CHANGELOG.md`.

## Pronto para avaliação

- site principal e botão para baixar a versão local;
- relatório motor × site das mãos com 21 etapas, 10 vistas por etapa e 420 imagens comparativas;
- relatório JSON e Markdown com medidas por etapa;
- fontes separadas do motor, receita e mecanismo do barco em `desenvolvimento/`.

## Em correção

- barquinho, passos 20 e 21: ainda sobram uns 40 pedaços de camadas que só se encostam no 3D (o motor não sabe a ordem delas);

- continuidade física das malhas 2 a 21;
- mecanismo tridimensional das etapas 20 e 21;
- Tsuru: virada e abertura das asas;
- os textos dos passos ainda aparecem em português quando o site está em inglês.
