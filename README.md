# Radar Global Microtexa — programa completo

O Radar inteiro num link só, igual ao programa original: **globo Matrix
verde 3D + mapa 2D** com zoom e pontos clicáveis com ficha lateral,
menus suspensos, camadas com caixas de seleção, **país clicável**
(manchetes, TVs, rádios, índices e comunicar), **jornal local de cada
país** (país, estado/região e cidade/bairro — inclusive o Diarinho de
Itajaí), notícias do mundo, natureza em camadas, **câmeras públicas**
com grade estilo Intelbras e câmeras do lugar clicado, **TVs ao vivo**
por país com player Anterior/−10s/Continuar/+10s/Próximo e tela cheia
total, **rádios FM** por país/cidade, **rádio comunicadores** com
frequências PX (80 canais), amador, marinha e aviação e canais por
país com voz e chat que vira voz, mercados, índice de instabilidade e
índice de tudo por país, voos, sinais (aviões, ISS, satélites, GPS,
quedas de internet), vigília, **ciberataque com linhas** no globo,
mapa da violência, resumo, meu monitoramento, janelas arrastáveis
estilo Windows, voz lendo, botão de bloquear/desbloquear o microfone,
**Modo TV** e **Aparelhos**.

**Funciona em tudo, pelo navegador, sem loja e sem instalar nada
obrigatório:** TV, tablet, PC Linux, PC Windows, celular Android e
iPhone/iPad. É um PWA: dá para **instalar como aplicativo** em cada
aparelho e ele abre em tela cheia, com ícone próprio.

## Como abrir

```
https://microtexa.github.io/radar-global-microtexa/
```

Abra esse endereço no navegador de qualquer aparelho. Para virar
aplicativo com ícone:

### 📺 TV (Smart TV, Android TV, Google TV, Fire TV)
1. Abra o **navegador da TV** e entre no endereço acima.
2. Ligue o **Modo TV** (botão no topo): letras e botões grandes.
3. **Setas do controle** andam de botão em botão, **OK** aperta,
   **Voltar** fecha o que está por cima. O botão **⛶ Tela cheia**
   enche a tela toda.
4. TV sem navegador bom (ou muito lento): ligue o celular/PC na TV por
   **cabo HDMI** ou **espelhe a tela** do celular — o Radar vai junto.

### 📱 Celular Android
1. Abra no **Chrome**.
2. Toque em **⋮ → Instalar aplicativo** (ou no botão **⬇️ Instalar**
   que aparece no topo do Radar).
3. Vira um ícone na tela inicial e abre em tela cheia.

### 🍎 iPhone e iPad (Apple)
1. Abra no **Safari** (tem que ser o Safari).
2. Toque em **Compartilhar** (quadrado com seta para cima) →
   **Adicionar à Tela de Início**.
3. Vira um ícone como aplicativo, em tela cheia.

### 💊 Tablet (Android ou iPad)
- Android: Chrome → **⋮ → Instalar aplicativo**.
- iPad: Safari → **Compartilhar → Adicionar à Tela de Início**.

### 🐧 PC Linux
1. Abra no **Chrome, Chromium, Brave ou Edge**.
2. Clique no **ícone de instalar** na barra de endereço (ou
   **⋮ → Instalar Radar Global Microtexa**).
3. Cria um programa próprio, com ícone no menu de aplicativos.
- No **Firefox**: fixe a aba (botão direito → Fixar aba) ou crie um
  atalho na área de trabalho.

### 🪟 PC Windows
1. Abra no **Edge ou Chrome**.
2. Clique em **Instalar** na barra de endereço (ícone de monitor com
   seta) ou **⋮ → Instalar Radar Global Microtexa**.
3. Vira programa com ícone na área de trabalho e no menu Iniciar —
   sem passar pela Microsoft Store.

## Como funciona sem servidor

Esta versão roda **inteira no navegador**: as mesmas buscas do
programa original acontecem direto no aparelho, nas fontes públicas
gratuitas abaixo. Favoritos, abas, anotações, grade de câmeras e
preferências ficam guardados **neste aparelho**.

Diferenças honestas da versão sem servidor (avisadas também na tela):

- **Voz que lê:** voz pt-BR do navegador (Google Tradutor), com a voz
  do próprio aparelho de reserva — em vez da voz natural gerada no
  servidor.
- **Apertar-e-falar e chat do rádio comunicadores:** ficam **neste
  aparelho** (sem servidor não há como falar com outro aparelho).
  Frequências explicadas, escuta pública (WebSDR/KiwiSDR/LiveATC),
  chat que vira voz, transcrição e o botão do microfone continuam
  iguais. Como no programa original: **não transmite em frequência de
  rádio de verdade** e não capta comunicação privada.
