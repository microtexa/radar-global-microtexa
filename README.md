# Radar Global Microtexa

Mapa de acontecimentos do mundo num programa só: terremotos, fogo,
tempestades e vulcões no mapa, notícias, TVs ao vivo (Brasil, mundo e
esporte), canais abertos, câmeras públicas, rádios do mundo e leitura
das manchetes em voz alta.

**Funciona em tudo, pelo navegador, sem loja e sem instalar nada
obrigatório:** TV, tablet, PC Linux, PC Windows, celular Android e
iPhone/iPad. É um PWA: dá para **instalar como aplicativo** em cada
aparelho e ele abre em tela cheia, com ícone próprio.

## Como abrir

Depois de publicar no GitHub Pages (passo a passo no fim), o endereço é:

```
https://microtexa.github.io/radar-global-microtexa/
```

Abra esse endereço no navegador de qualquer aparelho. Pronto — já está
funcionando. Para virar aplicativo com ícone:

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
- Deitado, o tablet mostra o mapa grande com a ficha do ponto ao lado,
  igual ao PC.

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

## O que tem dentro

- **🌍 Mapa do mundo** estilo Matrix: arraste para mover, pinça/roda/
  botões +/− para ampliar, toque num ponto e a ficha abre **do lado**,
  sem cobrir o mundo. Pontos: terremotos (USGS), fogo, tempestades,
  vulcões e enchentes (NASA EONET) e câmeras públicas.
- **📰 Notícias** do mundo via GDELT (português, inglês ou espanhol,
  com busca por assunto) e botão **🔊 Ouvir manchetes** com a voz do
  aparelho.
- **📺 TVs ao vivo**: Jovem Pan News, CNN Brasil, SBT News, Sky News,
  Al Jazeera, DW, France 24, Euronews, TRT World e esporte (CazéTV,
  ESPN, TNT Sports, Sky Sports) — abrem dentro do programa, com
  **⏮ anterior / ⏭ próximo** e **⛶ tela cheia total**. Mais os
  **canais abertos do Brasil** da lista pública iptv-org, com busca.
- **📷 Câmeras públicas** ao vivo (só câmeras públicas dos donos no
  YouTube, conferidas uma a uma — nunca câmera privada), com busca por
  lugar, anterior/próxima e tela cheia.
- **📻 Rádios** do Brasil e do mundo (radio-browser), com busca.
- **🌋 Natureza**: lista de terremotos e eventos naturais de agora;
  tocar num item mostra no mapa.
- **📱 Aparelhos**: o guia de instalação de cada aparelho, dentro do
  próprio programa — ele reconhece onde você está.

## Fontes (públicas, gratuitas, sem chave)

| O quê | Fonte |
|---|---|
| Terremotos | [USGS](https://earthquake.usgs.gov/) |
| Fogo, tempestades, vulcões, enchentes | [NASA EONET](https://eonet.gsfc.nasa.gov/) |
| Notícias | [GDELT](https://www.gdeltproject.org/) |
| Canais abertos | [iptv-org](https://iptv-org.github.io/) |
| Rádios | [radio-browser](https://www.radio-browser.info/) |
| TVs e câmeras ao vivo | transmissões públicas dos donos no YouTube |

Sem segredos, sem chave de API, sem dados pessoais: o programa busca
tudo direto do navegador de quem abre. Câmera/TV pode sair do ar —
nesse caso o programa avisa e oferece a próxima ou o link do canal.

> Esta é a **versão aberta** do Radar. A versão completa — globo 3D
> Matrix, país clicável com manchetes/TVs/rádios de cada país, jornal
> local, mercados, aviões e satélites ao vivo, voz natural e rádio
> comunicadores — roda no Muse, onde ela nasceu.

## Publicar no GitHub Pages

1. Suba estes arquivos para a raiz do repositório
   `microtexa/radar-global-microtexa`:
   `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`,
   `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`,
   `README.md`.
2. No GitHub: **Settings → Pages → Build and deployment → Source:
   Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Espere 1–2 minutos e abra
   `https://microtexa.github.io/radar-global-microtexa/`.

Também roda abrindo o `index.html` direto do disco (PC Linux/Windows),
mas a instalação como aplicativo e o funcionamento offline da casca
precisam do endereço `https://` (GitHub Pages).

## Arquivos

- `index.html` — o programa inteiro (mapa, fronteiras e catálogo de
  câmeras embutidos; dados ao vivo vêm das fontes acima).
- `manifest.webmanifest` + ícones — instalação como aplicativo (PWA)
  em Android, iPhone/iPad, Linux, Windows e TV.
- `sw.js` — service worker: guarda só a casca do programa para abrir
  rápido; dado ao vivo nunca vem de cache velho.
