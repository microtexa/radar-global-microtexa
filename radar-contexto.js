/* Radar Global Microtexa — acréscimos NO CONTEXTO (sem painel solto,
   sem mudar design/cor/layout original).
   - Capitais e cidades famosas como marcadores no próprio globo (canvas
     original); tocar abre o painel original do ponto.
   - Zoom máximo no globo entra nas ruas (OpenStreetMap, mesmo mapa
     Leaflet já usado no Radar), igual aproximar no Google Earth.
   - Navios AIS reais ganham nome, tipo de navio e comprimento
     (metadados públicos Fintraffic/Digitraffic), ícone proporcional.
   O walkie-talkie já existe dentro da aba Comunicador/Rádio original
   (segurar pra falar) e o avião 3D já existe na página principal;
   nada disso é duplicado aqui. Nenhuma chave de API neste arquivo. */
(function () {
  "use strict";

  var CIDADES = [
    ["Brasília", -15.79, -47.88, 1], ["São Paulo", -23.55, -46.63, 1],
    ["Rio de Janeiro", -22.91, -43.17, 1], ["Recife", -8.05, -34.88, 1],
    ["Itajaí", -26.91, -48.67, 1], ["Florianópolis", -27.59, -48.55, 0],
    ["Salvador", -12.97, -38.50, 0], ["Fortaleza", -3.73, -38.52, 0],
    ["Manaus", -3.12, -60.02, 0], ["Belém", -1.46, -48.49, 0],
    ["Porto Alegre", -30.03, -51.23, 0], ["Curitiba", -25.43, -49.27, 0],
    ["Belo Horizonte", -19.92, -43.94, 0], ["Goiânia", -16.69, -49.26, 0],
    ["Lisboa", 38.72, -9.14, 1], ["Porto", 41.16, -8.63, 0],
    ["Madri", 40.42, -3.70, 0], ["Paris", 48.85, 2.35, 1],
    ["Londres", 51.51, -0.13, 1], ["Roma", 41.90, 12.50, 0],
    ["Berlim", 52.52, 13.40, 0], ["Amsterdã", 52.37, 4.90, 0],
    ["Moscou", 55.76, 37.62, 0], ["Istambul", 41.01, 28.98, 0],
    ["Cairo", 30.04, 31.24, 0], ["Lagos", 6.52, 3.37, 0],
    ["Joanesburgo", -26.20, 28.05, 0], ["Dubai", 25.20, 55.27, 1],
    ["Mumbai", 19.08, 72.88, 0], ["Nova Délhi", 28.61, 77.21, 0],
    ["Bangkok", 13.76, 100.50, 0], ["Singapura", 1.35, 103.82, 0],
    ["Jacarta", -6.21, 106.85, 0], ["Hong Kong", 22.32, 114.17, 0],
    ["Xangai", 31.23, 121.47, 0], ["Pequim", 39.90, 116.40, 1],
    ["Seul", 37.57, 126.98, 0], ["Tóquio", 35.68, 139.69, 1],
    ["Sydney", -33.87, 151.21, 0], ["Auckland", -36.85, 174.76, 0],
    ["Nova York", 40.71, -74.01, 1], ["Washington", 38.90, -77.04, 0],
    ["Miami", 25.76, -80.19, 0], ["Los Angeles", 34.05, -118.24, 0],
    ["Chicago", 41.88, -87.63, 0], ["Toronto", 43.65, -79.38, 0],
    ["Cidade do México", 19.43, -99.13, 1], ["Havana", 23.11, -82.37, 0],
    ["Bogotá", 4.71, -74.07, 0], ["Lima", -12.05, -77.04, 0],
    ["Santiago", -33.45, -70.67, 0], ["Buenos Aires", -34.60, -58.38, 1],
    ["Montevidéu", -34.90, -56.16, 0], ["Assunção", -25.26, -57.58, 0],
    ["Reykjavík", 64.15, -21.94, 0], ["Helsinque", 60.17, 24.94, 0]
  ];

  function tipoNavio(codigo) {
    var c = Number(codigo);
    if (!isFinite(c) || c <= 0) return "";
    if (c === 30) return "Pesca";
    if (c === 31 || c === 32) return "Reboque";
    if (c === 33) return "Dragagem";
    if (c === 34) return "Operações de mergulho";
    if (c === 35) return "Militar";
    if (c === 36) return "Veleiro";
    if (c === 37) return "Recreio";
    if (c >= 40 && c <= 49) return "Alta velocidade";
    if (c === 50) return "Prático (piloto)";
    if (c === 51) return "Busca e salvamento";
    if (c === 52) return "Rebocador";
    if (c === 53) return "Embarcação de porto";
    if (c === 54) return "Antipoluição";
    if (c === 55) return "Polícia / autoridade";
    if (c === 58) return "Médico";
    if (c >= 60 && c <= 69) return "Passageiros";
    if (c >= 70 && c <= 79) return "Carga";
    if (c >= 80 && c <= 89) return "Tanque";
    if (c >= 90 && c <= 99) return "Outro tipo";
    return "Tipo AIS " + c;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { CIDADES: CIDADES, tipoNavio: tipoNavio };
  }
  if (typeof document === "undefined") return;
  /* Só atua na página do globo/mapa (TV). Na principal, o original já
     tem rádio com segurar-pra-falar, avião 3D e navios AIS. */
  if (!document.getElementById("space") || typeof proj !== "function" ||
      typeof draw !== "function") return;

  var stage = document.getElementById("stage");
  var content = document.getElementById("content");
  var streetBox = null, streetMap = null, suppressStreets = false;
  var zoomMaxSince = 0, lastOverlay = 0;

  function openStreets(la, lo, z, label) {
    if (streetBox || typeof L === "undefined" || !stage) return;
    streetBox = document.createElement("div");
    streetBox.setAttribute("aria-label", "Ruas de " + (label || "perto"));
    streetBox.style.cssText = "position:absolute;inset:0;z-index:7;background:#07182b";
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;padding:8px 10px;background:#0a2a4a;color:#e8f4ff;font:600 14px system-ui";
    var back = document.createElement("button");
    back.type = "button";
    back.textContent = "← Voltar ao globo";
    back.style.cssText = "background:#10243a;color:#2ee4b8;border:1px solid #274159;border-radius:9px;padding:8px 12px;cursor:pointer;font:inherit";
    var title = document.createElement("span");
    title.textContent = "🗺️ Ruas" + (label ? " • " + label : "") + " — aproxime até a rua/comunidade";
    bar.appendChild(back); bar.appendChild(title);
    var holder = document.createElement("div");
    holder.style.cssText = "position:absolute;left:0;right:0;bottom:0;top:48px";
    streetBox.appendChild(bar); streetBox.appendChild(holder);
    stage.appendChild(streetBox);
    streetMap = L.map(holder, { touchZoom: true, scrollWheelZoom: true })
      .setView([la, lo], z || 16);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap", maxZoom: 19
    }).addTo(streetMap);
    L.circleMarker([la, lo], { radius: 7, color: "#052036", fillColor: "#2ee4b8", fillOpacity: 0.95 })
      .addTo(streetMap);
    setTimeout(function () { if (streetMap) streetMap.invalidateSize(); }, 300);
    back.onclick = function () {
      if (streetMap) { streetMap.remove(); streetMap = null; }
      streetBox.remove(); streetBox = null;
      suppressStreets = true;
    };
  }

  /* Botão de ruas dentro do painel original da cidade tocada. */
  if (content && typeof MutationObserver !== "undefined") {
    new MutationObserver(function () {
      var h = content.querySelector("h3");
      if (!h || content.querySelector("[data-radar-ruas]")) return;
      for (var i = 0; i < CIDADES.length; i++) {
        if (h.textContent === CIDADES[i][0]) {
          (function (c) {
            var b = document.createElement("button");
            b.type = "button"; b.className = "primary";
            b.setAttribute("data-radar-ruas", "1");
            b.textContent = "🗺️ Ver ruas de " + c[0];
            b.onclick = function () { openStreets(c[1], c[2], 15, c[0]); };
            content.appendChild(b);
          })(CIDADES[i]);
          break;
        }
      }
    }).observe(content, { childList: true, subtree: false });
  }

  function drawCitiesAndShips() {
    var now = performance.now();
    if (now - lastOverlay < 40) return;
    lastOverlay = now;
    if (typeof ctx === "undefined" || typeof places === "undefined") return;

    if (typeof zoom !== "undefined" && zoom > 1.12) {
      for (var i = 0; i < CIDADES.length; i++) {
        var c = CIDADES[i], p = proj(c[1], c[2]);
        if (p[2] <= 0.25 || p[0] < 0 || p[1] < 0 ||
            p[0] > cv.clientWidth || p[1] > cv.clientHeight) continue;
        ctx.save();
        ctx.beginPath(); ctx.arc(p[0], p[1], 4.6, 0, 6.2832);
        ctx.fillStyle = "#03152d"; ctx.fill();
        ctx.lineWidth = 1.6; ctx.strokeStyle = "#2ee4b8"; ctx.stroke();
        ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, 6.2832);
        ctx.fillStyle = "#fff"; ctx.fill();
        if (zoom > 1.55 || c[3]) {
          ctx.font = "600 11px system-ui"; ctx.textAlign = "left";
          ctx.lineWidth = 3; ctx.strokeStyle = "#021329";
          ctx.strokeText(c[0], p[0] + 7, p[1] + 4);
          ctx.fillStyle = "#e8f4ff"; ctx.fillText(c[0], p[0] + 7, p[1] + 4);
        }
        ctx.restore();
        if (places.length < 4000) {
          places.push({ x: p[0], y: p[1], obj: {
            name: c[0], lat: c[1], lng: c[2], kind: "Cidade",
            description: "Capital/cidade famosa no globo. Toque em “Ver ruas” " +
              "ou dê o zoom máximo no globo para entrar nas ruas, igual ao Google Earth.",
            source: "Ruas © OpenStreetMap",
            url: "https://www.openstreetmap.org/#map=13/" + c[1] + "/" + c[2]
          } });
        }
      }
    }

    /* Navio real: redesenha o marcador proporcional ao comprimento. */
    if (typeof layerPoints !== "undefined") {
      for (var j = 0; j < layerPoints.length; j++) {
        var s = layerPoints[j];
        if (!s.ship || !s._comprimento) continue;
        var q = proj(s.lat, s.lng);
        if (q[2] <= 0.05) continue;
        var esc = Math.max(0.8, Math.min(2.6, s._comprimento / 90));
        ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(esc, esc);
        ctx.fillStyle = (typeof palette !== "undefined" && palette.portos) || "#c509e1";
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(7, 7); ctx.lineTo(0, 4); ctx.lineTo(-7, 7);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    /* Zoom máximo sustentado entra nas ruas do centro do globo. */
    if (typeof zoom !== "undefined") {
      if (zoom < 3.2) { suppressStreets = false; zoomMaxSince = 0; }
      else if (zoom >= 3.85 && !streetBox && !suppressStreets) {
        if (!zoomMaxSince) zoomMaxSince = now;
        else if (now - zoomMaxSince > 700) {
          zoomMaxSince = 0;
          openStreets(lat, lon, 16, "");
        }
      } else zoomMaxSince = 0;
    }
  }

  var originalDraw = draw;
  draw = function (t) {
    originalDraw(t);
    try { drawCitiesAndShips(); } catch (e) { /* nunca quebrar o globo */ }
  };

  /* Nome/tipo/comprimento reais dos navios AIS já no mapa. */
  var metaCache = null, metaAt = 0;
  function enrichShips() {
    if (typeof layerPoints === "undefined") return;
    var pending = layerPoints.filter(function (p) { return p.ship && !p._ctxTipo; });
    if (!pending.length) return;
    var apply = function (meta) {
      pending.forEach(function (p) {
        var mmsi = String(p.name || "").replace(/\D/g, "");
        var m = meta[mmsi];
        p._ctxTipo = true;
        if (!m) return;
        var tipo = tipoNavio(m.shipType);
        var comp = (Number(m.referencePointA) || 0) + (Number(m.referencePointB) || 0);
        if (comp > 0) p._comprimento = comp;
        if (m.name) p.name = String(m.name).trim();
        if (tipo) p.kind = "Navio • " + tipo;
        var extra = [];
        if (tipo) extra.push("Tipo de navio: " + tipo + ".");
        if (comp > 0) extra.push("Comprimento aproximado: " + comp + " m.");
        if (m.destination) extra.push("Destino informado no AIS: " + m.destination + ".");
        if (extra.length) p.description = (p.description || "") + " " + extra.join(" ");
      });
    };
    if (metaCache && Date.now() - metaAt < 600000) { apply(metaCache); return; }
    fetch("https://meri.digitraffic.fi/api/ais/v1/vessels", { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (rows) {
        metaCache = {}; metaAt = Date.now();
        (rows || []).forEach(function (m) { if (m && m.mmsi) metaCache[String(m.mmsi)] = m; });
        apply(metaCache);
      })
      .catch(function () { /* sem metadado, o AIS original continua */ });
  }
  setTimeout(enrichShips, 4000);
  setInterval(enrichShips, 20000);
})();
