// Service worker do Radar Global Microtexa (PWA) — v4, 2026-12-21.
// O André ficou preso numa tela velha ("Ligando o radar…") no Brave:
// o cache antigo segurava a página antiga. Regras desta versão:
// - instala e assume NA HORA (skipWaiting), sem esperar fechar a aba;
// - ao ativar, apaga TODOS os caches velhos e recarrega as abas
//   abertas uma vez, para a página nova entrar sozinha;
// - página (navegação) é sempre rede primeiro, sem cache HTTP, com
//   prazo curto: rede lenta/fora cai para a cópia guardada, nunca
//   fica parado esperando;
// - dado ao vivo (notícias, TVs, rádios) nunca entra em cache.
// Sem segredos, sem dados pessoais.
const CACHE = "radar-microtexa-v4-abre-direto";
const SHELL = [
  ".",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          SHELL.map((url) =>
            cache
              .add(new Request(url, { cache: "reload" }))
              .catch(() => undefined),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const velhos = keys.filter((k) => k !== CACHE);
      await Promise.all(velhos.map((k) => caches.delete(k)));
      await self.clients.claim();
      // Tinha cache de versão anterior: as abas abertas estão com a
      // página velha na tela — recarrega uma vez para entrar a nova.
      if (velhos.length > 0) {
        const clients = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        await Promise.all(
          clients.map((client) =>
            client.navigate(client.url).catch(() => undefined),
          ),
        );
      }
    })(),
  );
});

function fetchComPrazo(req, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { signal: ctrl.signal, cache: "no-store" }).finally(() =>
    clearTimeout(timer),
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Só a casca do próprio site; fonte externa é sempre rede direta.
  if (url.origin !== self.location.origin) return;
  const isNavegacao = req.mode === "navigate";
  event.respondWith(
    fetchComPrazo(req, isNavegacao ? 5000 : 8000)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        const shell = await caches.match("index.html", {
          ignoreSearch: true,
        });
        if (shell) return shell;
        return new Response(
          "Radar Global Microtexa: sem rede agora e sem cópia guardada neste aparelho. Confira a internet e toque em recarregar.",
          {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          },
        );
      }),
  );
});
