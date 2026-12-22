# Microtexa Radar Android 1.9.1

## Camadas do globo
Selecione as camadas e toque em Aplicar no globo. A legenda mostra as seleções e a quantidade de pontos. Role a lista e toque em uma camada para localizar seus pontos em sequência. Cabos mostra as rotas disponíveis e seus pontos de referência. Navios e portos inclui a amostra AIS da região de Helsinque, com a última coleta salva quando a consulta falha. Confira o horário de cada registro. O botão de atualização ao lado da marca abre a verificação no Android ou recarrega a página no navegador.

## Navegação por ícones
No painel do país, os ícones representam TV, rádios, comunicador, índices, notícias, trânsito e câmeras. A borda verde indica a aba aberta. O foco usa uma borda amarela externa e mantém o desenho do ícone.

## C-Rádio no Android (18+)
Instale o APK 1.7. No Rádio, abra C-Rádio e escolha seu apelido. O aplicativo lê no próprio aparelho as contagens exibidas pela lista oficial e ordena os atalhos por ocupação. Toque no canal para participar. SCAN reabre a lista. Voltar encerra a sessão externa. O microfone depende de autorização. A contagem pode incluir sua conexão e depende da interface do serviço. Na web e TV, toque no número do canal na página incorporada para consultar a lista original. As redes permanecem separadas.

## SCAN mundial
[Abra pelo navegador](https://microtexa.github.io/radar-global-microtexa/tv/radio.html) ou selecione Comunicador em qualquer país. Entre com um apelido. Todos compartilham o canal público 19. O país é opcional e declarado pelo participante. O SCAN mostra os participantes do servidor Microtexa. Clientes antigos em outros canais aparecem separados. O C-Rádio abre como serviço independente para maiores de 18 anos.

[Instalar o APK](https://raw.githubusercontent.com/microtexa/radar-global-microtexa/main/microtexa-radio/Microtexa-Radar.apk)

O aplicativo consulta versao.txt ao abrir. Monitor → Atualizar aplicativo baixa a edição mais recente mediante solicitação e abre o instalador após verificar assinatura, identidade, versão e integridade. Esta compilação é para distribuição direta por GitHub. Para a Play Store, remova REQUEST_INSTALL_PACKAGES e o instalador próprio e use o sistema de atualizações da loja. Uma edição de conteúdo mais nova e compatível é verificada com a chave pública do aplicativo, salva localmente e aplicada na próxima inicialização. Mudanças na parte nativa exigem instalar o novo APK com a mesma assinatura. A versão instalada continua disponível sem rede.

Selecione um país e abra Notícias. Ao trocar de país, o painel permanece aberto. Manchetes em português são filtradas pelo nome do país. O Brasil também tem material da Agência Brasil e da Câmara dos Deputados. A opção de ouvir a matéria na fonte lê os parágrafos visíveis que o leitor identifica. Quando a fonte fornece só o título, o botão de manchete indica esse limite.

## Controle remoto
Na [versão para TV](https://microtexa.github.io/radar-global-microtexa/tv/?tv=1), use setas e OK. Em Países, suba a partir da primeira linha para abrir os atalhos de Camadas, Monitor, Rádio e Dossiê. O contorno amarelo mostra o foco. A marca de seleção indica camadas ligadas. Pressione Voltar para chegar a Aplicar no globo e OK para confirmar. Ao selecionar um país com o mouse no globo, o foco entra na aba do país. A disponibilidade das teclas depende do navegador.

## Câmeras públicas

Escolha um país e toque em Câmeras. A busca filtra cidade, nome e fonte. Use as setas para mudar a câmera ou toque em No globo. A camada Câmeras abre a transmissão ao tocar no ponto. Entradas importadas têm sinal não confirmado e as de localização imprecisa ficam apenas na lista. Use os filtros de categoria e cidade para encontrar uma câmera. O catálogo de 880 câmeras em 54 países depende da disponibilidade de cada canal. O botão Abrir no YouTube permite consultar a fonte diretamente.

Em Londres, imagens viárias são fornecidas por Transport for London (Powered by TfL Open Data). Em Singapura, a fonte é LTA via [data.gov.sg](https://data.gov.sg/datasets/d_6cdb6b405b25aaaacbaf7689bcc6fae0/view). As imagens são registros periódicos. Só aparecem quando o serviço responde.

## Manutenção

O arquivo HTML completo está no APK em assets/radar.html. Para extraí-lo, execute `unzip -p Microtexa-Radar.apk assets/radar.html > radar.html`. O diretório android contém a atividade e o manifesto. Use o SDK 35 e empacote radar.html nos assets. Para lançar uma versão, aumente CONTENT e versionCode. Aumente ENGINE se as alterações exigirem um novo aplicativo nativo. Assine o APK com a chave original mantida fora do repositório.

Para gerar versao.txt, use Manifest.java com Java 21 em um diretório privado contendo o keystore test.p12, alias radio e a senha na variável de ambiente KPASS. Execute `java Manifest.java Microtexa-Radar.apk 12 5 > versao.txt`, substituindo os números pela edição e pela versão nativa mínima. Publique o APK e o manifesto juntos. Nunca publique o keystore nem sua senha.