- **Resumo mundial:** montado direto das manchetes reais buscadas,
  com a fonte de cada uma (sem IA).
- Algumas fontes não deixam o navegador ler a resposta (CORS). Nesses
  casos a leitura passa por conversores públicos gratuitos
  (corsproxy.site devolve o arquivo inteiro; rss2json e allorigins de reserva); se nem assim
  responder, a fonte entra como **falha honesta** na tela e o resto do
  radar continua — nada é inventado.
- O catálogo de câmeras públicas por país (só transmissões públicas
  do YouTube, conferidas abrindo; nunca câmera de IP cru/privada) vai
  embutido no arquivo, conferido em 2026-12-21 a partir do
  camlist.net.

## Fontes (públicas, gratuitas, sem chave)

| O quê | Fonte |
|---|---|
| Notícias do mundo e ciber | BBC, Al Jazeera, DW Brasil, Google Notícias, BleepingComputer, The Hacker News, CISA, CERT.br, Good News Network |
| Jornal local de cada país | Google Notícias na edição do país + GDELT |
| Terremotos / natureza | USGS, NASA EONET, GDACS, ECDC |
| Vento, rios, qualidade do ar | Open-Meteo |
| Mercados | Yahoo Finance |
| Atrasos de voos (EUA) | FAA NAS Status |
| Aviões / ISS / satélites | OpenSky, wheretheiss.at, CelesTrak |
| GPS, quedas de internet, ameaças | gpsjam.org, IODA, CISA KEV |
| Clima espacial / ciclones | NOAA SWPC, NOAA/NHC |
| TVs abertas por país/categoria | iptv-org |
| Rádios FM do mundo | radio-browser |
| Câmeras públicas | YouTube (donos) via camlist.net, conferidas |
| Índices do país | Banco Mundial |
| Cabos submarinos | TeleGeography Submarine Cable Map |
| Lançamentos espaciais | Launch Library 2 |
| Mercados de previsão | Manifold Markets (dinheiro fictício) |
| Ficha do avião | adsbdb.com |

Sem segredos, sem chave de API, sem dados pessoais. Câmera/TV pode
sair do ar — o programa avisa e oferece a próxima.

## Modos de Uso, abas guardadas e sincronização (21/12/2026)

- **Modos de Uso** no topo (atalhos 1 a 5): 📡 Monitoramento,
  📺 TV / Wall, 📊 Análise, 🎙️ Comunicação e 📍 Local. Um toque
  reconfigura módulos, fontes e ritmo de busca, densidade, layout,
  voz, alertas e grade de câmeras. O modo fica guardado neste
  aparelho (`radar_modo`) e volta ao abrir; em ⚙️ Módulos dá para
  personalizar os módulos de cada modo.
- **Abas guardadas neste aparelho** (`radar_abas_v1`): cada aba lembra
  janelas/posições, modo, região, filtros, grade, mapa e país. Fixar,
  duplicar, fechar (histórico), reordenar e renomear na barra da aba.
  Abas locais **não sincronizam sozinhas**.
- **🔄 Sincronizar aparelhos** (sem conta): exportar/importar arquivo
  JSON, link privado, WebDAV manual seu, WebRTC direto por código/QR
  ou sala no seu Firebase (config colada só no aparelho, sala de 6
  caracteres apagada ao conectar), TURN próprio opcional com guia
  Coturn/Docker. WebRTC/Firebase/TURN só ligam quando você clica.

## Publicar / atualizar no GitHub Pages

1. Suba estes arquivos para a raiz do repositório
   `microtexa/radar-global-microtexa`:
   `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`,
   `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`,
   `README.md` (a pasta `src/` é o código-fonte da montagem; pode
   subir junto ou não — o programa é o `index.html`).
2. No GitHub: **Settings → Pages → Build and deployment → Source:
   Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Espere 1–2 minutos e abra
   `https://microtexa.github.io/radar-global-microtexa/`.

Também roda abrindo o `index.html` direto do disco (PC Linux/Windows),
mas a instalação como aplicativo e o funcionamento offline da casca
precisam do endereço `https://` (GitHub Pages).

## Arquivos

- `index.html` — o programa completo inteiro (globo, mapa, fronteiras,
  catálogos e lógica embutidos; dados ao vivo vêm das fontes acima).
- `manifest.webmanifest` + ícones — instalação como aplicativo (PWA)
  em Android, iPhone/iPad, Linux, Windows e TV.
- `sw.js` — service worker: guarda só a casca do programa para abrir
  rápido; dado ao vivo nunca vem de cache velho.
- `src/` — código-fonte da montagem desta versão aberta
  (`bun src/build.mjs` remonta o `index.html` a partir do programa).
