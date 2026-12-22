# Microtexa Radar Android 1.4.1

[Instalar o APK](https://raw.githubusercontent.com/microtexa/radar-global-microtexa/main/microtexa-radio/Microtexa-Radar.apk)

O aplicativo consulta versao.txt ao abrir. Monitor → Verificar no GitHub permite consultar manualmente. Uma edição de conteúdo mais nova e compatível é verificada com a chave pública do aplicativo, salva localmente e aplicada na próxima inicialização. Mudanças na parte nativa exigem instalar o novo APK com a mesma assinatura. A versão instalada continua disponível sem rede.

Selecione um país e abra Notícias. Ao trocar de país, o painel permanece aberto. Manchetes em português são filtradas pelo nome do país. O Brasil também tem material da Agência Brasil e da Câmara dos Deputados. A opção de ouvir a matéria na fonte lê os parágrafos visíveis que o leitor identifica. Quando a fonte fornece só o título, o botão de manchete indica esse limite.

## Câmeras públicas

Escolha um país e toque em Câmeras. A busca filtra cidade, nome e fonte. Use as setas para mudar a câmera ou toque em No globo. A camada Câmeras abre a transmissão ao tocar no ponto. Entradas importadas têm sinal não confirmado e as de localização imprecisa ficam apenas na lista. Use os filtros de categoria e cidade para encontrar uma câmera. O catálogo de 880 câmeras em 54 países depende da disponibilidade de cada canal. O botão Abrir no YouTube permite consultar a fonte diretamente.

Em Londres, imagens viárias são fornecidas por Transport for London (Powered by TfL Open Data). Em Singapura, a fonte é LTA via [data.gov.sg](https://data.gov.sg/datasets/d_6cdb6b405b25aaaacbaf7689bcc6fae0/view). As imagens são registros periódicos. Só aparecem quando o serviço responde.

## Manutenção

O arquivo HTML completo está no APK em assets/radar.html. Para extraí-lo, execute `unzip -p Microtexa-Radar.apk assets/radar.html > radar.html`. O diretório android contém a atividade e o manifesto. Use o SDK 35 e empacote radar.html nos assets. Para lançar uma versão, aumente CONTENT e versionCode. Aumente ENGINE se as alterações exigirem um novo aplicativo nativo. Assine o APK com a chave original mantida fora do repositório.

Para gerar versao.txt, use Manifest.java com Java 21 em um diretório privado contendo o keystore test.p12, alias radio e a senha na variável de ambiente KPASS. Execute `java Manifest.java Microtexa-Radar.apk 6 4 > versao.txt`, substituindo os números pela edição e pela versão nativa mínima. Publique o APK e o manifesto juntos. Nunca publique o keystore nem sua senha.
