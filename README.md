# Origami Studio: versão site para a sala de aula

## Laboratório de Física V1 (candidato R14)

[Abrir bancada independente](fisica_laboratorio.html) · [Manual, evidências e limitações](documentos/fisica_v1_r14.md). Vinte e cinco operações experimentais, com exemplos hipotéticos. Não altera o simulador ou instalador distribuído.

**Desenvolvido por Douglas Corrêa Cavasso** · contato: douglas.cavasso@gmail.com

[Abrir o site](https://douglascorreacavasso.github.io/ORIGAMI/) · [Baixar a versão local](download/OrigamiStudio_Computador.zip) · [Comparar motor × mãos nos 21 passos](feedback/barco21_maos/RELATORIO_BARCO_21_PASSOS_MOTOR_X_MAOS.html) · [Reportar problema](https://github.com/douglascorreacavasso/ORIGAMI/issues)


## Mesa de Mimetismo V06 — 11/12/2026

[Abrir a mesa online](https://douglascorreacavasso.github.io/ORIGAMI/mesa_mimetismo/) · [HTML e código-fonte](mesa_mimetismo/) · [Manual PT/EN](documentos/mesa_mimetismo.md) · [Relatório de testes](auditoria/mesa_mimetismo_v06.json)

Protótipo editável de máscaras por foto e desenho: aberturas reais, giroscópio flutuante, espelhamento por eixo livre, compensação frontal aproximada, edição de faces, conectores perfurados, JSON/OBJ/STL e papel. As 45 referências passaram pelo teste de geração e planificação, sem aprovação visual automática. A instalação desktop não se aplica a esta página autônoma; fabricação, IndexedDB real e navegador Windows ainda não homologados.

English: editable photo and drawing mask desk with surface tools, actual holes, approximate frontal reprojection and perforated tie connectors. Evaluation prototype.

**Novidades de 06/12/2026 (noite):** enciclopédia de máscaras no catálogo (240 famílias × 5 variações, olhos retos, molde com abas de cola numeradas em A4 ou A3, animação de montagem), porco nas regras novas, livro "📖 Como montar" no pop-up, botão "🎬 Baixar vídeo da animação completa", tempo da gravação parado na pausa, barquinho sem manchas vermelho e branco nos passos 20 e 21 e contagem de camadas de verdade.

**Antes, no mesmo dia:** aba Dobras redesenhada (3D sozinho, passo a passo único com Animar no alto, "Dobrar você mesmo" em aba própria, Detalhes e Arquivos recolhidos), varredura de repetições no site inteiro, idioma pelo fuso horário, aula de português para quem fala inglês e folha para recortar e colar. Lista completa no [CHANGELOG.md](CHANGELOG.md).

> Status: versão pública experimental. As ferramentas principais funcionam, mas algumas formas 3D complexas — especialmente
> certas etapas do Tsuru, tigela, torre, caixa, balão e come-come — ainda têm aproximações físicas documentadas.

Esta pasta é o Origami Studio pronto para virar um site. O professor abre o endereço no navegador da escola, sem instalar nada.

O site é todo em português. O **🎓 Modo Aula** (botão verde no alto) traz o conteúdo de inglês da aula:
- **Passo a passo** de cada dobradura em português e em inglês, com voz;
- **Vocabulário** com pronúncia;
- **Quiz**;
- **Ficha em PDF** para imprimir;
- **Plano de aula** pronto.

## Funcionalidades principais

- catálogo e passo a passo de origamis;
- visualização e simulação 3D das dobras;
- editor de dobras, modulares, pop-ups, livros de 180° e voo;
- importação por imagem e leitura de números dos passos;
- exportação de projetos, imagens, vídeos, PDF, SVG, DXF e FOLD;
- modo de aula bilíngue com voz, vocabulário e quiz;
- versão local com banco de dados persistente e importação/exportação;
- pacote para Windows, Linux e macOS disponível no botão **⤓ Baixar**.

## Estrutura do repositório

- `index.html`: aplicação e catálogo;
- `simulador.html`: simulador 3D;
- `js/`, `assets/` e `dependencies/`: código e recursos empacotados;
- `download/OrigamiStudio_Computador.zip`: aplicativo local;
- `nerael_origami_v04.py`: cálculos usados pela versão local;
- `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md` e `NOTICE.md`: documentação do projeto.

## Testes e limitações conhecidas

A versão local possui baterias para dobras, animação, estados, axiomas, auditoria de quadros e ataques de interação. Antes desta
publicação passaram as baterias principais de dobras, animação e cinco estados. A física do papel é uma simulação: não substitui
uma validação mecânica real e pode apresentar interseções ou deformações em modelos 3D complexos. Consulte o `CHANGELOG.md`.

## Celular
No celular, o site não abre. Ele mostra só o aviso "Sem suporte para celulares", com o endereço para abrir no computador, um botão para copiar o endereço e outro para mandá-lo por e-mail. Assim o celular nem baixa os pacotes grandes. Tablet e notebook abrem normalmente.

Para ver o aviso no computador, acrescente `?celular=1` ao endereço.

No computador, aparece uma tela "Carregando..." com barra enquanto o site carrega, para não parecer travado em computador mais lento.

## Versão do computador (para baixar)
No site, o botão **⤓ Baixar** abre a janela "Sobre", que tem o botão "Baixar a versão do computador". O mesmo link fica no fim do catálogo. Ele entrega o arquivo `download/OrigamiStudio_Computador.zip`, com cerca de 7 MB.

A versão do computador é o mesmo site, mais um pequeno servidor local. Nela, o que a pessoa cria e o que o site aprende fica guardado num arquivo do próprio computador, `dados/banco_origami.json`, e vai crescendo com o uso. Assim nada se perde quando o navegador é limpo.

Para instalar, é só descompactar o zip:
- No Windows, dê dois cliques em `INSTALAR_WINDOWS.bat`. Ele cria um atalho na área de trabalho.
- No Linux e no Mac, rode `bash instalar_linux_mac.sh`. No Linux, o programa aparece no menu de programas.

Precisa do Python 3, que é gratuito (python.org), e de internet só na hora de instalar. Os dois lados também têm "Exportar meu banco" e "Importar um banco", para levar os dados de um computador para outro.

## Como publicar no GitHub Pages (uma vez só)

A pasta tem só 23 arquivos (36 MB), dentro do limite da página do GitHub, que aceita até 100 arquivos por envio e até 25 MB por arquivo. O maior aqui tem 14 MB.

1. Entre em https://github.com com a sua conta e clique em **New repository**. Um nome que funciona é `origami-studio`. Deixe o repositório **Public** e clique em **Create repository**.
2. Na página do repositório novo, clique em **uploading an existing file**.
3. Abra esta pasta no Windows, selecione **tudo** o que está dentro dela e arraste para a página do GitHub.
   - Arraste o que está **dentro** da pasta, e não a pasta em si.
   - Pode levar alguns minutos.
4. Clique em **Commit changes**.
5. Vá em **Settings → Pages**:
   - em **Source**, escolha **Deploy from a branch**;
   - em **Branch**, escolha **main** e a pasta **/ (root)**;
   - clique em **Save**.
6. Depois de 1 a 3 minutos, o endereço aparece no alto dessa mesma página. Ele fica assim: `https://SEU-USUARIO.github.io/origami-studio/`. Esse é o link que o professor abre na aula.

O arquivo `.nojekyll` precisa ir junto. O Windows esconde arquivos que começam com ponto: se ele não aparecer, ative **Exibir → Itens ocultos** no Explorador de Arquivos.

## Como atualizar o site depois

1. Na versão do computador (`OrigamiSimulator-V04-TESTE`), dê dois cliques em `GERAR_VERSAO_SITE.bat`. Esta pasta é refeita com as mudanças.
2. No GitHub, entre no repositório, clique em **Add file → Upload files**, arraste de novo tudo o que está dentro desta pasta e clique em **Commit changes**. Os arquivos com o mesmo nome são trocados pelos novos.

## Por que são poucos arquivos
Os scripts e os estilos do site estão dentro das duas páginas (index.html e simulador.html). Os moldes do acervo e as fotos do catálogo estão num pacote só (js/pacote_assets.js). Os moldes .fold, que são grandes, estão em js/pacote_fold.json, que só é baixado quando alguém abre um deles.

Ficaram separados só os arquivos que o navegador precisa achar pelo nome:
- o trabalhador da aba Imagem e os dois arquivos que ele carrega;
- o trabalhador de GIF do simulador;
- o Python do cálculo e o cache dele;
- as imagens grandes da ajuda do simulador;
- o zip da versão do computador.

Quem monta tudo isso é o empacotar_site.py, chamado pelo GERAR_VERSAO_SITE.bat.

## O que muda em relação à versão do computador

**Cálculo de física do papel**

Esse cálculo é usado na página Simulação, no impacto e no guia do pop-up.
- No computador, ele roda num pequeno servidor em Python.
- No site, ele roda dentro do próprio navegador.

Na primeira vez que uma página precisa dele, o navegador baixa o Python do navegador (Pyodide, com numpy e scipy, do cdn.jsdelivr.net). Isso leva uns 20 segundos e precisa de internet. Depois fica guardado no navegador.

**Tudo o mais funciona sem servidor**

Catálogo, dobras, modulares, pop-ups, livro de 180°, voo, imagens, manuais em PDF, Modo Aula e exportar foto e vídeo.

**Projetos e livros pop-up salvos**

Eles ficam guardados no navegador de cada computador. Um computador não vê o que foi salvo em outro.

**Voz do Modo Aula**

A voz é a do próprio navegador, sem internet. A pronúncia em inglês depende da voz instalada: a melhor é a do **Microsoft Edge** (vozes "Natural"); no Chrome, as vozes "Google" são boas; as vozes "Microsoft ... Desktop" do Windows são robóticas. O Modo Aula escolhe a melhor voz que achar e tem um seletor 🔊 para o professor trocar e testar. Se o navegador não tiver voz em inglês, o site avisa em vez de ler com a voz portuguesa.

## Créditos

- O simulador 3D de dobras que fica por baixo é o **Origami Simulator**, de Amanda Ghassaei (licença MIT, veja o arquivo `LICENSE`).
- Os padrões de dobra do acervo vêm desse projeto e mantêm os autores creditados lá.
- O Origami Studio (catálogo, Modo Aula, pop-ups, livro de 180° e o resto) foi feito por cima dele.

## Licença, colaboração e segurança

O arquivo `LICENSE` preserva a licença MIT do Origami Simulator original. As modificações e componentes do Origami Studio são
creditados a Douglas Corrêa Cavasso; consulte `NOTICE.md`. Para colaborar, veja `CONTRIBUTING.md`. Para comunicar uma falha de
segurança sem exposição pública, siga `SECURITY.md`.
