/* Radar Global Microtexa — contexto + God's Eye View integrado.
   Ideias/camadas do God's Eye View (MIT, © Bilawal Sidhu,
   github.com/uhrichsam4/gods-eye-view) trazidas pras camadas/menus/
   painéis originais do Radar, sem painel solto e sem mudar design/cor.
   Fontes grátis sem chave: NASA Blue Marble, CelesTrak, adsb.lol,
   Launch Library 2, TfL Open Data, Open-Meteo, OpenStreetMap,
   Digitraffic. Nenhuma chave de API neste arquivo. */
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


  /* ===== Guarda anti appassets (foto 17:29) =====
     No app, a origem é appassets.androidplatform.net. Qualquer URL
     relativa do Cesium (Workers/Assets/Widgets) resolvida nessa
     origem vira "Página da Web não disponível ERR_NAME_NOT_RESOLVED"
     e cobre o Radar. Esta guarda roda ANTES de tudo:
     - clique/form/window.open/history pra appassets: cancelado;
     - Worker/fetch/XHR de asset Cesium em appassets: reescrito pro
       CDN oficial absoluto;
     - iframe que caiu na página de erro do WebView: removido, e o
       globo canvas original volta (nunca erro visível). */
  var MX_CDN_CESIUM =
    "https://cesium.com/downloads/cesiumjs/releases/1.124/Build/Cesium/";
  var MX_NO_APP = /appassets\.androidplatform\.net/i
    .test(String(location.hostname || ""));
  window.__mxNoApp = MX_NO_APP;
  function mxEhAppassets(u) {
    try { return /appassets\.androidplatform\.net/i
      .test(new URL(String(u), location.href).hostname); }
    catch (e) { return /appassets\.androidplatform\.net/i.test(String(u)); }
  }
  function mxReescreverCesium(u) {
    var txt = String(u || "");
    var m = txt.match(/(Workers|Assets|Widgets)\/[^?#\s"']*/);
    if (m && (mxEhAppassets(txt) || !/^https?:\/\//i.test(txt))) {
      return MX_CDN_CESIUM + m[0];
    }
    return txt;
  }
  window.__mxReescreverCesium = mxReescreverCesium;
  if (!window.__mxGuardaAppassets) {
    window.__mxGuardaAppassets = true;
    try {
      document.addEventListener("click", function (ev) {
        var a = ev.target && ev.target.closest
          ? ev.target.closest("a[href]") : null;
        if (!a) return;
        var href = a.getAttribute("href") || "";
        if (/^#/.test(href)) return;
        if (mxEhAppassets(a.href)) {
          ev.preventDefault(); ev.stopPropagation();
          window.__mxNavegacaoBloqueada = a.href;
        }
      }, true);
      document.addEventListener("submit", function (ev) {
        var f = ev.target;
        if (f && f.action && mxEhAppassets(f.action)) {
          ev.preventDefault(); ev.stopPropagation();
        }
      }, true);
    } catch (e) {}
    try {
      var abrirOriginal = window.open;
      window.open = function (u) {
        if (u && mxEhAppassets(u)) {
          window.__mxNavegacaoBloqueada = String(u); return null;
        }
        return abrirOriginal.apply(window, arguments);
      };
    } catch (e) {}
    try {
      ["pushState", "replaceState"].forEach(function (metodo) {
        var original = history[metodo];
        history[metodo] = function (estado, titulo, u) {
          if (u && mxEhAppassets(u) &&
              new URL(String(u), location.href).pathname !==
                location.pathname) {
            window.__mxNavegacaoBloqueada = String(u); return;
          }
          return original.apply(history, arguments);
        };
      });
    } catch (e) {}
    try {
      var WorkerOriginal = window.Worker;
      if (WorkerOriginal && !WorkerOriginal.__mxGuardado) {
        var WorkerGuardado = function (u, opcoes) {
          return new WorkerOriginal(mxReescreverCesium(u), opcoes);
        };
        WorkerGuardado.prototype = WorkerOriginal.prototype;
        WorkerGuardado.__mxGuardado = true;
        window.Worker = WorkerGuardado;
      }
    } catch (e) {}
    try {
      var fetchOriginal = window.fetch;
      if (fetchOriginal && !fetchOriginal.__mxGuardado) {
        var fetchGuardado = function (entrada, opcoes) {
          try {
            if (typeof entrada === "string") {
              entrada = mxReescreverCesium(entrada);
            } else if (entrada && entrada.url) {
              var novo = mxReescreverCesium(entrada.url);
              if (novo !== entrada.url) entrada = new Request(novo, entrada);
            }
          } catch (e) {}
          return fetchOriginal.call(window, entrada, opcoes);
        };
        fetchGuardado.__mxGuardado = true;
        window.fetch = fetchGuardado;
      }
    } catch (e) {}
    try {
      var xhrOpen = XMLHttpRequest.prototype.open;
      if (!xhrOpen.__mxGuardado) {
        var xhrGuardado = function (metodo, u) {
          arguments[1] = mxReescreverCesium(u);
          return xhrOpen.apply(this, arguments);
        };
        xhrGuardado.__mxGuardado = true;
        XMLHttpRequest.prototype.open = xhrGuardado;
      }
    } catch (e) {}
    /* Vigia de iframe quebrado: se algum iframe caiu na página de
       erro do WebView (appassets/ERR_NAME_NOT_RESOLVED), remove ele
       e restaura o globo canvas. Conteúdo legítimo não é tocado. */
    var mxLimparIframesErro = function () {
      try {
        document.querySelectorAll("iframe").forEach(function (fr) {
          var src = fr.getAttribute("src") || "";
          var quebrado = false;
          if (src && mxEhAppassets(src) &&
              /(Workers|Assets|Widgets)\//.test(src)) quebrado = true;
          if (!quebrado) {
            try {
              var doc = fr.contentDocument;
              var texto = doc && doc.body
                ? String(doc.body.textContent || "") : "";
              if (/ERR_NAME_NOT_RESOLVED|Página da Web não disponível/i
                  .test(texto) && mxEhAppassets(fr.src || src)) {
                quebrado = true;
              }
            } catch (e) {}
          }
          if (quebrado) {
            window.__mxIframeErroRemovido = src || fr.src || "";
            try { fr.remove(); } catch (e) { fr.style.display = "none"; }
            var cv = document.getElementById("space");
            if (cv) cv.style.visibility = "";
            if (typeof window.__mxFalharCesium === "function") {
              window.__mxFalharCesium("iframe-appassets");
            }
          }
        });
      } catch (e) {}
    };
    window.__mxLimparIframesErro = mxLimparIframesErro;
    setInterval(mxLimparIframesErro, 1000);
    try {
      new MutationObserver(mxLimparIframesErro)
        .observe(document.documentElement,
          { childList: true, subtree: true });
    } catch (e) {}
  }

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

  /* ===== God's Eye View (MIT, Bilawal Sidhu) — ideias integradas NO
     CONTEXTO do Radar, sem painel solto e sem mudar design/cor.
     Código original nosso a partir das fontes públicas documentadas em
     DATA_SOURCES.md do repo; nenhum código copiado. Cada módulo em
     try/catch: se falhar, o Radar original continua com o mundo. ===== */
  function gevTry(fn) { try { fn(); } catch (e) { /* módulo opcional */ } }
  function gevFlag(k) { return !!(window.mxFlags && window.mxFlags[k]); }
  function gevRefresh() { gevTry(function () { rebuild19(); legend19(); }); }
  function gevAddPoints(pts) {
    var fresh = pts.filter(function (p) {
      return isFinite(p.lat) && isFinite(p.lng) &&
        !layerPoints.some(function (q) { return q._gev && q._gev === p._gev; });
    });
    if (!fresh.length) return 0;
    layerPoints = fresh.concat(layerPoints);
    gevRefresh();
    return fresh.length;
  }
  function gevDistKm(a, b, c, d) {
    var R = 6371, p = Math.PI / 180;
    var x = Math.sin((c - a) * p / 2), y = Math.sin((d - b) * p / 2);
    var h = x * x + Math.cos(a * p) * Math.cos(c * p) * y * y;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /* --- Mundo mais realista: textura Blue Marble (NASA, via three-globe
     no jsDelivr, CORS aberto). Se falhar, fica a textura original. --- */
  gevTry(function () {
    var im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = function () {
      gevTry(function () { tex = texture(im); });
    };
    im.src = "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg";
  });

  /* --- Sensor looks + HUD + detecção + compartilhar/reset/voz:
     controles dentro da barra do modal Camadas existente. --- */
  var gevSensor = "normal", gevHud = false, gevDetect = false;
  try {
    gevSensor = localStorage.getItem("gevSensor") || "normal";
    gevHud = localStorage.getItem("gevHud") === "1";
    gevDetect = localStorage.getItem("gevDetect") === "1";
  } catch (e) {}
  var GEV_FILTERS = {
    normal: "",
    nvg: "grayscale(1) sepia(1) hue-rotate(65deg) saturate(3.2) brightness(1.05) contrast(1.1)",
    flir: "grayscale(1) invert(1) sepia(1) hue-rotate(-35deg) saturate(3.4) contrast(1.15)",
    noir: "grayscale(1) contrast(1.18) brightness(1.02)",
    crt: "contrast(1.22) saturate(1.35) brightness(1.04)"
  };
  function gevApplySensor() {
    gevTry(function () {
      cv.style.filter = GEV_FILTERS[gevSensor] || "";
      localStorage.setItem("gevSensor", gevSensor);
    });
  }
  gevApplySensor();

  var hudBox = null;
  function gevDrawHud() {
    if (!gevHud) { if (hudBox) hudBox.style.display = "none"; return; }
    if (!hudBox && stage) {
      hudBox = document.createElement("div");
      hudBox.setAttribute("aria-label", "HUD tático");
      hudBox.style.cssText = "position:absolute;top:8px;right:8px;z-index:6;pointer-events:none;" +
        "background:rgba(6,21,42,.72);border:1px solid #274159;border-radius:9px;padding:6px 9px;" +
        "color:#abfff3;font:600 12px/1.5 ui-monospace,monospace;text-align:right";
      stage.appendChild(hudBox);
    }
    if (!hudBox) return;
    hudBox.style.display = "block";
    var d = new Date();
    var utc = ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2) +
      ":" + ("0" + d.getUTCSeconds()).slice(-2) + " UTC";
    hudBox.textContent = "◎ " + lat.toFixed(2) + "°, " + lon.toFixed(2) + "°  •  zoom " +
      zoom.toFixed(2) + "x  •  " + utc;
  }
  setInterval(function () { gevTry(gevDrawHud); }, 500);

  /* Detecção: caixas + rótulo nos pontos visíveis das camadas ativas. */
  function gevDrawDetect() {
    if (!gevDetect || typeof drawOrder === "undefined") return;
    var n = 0;
    ctx.save();
    ctx.font = "600 10px ui-monospace,monospace";
    for (var i = 0; i < drawOrder.length && n < 70; i++) {
      var e = drawOrder[i], p = proj(e.lat, e.lng);
      if (p[2] <= 0.08 || p[0] < 0 || p[1] < 0 || p[0] > cv.clientWidth || p[1] > cv.clientHeight) continue;
      ctx.strokeStyle = "rgba(46,228,184,.85)"; ctx.lineWidth = 1;
      ctx.strokeRect(p[0] - 9, p[1] - 9, 18, 18);
      ctx.fillStyle = "rgba(232,244,255,.92)";
      ctx.fillText(String(e.name || "").slice(0, 22), p[0] + 11, p[1] - 6);
      n++;
    }
    ctx.restore();
  }

  /* Acompanhar alvo (click-to-track) + trilha, no painel do ponto. */
  var gevTrack = null, gevTrail = [];
  function gevDrawTrack() {
    if (!gevTrack) return;
    gevTry(function () {
      target = gevTrack; /* globo segue o alvo, como no God's Eye */
      var lastP = gevTrail[gevTrail.length - 1];
      if (!lastP || gevDistKm(lastP[0], lastP[1], gevTrack.lat, gevTrack.lng) > 2) {
        gevTrail.push([gevTrack.lat, gevTrack.lng]);
        if (gevTrail.length > 240) gevTrail.shift();
      }
      if (gevTrail.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,213,79,.9)"; ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]); ctx.beginPath();
        var pen = false;
        gevTrail.forEach(function (q) {
          var p = proj(q[0], q[1]);
          if (p[2] <= 0.02) { pen = false; return; }
          if (!pen) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
          pen = true;
        });
        ctx.stroke(); ctx.restore();
      }
    });
  }

  /* Botões no painel original do ponto: acompanhar, contatos 250 km,
     clima aqui (Open-Meteo), compartilhar esta vista. */
  if (content && typeof MutationObserver !== "undefined") {
    new MutationObserver(function () {
      gevTry(function () {
        if (!point || content.querySelector("[data-gev-panel]")) return;
        var h = content.querySelector("h3");
        if (!h) return;
        var box = document.createElement("div");
        box.setAttribute("data-gev-panel", "1");
        /* Sem a classe "row" original: ela espremia os três botões em
           colunas estreitas e o resultado sobrepunha o texto (foto do
           André, painel Cidade/Recife). Estrutura própria: fileira flex
           largura total + resultado abaixo, em fluxo normal. */
        box.style.cssText = "display:flex;flex-direction:column;gap:8px;width:100%;max-width:100%;box-sizing:border-box;margin-top:10px";
        var btnRow = document.createElement("div");
        btnRow.setAttribute("data-gev-btnrow", "1");
        btnRow.style.cssText = "display:flex;flex-wrap:nowrap;gap:8px;width:100%;max-width:100%;box-sizing:border-box";
        var result = document.createElement("div");
        result.setAttribute("data-gev-result", "1");
        result.style.cssText = "width:100%;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere";
        var alvo = point;
        var bTrack = document.createElement("button");
        bTrack.type = "button";
        bTrack.textContent = gevTrack === alvo ? "⏸ Parar de acompanhar" : "🎯 Acompanhar alvo";
        bTrack.onclick = function () {
          if (gevTrack === alvo) { gevTrack = null; gevTrail = []; }
          else { gevTrack = alvo; gevTrail = [[alvo.lat, alvo.lng]]; spin(false); }
          bTrack.textContent = gevTrack === alvo ? "⏸ Parar de acompanhar" : "🎯 Acompanhar alvo";
        };
        var bNear = document.createElement("button");
        bNear.type = "button"; bNear.textContent = "📡 Contatos 250 km";
        bNear.onclick = function () {
          var all = layerPoints.concat(typeof events !== "undefined" ? events : []);
          var near = all.filter(function (e) {
            return e !== alvo && isFinite(e.lat) &&
              gevDistKm(alvo.lat, alvo.lng, e.lat, e.lng) <= 250;
          }).sort(function (a, b) {
            return gevDistKm(alvo.lat, alvo.lng, a.lat, a.lng) -
              gevDistKm(alvo.lat, alvo.lng, b.lat, b.lng);
          }).slice(0, 12);
          var list = document.createElement("div");
          list.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;max-width:100%;box-sizing:border-box";
          list.innerHTML = "<p style=\"margin:0;overflow-wrap:anywhere\"><strong>Contatos até 250 km:</strong> " +
            (near.length ? "" : "nenhum nas camadas ativas.") + "</p>";
          near.forEach(function (e) {
            var b = document.createElement("button");
            b.type = "button"; b.className = "wide";
            b.style.cssText = "width:100%;max-width:100%;min-width:0;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;text-align:left";
            b.textContent = (e.kind ? e.kind + " • " : "") + (e.name || "Ponto") +
              " — " + Math.round(gevDistKm(alvo.lat, alvo.lng, e.lat, e.lng)) + " km";
            b.onclick = function () { gevTry(function () { openEvent(e); }); };
            list.appendChild(b);
          });
          result.replaceChildren(list);
        };
        var bWx = document.createElement("button");
        bWx.type = "button"; bWx.textContent = "🌡️ Clima aqui";
        bWx.onclick = function () {
          /* Resultado vai pra área abaixo da fileira: texto longo dentro
             do botão estourava a largura no celular. */
          result.textContent = "🌡️ Consultando clima…";
          fetch("https://api.open-meteo.com/v1/forecast?latitude=" + alvo.lat +
            "&longitude=" + alvo.lng +
            "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
            { credentials: "omit" })
            .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function (d) {
              var c = d.current || {};
              result.textContent = "🌡️ " + c.temperature_2m + "°C • umidade " +
                c.relative_humidity_2m + "% • vento " + c.wind_speed_10m +
                " km/h (Open-Meteo)";
            })
            .catch(function () { result.textContent = "🌡️ Clima indisponível agora"; });
        };
        [bTrack, bNear, bWx].forEach(function (b) {
          b.style.cssText = "flex:1 1 0;min-width:0;max-width:100%;box-sizing:border-box;" +
            "font-size:13px;line-height:1.25;padding:10px 4px;white-space:normal;" +
            "overflow-wrap:anywhere;text-align:center";
          btnRow.appendChild(b);
        });
        box.appendChild(btnRow);
        box.appendChild(result);
        content.appendChild(box);
      });
    }).observe(content, { childList: true, subtree: false });
  }

  /* Controles God's Eye dentro do modal Camadas existente. */
  function gevShareUrl() {
    var u = new URL(location.href);
    u.searchParams.set("lat", lat.toFixed(2));
    u.searchParams.set("lon", lon.toFixed(2));
    u.searchParams.set("zoom", zoom.toFixed(2));
    u.searchParams.set("sensor", gevSensor);
    return u.toString();
  }
  gevTry(function () {
    var q = new URLSearchParams(location.search);
    if (q.get("sensor") && GEV_FILTERS[q.get("sensor")] !== undefined) {
      gevSensor = q.get("sensor"); gevApplySensor();
    }
    if (isFinite(+q.get("lat")) && q.get("lat")) lat = clamp(+q.get("lat"), -83, 83);
    if (isFinite(+q.get("lon")) && q.get("lon")) lon = wrap(+q.get("lon"));
    if (isFinite(+q.get("zoom")) && q.get("zoom")) zoomAim = clamp(+q.get("zoom"), 0.7, 4);
  });
  if (typeof MutationObserver !== "undefined") {
    new MutationObserver(function () {
      gevTry(function () {
        var shell = document.getElementById("mxmodal");
        if (!shell || shell.querySelector("[data-gev-bar]")) return;
        var bar = shell.querySelector(".row");
        if (!bar) return;
        var wrapBox = document.createElement("span");
        wrapBox.setAttribute("data-gev-bar", "1");
        wrapBox.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;align-items:stretch;width:100%;flex:1 1 100%;order:99;box-sizing:border-box;margin-top:8px";
        if (bar.style) { bar.style.flexWrap = "wrap"; }
        var sel = document.createElement("select");
        sel.setAttribute("aria-label", "Sensor do globo");
        [["normal", "👁️ Sensor: Normal"], ["nvg", "🟢 NVG noturno"],
         ["flir", "🔥 FLIR térmico"], ["noir", "⬛ Noir"], ["crt", "📺 CRT"]]
          .forEach(function (o) {
            var op = document.createElement("option");
            op.value = o[0]; op.textContent = o[1];
            if (o[0] === gevSensor) op.selected = true;
            sel.appendChild(op);
          });
        sel.onchange = function () { gevSensor = sel.value; gevApplySensor(); };
        var bHud = document.createElement("button");
        bHud.type = "button"; bHud.textContent = "🎖️ HUD " + (gevHud ? "ligado" : "desligado");
        bHud.onclick = function () {
          gevHud = !gevHud;
          try { localStorage.setItem("gevHud", gevHud ? "1" : "0"); } catch (e) {}
          bHud.textContent = "🎖️ HUD " + (gevHud ? "ligado" : "desligado");
          gevDrawHud();
        };
        var bDet = document.createElement("button");
        bDet.type = "button"; bDet.textContent = "🟩 Detecção " + (gevDetect ? "ligada" : "desligada");
        bDet.onclick = function () {
          gevDetect = !gevDetect;
          try { localStorage.setItem("gevDetect", gevDetect ? "1" : "0"); } catch (e) {}
          bDet.textContent = "🟩 Detecção " + (gevDetect ? "ligada" : "desligada");
        };
        var bShare = document.createElement("button");
        bShare.type = "button"; bShare.textContent = "🔗 Copiar link desta vista";
        bShare.onclick = function () {
          var url = gevShareUrl();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () {
              bShare.textContent = "🔗 Link copiado!";
            }, function () { bShare.textContent = url; });
          } else bShare.textContent = url;
        };
        var bReset = document.createElement("button");
        bReset.type = "button"; bReset.textContent = "🌍 Reset globo";
        bReset.onclick = function () {
          gevTrack = null; gevTrail = [];
          var home = document.getElementById("home");
          if (home) home.click();
        };
        var bVoice = document.createElement("button");
        bVoice.type = "button"; bVoice.textContent = "🎙️ Voz";
        bVoice.title = "Diga: aproximar, afastar, reset, sensor noturno, sensor normal";
        bVoice.onclick = function () {
          var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (!SR) { bVoice.textContent = "🎙️ Voz não suportada aqui"; return; }
          var rec = new SR();
          rec.lang = "pt-BR"; rec.interimResults = false;
          bVoice.textContent = "🎙️ Ouvindo…";
          rec.onresult = function (ev) {
            var said = (ev.results[0][0].transcript || "").toLowerCase();
            bVoice.textContent = "🎙️ “" + said + "”";
            if (/aproxim|zoom in|chega/.test(said)) zoomAim = Math.min(4, zoomAim * 1.4);
            else if (/afast|zoom out|longe/.test(said)) zoomAim = Math.max(0.7, zoomAim / 1.4);
            else if (/reset|in[ií]cio|globo/.test(said)) bReset.onclick();
            else if (/noturno|nvg|verde/.test(said)) { gevSensor = "nvg"; sel.value = "nvg"; gevApplySensor(); }
            else if (/t[ée]rmico|flir|calor/.test(said)) { gevSensor = "flir"; sel.value = "flir"; gevApplySensor(); }
            else if (/normal/.test(said)) { gevSensor = "normal"; sel.value = "normal"; gevApplySensor(); }
            else if (/hud/.test(said)) bHud.onclick();
          };
          rec.onerror = function () { bVoice.textContent = "🎙️ Não ouvi, tenta de novo"; };
          rec.onend = function () {
            if (bVoice.textContent === "🎙️ Ouvindo…") bVoice.textContent = "🎙️ Voz";
          };
          rec.start();
        };
        [sel,bHud,bDet,bShare,bReset,bVoice].forEach(function(el){ el.style.cssText="flex:1 1 30%;min-width:0;max-width:100%;box-sizing:border-box;font-size:13px;padding:8px 6px;white-space:normal;overflow:hidden;text-overflow:ellipsis"; });
        wrapBox.appendChild(sel); wrapBox.appendChild(bHud); wrapBox.appendChild(bDet);
        wrapBox.appendChild(bShare); wrapBox.appendChild(bReset); wrapBox.appendChild(bVoice);
        bar.appendChild(wrapBox);
      });
    }).observe(document.body, { childList: true, subtree: false });
  }

  /* --- Satélites ao vivo (CelesTrak TLE + satellite.js, grátis sem
     chave) na camada Satélites existente. --- */
  var gevSatLoaded = false, gevSatrecs = [];
  function gevLoadSats() {
    if (gevSatLoaded || !gevFlag("satelites")) return;
    gevSatLoaded = true;
    var start = function () {
      if (typeof satellite === "undefined") return;
      ["stations", "weather"].forEach(function (group) {
        fetch("https://celestrak.org/NORAD/elements/gp.php?GROUP=" + group + "&FORMAT=TLE",
          { credentials: "omit" })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function (tle) {
            var lines = tle.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
            for (var i = 0; i + 2 < lines.length && gevSatrecs.length < 80; i += 3) {
              gevTry(function () {
                gevSatrecs.push({
                  name: lines[i].replace(/^0 /, ""),
                  rec: satellite.twoline2satrec(lines[i + 1], lines[i + 2])
                });
              });
            }
            gevUpdateSats();
          })
          .catch(function () { /* sem TLE, camada original continua */ });
      });
    };
    if (typeof satellite !== "undefined") { start(); return; }
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/dist/satellite.min.js";
    s.onload = start;
    document.head.appendChild(s);
  }
  function gevUpdateSats() {
    if (!gevFlag("satelites") || typeof satellite === "undefined" || !gevSatrecs.length) return;
    var now = new Date(), gmst = satellite.gstime(now), pts = [];
    gevSatrecs.forEach(function (s) {
      gevTry(function () {
        var pv = satellite.propagate(s.rec, now);
        if (!pv.position) return;
        var geo = satellite.eciToGeodetic(pv.position, gmst);
        var vel = pv.velocity ?
          Math.sqrt(pv.velocity.x * pv.velocity.x + pv.velocity.y * pv.velocity.y +
            pv.velocity.z * pv.velocity.z) : 0;
        pts.push({
          _gev: "sat-" + s.name, layer: "satelites",
          lat: satellite.degreesLat(geo.latitude),
          lng: satellite.degreesLong(geo.longitude),
          name: s.name, kind: "🛰️ Satélite ao vivo",
          description: "Altitude " + Math.round(geo.height) + " km • velocidade " +
            vel.toFixed(2) + " km/s. Posição propagada do TLE atual (SGP4).",
          source: "CelesTrak (celestrak.org) • TLE público",
          time: now.getTime(), paint: palette.satelites
        });
      });
    });
    /* Atualiza posições dos já inseridos e insere os novos. */
    pts.forEach(function (p) {
      var old = layerPoints.find(function (q) { return q._gev === p._gev; });
      if (old) { old.lat = p.lat; old.lng = p.lng; old.description = p.description; old.time = p.time; }
    });
    gevAddPoints(pts);
  }
  setInterval(function () { gevTry(gevLoadSats); gevTry(gevUpdateSats); }, 8000);
  setTimeout(function () { gevTry(gevLoadSats); }, 3000);

  /* --- Voos militares ao vivo (adsb.lol, grátis) na camada Aviões. --- */
  var gevMilAt = 0;
  function gevLoadMil() {
    if (!gevFlag("avioes") || Date.now() - gevMilAt < 60000) return;
    gevMilAt = Date.now();
    fetch("https://api.adsb.lol/v2/mil", { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var pts = (d.ac || []).filter(function (a) {
          return isFinite(a.lat) && isFinite(a.lon) && a.alt_baro !== "ground";
        }).slice(0, 140).map(function (a) {
          return {
            _gev: "mil-" + a.hex, layer: "avioes", lat: a.lat, lng: a.lon,
            name: (a.flight || a.r || a.hex || "Militar").trim(),
            kind: "🎖️ Voo militar ao vivo",
            description: "Tipo " + (a.t || "—") + " • altitude " +
              (isFinite(a.alt_baro) ? Math.round(a.alt_baro * 0.3048) + " m" : "—") +
              " • velocidade " + (isFinite(a.gs) ? Math.round(a.gs * 1.852) + " km/h" : "—") +
              " • rumo " + (isFinite(a.track) ? Math.round(a.track) + "°" : "—") + ".",
            source: "adsb.lol (ODbL) • ADS-B público",
            time: Date.now(), paint: palette.avioes
          };
        });
        pts.forEach(function (p) {
          var old = layerPoints.find(function (q) { return q._gev === p._gev; });
          if (old) { old.lat = p.lat; old.lng = p.lng; old.description = p.description; old.time = p.time; }
        });
        gevAddPoints(pts);
      })
      .catch(function () { /* sem adsb.lol, aviões originais continuam */ });
  }
  setInterval(function () { gevTry(gevLoadMil); }, 20000);
  setTimeout(function () { gevTry(gevLoadMil); }, 5000);

  /* --- Lançamentos espaciais próximos (Launch Library 2, grátis) na
     camada Espaçoportos existente. --- */
  var gevLaunchAt = 0;
  function gevLoadLaunches() {
    if (!gevFlag("espaco") || Date.now() - gevLaunchAt < 1800000) return;
    gevLaunchAt = Date.now();
    fetch("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=12",
      { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var pts = (d.results || []).filter(function (l) {
          return l.pad && isFinite(+l.pad.latitude) && isFinite(+l.pad.longitude);
        }).map(function (l) {
          return {
            _gev: "launch-" + l.id, layer: "espaco",
            lat: +l.pad.latitude, lng: +l.pad.longitude,
            name: "🚀 " + l.name, kind: "Lançamento próximo",
            description: "Previsto para " + new Date(l.net).toLocaleString("pt-BR") +
              " • " + (l.pad.name || "") + ", " +
              ((l.pad.location && l.pad.location.name) || "") +
              " • status: " + ((l.status && l.status.name) || "—") + ".",
            source: "Launch Library 2 — The Space Devs",
            time: Date.parse(l.net), url: l.url || "", paint: palette.espaco
          };
        });
        gevAddPoints(pts);
      })
      .catch(function () { /* limite da API: camada original continua */ });
  }
  setInterval(function () { gevTry(gevLoadLaunches); }, 60000);
  setTimeout(function () { gevTry(gevLoadLaunches); }, 6000);

  /* --- Câmeras públicas oficiais de trânsito (TfL Londres, grátis)
     na camada Câmeras existente. Só públicas/oficiais. --- */
  var gevCamAt = 0;
  function gevLoadCams() {
    if (!gevFlag("cameras") || Date.now() - gevCamAt < 900000) return;
    gevCamAt = Date.now();
    fetch("https://api.tfl.gov.uk/Place/Type/JamCam", { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rows) {
        var pts = (rows || []).filter(function (c) {
          return isFinite(c.lat) && isFinite(c.lon);
        }).slice(0, 160).map(function (c) {
          var img = "";
          (c.additionalProperties || []).forEach(function (p) {
            if (p.key === "imageUrl") img = p.value;
          });
          return {
            _gev: "tfl-" + c.id, layer: "cameras", lat: c.lat, lng: c.lon,
            name: "📹 " + (c.commonName || "Câmera TfL"),
            kind: "Câmera pública • Londres",
            description: "Câmera oficial de trânsito de Londres (TfL JamCam)." +
              (img ? " Imagem atual no registro original." : ""),
            source: "Powered by TfL Open Data",
            url: img || "https://tfl.gov.uk", img: img, pais: "Reino Unido", cidade: "Londres", paint: palette.cameras
          };
        });
        gevAddPoints(pts);
      })
      .catch(function () { /* sem TfL, câmeras originais continuam */ });
  }
  setInterval(function () { gevTry(gevLoadCams); }, 60000);
  setTimeout(function () { gevTry(gevLoadCams); }, 7000);

  /* Desenho extra por cima do globo original (detecção + trilha). */
  var gevPrevDraw = draw;
  draw = function (t) {
    gevPrevDraw(t);
    gevTry(gevDrawDetect);
    gevTry(gevDrawTrack);
  };

})();

/* C-Rádio REMOVIDO a pedido do André (2026-12-25): não falava.
   Remove iframe/botão dele onde aparecer; rádio/walkie próprio
   do Radar fica intacto. */
(function(){ "use strict"; function limpar(doc){ try{
  doc.querySelectorAll("iframe[src*='cbradio.pages.dev']").forEach(function(f){f.remove();});
  doc.querySelectorAll("button,a").forEach(function(b){
    if(/C-Rádio|cbradio/i.test(b.textContent||"")||/cbradio/.test(b.href||"")) b.remove();});
  doc.querySelectorAll("iframe").forEach(function(fr){try{if(fr.contentDocument)limpar(fr.contentDocument);}catch(e){}});
 }catch(e){} }
 function rodar(){limpar(document);}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",rodar);else rodar();
 setInterval(rodar,3000);
 try{new MutationObserver(rodar).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
})();



/* Edição 14: avião 3D + cockpit no painel do ponto, e atualização
   dos dados ao vivo ao entrar/voltar. Sem painel solto. */
(function () {
  "use strict";
  function T(fn) { try { fn(); } catch (e) {} }

  /* --- Refresh ao entrar/voltar: dispara os loaders existentes
     zerando os carimbos de tempo e clicando no atualizar original
     só quando a aba volta a ficar visível (sem loop). --- */
  T(function () {
    var last = 0;
    function refreshLive() {
      var now = Date.now();
      if (now - last < 20000) return;
      last = now;
      T(function () {
        if (typeof gevMilAt !== "undefined") gevMilAt = 0;
        if (typeof gevCamAt !== "undefined") gevCamAt = 0;
        if (typeof gevLaunchAt !== "undefined") gevLaunchAt = 0;
        if (typeof gevLoadMil === "function") gevLoadMil();
        if (typeof gevLoadCams === "function") gevLoadCams();
        if (typeof gevLoadLaunches === "function") gevLoadLaunches();
        if (typeof gevLoadSats === "function") gevLoadSats();
        if (typeof gevUpdateSats === "function") gevUpdateSats();
      });
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) refreshLive();
    });
    window.addEventListener("pageshow", refreshLive);
    window.addEventListener("focus", refreshLive);
    setTimeout(refreshLive, 1500);
  });

  /* --- Avião 3D girando + cockpit com dados reais do voo --- */
  function parseNum(txt, re) {
    var m = (txt || "").match(re);
    return m ? parseFloat(String(m[1]).replace(".", "").replace(",", ".")) : NaN;
  }
  function planeData(p) {
    var d = p.description || "";
    return {
      alt: isFinite(p.alt) ? p.alt : parseNum(d, /altitude\s*([\d.,]+)\s*m/i),
      spd: isFinite(p.spd) ? p.spd : parseNum(d, /velocidade\s*([\d.,]+)\s*km\/h/i),
      hdg: isFinite(p.hdg) ? p.hdg : parseNum(d, /rumo\s*([\d.,]+)°/i)
    };
  }
  function isPlane(p) {
    return p && (p.layer === "avioes" ||
      /avi[ãa]o|voo militar|flight/i.test((p.kind || "") + " " + (p.name || "")));
  }
  function drawPlane(cv, t) {
    var c = cv.getContext("2d"), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0a2a4a"); g.addColorStop(1, "#05101f");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var a = t / 900, ca = Math.cos(a), sa = Math.sin(a);
    /* modelo simples: fuselagem, asas, cauda (x=lado, y=cima, z=frente) */
    var V = {
      nose: [0, 0, 2.2], tail: [0, 0.15, -2.0],
      wl: [-2.3, -0.05, -0.2], wr: [2.3, -0.05, -0.2],
      wlb: [-0.25, 0, 0.5], wrb: [0.25, 0, 0.5],
      tl: [-0.9, 0.1, -1.9], tr: [0.9, 0.1, -1.9],
      fin: [0, 0.85, -1.9], belly: [0, -0.35, 0.4], top: [0, 0.4, 0.6]
    };
    function P(v) {
      var x = v[0] * ca + v[2] * sa, z = -v[0] * sa + v[2] * ca;
      var s = 52 / (1 + z * 0.12);
      return [W / 2 + x * s, H / 2 - v[1] * s - z * 4, z];
    }
    var faces = [
      [V.wlb, V.wl, V.tail, "#2b6cb0"], [V.wrb, V.tail, V.wr, "#2f7fc4"],
      [V.top, V.nose, V.belly, "#e8f2fb"], [V.top, V.belly, V.tail, "#bcd6ee"],
      [V.tl, V.tr, V.tail, "#2b6cb0"], [V.fin, V.tail, V.top, "#f6ad2d"]
    ];
    faces.sort(function (f1, f2) {
      var z = function (f) { return (P(f[0])[2] + P(f[1])[2] + P(f[2])[2]) / 3; };
      return z(f1) - z(f2);
    });
    faces.forEach(function (f) {
      c.beginPath();
      f.slice(0, 3).forEach(function (v, i) {
        var p = P(v); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
      });
      c.closePath(); c.fillStyle = f[3]; c.fill();
      c.strokeStyle = "rgba(255,255,255,.55)"; c.stroke();
    });
    c.fillStyle = "#cfeaff"; c.font = "13px system-ui";
    c.fillText("✈️ Vista 3D", 10, 20);
  }
  function drawCockpit(cv, d, t) {
    var c = cv.getContext("2d"), W = cv.width, H = cv.height;
    var bank = Math.sin(t / 1600) * 0.10; /* inclinação suave simulada */
    c.save(); c.translate(W / 2, H / 2); c.rotate(bank);
    c.fillStyle = "#2e7fc2"; c.fillRect(-W, -H, 2 * W, H);
    c.fillStyle = "#7a4a21"; c.fillRect(-W, 0, 2 * W, H);
    c.strokeStyle = "#fff"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-W, 0); c.lineTo(W, 0); c.stroke();
    c.restore();
    /* símbolo da aeronave */
    c.strokeStyle = "#ffda4b"; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(W / 2 - 46, H / 2); c.lineTo(W / 2 - 14, H / 2);
    c.lineTo(W / 2 - 14, H / 2 + 10); c.moveTo(W / 2 + 46, H / 2);
    c.lineTo(W / 2 + 14, H / 2); c.lineTo(W / 2 + 14, H / 2 + 10);
    c.stroke();
    c.fillStyle = "#fff"; c.font = "bold 14px system-ui";
    var fmt = function (v, u) { return isFinite(v) ? Math.round(v) + u : "—"; };
    c.fillText("ALT " + fmt(d.alt, " m"), 10, 22);
    c.fillText("VEL " + fmt(d.spd, " km/h"), 10, H - 12);
    c.fillText("RUMO " + fmt(d.hdg, "°"), W - 110, 22);
    c.fillText("🛩️ Cockpit", W - 110, H - 12);
  }
  T(function () {
    var content = document.getElementById("content");
    if (!content || typeof MutationObserver === "undefined") return;
    new MutationObserver(function () {
      T(function () {
        var p = (typeof point !== "undefined") ? point : null;
        if (!isPlane(p) || content.querySelector("[data-plane3d]")) return;
        if (!content.querySelector("h3")) return;
        var d = planeData(p);
        var box = document.createElement("div");
        box.setAttribute("data-plane3d", "1");
        var cv = document.createElement("canvas");
        cv.width = 340; cv.height = 190;
        cv.style.cssText = "width:100%;max-width:340px;border-radius:12px;display:block;margin:8px 0";
        var mode = "3d", raf = 0;
        var b3 = document.createElement("button");
        b3.type = "button"; b3.textContent = "✈️ Avião 3D";
        var bc = document.createElement("button");
        bc.type = "button"; bc.textContent = "🛩️ Cockpit";
        b3.onclick = function () { mode = "3d"; };
        bc.onclick = function () { mode = "cockpit"; };
        box.appendChild(cv); box.appendChild(b3); box.appendChild(bc);
        content.appendChild(box);
        (function loop(t) {
          if (!document.body.contains(cv)) return;
          T(function () {
            if (mode === "3d") drawPlane(cv, t || 0);
            else drawCockpit(cv, d, t || 0);
          });
          raf = requestAnimationFrame(loop);
        })(0);
      });
    }).observe(content, { childList: true, subtree: false });
  });
})();

/* Atualização a cada 5s na tela: satélites propagam de verdade;
   aviões/navios interpolam pela última velocidade/rumo conhecidos.
   Busca nas APIs continua no ritmo que cada fonte gratuita aguenta
   (adsb 60s, AIS original, CelesTrak TLE cacheado) pra não estourar
   limite. Interface nunca trava: tudo em try/catch. */
(function () {
  "use strict";
  function T(fn) { try { fn(); } catch (e) {} }
  setInterval(function () {
    T(function () {
      if (document.hidden) return;
      if (typeof gevUpdateSats === "function") gevUpdateSats();
      var pts = (typeof layerPoints !== "undefined") ? layerPoints : [];
      var now = Date.now();
      pts.forEach(function (p) {
        T(function () {
          if (!p || (p.layer !== "avioes" && !p.ship)) return;
          var d = p.description || "";
          var spd = (d.match(/velocidade\s*([\d.,]+)\s*km\/h/i) || [])[1];
          var hdg = (d.match(/rumo\s*([\d.,]+)°/i) || [])[1];
          if (!spd || !hdg) return;
          var dt = Math.min(10, (now - (p._mxTick || now)) / 1000);
          p._mxTick = now;
          var km = parseFloat(spd.replace(".", "").replace(",", ".")) * dt / 3600;
          var rad = parseFloat(hdg.replace(",", ".")) * Math.PI / 180;
          p.lat += (km * Math.cos(rad)) / 111.32;
          p.lng += (km * Math.sin(rad)) /
            (111.32 * Math.max(0.2, Math.cos(p.lat * Math.PI / 180)));
        });
      });
      if (typeof draw === "function" &&
          typeof requestAnimationFrame !== "undefined") {
        requestAnimationFrame(function (t) { T(function () { draw(t); }); });
      }
    });
  }, 5000);
})();

/* Cache-busting: dados ao vivo nunca vêm de cache velho. */
(function () {
  "use strict";
  try {
    if (!window.fetch || window.__mxNoCache) return;
    window.__mxNoCache = true;
    var orig = window.fetch;
    var live = /adsb\.lol|celestrak|tfl\.gov\.uk|open-meteo|digitraffic|opensky|thespacedevs|firebaseio|radio-browser|gDELT|gdelt/i;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url) || "";
        if (live.test(url)) {
          init = init || {};
          if (!init.cache) init.cache = "no-store";
        }
      } catch (e) {}
      return orig.call(this, input, init);
    };
  } catch (e) {}
})();

/* Botão Atualizar DENTRO do painel Monitor mundial (pedido do André):
   nada flutuando sobre os ícones. Esconde o botão/selo flutuantes do
   carregador do APK (#mxBtnAtualizar/#mxAtualizado) e injeta
   "⟳ Atualizar agora" no fim do painel, perto de "Verificar no
   GitHub"/"Instalador Android". Clique busca o radar-contexto.js
   novo do GitHub Pages (cache-busting), guarda a cópia (mesma chave
   mxContexto do carregador) e recarrega. */
(function () {
  "use strict";
  try {
    if (window.__mxBtnPainel) return;
    window.__mxBtnPainel = true;
    var URL_CTX = "https://microtexa.github.io/radar-global-microtexa/radar-contexto.js";
    var BTN = "display:block;width:100%;margin:14px 0 4px;padding:12px 16px;" +
      "background:rgba(6,24,32,.92);color:#7CFFB2;" +
      "border:1px solid rgba(124,255,178,.6);border-radius:999px;" +
      "font:700 15px system-ui,sans-serif;cursor:pointer;" +
      "box-shadow:0 2px 10px rgba(0,0,0,.45)";
    function hora() {
      var d = new Date();
      return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    }
    function esconderFlutuantes() {
      ["mxBtnAtualizar", "mxAtualizado"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.style.display !== "none") el.style.display = "none";
      });
    }
    function atualizar(btn, status) {
      btn.disabled = true;
      btn.textContent = "⟳ Atualizando…";
      status.textContent = "";
      var done = false;
      var t = setTimeout(function () { fim(false); }, 8000);
      function fim(ok) {
        if (done) return; done = true; clearTimeout(t);
        if (ok) {
          status.textContent = "Atualizado " + hora();
          setTimeout(function () { try { location.reload(); } catch (e) {} }, 600);
        } else {
          btn.disabled = false;
          btn.textContent = "⟳ Atualizar agora";
          status.textContent = "Sem rede, usando cópia guardada";
        }
      }
      try {
        fetch(URL_CTX + "?v=" + Date.now(), { cache: "no-store" })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function (txt) {
            if (!txt || txt.length < 1000) throw new Error("curto");
            try { localStorage.setItem("mxContexto", txt); } catch (e) {}
            fim(true);
          })
          .catch(function () { fim(false); });
      } catch (e) { fim(false); }
    }
    function injetar() {
      try {
        esconderFlutuantes();
        if (document.getElementById("mxBtnAtualizarPainel")) return;
        var check = document.getElementById("checkUpdates");
        var hub = document.getElementById("hub");
        /* No app o painel é #content (variável area); #area não existe. */
        var area = document.getElementById("content") ||
                   document.getElementById("area");
        var place = document.getElementById("place");
        var textoPainel = area ? (area.textContent || "") : "";
        var noMonitor = hub ||
          (place && /Monitor mundial/.test(place.textContent || "")) ||
          /Instalador Android|Verificar no GitHub|Atualizar aplicativo/.test(textoPainel);
        if (!check && !noMonitor) return;
        var alvo = check ? (check.closest ? check.closest(".tile") || check.parentNode : check.parentNode)
                         : area;
        if (!alvo) return;
        var btn = document.createElement("button");
        btn.id = "mxBtnAtualizarPainel"; btn.type = "button";
        btn.textContent = "⟳ Atualizar agora";
        btn.title = "Buscar a versão mais nova no GitHub";
        btn.style.cssText = BTN;
        var status = document.createElement("p");
        status.id = "mxAtualizarStatus";
        status.style.cssText = "margin:6px 0 0;color:#7CFFB2;" +
          "font:600 13px system-ui,sans-serif;text-align:center";
        btn.onclick = function () { atualizar(btn, status); };
        alvo.appendChild(btn);
        alvo.appendChild(status);
      } catch (e) {}
    }
    injetar();
    try {
      new MutationObserver(injetar).observe(
        document.body || document.documentElement,
        { childList: true, subtree: true });
    } catch (e) {}
    setInterval(injetar, 1000);
  } catch (e) {}
})();

/* Cesium ion — token do André guardado SÓ neste aparelho.
   O cartão seguro deu erro no celular dele, então o campo fica aqui
   dentro, no painel Monitor mundial, abaixo do "Atualizar agora".
   O token vai apenas pro localStorage deste aparelho/navegador:
   nunca entra neste arquivo, no repo nem em código publicado.
   Com token salvo, o motor 3D (abaixo) liga terreno mundial +
   prédios OSM 3D do ion; sem token ou com erro, segue a foto de
   satélite Esri atual, sem quebrar nada. */
(function () {
  "use strict";
  try {
    if (window.__mxCesiumTokenUI) return;
    window.__mxCesiumTokenUI = true;
    var CHAVE = "mxCesiumIonToken";
    function tokenSalvo() {
      try { return (localStorage.getItem(CHAVE) || "").trim(); }
      catch (e) { return ""; }
    }
    window.__mxTokenCesium = tokenSalvo;
    var BTN = "flex:1 1 0;min-width:0;padding:10px 6px;" +
      "background:rgba(6,24,32,.92);color:#7CFFB2;" +
      "border:1px solid rgba(124,255,178,.6);border-radius:999px;" +
      "font:700 14px system-ui,sans-serif;cursor:pointer";
    function aplicar(status) {
      var token = tokenSalvo();
      if (!token) return;
      try {
        if (typeof window.__mxAplicarIon === "function") {
          status.textContent = "Ligando terreno + prédios 3D…";
          window.__mxAplicarIon(token).then(function (ok) {
            status.textContent = ok
              ? "Cesium ion ligado: terreno + prédios 3D ✓"
              : "Token guardado, mas o ion não respondeu — segue o mapa atual";
          }).catch(function () {
            status.textContent = "Token guardado, mas o ion não respondeu — segue o mapa atual";
          });
        } else {
          status.textContent = "Token guardado neste aparelho ✓ (vale ao abrir o globo)";
        }
      } catch (e) {
        status.textContent = "Token guardado neste aparelho ✓";
      }
    }
    function textoDe(el) { return el ? (el.textContent || "") : ""; }
    function acharPorTexto(raiz, re) {
      if (!raiz || !raiz.querySelectorAll) return null;
      var els = raiz.querySelectorAll("button, a, p, div, strong, span");
      for (var i = 0; i < els.length; i++) {
        if (re.test(textoDe(els[i])) && els[i].children.length === 0) return els[i];
      }
      for (var j = 0; j < els.length; j++) {
        if (re.test(textoDe(els[j]))) return els[j];
      }
      return null;
    }
    /* Âncoras em ordem: botão Atualizar injetado -> #checkUpdates/.tile
       -> texto Instalador Android/Verificar no GitHub -> fim do painel
       Monitor (#content com #hub ou título Monitor mundial). */
    function acharAncora() {
      var content = document.getElementById("content") ||
                    document.getElementById("area");
      var place = document.getElementById("place");
      var hub = document.getElementById("hub");
      var check = document.getElementById("checkUpdates");
      var btn = document.getElementById("mxBtnAtualizarPainel");
      var status = document.getElementById("mxAtualizarStatus");
      var noMonitor = !!(hub || check ||
        (place && /Monitor mundial/.test(textoDe(place))) ||
        /Instalador Android|Verificar no GitHub|Atualizar aplicativo/
          .test(textoDe(content)));
      if (!noMonitor) return null;
      if (status && status.parentNode) return { depoisDe: status };
      if (btn && btn.parentNode) return { depoisDe: btn };
      if (check) {
        var tile = (check.closest && check.closest(".tile")) || check.parentNode;
        if (tile) return { dentroDe: tile };
      }
      var porTexto = acharPorTexto(content,
        /Instalador Android|Verificar no GitHub|Atualizar aplicativo/);
      if (porTexto) {
        var tile2 = (porTexto.closest && porTexto.closest(".tile")) ||
                    porTexto.parentNode;
        if (tile2) return { dentroDe: tile2 };
      }
      if (content) return { dentroDe: content };
      if (hub && hub.parentNode) return { depoisDe: hub };
      return null;
    }
    function injetar() {
      try {
        var existente = document.getElementById("mxCesiumTokenBox");
        if (existente) {
          if (existente.isConnected !== false && existente.parentNode) {
            existente.style.display = "block";
            existente.style.visibility = "visible";
            existente.style.opacity = "1";
            return;
          }
          try { existente.remove(); } catch (e) {}
        }
        var ancora = acharAncora();
        if (!ancora) return;
        var box = document.createElement("div");
        box.id = "mxCesiumTokenBox";
        box.style.cssText = "display:block;visibility:visible;opacity:1;" +
          "margin:16px 0 4px;padding:12px;" +
          "border:1px solid rgba(124,255,178,.35);border-radius:16px;" +
          "background:rgba(4,16,24,.55)";
        var titulo = document.createElement("p");
        titulo.textContent = "🌍 Cesium ion — terreno + prédios 3D";
        titulo.style.cssText = "margin:0 0 4px;color:#dff7e8;" +
          "font:700 15px system-ui,sans-serif";
        var ajuda = document.createElement("p");
        ajuda.textContent = "Cole seu token do Cesium ion. Ele fica guardado " +
          "só neste aparelho, nunca vai pro GitHub.";
        ajuda.style.cssText = "margin:0 0 10px;color:#9fc7b2;" +
          "font:400 13px system-ui,sans-serif";
        var campo = document.createElement("input");
        campo.id = "mxCesiumTokenCampo";
        campo.type = "password";
        campo.placeholder = tokenSalvo() ? "Token já guardado neste aparelho" : "Cole o token aqui";
        campo.autocomplete = "off";
        campo.setAttribute("autocapitalize", "off");
        campo.setAttribute("autocorrect", "off");
        campo.spellcheck = false;
        campo.style.cssText = "display:block;width:100%;box-sizing:border-box;" +
          "padding:11px 12px;border-radius:12px;" +
          "border:1px solid rgba(124,255,178,.45);" +
          "background:rgba(2,10,16,.9);color:#eafff1;" +
          "font:400 14px system-ui,sans-serif";
        var fileira = document.createElement("div");
        fileira.style.cssText = "display:flex;gap:8px;margin-top:10px";
        var status = document.createElement("p");
        status.id = "mxCesiumTokenStatus";
        status.style.cssText = "margin:8px 0 0;color:#7CFFB2;" +
          "font:600 13px system-ui,sans-serif;text-align:center";
        status.textContent = tokenSalvo()
          ? "Token guardado neste aparelho ✓" : "Sem token: mapa de satélite atual";
        function botao(rotulo, acao) {
          var b = document.createElement("button");
          b.type = "button"; b.textContent = rotulo;
          b.style.cssText = BTN;
          b.onclick = function () { try { acao(b); } catch (e) {} };
          fileira.appendChild(b);
          return b;
        }
        botao("Salvar", function () {
          var token = (campo.value || "").trim();
          if (!token) { status.textContent = "Cole o token primeiro"; return; }
          try { localStorage.setItem(CHAVE, token); }
          catch (e) { status.textContent = "Não consegui guardar neste aparelho"; return; }
          campo.value = "";
          campo.placeholder = "Token já guardado neste aparelho";
          aplicar(status);
        });
        botao("Testar", function (b) {
          var token = (campo.value || "").trim() || tokenSalvo();
          if (!token) { status.textContent = "Cole ou salve o token primeiro"; return; }
          b.disabled = true;
          status.textContent = "Testando no Cesium ion…";
          var feito = false;
          var prazo = setTimeout(function () { fim(false); }, 10000);
          function fim(ok, codigo) {
            if (feito) return; feito = true; clearTimeout(prazo);
            b.disabled = false;
            status.textContent = ok
              ? "Token funcionando ✓"
              : "Token não aceitou" + (codigo ? " (" + codigo + ")" : "") +
                " — confira e cole de novo";
            if (ok && tokenSalvo() === token) aplicar(status);
          }
          try {
            fetch("https://api.cesium.com/v1/assets/96188/endpoint", {
              headers: { "Authorization": "Bearer " + token },
              cache: "no-store"
            }).then(function (r) { fim(r.ok, r.status); })
              .catch(function () { fim(false); });
          } catch (e) { fim(false); }
        });
        botao("Remover", function () {
          try { localStorage.removeItem(CHAVE); } catch (e) {}
          campo.value = "";
          campo.placeholder = "Cole o token aqui";
          try {
            if (typeof window.__mxRemoverIon === "function") window.__mxRemoverIon();
          } catch (e) {}
          status.textContent = "Token removido deste aparelho";
        });
        box.appendChild(titulo);
        box.appendChild(ajuda);
        box.appendChild(campo);
        box.appendChild(fileira);
        box.appendChild(status);
        if (ancora.depoisDe && ancora.depoisDe.parentNode) {
          ancora.depoisDe.parentNode.insertBefore(
            box, ancora.depoisDe.nextSibling);
        } else if (ancora.dentroDe) {
          ancora.dentroDe.appendChild(box);
        } else {
          return;
        }
      } catch (e) {}
    }
    injetar();
    try {
      new MutationObserver(injetar).observe(
        document.body || document.documentElement,
        { childList: true, subtree: true });
    } catch (e) {}
    setInterval(injetar, 1000);
  } catch (e) {}
})();

/* ===== Motor 3D realista estilo God's Eye View (MIT, Bilawal Sidhu,
   github.com/uhrichsam4/gods-eye-view) — pedido do André 2026-12-25:
   globo fotorrealista igual ao dele, radares melhores, mapa-mundo
   atualizado, sem a parte de Cartões. Implementação nossa com
   CesiumJS (Apache-2.0) de CDN pública gratuita, SEM chave paga:
   imagem de satélite Esri World Imagery + nomes Esri Reference
   (atribuição na tela), reserva OpenStreetMap se a Esri falhar.
   Google 3D Tiles (pago, o que o God's Eye usa) fica fora.
   Se o CDN/WebGL falhar, o globo canvas original continua —
   nunca tela preta. Rádio, notícias, ícones coloridos, Camadas e
   o botão Atualizar dentro do Monitor não são tocados. ===== */
(function () {
  "use strict";
  function T(fn) { try { return fn(); } catch (e) { return undefined; } }

  /* --- ajudantes puros (testáveis fora do navegador) --- */
  var LIMITES = { avioes: 250, portos: 200, satelites: 90, cameras: 600,
                  natureza: 250, cidades: 60, outros: 250, total: 1300, trilhas: 120 };
  function num(txt, re) {
    var m = String(txt || "").match(re);
    return m ? parseFloat(String(m[1]).replace(/\./g, "").replace(",", ".")) : NaN;
  }
  function altitudeDe(p) {
    if (!p) return 0;
    if (isFinite(p.alt)) return Math.max(0, p.alt);
    var d = p.description || "";
    var km = num(d, /altitude\s*([\d.,]+)\s*km/i);
    if (isFinite(km)) return km * 1000;
    var m = num(d, /altitude\s*([\d.,]+)\s*m\b/i);
    if (isFinite(m)) return m;
    if (p.layer === "satelites") return 550000;
    if (p.layer === "avioes") return 10000;
    if (p.layer === "cameras") return 40;
    return 0;
  }
  function rumoDe(p) {
    if (p && isFinite(p.hdg)) return p.hdg;
    var h = num(p && p.description, /rumo\s*([\d.,]+)°/i);
    return isFinite(h) ? h : NaN;
  }
  function categoriaDe(p, natural) {
    if (!p) return "outros";
    if (p.ship || p.layer === "portos") return "portos";
    if (p.layer === "avioes") return "avioes";
    if (p.layer === "satelites") return "satelites";
    if (p.layer === "cameras") return "cameras";
    if (p.layer && /^nat-/.test(p.layer)) return "natureza";
    if (natural && typeof p.type === "number" && natural[p.type]) return "natureza";
    return "outros";
  }
  function chaveCamada(p, natural) {
    if (!p) return "";
    if (p.layer) return p.layer;
    if (natural && typeof p.type === "number") return natural[p.type] || "";
    return "";
  }
  function visivelNaCamada(p, flags, natural) {
    if (!flags) return true;
    var k = chaveCamada(p, natural);
    if (k && Object.prototype.hasOwnProperty.call(flags, k)) return !!flags[k];
    if (categoriaDe(p, natural) === "natureza" &&
        Object.prototype.hasOwnProperty.call(flags, "eventos")) return !!flags.eventos;
    return true;
  }
  function idDe(p, cat) {
    if (p._gev) return "gev:" + p._gev;
    return cat + ":" + (p.name || "") + "@" +
      (Math.round(p.lat * 100) / 100) + "," + (Math.round(p.lng * 100) / 100);
  }
  /* Aplica tetos por categoria e total (celular não trava). */
  function limitar(pontos, natural) {
    var conta = {}, saida = [];
    for (var i = 0; i < pontos.length && saida.length < LIMITES.total; i++) {
      var p = pontos[i];
      if (!p || !isFinite(p.lat) || !isFinite(p.lng)) continue;
      var cat = categoriaDe(p, natural);
      conta[cat] = (conta[cat] || 0) + 1;
      if (conta[cat] > (LIMITES[cat] || LIMITES.outros)) continue;
      saida.push(p);
    }
    return saida;
  }
  function distGraus(a, b, c, d) {
    var x = (c - a), y = (d - b) * Math.cos(a * Math.PI / 180);
    return Math.sqrt(x * x + y * y);
  }
  function paisMaisPerto(lat, lng, paises, maxGraus) {
    var melhor = null, melhorD = Infinity;
    (paises || []).forEach(function (c) {
      if (!c || !isFinite(c.lat) || !isFinite(c.lng)) return;
      var d = distGraus(lat, lng, c.lat, c.lng);
      if (d < melhorD) { melhorD = d; melhor = c; }
    });
    return melhorD <= maxGraus ? melhor : null;
  }
  /* --- Cockpit: matemática pura (testável fora do navegador) ---
     Recriado no contexto do Radar a partir da ideia do cockpit do
     God's Eye View (MIT, © Bilawal Sidhu,
     github.com/uhrichsam4/gods-eye-view): câmera dentro do voo
     rastreado, terreno real embaixo, HUD próprio, Esc sai.
     Nenhum código copiado; implementação nossa sobre o Cesium que
     o Radar já usa. */
  function clampNum(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function deltaAngulo(de, para) {
    var d = (para - de) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }
  function lerpAngulo(de, para, t) {
    if (!isFinite(de)) return para;
    if (!isFinite(para)) return de;
    var v = de + deltaAngulo(de, para) * clampNum(t, 0, 1);
    return ((v % 360) + 360) % 360;
  }
  /* Inclinação estimada da curva: rumo mudando = asa inclinada.
     Sem dado de roll no ADS-B aberto, é estimativa declarada. */
  function bankDeTaxa(taxaGrausSeg) {
    if (!isFinite(taxaGrausSeg)) return 0;
    return clampNum(taxaGrausSeg * 6, -25, 25);
  }
  function pitchDeTaxa(metrosSeg) {
    if (!isFinite(metrosSeg)) return 0;
    return clampNum(metrosSeg * 0.35, -8, 8);
  }
  function velocidadeDe(p) {
    if (!p) return NaN;
    if (isFinite(p.spd)) return p.spd;
    return num(p.description, /velocidade\s*([\d.,]+)\s*km\/h/i);
  }
  function ehAviao(p) {
    return !!(p && isFinite(p.lat) && isFinite(p.lng) &&
      (p.layer === "avioes" ||
       /avi[ãa]o|voo militar|flight/i.test((p.kind || "") + " " + (p.name || ""))));
  }
  /* TV Philips/TitanOS: a página da TV é a mesma do site, mas a GPU,
     a memória e o navegador são bem mais fracos que os do celular.
     Detectar a TV permite esperar mais pelo CDN/imagery e abrir o
     Cesium num perfil leve, em vez de cair cedo pro globo canvas. */
  function ehTV(url, ua, largura, altura) {
    var u = String(url || ""), agente = String(ua || "");
    if (/[?&]tv=1(?:&|#|$)/i.test(u)) return true;
    if (/\/tv\/(index\.html)?([?#]|$)/i.test(u)) return true; /* André 2026-12-27: abriu /tv/ = TV, perfil leve sempre */
    if (/TitanOS\/|WhaleTV\/|SmartTvA\/|HbbTV|SmartTV|NetTV|Philips.*TV|TV.*Philips/i
        .test(agente)) return true;
    return /microtexa\.github\.io/i.test(u) &&
      Number(largura) >= 1280 && Number(altura) >= 720 &&
      /TV|Titan|Philips|Opera/i.test(agente);
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports.cesium = { LIMITES: LIMITES, altitudeDe: altitudeDe,
      rumoDe: rumoDe, categoriaDe: categoriaDe, chaveCamada: chaveCamada,
      visivelNaCamada: visivelNaCamada, idDe: idDe, limitar: limitar,
      paisMaisPerto: paisMaisPerto, deltaAngulo: deltaAngulo,
      lerpAngulo: lerpAngulo, bankDeTaxa: bankDeTaxa,
      pitchDeTaxa: pitchDeTaxa, velocidadeDe: velocidadeDe,
      ehAviao: ehAviao, ehTV: ehTV };
  }
  if (typeof document === "undefined") return;

  /* --- tirar a parte de Cartões (capítulo do Monitor mundial:
     ações de empresas de pagamentos). Só esse botão some; rádio,
     notícias e os outros capítulos ficam. --- */
  function tirarCartoes() {
    T(function () {
      document.querySelectorAll("#hub button").forEach(function (b) {
        var titulo = b.querySelector ? b.querySelector("b") : null;
        var texto = (titulo ? titulo.textContent : b.textContent || "").trim();
        if (texto === "Cartões" && b.style.display !== "none") {
          b.style.display = "none";
          b.setAttribute("data-mx-sem-cartoes", "1");
        }
      });
    });
  }
  tirarCartoes();
  T(function () {
    new MutationObserver(tirarCartoes).observe(document.body,
      { childList: true, subtree: true });
  });
  setInterval(tirarCartoes, 2000);

  var stage = document.getElementById("stage");
  var canvasOriginal = document.getElementById("space");
  if (!stage || !canvasOriginal || window.__mxCesium) return;
  window.__mxCesium = "carregando";

  var EH_TV = !window.__mxNoApp && ehTV(
    window.location && window.location.href,
    window.navigator && window.navigator.userAgent,
    Math.max(window.innerWidth || 0,
      (window.screen && window.screen.width) || 0),
    Math.max(window.innerHeight || 0,
      (window.screen && window.screen.height) || 0));
  window.__mxEhTV = EH_TV;
  window.__mxCesiumDiagnostico = {
    ehTV: EH_TV, perfil: EH_TV ? "tv-muito-leve" : "normal",
    cdn: "", tentativasCdn: 0, imagery: "", motivoFallback: "",
    tilesBaseProntos: false, globoClaro: true
  };
  if (EH_TV) {
    /* Foto do André 2026-12-25 18:35: Cesium abriu na TV mas ficou
       azul só com pontos, sem foto de satélite — pesado demais pra
       TV (720 pontos + modelos 3D + 2 camadas de imagery competindo
       com os tiles). TV agora é MUITO leve: poucos pontos no total,
       câmeras do Brasil/Reino Unido continuam na frente. Celular e
       site de PC não mudam. */
    LIMITES.avioes = 40; LIMITES.portos = 20; LIMITES.satelites = 15;
    LIMITES.cameras = 60; LIMITES.natureza = 30; LIMITES.outros = 20;
    LIMITES.cidades = 20; LIMITES.total = 165; LIMITES.trilhas = 0;
    T(function () {
      window.__mxCesiumDiagnostico.limitePontos = LIMITES.total;
      window.__mxCesiumDiagnostico.resolucao = 0.5;
    });
  }

  var CDNS = [
    "https://cesium.com/downloads/cesiumjs/releases/1.124/Build/Cesium/",
    "https://cdn.jsdelivr.net/npm/cesium@1.124.0/Build/Cesium/",
    "https://unpkg.com/cesium@1.124.0/Build/Cesium/"
  ];
  var CDN = CDNS[0];
  var cargaCesiumAtual = 0, cssCesiumCarregado = {};
  var viewer = null, box = null, girando = true, pausaGiroAte = 0;
  var prediosIon = null, ionLigado = false;
  var fonteImagery = "esri"; /* confirmado por teste de tile antes de abrir */
  var entidades = {};   /* id -> {ent, trilha, historico:[], ponto} */
  var icones = {}, modelosAviao = 0, perfilBaixoTV = false;
  var ultimoSync = 0, assinaturaFlags = "";

  function icone(emoji, cor) {
    var chave = emoji + cor;
    if (icones[chave]) return icones[chave];
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var x = c.getContext("2d");
    x.beginPath(); x.arc(32, 32, 27, 0, 6.2832);
    x.fillStyle = cor; x.fill();
    x.lineWidth = 4; x.strokeStyle = "rgba(255,255,255,.92)"; x.stroke();
    x.font = "30px system-ui"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(emoji, 32, 34);
    icones[chave] = c.toDataURL();
    return icones[chave];
  }
  var VISUAL = {
    avioes:    ["✈️", "rgba(104,34,245,.88)"],
    portos:    ["⚓", "rgba(197,9,225,.88)"],
    satelites: ["🛰️", "rgba(24,140,70,.90)"],
    cameras:   ["📹", "rgba(245,34,202,.85)"],
    natureza:  ["🌋", "rgba(245,80,34,.90)"],
    cidades:   ["📍", "rgba(4,90,80,.90)"],
    outros:    ["●",  "rgba(30,110,200,.88)"]
  };
  function corDoPonto(p, cat) {
    return (p && typeof p.paint === "string" && p.paint) || VISUAL[cat][1];
  }

  function falhar(motivo) {
    /* Fallback honesto: remove overlay Cesium e controles do sensor,
       globo canvas original volta/continua. Nunca página de erro. */
    window.__mxCesium = "fallback:" + motivo;
    T(function () {
      window.__mxCesiumDiagnostico.motivoFallback = String(motivo || "");
    });
    T(function () { if (viewer && viewer.destroy) viewer.destroy(); });
    T(function () { if (box) box.remove(); });
    T(function () {
      document.querySelectorAll("[data-gev-bar]").forEach(function (el) {
        el.style.display = "none";
      });
      var hud = document.querySelector("[aria-label='HUD tático']");
      if (hud) hud.style.display = "none";
    });
    T(function () { canvasOriginal.style.visibility = ""; });
    box = null; viewer = null; prediosIon = null; ionLigado = false;
    T(function () {
      if (typeof window.__mxLimparIframesErro === "function") {
        window.__mxLimparIframesErro();
      }
    });
  }
  window.__mxFalharCesium = falhar;
  /* Nunca deixar o WebView navegar pra endereço interno quebrado
     (appassets.androidplatform.net/...) — era a página de erro da foto. */
  T(function () {
    document.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (a && /appassets\.androidplatform\.net/.test(a.href || "")) {
        ev.preventDefault(); ev.stopPropagation();
      }
    }, true);
  });

  function carregarCesium(indiceCdn) {
    /* Base absoluta ANTES do Cesium.js: Workers/Assets/Widgets resolvem
       no CDN, nunca relativos a appassets.androidplatform.net (app).
       Na TV, um CDN lento/bloqueado não derruba o 3D: espera 60s e
       tenta o próximo CDN (oficial -> jsDelivr -> unpkg), todos com
       a mesma versão 1.124 e os mesmos Workers/Assets. */
    var indice = indiceCdn || 0;
    CDN = CDNS[indice] || CDNS[0];
    var carga = ++cargaCesiumAtual;
    window.CESIUM_BASE_URL = CDN;
    T(function () {
      window.__mxCesiumDiagnostico.cdn = CDN;
      window.__mxCesiumDiagnostico.tentativasCdn = indice + 1;
    });
    if (!cssCesiumCarregado[CDN]) {
      cssCesiumCarregado[CDN] = true;
      var css = document.createElement("link");
      css.rel = "stylesheet"; css.href = CDN + "Widgets/widgets.css";
      document.head.appendChild(css);
    }
    var s = document.createElement("script");
    s.src = CDN + "Cesium.js";
    s.async = true;
    function tentarProximoCdn(motivo) {
      if (carga !== cargaCesiumAtual || viewer) return;
      if (indice + 1 < CDNS.length) {
        window.__mxCesium = "carregando-cdn-reserva";
        carregarCesium(indice + 1);
      } else {
        falhar(motivo);
      }
    }
    var prazo = setTimeout(function () {
      if (!viewer) tentarProximoCdn("cdn-lento");
    }, EH_TV ? 60000 : 15000);
    s.onload = function () {
      if (carga !== cargaCesiumAtual || viewer) return;
      clearTimeout(prazo);
      if (typeof Cesium === "undefined") {
        tentarProximoCdn("cdn-sem-cesium"); return;
      }
      /* Prova real antes de abrir: worker tem que resolver no CDN
         absoluto escolhido. Se resolver em appassets/relativo, nem
         tenta o 3D — na TV tenta outro CDN antes do fallback. */
      try {
        if (Cesium.buildModuleUrl) {
          if (Cesium.buildModuleUrl.setBaseUrl) {
            Cesium.buildModuleUrl.setBaseUrl(CDN);
          }
          var prova = String(Cesium.buildModuleUrl(
            "Workers/createGeometry.js") || "");
          window.__mxCesiumWorkerUrl = prova;
          if (prova.indexOf(CDN) !== 0) {
            tentarProximoCdn("worker-nao-absoluto"); return;
          }
        }
      } catch (e) { tentarProximoCdn("worker-prova"); return; }
      /* App, TV e site: imagery Esri DIRETA, sem teste prévio de
         tile com Image. Foto do André 2026-12-25 18:41 (app):
         globo PRETO só com nomes/pinos — o teste não garantia os
         tiles reais do Cesium e segurava a abertura. Abre já com
         a Esri e a vigilância dentro do Viewer troca de fonte se
         os tiles REAIS da camada base falharem/travarem:
         Esri server -> Esri services -> OSM -> CARTO -> canvas. */
      fonteImagery = "esri";
      T(function () {
        window.__mxCesiumDiagnostico.imagery = "esri-direta-sem-teste";
      });
      T(iniciar) || falhar("iniciar");
      return;
    };
    s.onerror = function () {
      clearTimeout(prazo);
      tentarProximoCdn("cdn");
    };
    document.head.appendChild(s);
  }

  function provedorEsri(servico, credito, host) {
    return new Cesium.UrlTemplateImageryProvider({
      url: "https://" + (host || "server.arcgisonline.com") +
        "/ArcGIS/rest/services/" + servico + "/MapServer/tile/{z}/{y}/{x}",
      credit: credito, maximumLevel: EH_TV ? 15 : 18,
      tileWidth: 256, tileHeight: 256, hasAlphaChannel: false
    });
  }
  function provedorOsm() {
    return new Cesium.UrlTemplateImageryProvider({
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      credit: "© OpenStreetMap contributors",
      maximumLevel: EH_TV ? 16 : 19, tileWidth: 256, tileHeight: 256
    });
  }
  /* Última reserva da TV: mapa CARTO (não é satélite, mas é mapa
     visível em vez de globo azul vazio). Só entra se Esri nos dois
     hosts e OSM falharem nos tiles reais. */
  function provedorCarto() {
    return new Cesium.UrlTemplateImageryProvider({
      url: "https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
      credit: "© OpenStreetMap contributors © CARTO",
      maximumLevel: 16, tileWidth: 256, tileHeight: 256
    });
  }

  /* Globo CLARO sempre (app/TV/site): sem iluminação dia/noite,
     sem HDR escurecendo, camada base opaca e clara. Reafirmado na
     abertura, ao trocar de fonte, ao ligar o ion na mão e a cada
     2s — nada (ion/terreno/sensor) deixa a foto preta. */
  function globoClaro() {
    T(function () {
      if (!viewer) return;
      var cena = viewer.scene, globo = cena.globe;
      globo.enableLighting = false;
      globo.dynamicAtmosphereLighting = false;
      globo.showGroundAtmosphere = false;
      cena.highDynamicRange = false;
      globo.baseColor = Cesium.Color.fromCssColorString("#1d74b8");
      var camadas = viewer.imageryLayers;
      for (var i = 0; i < camadas.length; i++) {
        var camada = camadas.get(i);
        if (i === 0) camada.show = true;
        else if (window.__mxFotoClaraPronta) camada.show = true;
        camada.alpha = i === 0 ? 1 : (i === 1 ? 1 : 0.92);
        camada.brightness = i === 0 ? 1.12 : 1;
        camada.contrast = 1;
        camada.gamma = 1;
        camada.hue = 0;
        camada.saturation = 1;
      }
    });
  }
  window.__mxGloboClaro = globoClaro;

  /* Cesium ion com o token guardado SÓ no aparelho (campo no painel
     Monitor). Terreno mundial (asset 1) + prédios OSM 3D (asset
     96188). Qualquer erro: segue Esri/Ellipsoid, sem quebrar. */
  function aplicarIon(token) {
    return new Promise(function (resolve) {
      try {
        if (!token || typeof Cesium === "undefined" || !viewer) {
          resolve(false); return;
        }
        Cesium.Ion.defaultAccessToken = token;
        var terreno = Cesium.CesiumTerrainProvider.fromIonAssetId(1);
        var predios = prediosIon
          ? Promise.resolve(prediosIon)
          : Cesium.Cesium3DTileset.fromIonAssetId(96188);
        Promise.all([terreno, predios]).then(function (r) {
          try {
            if (!viewer) { resolve(false); return; }
            viewer.terrainProvider = r[0];
            if (!prediosIon) {
              prediosIon = r[1];
              try {
                prediosIon.maximumScreenSpaceError = EH_TV ? 32 : 24;
              } catch (e) {}
              viewer.scene.primitives.add(prediosIon);
            }
            ionLigado = true;
            window.__mxCesiumIon = "ligado-manual";
            globoClaro(); /* ion nunca escurece a foto */
            resolve(true);
          } catch (e) { resolve(false); }
        }).catch(function () {
          /* Erro no ion: volta pro elipsoide sem prédios e foto
             clara continua — nunca globo preto por causa do ion. */
          T(function () {
            if (viewer) {
              viewer.terrainProvider =
                new Cesium.EllipsoidTerrainProvider();
              if (prediosIon) {
                viewer.scene.primitives.remove(prediosIon);
                prediosIon = null;
              }
            }
          });
          ionLigado = false;
          window.__mxCesiumIon = "erro-sem-escurecer";
          globoClaro();
          resolve(false);
        });
      } catch (e) { resolve(false); }
    });
  }
  function removerIon() {
    try {
      if (viewer) {
        viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
        if (prediosIon) {
          viewer.scene.primitives.remove(prediosIon);
          prediosIon = null;
        }
      }
      ionLigado = false;
      window.__mxCesiumIon = "removido";
    } catch (e) {}
  }
  window.__mxAplicarIon = aplicarIon;
  window.__mxRemoverIon = removerIon;

  function iniciar() {
    if (typeof Cesium === "undefined") return false;
    try { return iniciarInterno(false); }
    catch (e) {
      /* TV: se o Viewer nem nascer no perfil leve (WebGL/GPU/memória),
         tenta uma vez no ultra-leve WebGL1 antes de desistir. */
      if (EH_TV && !viewer) {
        T(function () { if (box) box.remove(); });
        box = null;
        try { return iniciarInterno(true); }
        catch (e2) {
          falhar("iniciar-tv:" + (e2 && e2.message || e2));
          return false;
        }
      }
      falhar("iniciar:" + (e && e.message || e)); return false;
    }
  }
  function iniciarInterno(baixo) {
    perfilBaixoTV = !!baixo;
    T(function () {
      window.__mxCesiumDiagnostico.perfil = baixo ? "tv-ultra-leve" :
        (EH_TV ? "tv-muito-leve" : "normal");
    });
    box = document.createElement("div");
    box.id = "mxCesium";
    box.setAttribute("aria-label", "Globo 3D fotorrealista");
    box.style.cssText = "position:absolute;inset:0;width:100%;height:100%;" +
      "z-index:1;background:radial-gradient(circle at 50% 42%,#14507e,#07182b 75%)";
    stage.insertBefore(box, canvasOriginal.nextSibling);

    viewer = new Cesium.Viewer(box, {
      animation: false, timeline: false, baseLayerPicker: false,
      geocoder: false, homeButton: false, sceneModePicker: false,
      navigationHelpButton: false, fullscreenButton: false,
      infoBox: false, selectionIndicator: false,
      /* André 2026-12-27: mapa escuro mesmo online. Base = foto
         da Terra EMBUTIDA no arquivo (NASA Blue Marble, dominio
         publico, 1024x512): pinta na hora, sem rede, nunca preto.
         Esri entra por cima e so aparece com tile claro conferido. */
      baseLayer: new Cesium.ImageryLayer(
        new Cesium.SingleTileImageryProvider({
          url: "data:image/jpeg;base64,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",
          rectangle: Cesium.Rectangle.fromDegrees(-180,-90,180,90),
          credit: "NASA Blue Marble"
        }),
        { alpha: 1, brightness: 1.15, contrast: 1, gamma: 1,
          saturation: 1, show: true }),
      terrainProvider: new Cesium.EllipsoidTerrainProvider(),
      requestRenderMode: false,
      targetFrameRate: EH_TV ? (baixo ? 15 : 20) : undefined,
      contextOptions: {
        requestWebgl1: !!baixo,
        allowTextureFilterAnisotropic: !EH_TV,
        webgl: {
          alpha: false,
          antialias: !EH_TV,
          powerPreference: EH_TV ? "low-power" : "default"
        }
      }
    });
    /* Nomes de cidades/países por cima da foto de satélite. */
    var nomesAdicionados = false;
    function adicionarNomes() {
      if (nomesAdicionados || baixo || EH_TV || !viewer) return;
      nomesAdicionados = true;
      T(function () {
        var nomes = viewer.imageryLayers.addImageryProvider(
          provedorEsri("Reference/World_Boundaries_and_Places", "Esri"));
        nomes.alpha = 0.92;
        globoClaro();
      });
    }
    /* Imagery direta com cadeia de reserva pelos tiles REAIS:
       TV: Esri(server) -> Esri(services) -> OSM -> CARTO.
       Fora da TV: Esri -> OSM, como antes.
       Troca só se nenhum tile ficou pronto: erro isolado com foto
       já na tela não troca nada. Na TV, se os tiles travarem sem
       erro (rede pendurada), um vigia de tempo força a próxima
       fonte a cada 20s em vez de ficar azul pra sempre. */
    var errosTile = 0, maxTilesFila = 0;
    var tilesProntos = false;
    var sucessosTile = 0, pendentesTile = 0;
    var inicioFonte = Date.now(), inicioImagery = Date.now();
    var ultimaAtividadeTile = Date.now();
    var proximasFontes = [
      { nome: "esri-services", criar: function () {
          return provedorEsri("World_Imagery",
            "Esri, Maxar, Earthstar Geographics",
            "services.arcgisonline.com"); } },
      { nome: "osm", criar: provedorOsm },
      { nome: "carto", criar: provedorCarto }
    ];
    function tilesJaProntos() {
      /* Só tile REAL da camada BASE conta. Bug da foto 18:41:
         tile da camada de NOMES pronto marcava a foto como pronta
         e travava a reserva — globo preto só com nomes/pinos.
         globe.tilesLoaded também pode ser true com tudo falhando. */
      return tilesProntos;
    }
    function trocarFonte(motivo) {
      if (!viewer || tilesJaProntos() || !proximasFontes.length) return false;
      var proxima = proximasFontes.shift();
      errosTile = 0; maxTilesFila = 0; sucessosTile = 0;
      pendentesTile = 0; inicioFonte = Date.now();
      ultimaAtividadeTile = Date.now();
      return !!T(function () {
        window.__mxCesiumDiagnostico.imagery =
          proxima.nome + "-reserva-" + motivo;
        if (viewer.imageryLayers.length > 1)
          viewer.imageryLayers.remove(viewer.imageryLayers.get(1), true);
        var camada = viewer.imageryLayers.addImageryProvider(
          proxima.criar(), 1);
        camada.show = false; camada.alpha = 1; camada.brightness = 1.12;
        window.__mxCamadaFoto = camada;
        vigiarImagery(camada.imageryProvider);
        globoClaro();
        return true;
      });
    }
    function vigiarImagery(provedor) {
      T(function () {
        provedor.errorEvent.addEventListener(function () {
          errosTile++; ultimaAtividadeTile = Date.now();
          if (errosTile > 6 && sucessosTile === 0) trocarFonte("erro");
        });
      });
      /* Sucesso REAL da base: embrulha requestImage do provedor
         base. Nome/pino pronto NÃO marca foto pronta. */
      T(function () {
        if (!provedor || provedor.__mxVigiado ||
            typeof provedor.requestImage !== "function") return;
        provedor.__mxVigiado = true;
        var original = provedor.requestImage;
        provedor.requestImage = function () {
          var resultado;
          pendentesTile++; ultimaAtividadeTile = Date.now();
          try {
            resultado = original.apply(provedor, arguments);
          } catch (e) {
            pendentesTile--; errosTile++;
            if (errosTile > 6 && sucessosTile === 0) trocarFonte("erro");
            throw e;
          }
          if (resultado && typeof resultado.then === "function") {
            return resultado.then(function (imagem) {
              pendentesTile--; ultimaAtividadeTile = Date.now();
              if (imagem) {
                /* Tile preto nao conta: amostra luminancia. */
                var claro = true;
                try {
                  var cv = document.createElement("canvas");
                  cv.width = cv.height = 16;
                  var cx = cv.getContext("2d");
                  cx.drawImage(imagem, 0, 0, 16, 16);
                  var px = cx.getImageData(0, 0, 16, 16).data, soma = 0;
                  for (var q = 0; q < px.length; q += 4)
                    soma += px[q] + px[q+1] + px[q+2];
                  claro = soma / (256 * 3) > 18;
                } catch (e) {}
                if (!claro) {
                  errosTile++;
                  if (errosTile > 6 && sucessosTile === 0)
                    trocarFonte("tile-preto");
                  return imagem;
                }
                sucessosTile++;
                if (sucessosTile >= 3) {
                  tilesProntos = true;
                  window.__mxFotoClaraPronta = true;
                  if (window.__mxCamadaFoto)
                    window.__mxCamadaFoto.show = true;
                  adicionarNomes();
                  T(function () {
                    window.__mxCesiumDiagnostico.tilesBaseProntos = true;
                    window.__mxCesiumDiagnostico.tilesBaseSucessos =
                      sucessosTile;
                  });
                }
              }
              return imagem;
            }, function (erro) {
              pendentesTile--; errosTile++;
              ultimaAtividadeTile = Date.now();
              if (errosTile > 6 && sucessosTile === 0) {
                trocarFonte("erro");
              }
              throw erro;
            });
          }
          pendentesTile--;
          if (resultado) { sucessosTile++; tilesProntos = true; }
          return resultado;
        };
      });
    }
    /* Esri por cima da foto embutida, escondida ate tile claro. */
    var camadaEsri = viewer.imageryLayers.addImageryProvider(
      provedorEsri("World_Imagery","Esri, Maxar, Earthstar Geographics"), 1);
    camadaEsri.show = false; camadaEsri.alpha = 1; camadaEsri.brightness = 1.12;
    window.__mxCamadaFoto = camadaEsri;
    vigiarImagery(camadaEsri.imageryProvider);
    /* Vigia de tempo em TODAS as plataformas: sem tile real da
       base no prazo, próxima fonte; acabaram as fontes e nada
       pintou, volta o globo canvas original — nunca preto. */
    /* Foto André 2026-12-27 02:32: globo preto, rede fraca no app.
       O vigia antigo trocava de fonte a cada 15s e descartava o
       download em andamento — em rede lenta a foto nunca completava.
       Agora: só troca sem NENHUM tile e sem atividade recente, com
       paciência (30s app/site, 35s TV por fonte); havendo tile
       chegando, espera. Canvas só após 3min sem nenhum tile. */
    (function vigiaTempoImagery() {
      setTimeout(function () {
        if (!viewer || tilesJaProntos()) return;
        var agora = Date.now();
        var semAtividade = agora - ultimaAtividadeTile > 20000;
        var prazoFonte = agora - inicioFonte > (EH_TV ? 35000 : 30000);
        if (sucessosTile > 0) { vigiaTempoImagery(); return; }
        if (prazoFonte && (semAtividade || errosTile >= 3 ||
            pendentesTile === 0)) {
          if (proximasFontes.length) trocarFonte("tempo");
          else if (agora - inicioImagery > 180000) {
            falhar("imagery-tiles"); return;
          }
        }
        vigiaTempoImagery();
      }, 5000);
    })();

    var cena = viewer.scene, globo = cena.globe;
    /* TV: sem atmosfera/skybox/sol/lua/FXAA/antialias — a foto de
       satélite continua, o custo de GPU cai muito. */
    T(function () { cena.skyAtmosphere.show = !EH_TV; });
    T(function () { if (cena.skyBox) cena.skyBox.show = !EH_TV; });
    T(function () { if (cena.sun) cena.sun.show = false; });
    T(function () { if (cena.moon) cena.moon.show = false; });
    T(function () {
      cena.backgroundColor = Cesium.Color.fromCssColorString("#020611");
    });
    cena.fog.enabled = false;
    /* Dia sempre: sem iluminação dia/noite, sem HDR, foto clara
       (globoClaro reafirma a cada 2s e após ion/troca de fonte). */
    globoClaro();
    /* TV muito leve: erro de tela alto = tiles de nível baixo (foto
       aparece rápido e nítida o bastante de longe), metade da
       resolução do painel e cache de tiles pequeno. */
    globo.maximumScreenSpaceError = baixo ? 10 :
      (EH_TV ? 8 : (window.__mxNoApp ? 6 : 2));
    viewer.resolutionScale = baixo ? 0.4 :
      (EH_TV ? 0.5 : (window.__mxNoApp ? 0.75 :
        Math.min(window.devicePixelRatio || 1, 1.5)));
    T(function () { globo.tileCacheSize = EH_TV ? 24 : 100; });
    T(function () {
      if (EH_TV) {
        cena.highDynamicRange = false;
        if ("msaaSamples" in cena) cena.msaaSamples = 1;
        if ("loadingDescendantLimit" in globo) {
          globo.loadingDescendantLimit = 8;
        }
      }
    });
    T(function () {
      if (EH_TV) {
        globo.preloadAncestors = false;
        globo.preloadSiblings = false;
      } else {
        globo.preloadAncestors = true;
        globo.preloadSiblings = true;
      }
    });
    T(function () {
      cena.postProcessStages.fxaa.enabled = !window.__mxNoApp && !EH_TV;
    });
    /* Crédito da fonte pequeno, sem cobrir os ícones. */
    T(function () {
      var cred = box.querySelector(".cesium-widget-credits");
      if (cred) cred.style.cssText =
        "position:absolute;right:4px;bottom:2px;font-size:8px;opacity:.55;" +
        "pointer-events:none;max-width:55%";
      box.querySelectorAll(".cesium-credit-logoContainer img").forEach(
        function (img) { img.style.height = "11px"; img.style.width = "auto"; });
    });

    /* Vista inicial: Brasil/Atlântico, igual à abertura do Radar. */
    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(-46, -12, 16500000),
      orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 }
    });
    var ctrl = cena.screenSpaceCameraController;
    ctrl.minimumZoomDistance = 180;        /* até a rua */
    ctrl.maximumZoomDistance = 60000000;
    ctrl.enableTilt = true;

    /* Contexto WebGL perdido na TV: espera restaurar uma vez antes
       de cair pro canvas. */
    T(function () {
      var perdasWebgl = 0;
      var telaCesium = viewer.scene.canvas;
      telaCesium.addEventListener("webglcontextlost", function (ev) {
        ev.preventDefault();
        perdasWebgl++;
        if (EH_TV && perdasWebgl === 1) {
          window.__mxCesium = "webgl-recuperando-tv";
          setTimeout(function () {
            var gl = null;
            T(function () {
              gl = telaCesium.getContext("webgl2") ||
                telaCesium.getContext("webgl");
            });
            if (viewer && gl && !gl.isContextLost()) {
              window.__mxCesium = "ativo";
              T(function () { viewer.resize(); });
              T(function () { viewer.scene.requestRender(); });
            } else if (viewer) {
              falhar("webgl-perdido");
            }
          }, 5000);
        } else {
          falhar("webgl-perdido");
        }
      });
      telaCesium.addEventListener("webglcontextrestored", function () {
        if (viewer) {
          window.__mxCesium = "ativo";
          T(function () { viewer.resize(); });
          T(function () { viewer.scene.requestRender(); });
        }
      });
    });
    T(function () {
      globo.tileLoadProgressEvent.addEventListener(function (restam) {
        if (restam > maxTilesFila) maxTilesFila = restam;
        /* Foto pronta = fila zerou e nem todos os tiles falharam.
           Se todos falharam, tilesProntos fica false e a cadeia de
           reserva (erro/tempo) troca a fonte. */
        /* NÃO marca tilesProntos aqui: a fila mistura base+nomes e
           nome pronto escondia foto preta. Só requestImage da
           camada base marca (vigiarImagery). */
      });
      setTimeout(function () {
        /* Só cai pro canvas se TODAS as fontes falharem de verdade;
           com reserva restante, a cadeia continua tentando. */
        if (viewer && !tilesProntos && sucessosTile === 0 &&
            errosTile > 6 && !proximasFontes.length) {
          falhar("imagery-tiles");
        }
      }, 180000);
    });
    canvasOriginal.style.visibility = "hidden";
    window.__mxCesium = "ativo";
    /* Ion NUNCA liga sozinho (app/TV/site): terreno/prédios do
       ion competiam com a foto e o globo ficava preto só com
       nomes/pinos. Token salvo continua guardado; só liga na mão
       pelo painel Monitor (Salvar/Testar), e aí globoClaro()
       reafirma o dia. Sem ion, foto Esri direta é o padrão. */
    T(function () {
      var token = "";
      try {
        token = (typeof window.__mxTokenCesium === "function"
          ? window.__mxTokenCesium() : "") || "";
      } catch (e) {}
      window.__mxCesiumIon = token
        ? "guardado-manual-nao-automatico" : "sem-token";
    });
    globoClaro();
    ligarControles();
    ligarClique();
    /* TV: a foto de satélite entra primeiro; os poucos pontos só
       sincronizam 6s depois e depois a cada 10s. Fora da TV, 5s
       como antes. Assinatura de flags já nasce atual pra o vigia
       não sincronizar antes da hora. */
    assinaturaFlags = T(function () {
      return JSON.stringify(window.mxFlags || {});
    }) || "";
    if (EH_TV) {
      setTimeout(function () { T(function () { sincronizar(true); }); }, 6000);
    } else {
      sincronizar(true);
    }
    setInterval(function () { T(function () { sincronizar(false); }); },
      EH_TV ? 10000 : 5000);
    setInterval(vigiarFlagsESensor, 2000);
    T(function () {
      cena.preRender.addEventListener(function () {
        T(girarSeLigado);
      });
    });
    return true;
  }

  function girarSeLigado() {
    if (!viewer || !girando || document.hidden) return;
    if (Date.now() < pausaGiroAte) return;
    if (viewer.camera.positionCartographic.height < 3500000) return;
    viewer.camera.rotateRight(0.00035);
  }

  /* Botões +/−/⌖/Ⅱ existentes passam a mandar no globo 3D. */
  function ligarControles() {
    document.addEventListener("click", function (ev) {
      if (!viewer || !ev.target || !ev.target.closest) return;
      var b = ev.target.closest("#plus,#minus,#home,#spin");
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      var altura = viewer.camera.positionCartographic.height;
      if (b.id === "plus") viewer.camera.zoomIn(altura * 0.45);
      else if (b.id === "minus") viewer.camera.zoomOut(altura * 0.6);
      else if (b.id === "home") {
        T(function () { if (typeof closePanel === "function") closePanel(); });
        viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(-46, -12, 16500000),
          duration: 1.6
        });
      } else if (b.id === "spin") {
        girando = !girando;
        b.textContent = girando ? "Ⅱ" : "▷";
        T(function () { if (typeof spin === "function") spin(girando); });
      }
    }, true);
    ["pointerdown", "wheel", "touchstart"].forEach(function (tipo) {
      box.addEventListener(tipo, function () {
        pausaGiroAte = Date.now() + 20000;
      }, { passive: true });
    });
  }

  function abrirPonto(p) {
    if (!p) return;
    pausaGiroAte = Date.now() + 60000;
    T(function () {
      if (typeof openEvent === "function") { openEvent(p); return; }
      throw new Error("sem openEvent");
    }) || T(function () {
      var tag = document.getElementById("tag");
      if (tag) tag.textContent = (p.kind ? p.kind + " • " : "") + (p.name || "");
    });
  }

  function ligarClique() {
    var handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction(function (clique) {
      T(function () {
        var pegos = viewer.scene.drillPick(clique.position, 6) || [];
        for (var i = 0; i < pegos.length; i++) {
          var ent = pegos[i] && pegos[i].id;
          if (ent && ent.mxPonto) { abrirPonto(ent.mxPonto); return; }
          if (ent && ent.mxCidade) { abrirPonto(ent.mxCidade); return; }
        }
        /* Clique no país: país mais perto do ponto tocado abre o
           painel existente (TV/rádios/notícias daquele país). */
        var raio = viewer.camera.getPickRay(clique.position);
        var pos = raio && viewer.scene.globe.pick(raio, viewer.scene);
        if (!pos) return;
        var carto = Cesium.Cartographic.fromCartesian(pos);
        var la = Cesium.Math.toDegrees(carto.latitude);
        var lo = Cesium.Math.toDegrees(carto.longitude);
        var altura = viewer.camera.positionCartographic.height;
        var limite = altura > 9000000 ? 26 : altura > 2500000 ? 13 : 6;
        var pais = (typeof Si !== "undefined") ?
          paisMaisPerto(la, lo, Si, limite) : null;
        if (pais && typeof country === "function") {
          pausaGiroAte = Date.now() + 60000;
          country(pais);
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(
              pais.lng, pais.lat, Math.max(900000, altura * 0.45)),
            duration: 1.4
          });
        }
      });
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
  }

  function posicao(p) {
    return Cesium.Cartesian3.fromDegrees(p.lng, p.lat, altitudeDe(p));
  }

  function criarEntidade(p, cat) {
    var visual = VISUAL[cat] || VISUAL.outros;
    var rumo = rumoDe(p);
    /* TV: nenhum modelo glb (cada um é download + GPU competindo
       com os tiles); avião é marcador e o cockpit continua
       funcionando em qualquer um. Fora da TV, modelo como antes. */
    var tetoModelos = EH_TV ? 0 : Infinity;
    var comModelo = cat === "avioes" && modelosAviao < tetoModelos;
    if (comModelo) modelosAviao++;
    var ent = viewer.entities.add({
      position: posicao(p),
      /* Avião 3D em movimento (modelo CC BY 4.0 do God's Eye View,
         "boeing 747" by zairiq-123, via repo MIT; nariz -X).
         Longe, o billboard continua; perto, o modelo aparece. */
      model: comModelo ? {
        uri: "https://raw.githubusercontent.com/uhrichsam4/gods-eye-view/main/public/models/airplane.glb",
        scale: 1, minimumPixelSize: 56, maximumScale: 600,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 12000000)
      } : undefined,
      orientation: (cat === "avioes" && isFinite(rumo)) ?
        Cesium.Transforms.headingPitchRollQuaternion(posicao(p),
          new Cesium.HeadingPitchRoll(Cesium.Math.toRadians(rumo - 90), 0, 0)) :
        undefined,
      billboard: {
        image: icone(visual[0], corDoPonto(p, cat)),
        width: EH_TV ? 26 : (cat === "cidades" ? 26 : 30),
        height: EH_TV ? 26 : (cat === "cidades" ? 26 : 30),
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        rotation: (cat === "avioes" && isFinite(rumo)) ?
          -rumo * Math.PI / 180 : 0,
        alignedAxis: Cesium.Cartesian3.UNIT_Z,
        scaleByDistance: new Cesium.NearFarScalar(2e5, 1.15, 2.2e7, 0.55),
        disableDepthTestDistance: cat === "satelites" ? 0 : 4000000
      },
      label: (!EH_TV && (cat === "cidades" || cat === "avioes")) ? {
        text: String(p.name || "").slice(0, 26),
        font: "600 12px system-ui",
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.fromCssColorString("#021329"),
        outlineWidth: 3, style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -24),
        distanceDisplayCondition:
          new Cesium.DistanceDisplayCondition(0, cat === "cidades" ? 9000000 : 4500000)
      } : undefined
    });
    ent.mxPonto = p;
    ent.mxModelo = comModelo;
    return ent;
  }

  function atualizarTrilha(reg, p, cat) {
    if (EH_TV) return; /* TV leve: sem polilinhas de trilha */
    if (cat !== "avioes" && cat !== "portos" && cat !== "satelites") return;
    var ultimo = reg.historico[reg.historico.length - 1];
    if (!ultimo || Math.abs(ultimo[0] - p.lat) > 0.01 ||
        Math.abs(ultimo[1] - p.lng) > 0.01) {
      reg.historico.push([p.lat, p.lng, altitudeDe(p)]);
      if (reg.historico.length > 40) reg.historico.shift();
    }
    if (reg.historico.length < 2) return;
    var graus = [];
    reg.historico.forEach(function (h) { graus.push(h[1], h[0], h[2]); });
    var posicoes = Cesium.Cartesian3.fromDegreesArrayHeights(graus);
    if (!reg.trilha) {
      if (Object.keys(entidades).length > LIMITES.trilhas * 4) return;
      reg.trilha = viewer.entities.add({
        polyline: {
          positions: posicoes, width: 1.6,
          material: Cesium.Color.fromCssColorString("#ffd54f").withAlpha(0.75)
        }
      });
    } else {
      reg.trilha.polyline.positions = posicoes;
    }
  }

  /* Mesmas capitais/cidades famosas já marcadas no globo original. */
  var CIDADES_3D = [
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
  function cidadesComoPontos() {
    /* TV: só capitais/principais (marcadas com 1); fora, todas. */
    return CIDADES_3D.filter(function (c) {
      return !EH_TV || c[3] === 1;
    }).map(function (c) {
      return { name: c[0], lat: c[1], lng: c[2], layer: "cidades",
        kind: "Cidade",
        description: "Capital/cidade famosa. Aproxime o globo 3D até a " +
          "rua ou toque no país para TV, rádios e notícias de lá.",
        source: "Imagem Esri World Imagery • nomes Esri Reference",
        url: "https://www.openstreetmap.org/#map=13/" + c[1] + "/" + c[2] };
    });
  }

  function lerNatural() {
    return T(function () {
      return (typeof natural !== "undefined") ? natural : null;
    }) || null;
  }
  function coletarPontos() {
    var natural = lerNatural();
    var flags = window.mxFlags || null;
    var todos = [];
    T(function () {
      if (typeof layerPoints !== "undefined" && layerPoints) {
        todos = todos.concat(layerPoints);
      }
    });
    T(function () {
      if (typeof events !== "undefined" && events) {
        todos = todos.concat(events);
      }
    });
    todos = todos.filter(function (p) {
      return p && isFinite(p.lat) && isFinite(p.lng) &&
        visivelNaCamada(p, flags, natural);
    });
    if (EH_TV && todos.length > LIMITES.total) {
      /* Pré-corte numa passada só (câmeras Brasil/Reino Unido
         primeiro): a TV não ordena milhares de pontos a cada sync
         pra no fim mostrar poucos. */
      var contaPre = {}, pre = [];
      function tentarPre(p) {
        if (p._mxPre) return;
        var cat = categoriaDe(p, natural);
        contaPre[cat] = (contaPre[cat] || 0) + 1;
        if (contaPre[cat] > (LIMITES[cat] || LIMITES.outros)) return;
        p._mxPre = 1; pre.push(p);
      }
      todos.forEach(function (p) {
        if (categoriaDe(p, natural) === "cameras" &&
            (p.pais === "Brasil" || p.pais === "Reino Unido")) tentarPre(p);
      });
      todos.forEach(tentarPre);
      pre.forEach(function (p) { delete p._mxPre; });
      todos = pre;
    }
    /* Prioridade: aviões/navios/satélites/câmeras/natureza primeiro. */
    var ordem = { avioes: 0, portos: 1, satelites: 2, cameras: 3,
                  natureza: 4, outros: 5 };
    todos.sort(function (a, b) {
      var d = ordem[categoriaDe(a, natural)] - ordem[categoriaDe(b, natural)];
      if (d) return d;
      var pa = a.pais==="Brasil"?0:a.pais==="Reino Unido"?1:2;
      var pb = b.pais==="Brasil"?0:b.pais==="Reino Unido"?1:2;
      return pa-pb;
    });
    return { pontos: limitar(todos, natural), natural: natural };
  }

  /* Sincroniza entidades com as camadas existentes a cada 5s —
     mesma cadência da tela pedida pelo André. */
  function sincronizar(forcar) {
    if (!viewer || document.hidden) return;
    var agora = Date.now();
    if (!forcar && agora - ultimoSync < 4500) return;
    ultimoSync = agora;
    var coleta = coletarPontos();
    var vistos = {};
    coleta.pontos.forEach(function (p) {
      T(function () {
        var cat = categoriaDe(p, coleta.natural);
        var id = idDe(p, cat);
        vistos[id] = true;
        var reg = entidades[id];
        if (!reg) {
          reg = entidades[id] = { ent: criarEntidade(p, cat),
                                  trilha: null, historico: [] };
        } else {
          reg.ent.position = posicao(p);
          reg.ent.mxPonto = p;
          var rumo = rumoDe(p);
          if (cat === "avioes" && isFinite(rumo) && reg.ent.billboard) {
            reg.ent.billboard.rotation = -rumo * Math.PI / 180;
            reg.ent.orientation = Cesium.Transforms.headingPitchRollQuaternion(
              posicao(p), new Cesium.HeadingPitchRoll(
                Cesium.Math.toRadians(rumo - 90), 0, 0));
          }
        }
        atualizarTrilha(reg, p, cat);
      });
    });
    /* Cidades/capitais marcadas, clique abre o painel existente. */
    cidadesComoPontos().forEach(function (p) {
      T(function () {
        var id = "cidade:" + p.name;
        vistos[id] = true;
        if (!entidades[id]) {
          var ent = criarEntidade(p, "cidades");
          ent.mxCidade = p; ent.mxPonto = null;
          entidades[id] = { ent: ent, trilha: null, historico: [] };
        }
      });
    });
    Object.keys(entidades).forEach(function (id) {
      if (vistos[id]) return;
      T(function () {
        if (entidades[id].ent && entidades[id].ent.mxModelo &&
            modelosAviao > 0) modelosAviao--;
        viewer.entities.remove(entidades[id].ent);
        if (entidades[id].trilha) viewer.entities.remove(entidades[id].trilha);
      });
      delete entidades[id];
    });
    /* HUD original lê lat/lon globais: mantém no centro da câmera. */
    T(function () {
      var c = viewer.camera.positionCartographic;
      lat = Cesium.Math.toDegrees(c.latitude);
      lon = Cesium.Math.toDegrees(c.longitude);
    });
  }

  function vigiarFlagsESensor() {
    if (!viewer) return;
    globoClaro(); /* dia sempre, mesmo se ion/sensor mexer */
    var assinatura = T(function () {
      return JSON.stringify(window.mxFlags || {});
    }) || "";
    if (assinatura !== assinaturaFlags) {
      assinaturaFlags = assinatura;
      sincronizar(true);
    }
    /* Sensor NVG/FLIR/Noir/CRT existente também vale no globo 3D. */
    T(function () {
      var filtro = canvasOriginal.style.filter || "";
      if (box && box.style.filter !== filtro) box.style.filter = filtro;
    });
  }

  /* Atualização ao entrar/voltar: ressincroniza na hora. */
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) T(function () { sincronizar(true); });
  });
  window.addEventListener("pageshow", function () {
    T(function () { sincronizar(true); });
  });

  /* ===== Cockpit ao vivo (primeira pessoa) =====
     Tocar num avião -> botão no painel do ponto -> câmera dentro do
     voo no globo Cesium, seguindo posição/rumo reais (OpenSky/
     adsb.lol já nas camadas), HUD com horizonte artificial,
     altitude, velocidade, rumo e nome do voo. Sair (botão ou Esc)
     volta à vista anterior do globo. Sem painel solto: o HUD só
     existe durante o cockpit e some ao sair. Tetos pro celular:
     câmera a ~30 fps, texto do HUD 4x/s, horizonte redesenhado
     junto, nenhuma entidade nova no Cesium. */
  var cockpit = null; /* {ponto, hud, raf, salvo, ent, ...} */
  function fmtNum(v, un) {
    return isFinite(v) ? Math.round(v).toLocaleString("pt-BR") + un : "—";
  }
  function acharEntidade(p) {
    var achada = null;
    Object.keys(entidades).forEach(function (id) {
      var reg = entidades[id];
      if (reg && reg.ent && reg.ent.mxPonto === p) achada = reg.ent;
    });
    return achada;
  }
  function esconderModelo(ent, esconder) {
    if (!ent) return;
    ["model", "billboard", "label"].forEach(function (k) {
      T(function () { if (ent[k]) ent[k].show = !esconder; });
    });
  }
  function criarHud(p) {
    var hud = document.createElement("section");
    hud.id = "cockpit-hud";
    hud.setAttribute("aria-label", "Aircraft cockpit view");
    hud.style.cssText = "position:absolute;inset:0;z-index:6;pointer-events:none;" +
      "font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#7dffb0;" +
      "text-shadow:0 0 6px rgba(0,0,0,.85),0 1px 2px #000";
    function caixa(css) {
      var d = document.createElement("div");
      d.style.cssText = "position:absolute;background:rgba(2,18,10,.42);" +
        "border:1px solid rgba(125,255,176,.55);border-radius:10px;" +
        "padding:6px 10px;box-sizing:border-box;" + css;
      hud.appendChild(d);
      return d;
    }
    var topo = caixa("top:10px;left:10px;right:10px;display:flex;gap:10px;" +
      "align-items:center;justify-content:space-between;pointer-events:none");
    var titulo = document.createElement("div");
    titulo.style.cssText = "min-width:0;overflow:hidden;text-overflow:ellipsis;" +
      "white-space:nowrap;font-size:15px;font-weight:700";
    titulo.textContent = "🛩️ " + (p.name || "Voo");
    var sair = document.createElement("button");
    sair.type = "button";
    sair.textContent = "✕ Sair do cockpit";
    sair.style.cssText = "pointer-events:auto;flex:0 0 auto;background:rgba(2,18,10,.75);" +
      "color:#7dffb0;border:1px solid rgba(125,255,176,.7);border-radius:9px;" +
      "padding:9px 12px;font:inherit;font-size:13px;cursor:pointer";
    sair.onclick = function () { sairCockpit(); };
    topo.appendChild(titulo); topo.appendChild(sair);
    var altBox = caixa("left:10px;top:50%;transform:translateY(-50%);text-align:center");
    altBox.innerHTML = "<div style='font-size:11px;opacity:.85'>ALTITUDE</div>" +
      "<div data-cp='alt' style='font-size:19px;font-weight:700'>—</div>";
    var velBox = caixa("right:10px;top:50%;transform:translateY(-50%);text-align:center");
    velBox.innerHTML = "<div style='font-size:11px;opacity:.85'>VELOCIDADE</div>" +
      "<div data-cp='vel' style='font-size:19px;font-weight:700'>—</div>";
    var rumoBox = caixa("left:50%;bottom:12px;transform:translateX(-50%);text-align:center;min-width:190px");
    rumoBox.innerHTML = "<div data-cp='rumo' style='font-size:17px;font-weight:700'>RUMO —</div>" +
      "<div data-cp='estado' style='font-size:11px;opacity:.9'>voo ao vivo • Esc sai</div>";
    var cv = document.createElement("canvas");
    cv.width = 230; cv.height = 150;
    cv.setAttribute("aria-label", "Horizonte artificial");
    cv.style.cssText = "position:absolute;left:50%;top:50%;" +
      "transform:translate(-50%,-50%);width:min(230px,52vw);height:auto";
    hud.appendChild(cv);
    stage.appendChild(hud);
    return { hud: hud, titulo: titulo, cv: cv,
      alt: altBox.querySelector("[data-cp='alt']"),
      vel: velBox.querySelector("[data-cp='vel']"),
      rumo: rumoBox.querySelector("[data-cp='rumo']"),
      estado: rumoBox.querySelector("[data-cp='estado']") };
  }
  function desenharHorizonte(cv, bankGraus, pitchGraus) {
    var c = cv.getContext("2d"), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    c.save();
    c.beginPath(); c.arc(W / 2, H / 2, 66, 0, 6.2832); c.clip();
    c.translate(W / 2, H / 2);
    c.rotate(-bankGraus * Math.PI / 180);
    var dy = pitchGraus * 3;
    c.fillStyle = "rgba(38,110,180,.55)"; c.fillRect(-90, -90 + dy, 180, 90);
    c.fillStyle = "rgba(122,74,33,.55)"; c.fillRect(-90, dy, 180, 90);
    c.strokeStyle = "#eafff1"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-90, dy); c.lineTo(90, dy); c.stroke();
    c.lineWidth = 1; c.strokeStyle = "rgba(234,255,241,.75)";
    [-20, -10, 10, 20].forEach(function (g) {
      var y = dy - g * 3, w = g % 20 === 0 ? 34 : 20;
      c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke();
    });
    c.restore();
    c.strokeStyle = "rgba(125,255,176,.8)"; c.lineWidth = 2;
    c.beginPath(); c.arc(W / 2, H / 2, 66, 0, 6.2832); c.stroke();
    /* símbolo fixo da aeronave */
    c.strokeStyle = "#ffda4b"; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(W / 2 - 52, H / 2); c.lineTo(W / 2 - 16, H / 2);
    c.lineTo(W / 2 - 16, H / 2 + 9);
    c.moveTo(W / 2 + 52, H / 2); c.lineTo(W / 2 + 16, H / 2);
    c.lineTo(W / 2 + 16, H / 2 + 9);
    c.stroke();
    c.fillStyle = "#ffda4b";
    c.beginPath(); c.arc(W / 2, H / 2, 3, 0, 6.2832); c.fill();
  }
  function entrarCockpit(p, statusEl) {
    try {
      if (!ehAviao(p)) return false;
      if (!viewer || typeof Cesium === "undefined") {
        if (statusEl) statusEl.textContent =
          "🛩️ Cockpit ao vivo precisa do globo 3D (agora está no reserva).";
        return false;
      }
      if (cockpit) sairCockpit(true);
      var cam = viewer.camera;
      var salvo = {
        destino: Cesium.Cartesian3.clone(cam.position),
        heading: cam.heading, pitch: cam.pitch, roll: cam.roll
      };
      var hud = criarHud(p);
      cockpit = {
        ponto: p, hud: hud, salvo: salvo, ent: acharEntidade(p),
        lat: p.lat, lng: p.lng, alt: altitudeDe(p),
        rumo: isFinite(rumoDe(p)) ? rumoDe(p) : 0,
        rumoAnt: null, altAnt: null, tAnt: 0, bank: 0, pitch: 0,
        ultimoFrame: 0, ultimoTexto: 0, ultimoVisto: Date.now(), raf: 0
      };
      esconderModelo(cockpit.ent, true);
      girando = false;
      pausaGiroAte = Date.now() + 3600000;
      window.__mxCockpit = "ativo";
      cockpit.raf = requestAnimationFrame(passoCockpit);
      return true;
    } catch (e) {
      if (statusEl) statusEl.textContent = "🛩️ Não consegui abrir o cockpit agora.";
      T(function () { sairCockpit(true); });
      return false;
    }
  }
  function passoCockpit(t) {
    if (!cockpit) return;
    cockpit.raf = requestAnimationFrame(passoCockpit);
    if (document.hidden) return;
    if (t - cockpit.ultimoFrame < 33) return; /* ~30 fps no celular */
    var dt = Math.min(0.25, Math.max(0.01,
      (t - (cockpit.ultimoFrame || t)) / 1000));
    cockpit.ultimoFrame = t;
    T(function () {
      if (!viewer || typeof Cesium === "undefined") { sairCockpit(true); return; }
      var p = cockpit.ponto;
      /* O ponto some das camadas = sinal perdido; segura a última
         posição por 20s e depois volta ao globo, sem travar. */
      var aindaLa = false;
      T(function () {
        var pts = (typeof layerPoints !== "undefined") ? layerPoints : [];
        aindaLa = pts.indexOf(p) >= 0;
      });
      if (aindaLa) cockpit.ultimoVisto = Date.now();
      if (Date.now() - cockpit.ultimoVisto > 20000) { sairCockpit(); return; }
      if (!cockpit.ent) {
        cockpit.ent = acharEntidade(p);
        esconderModelo(cockpit.ent, true);
      }
      var rumoAlvo = isFinite(rumoDe(p)) ? rumoDe(p) : cockpit.rumo;
      var altAlvo = altitudeDe(p);
      var k = 1 - Math.pow(0.0015, dt); /* suaviza o salto de 5s */
      cockpit.lat += (p.lat - cockpit.lat) * k;
      cockpit.lng += (p.lng - cockpit.lng) * k;
      cockpit.alt += (altAlvo - cockpit.alt) * k;
      cockpit.rumo = lerpAngulo(cockpit.rumo, rumoAlvo, k);
      if (cockpit.tAnt) {
        var taxaRumo = deltaAngulo(cockpit.rumoAnt, cockpit.rumo) / dt;
        var taxaAlt = (cockpit.alt - cockpit.altAnt) / dt;
        cockpit.bank += (bankDeTaxa(taxaRumo) - cockpit.bank) * 0.08;
        cockpit.pitch += (pitchDeTaxa(taxaAlt) - cockpit.pitch) * 0.08;
      }
      cockpit.rumoAnt = cockpit.rumo;
      cockpit.altAnt = cockpit.alt;
      cockpit.tAnt = t;
      viewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(
          cockpit.lng, cockpit.lat, Math.max(120, cockpit.alt + 25)),
        orientation: {
          heading: Cesium.Math.toRadians(cockpit.rumo),
          pitch: Cesium.Math.toRadians(-7 + cockpit.pitch),
          roll: Cesium.Math.toRadians(-cockpit.bank)
        }
      });
      if (t - cockpit.ultimoTexto > 250) {
        cockpit.ultimoTexto = t;
        cockpit.hud.alt.textContent = fmtNum(cockpit.alt, " m");
        cockpit.hud.vel.textContent = fmtNum(velocidadeDe(p), " km/h");
        cockpit.hud.rumo.textContent =
          "RUMO " + String(Math.round(cockpit.rumo) % 360).padStart(3, "0") + "°";
        cockpit.hud.estado.textContent = aindaLa
          ? "voo ao vivo • Esc sai"
          : "sinal fraco — segurando última posição";
        desenharHorizonte(cockpit.hud.cv, cockpit.bank, cockpit.pitch);
      }
    });
  }
  function sairCockpit(semVoltar) {
    if (!cockpit) return;
    var c = cockpit;
    cockpit = null;
    window.__mxCockpit = "fechado";
    T(function () { cancelAnimationFrame(c.raf); });
    esconderModelo(c.ent, false);
    T(function () { c.hud.hud.remove(); });
    pausaGiroAte = Date.now() + 20000;
    if (!semVoltar && viewer && typeof Cesium !== "undefined") {
      T(function () {
        viewer.camera.flyTo({
          destination: c.salvo.destino,
          orientation: { heading: c.salvo.heading,
            pitch: c.salvo.pitch, roll: c.salvo.roll },
          duration: 1.4
        });
      });
    }
  }
  T(function () {
    document.addEventListener("keydown", function (ev) {
      if (cockpit && (ev.key === "Escape" || ev.key === "Esc")) sairCockpit();
    });
  });
  window.__mxEntrarCockpit = entrarCockpit;
  window.__mxSairCockpit = sairCockpit;

  /* Botão no painel original do avião tocado, ao lado do que já
     existe (Avião 3D / Cockpit desenhado continuam como estão). */
  T(function () {
    var content = document.getElementById("content");
    if (!content || typeof MutationObserver === "undefined") return;
    new MutationObserver(function () {
      T(function () {
        var p = (typeof point !== "undefined") ? point : null;
        if (!ehAviao(p) || content.querySelector("[data-cockpit-live]")) return;
        if (!content.querySelector("h3")) return;
        var box = document.createElement("div");
        box.setAttribute("data-cockpit-live", "1");
        box.style.cssText = "display:flex;flex-direction:column;gap:6px;" +
          "width:100%;max-width:100%;box-sizing:border-box;margin-top:8px";
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = "🛩️ Cockpit ao vivo — voar junto";
        b.style.cssText = "width:100%;max-width:100%;min-width:0;box-sizing:border-box;" +
          "font-size:14px;padding:11px 8px;white-space:normal;overflow-wrap:anywhere";
        var status = document.createElement("div");
        status.style.cssText = "font-size:12px;opacity:.9;overflow-wrap:anywhere";
        b.onclick = function () { entrarCockpit(p, status); };
        box.appendChild(b); box.appendChild(status);
        content.appendChild(box);
      });
    }).observe(content, { childList: true, subtree: false });
  });

  /* Qualquer erro de worker/appassets depois de abrir: fallback
     limpo pro canvas, sem página de erro visível. */
  T(function () {
    var errosWorker = 0;
    var vigiarErro = function (ev) {
      var msg = String((ev && (ev.message || ev.reason)) || "");
      if (!viewer) return;
      if (/appassets|ERR_NAME_NOT_RESOLVED/i.test(msg)) {
        falhar("erro-worker");
      } else if (/Worker/i.test(msg)) {
        /* Na TV, um erro isolado de worker/modelo não derruba o
           globo que já abriu; só falha repetida derruba. */
        if (!EH_TV || ++errosWorker > 3) falhar("erro-worker");
      }
    };
    window.addEventListener("error", vigiarErro);
    window.addEventListener("unhandledrejection", vigiarErro);
  });
  /* TV: se o palco ainda estiver sem tamanho no primeiro instante,
     espera o layout assentar (até 30s) em vez de o Cesium nascer
     com largura zero e cair pro canvas. */
  if (EH_TV && (!stage.clientWidth || !stage.clientHeight)) {
    var esperaPalco = 0;
    var timerPalco = setInterval(function () {
      esperaPalco += 500;
      if ((stage.clientWidth && stage.clientHeight) || esperaPalco >= 30000) {
        clearInterval(timerPalco);
        carregarCesium();
      }
    }, 500);
  } else {
    carregarCesium();
  }
})();

/* ===== Câmeras públicas por país (fontes do God's Eye View, MIT) =====
   André não via câmeras: a camada nascia desligada e só havia TfL.
   Agora: camada Câmeras ligada por padrão + fontes oficiais abertas
   (só pública/oficial, nunca Insecam/Shodan/privada):
   TfL Londres (Reino Unido), Grand Lyon (França), Transpordiamet
   (Estônia), Transport for NSW (Austrália), WSDOT (EUA).
   Austin/Caltrans/DriveBC/FL511 do God's Eye passam pelo servidor
   deles, sem CORS aberto pro navegador — fora, declarado. */
(function () {
  "use strict";
  function T(fn) { try { return fn(); } catch (e) { return undefined; } }
  var FONTES = [
    { id: "tfl", pais: "Reino Unido", cidade: "Londres", teto: 160,
      url: "https://api.tfl.gov.uk/Place/Type/JamCam",
      fonte: "Powered by TfL Open Data",
      ler: function (rows) {
        return (rows || []).map(function (c) {
          var img = "";
          (c.additionalProperties || []).forEach(function (p) {
            if (p.key === "imageUrl") img = p.value;
          });
          return { id: c.id, nome: c.commonName, lat: c.lat, lng: c.lon, img: img };
        });
      } },
    { id: "lyon", pais: "França", cidade: "Lyon", teto: 60,
      url: "https://data.grandlyon.com/geoserver/metropole-de-lyon/ows?SERVICE=WFS&VERSION=2.0.0&request=GetFeature&typename=metropole-de-lyon:pvo_patrimoine_voirie.pvocameracriter&outputFormat=application/json&SRSNAME=EPSG:4326",
      fonte: "Grand Lyon — data.grandlyon.com",
      ler: geojson(function (p) {
        return { nome: p.libellelong || p.nom, img: p.url };
      }) },
    { id: "estonia", pais: "Estônia", cidade: "", teto: 120,
      url: "https://tarktee.transpordiamet.ee/tarktee/rest/services/tram/road_cameras/MapServer/0/query?where=1%3D1&outFields=site_name,image_path&outSR=4326&returnGeometry=true&f=geojson&resultRecordCount=2000",
      fonte: "Transpordiamet — tarktee.transpordiamet.ee",
      ler: geojson(function (p) {
        return { nome: p.site_name,
          img: p.image_path ? "https://tarktee.transpordiamet.ee/images/" + p.image_path : "" };
      }) },
    { id: "nsw", pais: "Austrália", cidade: "Sydney / NSW", teto: 140,
      url: "https://portal.data.nsw.gov.au/arcgis/rest/services/Hosted/TfNSW_Traffic_Cameras_Public/FeatureServer/0/query?where=1%3D1&outFields=title,href,view&resultRecordCount=2000&outSR=4326&f=geojson",
      fonte: "Transport for NSW — portal.data.nsw.gov.au",
      ler: geojson(function (p) {
        return { nome: p.title, img: p.href, desc: p.view };
      }) },
    { id: "wsdot", pais: "Estados Unidos", cidade: "Washington", teto: 180,
      url: "https://data.wsdot.wa.gov/arcgis/rest/services/TravelInformation/TravelInfoCamerasWeather/FeatureServer/0/query?where=1%3D1&outFields=CameraTitle,ImageURL&f=json&outSR=4326&resultRecordCount=2000",
      fonte: "WSDOT — data.wsdot.wa.gov",
      ler: function (d) {
        return ((d && d.features) || []).map(function (f) {
          var a = f.attributes || {}, g = f.geometry || {};
          return { nome: a.CameraTitle, lat: g.y, lng: g.x, img: a.ImageURL };
        });
      } }
  ];
  function geojson(mapProps) {
    return function (d) {
      return ((d && d.features) || []).map(function (f) {
        var c = (f.geometry && f.geometry.coordinates) || [];
        var base = mapProps(f.properties || {}) || {};
        base.lat = c[1]; base.lng = c[0];
        return base;
      });
    };
  }
  function amostrar(lista, teto) {
    if (lista.length <= teto) return lista;
    var passo = lista.length / teto, saida = [];
    for (var i = 0; i < teto; i++) saida.push(lista[Math.floor(i * passo)]);
    return saida;
  }
  function paraPontos(fonte, rows) {
    return amostrar(rows.filter(function (r) {
      return r && isFinite(r.lat) && isFinite(r.lng);
    }), fonte.teto).map(function (r, i) {
      return {
        _gev: "cam-" + fonte.id + "-" + (r.id || i),
        layer: "cameras", lat: +r.lat, lng: +r.lng,
        name: "📹 " + (r.nome || "Câmera pública"),
        kind: "Câmera pública • " + (fonte.cidade ? fonte.cidade + ", " : "") + fonte.pais,
        description: "Câmera oficial de trânsito" +
          (fonte.cidade ? " de " + fonte.cidade : "") + " (" + fonte.pais + ")." +
          (r.desc ? " " + r.desc : "") + " Imagem atualiza a cada 10s no painel.",
        source: fonte.fonte, url: r.img || "", img: r.img || "",
        pais: fonte.pais, cidade: fonte.cidade,
        paint: "rgba(245,34,202,.85)"
      };
    });
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports.cameras = { FONTES: FONTES, amostrar: amostrar,
      paraPontos: paraPontos };
  }
  if (typeof document === "undefined") return;

  var carregadas = {};
  function ligarCamada() {
    T(function () {
      if (window.__mxCamadasAplicadas) return;
      if (window.mxFlags && !window.mxFlags.cameras) {
        window.mxFlags.cameras = true;
        if (typeof rebuild19 === "function") rebuild19();
        if (typeof legend19 === "function") legend19();
      }
    });
  }
  function adicionar(pts) {
    T(function () {
      if (typeof layerPoints === "undefined") return;
      var novos = pts.filter(function (p) {
        return !layerPoints.some(function (q) { return q._gev === p._gev; });
      });
      if (!novos.length) return;
      layerPoints = novos.concat(layerPoints);
      if (typeof rebuild19 === "function") rebuild19();
      if (typeof legend19 === "function") legend19();
    });
  }
  function carregar(fonte) {
    if (carregadas[fonte.id]) return;
    carregadas[fonte.id] = true;
    fetch(fonte.url, { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { adicionar(paraPontos(fonte, fonte.ler(d))); })
      .catch(function () { carregadas[fonte.id] = false; });
  }
  var worldListOk = false;
  function carregarWorldList() {
    if (worldListOk) return;
    fetch("https://microtexa.github.io/radar-global-microtexa/world-list-cam.json",
      { credentials: "omit", cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var porPais = {};
        (d.cameras || []).forEach(function (c) {
          (porPais[c.pais] = porPais[c.pais] || []).push(c);
        });
        var pts = [];
        var ordemPaises = Object.keys(porPais).sort(function(a,b){
          var pa = a==="Brasil"?0:a==="Reino Unido"?1:2;
          var pb = b==="Brasil"?0:b==="Reino Unido"?1:2; return pa-pb; });
        ordemPaises.forEach(function (pais) {
          var teto = pais==="Brasil" ? 200 : 140;
          amostrar(porPais[pais].filter(function(c){return (c.imagem||c.video) && !/transport.*nsw|livetraffic/i.test(String(c.fonte||"")+String(c.imagem||""));}), teto).forEach(function (c, i) {
            pts.push({
              _gev: "worldlist-" + pais + "-" + i, layer: "cameras",
              lat: c.lat, lng: c.lng, name: "📹 " + c.nome,
              kind: "Câmera pública • " + (c.cidade ? c.cidade + ", " : "") + pais,
              description: "World List Cam — câmera oficial de " + pais +
                ". Imagem atualiza a cada 10s no painel.",
              source: c.fonte, url: c.imagem || c.video || "", img: c.imagem || "", video: c.video || "", tipo: c.tipo || "imagem",
              pais: pais, cidade: c.cidade || "",
              paint: "rgba(245,34,202,.85)"
            });
          });
        });
        if (pts.length) { worldListOk = true; adicionar(pts); }
      })
      .catch(function () { /* sem World List publicada, fontes diretas */ });
  }
  function iniciar() {
    ligarCamada();
    carregarWorldList();
    FONTES.forEach(function (f, i) {
      setTimeout(function () { T(function () { carregar(f); }); }, 800 + i * 700);
    });
  }
  setTimeout(iniciar, 1200);
  setInterval(function () { ligarCamada(); iniciar(); }, 60000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) iniciar();
  });

  /* Painel da câmera: imagem ao vivo. Captura o ponto no clique
     (openEvent) — não depende de variável global do painel. */
  var camSel = null;
  function contentAtual(){ return document.getElementById("content") || document.getElementById("area"); }
  T(function(){
    if (typeof openEvent === "function" && !window.__mxOpenEventCam) {
      window.__mxOpenEventCam = true;
      var orig = openEvent;
      openEvent = function(p){ if(p && (p.img || p.video)) camSel = p; var r = orig.apply(this, arguments);
        setTimeout(painelCamera, 60); setTimeout(painelCamera, 400); return r; };
    }
  });
  function mostrarImagem(box, p) {
    box.innerHTML = "";
    var cap = document.createElement("p");
    cap.style.cssText = "margin:6px 0;opacity:.9";
    cap.textContent = "📹 " + (p.name||"Câmera") + " • " + (p.cidade?p.cidade+", ":"") + (p.pais||"");
    box.appendChild(cap);
    if (p.video && /\.m3u8/.test(p.video)) {
      var v = document.createElement("video");
      v.controls = true; v.autoplay = true; v.muted = true; v.playsInline = true;
      v.style.cssText = "width:100%;max-width:100%;border-radius:12px;display:block;background:#000";
      v.src = p.video; if (p.img) v.poster = p.img;
      box.appendChild(v);
    }
    if (p.img) {
      var img = document.createElement("img");
      img.alt = p.name || "Câmera pública";
      img.style.cssText = "width:100%;max-width:100%;border-radius:12px;display:block;background:#07182b;min-height:120px";
      var base = p.img;
      var atualizar = function(){ img.src = p.tipo==="mjpeg" ? base :
        base + (base.indexOf("?")===-1?"?":"&") + "t=" + Date.now(); };
      img.onerror = function(){ cap.textContent += " (imagem não carregou agora — toque de novo)"; };
      atualizar(); box.appendChild(img);
      if (p.tipo !== "mjpeg") {
        var timer = setInterval(function(){
          if (!document.body.contains(box)) { clearInterval(timer); return; }
          atualizar();
        }, 10000);
      }
    }
    var nota = document.createElement("p");
    nota.style.cssText = "margin:6px 0 0;opacity:.85";
    nota.textContent = "Imagem oficial" + (p.tipo==="mjpeg" ? " ao vivo (vídeo)" : ", atualiza a cada 10s");
    box.appendChild(nota);
  }
  function painelCamera() {
    T(function () {
      var content = contentAtual(); if (!content) return;
      var p = camSel || ((typeof point !== "undefined" && point && point.img) ? point : null);
      if (!p || (!p.img && !p.video)) return;
      var existe = content.querySelector("[data-mx-cam]");
      if (existe && existe.getAttribute("data-mx-cam") === (p.name||"")) return;
      if (existe) existe.remove();
      var box = document.createElement("div");
      box.setAttribute("data-mx-cam", p.name || "1");
      box.style.cssText = "width:100%;max-width:100%;box-sizing:border-box;margin-top:10px";
      mostrarImagem(box, p);
      content.appendChild(box);
      T(function(){ box.scrollIntoView({block:"nearest"}); });
    });
  }
  var PAISES = { "Brasil":1, "Reino Unido": 1, "França": 1, "Estônia": 1,
    "Austrália": 1, "Estados Unidos": 1, "Itália": 1, "Hong Kong": 1,
    "Nova Zelândia": 1, "Canadá": 1, "Espanha": 1, "Inglaterra": "Reino Unido",
    "EUA": "Estados Unidos" };
  function painelPais() {
    T(function () {
      var content = contentAtual(); if (!content) return;
      var h = content.querySelector("h3"); if (!h) return;
      var nome = (h.textContent || "").trim();
      var pais = PAISES[nome] === 1 ? nome : PAISES[nome];
      if (!pais || typeof layerPoints === "undefined") return;
      var existe = content.querySelector("[data-mx-cams-pais]");
      if (existe && existe.getAttribute("data-mx-cams-pais") === pais) return;
      if (existe) existe.remove();
      var cams = layerPoints.filter(function (p) {
        return p.layer === "cameras" && p.pais === pais && (p.img || p.video);
      }).slice(0, 12);
      if (!cams.length) return;
      var box = document.createElement("div");
      box.setAttribute("data-mx-cams-pais", pais);
      box.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;max-width:100%;box-sizing:border-box;margin-top:12px";
      var titulo = document.createElement("p");
      titulo.style.cssText = "margin:0";
      titulo.innerHTML = "<strong>📹 Câmeras públicas — " + pais + " (toque pra ver)</strong>";
      box.appendChild(titulo);
      var visor = document.createElement("div");
      cams.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "wide";
        b.style.cssText = "width:100%;max-width:100%;min-width:0;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;text-align:left";
        b.textContent = p.name;
        b.onclick = function () { camSel = p; mostrarImagem(visor, p);
          T(function(){ visor.scrollIntoView({block:"nearest"}); }); };
        box.appendChild(b);
      });
      box.appendChild(visor);
      content.appendChild(box);
    });
  }
  T(function(){
    var c0 = contentAtual();
    if (c0 && typeof MutationObserver !== "undefined") {
      new MutationObserver(function () { painelCamera(); painelPais(); })
        .observe(c0, { childList: true, subtree: false });
    }
  });
  setInterval(function () { painelCamera(); painelPais(); }, 1500);
})();

/* ===== Acabamento final (God's Eye View, MIT © Bilawal Sidhu —
   ideias reimplementadas, nenhum código copiado): indicador de
   estilo ativo + botões de topo (limpar camadas, compartilhar,
   reset) + estilos de visão dentro do cockpit. Módulo isolado:
   se falhar, o Radar segue como estava. Um timer só (1s), um
   observer só, tudo com teto e limpeza. ===== */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.__mxFinal) return;
  window.__mxFinal = true;
  function T(fn) { try { return fn(); } catch (e) { return undefined; } }
  var ESTILOS = [
    ["normal", "NORMAL", ""],
    ["nvg", "NVG", "grayscale(1) sepia(1) hue-rotate(65deg) saturate(3.2) brightness(1.05) contrast(1.1)"],
    ["flir", "FLIR", "grayscale(1) invert(1) sepia(1) hue-rotate(-35deg) saturate(3.4) contrast(1.15)"],
    ["crt", "CRT", "contrast(1.22) saturate(1.35) brightness(1.04)"],
    ["noir", "NOIR", "grayscale(1) contrast(1.18) brightness(1.02)"]
  ];
  function estiloAtual() {
    var s = T(function () { return localStorage.getItem("gevSensor"); }) || "normal";
    for (var i = 0; i < ESTILOS.length; i++) if (ESTILOS[i][0] === s) return ESTILOS[i];
    return ESTILOS[0];
  }
  function aplicarEstilo(e) {
    T(function () { localStorage.setItem("gevSensor", e[0]); });
    ["space", "mxCesium"].forEach(function (id) {
      T(function () {
        var el = document.getElementById(id);
        if (el) el.style.filter = e[2];
      });
    });
    T(function () {
      var ind = document.getElementById("mxEstiloAtivo");
      if (ind) ind.textContent = "ESTILO · " + e[1];
      var btn = document.getElementById("mxCockpitVisao");
      if (btn) btn.textContent = "👁️ " + e[1] + " ›";
    });
  }
  function proximoEstilo() {
    var atual = estiloAtual(), i = ESTILOS.indexOf(atual);
    aplicarEstilo(ESTILOS[(i + 1) % ESTILOS.length]);
  }
  function limparCamadas(btn) {
    T(function () {
      if (window.mxFlags) Object.keys(window.mxFlags).forEach(function (k) {
        window.mxFlags[k] = false;
      });
      if (typeof rebuild19 === "function") rebuild19();
      if (typeof legend19 === "function") legend19();
      if (btn) { btn.textContent = "🧹✓"; setTimeout(function () {
        btn.textContent = "🧹"; }, 1500); }
    });
  }
  function compartilhar(btn) {
    T(function () {
      var u = new URL(location.href);
      if (isFinite(window.lat)) u.searchParams.set("lat", (+window.lat).toFixed(2));
      if (isFinite(window.lon)) u.searchParams.set("lon", (+window.lon).toFixed(2));
      u.searchParams.set("sensor", estiloAtual()[0]);
      var url = u.toString();
      if (navigator.share) { navigator.share({ title: "Radar Global Microtexa", url: url }); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          if (btn) { btn.textContent = "🔗✓"; setTimeout(function () {
            btn.textContent = "🔗"; }, 1500); }
        });
      }
    });
  }
  function resetGlobo() {
    T(function () {
      var home = document.getElementById("home");
      if (home) home.click();
    });
  }
  function montarTopo() {
    var stage = document.getElementById("stage");
    if (!stage || document.getElementById("mxTopoAcoes")) return;
    var bar = document.createElement("nav");
    bar.id = "mxTopoAcoes";
    bar.setAttribute("aria-label", "Ações do globo");
    bar.style.cssText = "position:absolute;top:8px;left:50%;transform:translateX(-50%);" +
      "z-index:7;display:flex;gap:6px;align-items:center;max-width:96vw;box-sizing:border-box";
    function botao(id, texto, titulo, fn) {
      var b = document.createElement("button");
      b.id = id; b.type = "button"; b.textContent = texto; b.title = titulo;
      b.setAttribute("aria-label", titulo);
      b.style.cssText = "background:rgba(6,21,42,.78);color:#abfff3;" +
        "border:1px solid #274159;border-radius:9px;padding:7px 10px;" +
        "font:600 13px ui-monospace,monospace;cursor:pointer;min-width:0";
      b.onclick = function () { fn(b); };
      bar.appendChild(b);
      return b;
    }
    botao("mxLimparCamadas", "🧹", "Limpar camadas", limparCamadas);
    botao("mxCompartilhar", "🔗", "Compartilhar link desta vista", compartilhar);
    botao("mxResetGlobo", "🌍", "Reset globo", resetGlobo);
    var ind = document.createElement("span");
    ind.id = "mxEstiloAtivo";
    ind.style.cssText = "background:rgba(6,21,42,.78);color:#abfff3;" +
      "border:1px solid #274159;border-radius:9px;padding:7px 10px;" +
      "font:600 11px ui-monospace,monospace;white-space:nowrap";
    ind.textContent = "ESTILO · " + estiloAtual()[1];
    ind.title = "Estilo ativo — toque pra trocar";
    ind.style.cursor = "pointer";
    ind.onclick = proximoEstilo;
    bar.appendChild(ind);
    stage.appendChild(bar);
  }
  function montarVisaoCockpit() {
    var hud = document.getElementById("cockpit-hud");
    if (!hud || document.getElementById("mxCockpitVisao")) return;
    var b = document.createElement("button");
    b.id = "mxCockpitVisao"; b.type = "button";
    b.textContent = "👁️ " + estiloAtual()[1] + " ›";
    b.title = "Estilo de visão do cockpit: Normal, NVG, FLIR, CRT, Noir";
    b.style.cssText = "position:absolute;right:10px;bottom:64px;z-index:7;" +
      "pointer-events:auto;background:rgba(2,18,10,.75);color:#7dffb0;" +
      "border:1px solid rgba(125,255,176,.7);border-radius:9px;" +
      "padding:9px 12px;font:600 13px ui-monospace,monospace;cursor:pointer";
    b.onclick = proximoEstilo;
    hud.appendChild(b);
  }
  function vigiar() { T(montarTopo); T(montarVisaoCockpit); }
  vigiar();
  setInterval(vigiar, 1000);
  T(function () {
    new MutationObserver(vigiar).observe(document.body || document.documentElement,
      { childList: true, subtree: false });
  });
  window.__mxFinalEstilo = proximoEstilo;
})();

/* ===== Força câmeras + cockpit (correção aparelho real) =====
   Câmeras: seleção antiga salva desligava a camada; força ligada
   uma vez por versão e reafirma no primeiro minuto (a seleção
   salva pode ser aplicada depois do contexto carregar).
   Cockpit: botão com âncoras múltiplas no painel do avião. */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.__mxForca) return;
  window.__mxForca = true;
  function T(fn) { try { return fn(); } catch (e) { return undefined; } }
  var inicio = Date.now();
  function forcarCamadas() {
    T(function () {
      if (window.__mxCamadasAplicadas) return;
      var jaForcou = localStorage.getItem("mxForcaCamV1") === "1";
      var dentroDoMinuto = Date.now() - inicio < 60000;
      if (jaForcou && !dentroDoMinuto) return;
      if (!window.mxFlags) window.mxFlags = {};
      var mudou = false;
      ["cameras", "avioes"].forEach(function (k) {
        if (!window.mxFlags[k]) { window.mxFlags[k] = true; mudou = true; }
      });
      if (mudou) {
        if (typeof rebuild19 === "function") rebuild19();
        if (typeof legend19 === "function") legend19();
      }
      if (!jaForcou) localStorage.setItem("mxForcaCamV1", "1");
    });
  }
  function ehAviaoSolto(p) {
    return !!(p && isFinite(p.lat) && isFinite(p.lng) &&
      (p.layer === "avioes" ||
       /avi[ãa]o|voo militar|flight/i.test((p.kind || "") + " " + (p.name || ""))));
  }
  function injetarCockpit() {
    T(function () {
      var p = (typeof point !== "undefined") ? point : window.point;
      if (!ehAviaoSolto(p)) return;
      if (document.querySelector("[data-cockpit-live],[data-mx-cockpit-forca]")) return;
      var content = document.getElementById("content") ||
        document.getElementById("area");
      if (!content) return;
      var ancora = content.querySelector("h3") ||
        content.querySelector("button") || content;
      var box = document.createElement("div");
      box.setAttribute("data-mx-cockpit-forca", "1");
      box.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;" +
        "max-width:100%;box-sizing:border-box;margin-top:8px";
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "🛩️ Cockpit ao vivo — voar junto";
      b.style.cssText = "width:100%;max-width:100%;min-width:0;box-sizing:border-box;" +
        "font-size:14px;padding:11px 8px;white-space:normal;overflow-wrap:anywhere";
      var status = document.createElement("div");
      status.style.cssText = "font-size:12px;opacity:.9;overflow-wrap:anywhere";
      b.onclick = function () {
        if (typeof window.__mxEntrarCockpit === "function") {
          window.__mxEntrarCockpit(p, status);
        } else {
          status.textContent = "🛩️ Cockpit carregando o globo 3D, tenta de novo em segundos.";
        }
      };
      box.appendChild(b); box.appendChild(status);
      if (ancora === content) content.appendChild(box);
      else content.appendChild(box);
    });
  }
  function vigiar() { forcarCamadas(); injetarCockpit(); }
  vigiar();
  setInterval(vigiar, 1000);
  T(function () {
    new MutationObserver(vigiar).observe(document.body || document.documentElement,
      { childList: true, subtree: true });
  });
})();

/* ===== Painel Camadas nativo (foto 18:06) =====
   CAUSA do erro: o painel original criava <iframe id=mxmap> e fazia
   iframe.src = './camadas.html'. No site isso resolve; no app a
   origem é appassets.androidplatform.net, o endereço relativo vira
   appassets.../camadas.html e o WebView mostra "Página da Web não
   disponível ERR_NAME_NOT_RESOLVED" ocupando o painel inteiro.
   Correção: painel Camadas reconstruído aqui dentro, SEM iframe:
   lista das 37 camadas originais, ligar/desligar cada uma (clima,
   cabos submarinos, câmeras, aviões...), Aplicar grava mxFlags/
   mxFlags2 e chama refreshLayerPins/rebuild19/legend19 do original,
   refletindo no globo canvas e no Cesium (sincroniza por mxFlags).
   Vigia agressivo: nenhum iframe nasce com src relativo/appassets;
   iframe de erro some em <1s sem ocupar espaço. */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.__mxCamadasNativo) return;
  window.__mxCamadasNativo = true;
  function T(fn) { try { return fn(); } catch (e) { return undefined; } }

  var CAMADAS = [
    ["intel", "Pontos de inteligência", "#f54f22"],
    ["eventos", "Natureza: todos os eventos (USGS/NASA/GDACS)", "#6c77f8"],
    ["nat-fogo", "🔥 Fogo / incêndio florestal", "#5ae109"],
    ["nat-terremoto", "🌐 Terremoto", "#f522af"],
    ["nat-furacao", "🌀 Furacão / ciclone", "#6cf2f8"],
    ["nat-tempestade", "⛈️ Tempestade severa", "#e1ab09"],
    ["nat-enchente", "🌊 Enchente", "#8322f5"],
    ["nat-vulcao", "🌋 Vulcão", "#6cf883"],
    ["nat-outros", "🌡️ Outros (seca, neve, deslizamento…)", "#e10924"],
    ["vento", "💨 Vento forte agora (Open-Meteo)", "#227af5"],
    ["ar", "🌫️ Qualidade do ar agora (AQI)", "#cff86c"],
    ["conflito", "Zonas de conflito", "#e109e1"],
    ["bases", "Bases militares", "#22f5b8"],
    ["nuclear", "Locais nucleares", "#f8a66c"],
    ["radiacao", "Monitoramento de radiação", "#2409e1"],
    ["espaco", "Espaçoportos", "#45f522"],
    ["cabos", "Cabos submarinos (rotas no mapa)", "#f86cac"],
    ["oleodutos", "Oleodutos e estreitos", "#09abe1"],
    ["datacenters", "Data centers de IA", "#f5ec22"],
    ["resiliencia", "Resiliência do país", "#c96cf8"],
    ["sancoes", "Sanções", "#09e15a"],
    ["industrial", "Atividade industrial", "#f53422"],
    ["agua", "Níveis de água", "#6c89f8"],
    ["dianoite", "Dia/noite", "#75e109"],
    ["cameras", "📹 Câmeras públicas ao vivo", "#f522ca"],
    ["surtos", "Surtos de doenças", "#6cf8ec"],
    ["voos", "Atrasos de voos (FAA/EUA)", "#e18f09"],
    ["avioes", "✈️ Aviões ao vivo (OpenSky)", "#6822f5"],
    ["satelites", "🛰️ Satélites e ISS ao vivo", "#6cf871"],
    ["gps", "📡 Interferência GPS (gpsjam)", "#e1093f"],
    ["ciber", "🛡️ Ataque cibernético e vírus", "#2295f5"],
    ["violencia", "🚨 Mapa da violência (notícia pública local)", "#e1f86c"],
    ["portos", "⚓ Portos, estreitos e navios (AIS)", "#c509e1"],
    ["minerais", "⛏️ Minerais críticos", "#22f59d"],
    ["barragens", "🏗️ Barragens e instalações", "#f8946c"],
    ["radios-mapa", "📻 Rádios do mundo no mapa", "#090ae1"],
    ["anotacoes", "📌 Minhas anotações e rota", "#60f522"]
  ];
  window.__mxCamadasLista = CAMADAS;

  /* --- Vigia anti-iframe-erro agressivo --- */
  function srcRuim(fr) {
    var src = fr.getAttribute && fr.getAttribute("src");
    if (fr.id === "mxmap") return true;
    if (!src) return false;
    if (/appassets\.androidplatform\.net/i.test(src)) return true;
    if (/camadas\.html/i.test(src)) return true;
    /* Relativo (sem esquema e sem //) no app herda appassets. */
    if (!/^(https?:)?\/\//i.test(src) && !/^(data|blob|about):/i.test(src)) {
      return /appassets/i.test(String(location.hostname || ""));
    }
    return false;
  }
  function limparIframes() {
    T(function () {
      document.querySelectorAll("iframe").forEach(function (fr) {
        var ruim = srcRuim(fr);
        if (!ruim) {
          T(function () {
            var doc = fr.contentDocument;
            var texto = doc && doc.body
              ? String(doc.body.textContent || "") : "";
            if (/ERR_NAME_NOT_RESOLVED|Página da Web não disponível/i
                .test(texto)) ruim = true;
          });
        }
        if (ruim) {
          window.__mxIframeErroRemovido =
            (fr.getAttribute && fr.getAttribute("src")) || fr.src || "";
          T(function () { fr.remove(); });
          if (fr.parentNode) {
            fr.style.display = "none";
            fr.style.width = "0"; fr.style.height = "0";
            fr.style.flex = "0 0 0";
          }
        }
      });
    });
  }
  window.__mxLimparIframesErro2 = limparIframes;
  limparIframes();
  setInterval(limparIframes, 250);
  T(function () {
    new MutationObserver(limparIframes)
      .observe(document.documentElement,
        { childList: true, subtree: true, attributes: true,
          attributeFilter: ["src"] });
  });
  /* Nenhum iframe nasce com src relativo/appassets: bloqueia na
     atribuição (propriedade e setAttribute), sem tocar em iframe
     legítimo absoluto (YouTube, Waze, OpenStreetMap). */
  T(function () {
    var desc = Object.getOwnPropertyDescriptor(
      HTMLIFrameElement.prototype, "src");
    if (desc && desc.set && !desc.set.__mxGuardado) {
      var setOriginal = desc.set;
      var setGuardado = function (v) {
        var txt = String(v || "");
        if (/appassets\.androidplatform\.net/i.test(txt) ||
            /camadas\.html/i.test(txt) ||
            (txt && !/^(https?:)?\/\//i.test(txt) &&
             !/^(data|blob|about):/i.test(txt) &&
             /appassets/i.test(String(location.hostname || "")))) {
          window.__mxIframeSrcBloqueado = txt;
          T(function () { this.remove(); }.bind(this));
          return;
        }
        return setOriginal.call(this, v);
      };
      setGuardado.__mxGuardado = true;
      Object.defineProperty(HTMLIFrameElement.prototype, "src", {
        get: desc.get, set: setGuardado,
        configurable: true, enumerable: desc.enumerable
      });
    }
  });
  T(function () {
    var setAttr = Element.prototype.setAttribute;
    if (!setAttr.__mxGuardado) {
      var guardado = function (nome, valor) {
        if (this.tagName === "IFRAME" &&
            String(nome).toLowerCase() === "src") {
          var txt = String(valor || "");
          if (/appassets\.androidplatform\.net/i.test(txt) ||
              /camadas\.html/i.test(txt)) {
            window.__mxIframeSrcBloqueado = txt;
            var el = this;
            setTimeout(function () { T(function () { el.remove(); }); }, 0);
            return;
          }
        }
        return setAttr.call(this, nome, valor);
      };
      guardado.__mxGuardado = true;
      Element.prototype.setAttribute = guardado;
    }
  });

  /* --- Painel nativo --- */
  function flagsAtuais() {
    var f = {};
    T(function () {
      var salvo = JSON.parse(localStorage.getItem("mxFlags2") || "null");
      if (salvo && salvo.flags) f = salvo.flags;
    });
    if (window.mxFlags) {
      Object.keys(window.mxFlags).forEach(function (k) {
        f[k] = window.mxFlags[k];
      });
    }
    return f;
  }
  function aplicar(flags) {
    window.mxFlags = flags;
    window.__mxCamadasAplicadas = true;
    T(function () { localStorage.setItem("mxForcaCamV1", "1"); });
    var pins = T(function () {
      return (typeof layerPoints !== "undefined" && layerPoints)
        ? layerPoints.slice() : [];
    }) || [];
    T(function () {
      localStorage.setItem("mxFlags2",
        JSON.stringify({ flags: flags, pins: pins }));
    });
    var ok = T(function () {
      if (typeof refreshLayerPins === "function") {
        refreshLayerPins({ flags: flags, pins: pins });
        return true;
      }
      return false;
    });
    if (!ok) {
      T(function () { if (typeof rebuild19 === "function") rebuild19(); });
      T(function () { if (typeof legend19 === "function") legend19(); });
    }
    T(function () {
      var ligadas = CAMADAS.filter(function (c) { return flags[c[0]]; });
      var tag = document.getElementById("tag");
      if (tag) tag.textContent = ligadas.length +
        " camadas ligadas no globo. Toque na legenda para localizar.";
    });
    window.__mxUltimoAplicar = flags;
  }
  window.__mxAplicarCamadas = aplicar;

  function abrirPainel() {
    if (document.getElementById("mxmodal")) return;
    T(function () { if (typeof stop === "function") stop(); });
    T(function () { if (typeof closePanel === "function") closePanel(); });
    var flags = flagsAtuais();
    var shell = document.createElement("div");
    shell.id = "mxmodal";
    shell.setAttribute("data-mx-camadas-nativo", "1");
    shell.style.cssText = "position:fixed;inset:0;background:#06152a;" +
      "display:flex;flex-direction:column;z-index:99999;padding:6px;" +
      "box-sizing:border-box";
    var bar = document.createElement("div");
    bar.className = "row";
    bar.style.cssText = "margin:0 0 5px;display:flex;gap:6px;flex-wrap:wrap";
    var bAplicar = document.createElement("button");
    bAplicar.id = "applyLayers"; bAplicar.className = "primary";
    bAplicar.type = "button";
    bAplicar.textContent = "✓ Aplicar no globo";
    bAplicar.style.cssText = "flex:1 1 45%;min-width:0;padding:12px 8px";
    var bCancelar = document.createElement("button");
    bCancelar.id = "undoLayers"; bCancelar.type = "button";
    bCancelar.textContent = "Cancelar";
    bCancelar.style.cssText = "flex:1 1 45%;min-width:0;padding:12px 8px";
    bar.appendChild(bAplicar); bar.appendChild(bCancelar);
    shell.appendChild(bar);

    var titulo = document.createElement("div");
    titulo.textContent = "Camadas do globo — liga/desliga cada ponto " +
      "e aperta Aplicar no globo";
    titulo.style.cssText = "color:#e8f4ff;font:600 14px system-ui;" +
      "padding:6px 4px";
    shell.appendChild(titulo);

    var lista = document.createElement("div");
    lista.setAttribute("data-mx-lista-camadas", "1");
    lista.style.cssText = "flex:1;min-height:0;overflow-y:auto;" +
      "display:flex;flex-direction:column;gap:6px;padding:2px";
    var caixas = {};
    CAMADAS.forEach(function (c) {
      var rotulo = document.createElement("label");
      rotulo.style.cssText = "display:flex;align-items:center;gap:10px;" +
        "background:#0a2a4a;color:#e8f4ff;border:1px solid #274159;" +
        "border-radius:10px;padding:11px 12px;font:500 14px system-ui;" +
        "cursor:pointer;box-sizing:border-box;width:100%";
      var caixa = document.createElement("input");
      caixa.type = "checkbox";
      caixa.checked = !!flags[c[0]];
      caixa.setAttribute("data-camada", c[0]);
      caixa.style.cssText = "width:20px;height:20px;flex:none";
      var ponto = document.createElement("span");
      ponto.style.cssText = "width:12px;height:12px;border-radius:50%;" +
        "flex:none;background:" + c[2];
      var nome = document.createElement("span");
      nome.textContent = c[1];
      nome.style.cssText = "flex:1;min-width:0;overflow-wrap:anywhere";
      rotulo.appendChild(caixa); rotulo.appendChild(ponto);
      rotulo.appendChild(nome);
      lista.appendChild(rotulo);
      caixas[c[0]] = caixa;
    });
    shell.appendChild(lista);
    document.body.appendChild(shell);
    limparIframes();

    bCancelar.onclick = function () { shell.remove(); };
    bAplicar.onclick = function () {
      var novas = {};
      CAMADAS.forEach(function (c) {
        novas[c[0]] = !!(caixas[c[0]] && caixas[c[0]].checked);
      });
      aplicar(novas);
      shell.remove();
      T(function () {
        if (typeof velocity !== "undefined") velocity = 0;
      });
    };
  }
  window.__mxAbrirCamadas = abrirPainel;

  /* Toma o botão Camadas do original (que abria o iframe quebrado).
     Reafirma por 1 minuto caso o original religue o onclick. */
  var inicio = Date.now();
  function tomarBotao() {
    T(function () {
      var btn = document.getElementById("layers");
      if (!btn) return;
      if (btn.__mxNativo) return;
      btn.__mxNativo = true;
      btn.onclick = function (ev) {
        if (ev) { ev.preventDefault(); ev.stopPropagation(); }
        abrirPainel();
      };
    });
    if (Date.now() - inicio < 60000) setTimeout(tomarBotao, 1000);
  }
  tomarBotao();
})();

/* ===== Comunicador: áudio/microfone dentro do app (2026-12-27) =====
   Foto do André no APK: ao entrar no Canal Mundial aparecia
   "Abra em um navegador com áudio habilitado". Causa: o Comunicador
   roda num iframe srcdoc e o audio() dele (new AudioContext() +
   await resume()) falhava/travava no WebView do app, caindo no catch
   que mandava abrir navegador. Correção sem quebrar nada:
   - destrava o áudio do pai no primeiro toque (gesto do usuário);
   - garante allow="microphone; autoplay" no iframe do Comunicador;
   - remenda o srcdoc: AudioContext com fallback webkit/pai, resume
     com timeout (nunca trava nem derruba a entrada), entrar no canal
     mesmo se o áudio demorar, play() protegido sem contexto,
     getUserMedia pai->filho, e mensagens falando do app/permissão
     (nunca mais "abra em um navegador").
   Vale app/TV/site/PC (mesmo arquivo). C-Rádio continua fora. */
(function () {
  "use strict";
  if (window.__mxComunicadorAudio) return;
  window.__mxComunicadorAudio = true;
  var ehApp = /appassets\.androidplatform\.net/.test(location.hostname) ||
    /;\s*wv\)/.test(navigator.userAgent || "");
  window.__mxEhApp = ehApp;

  /* Destrava áudio no gesto (WebView exige gesto p/ AudioContext). */
  var destravado = false;
  function destravar() {
    if (destravado) return;
    destravado = true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = window.__mxAudioCtx || (window.__mxAudioCtx = new AC());
      if (ctx.state === "suspended") ctx.resume().catch(function () {});
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf; src.connect(ctx.destination); src.start(0);
    } catch (e) {}
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, destravar, { capture: true, passive: true });
  });

  function remendarSrcdoc(html) {
    if (!html || html.indexOf("Entrar no canal mundial") < 0) return html;
    if (html.indexOf("__mxWalkiePTT") >= 0) return html;
    var out = html;
    out = out.split("context=new AudioContext()").join(
      "context=new (window.AudioContext||window.webkitAudioContext||parent.AudioContext||parent.webkitAudioContext)()");
    out = out.split("await context.resume()").join(
      "try{await Promise.race([context.resume(),new Promise(r=>setTimeout(r,400))])}catch{}");
    out = out.split("}catch{note('Abra em um navegador com áudio habilitado.')}").join(
      "}catch{active=true;cursor=-1;note('Toque em Entrar no walkie-talkie ao vivo e permita o microfone do app.');draw();poll(++seq)}");
    out = out.split("function play(data){").join(
      "function play(data){if(!context||!gain)return;");
    out = out.split("await audio();if(stream?.active)return").join(
      "try{await audio()}catch{}if(stream?.active)return");
    out = out.split(
      "const input=await parent.navigator.mediaDevices.getUserMedia(").join(
      "const _md=(parent.navigator.mediaDevices&&parent.navigator.mediaDevices.getUserMedia)?parent.navigator.mediaDevices:navigator.mediaDevices;" +
      "if(!_md||!_md.getUserMedia)throw new Error('microfone-indisponivel');" +
      "const input=await _md.getUserMedia(");
    /* André 2026-12-27: NÃO é gravar teste. Apertar entra direto
       no walkie-talkie ao vivo: entra no canal (apelido salvo ou
       "André"), pede permissão do microfone, deixa armado pra
       segurar e falar / ouvir o canal. Sem gravação separada. */
    out = out.replace(/\$\('test'\)\.onclick=async\(\)=>\{[\s\S]*?\n\}\nfunction mapAt/,
      "$('test').textContent='Entrar no walkie-talkie ao vivo';" +
      "$('test').onclick=async()=>{" +
      "if(tx||locked||pending)return;" +
      "try{await audio()}catch{}" +
      "if(!active){" +
      "if(!$('nick').value.trim())$('nick').value=" +
      "(function(){try{return localStorage.getItem('mx-radio-nick')||'André'}catch{return 'André'}})();" +
      "nick=$('nick').value.trim();" +
      "try{localStorage.setItem('mx-radio-nick',nick)}catch{}" +
      "if($('country').value&&nick.indexOf('·')<0)nick=$('country').value+' · '+Array.from(nick).slice(0,17).join('');" +
      "active=true;cursor=-1;poll(++seq);}" +
      "note('Walkie-talkie ao vivo: permitindo o microfone…');" +
      "draw();" +
      "try{await mic();if(!stream)throw Error();armed=true;cleanup();" +
      "note('Você está no canal ao vivo. Segure SEGURE PARA FALAR pra transmitir; o que falarem você ouve aqui.');" +
      "feedback(toggle?'Pronto. Toque para iniciar.':'Pronto. Agora segure para falar.');}" +
      "catch(e){note('Microfone não permitido. Permita o microfone do Radar nas permissões do app e toque de novo pra entrar no walkie.');}" +
      "draw();setTimeout(()=>{try{ptt.scrollIntoView({block:'center'})}catch{}},300);" +
      "};\nfunction mapAt");
    /* André 2026-12-27: clica walkie e não fica online. Causa:
       servidor do canal (MX_BASE chatgpt.site) responde 503.
       Fallback Firebase do Radar: presença online visível +
       voz por frames em radar-canais. Primário volta, usa ele. */
    out = out.split("async function api(op,voice,channel=room){").join(
      "async function apiPrimario(op,voice,channel=room){");
    out = out.split("function leaveRoom()").join(
      "const FB='https://radar-microtexa-default-rtdb.firebaseio.com';" +
      "async function fb(met,path,body){const c=new AbortController();const t=setTimeout(()=>c.abort(),4000);try{const r=await fetch(FB+path+'.json',{method:met,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:c.signal});if(!r.ok)throw Error('fb');return r.json()}finally{clearTimeout(t)}}" +
      "let fbCursor=0,fbOnline=false,fbCount=-1;" +
      "async function apiFb(op,voice,channel){" +
      "channel='19';" +
      "const agora=Date.now();" +
      "if(op==='leave'){await fb('DELETE','/presenca/'+token).catch(()=>{});return{ok:true}}" +
      "if(op==='stop'){await fb('PATCH','/presenca/'+token,{falando:false,ts:agora}).catch(()=>{});return{ok:true}}" +
      "if(op==='start'){const todos=await fb('GET','/presenca')||{};" +
      "const ocupado=Object.entries(todos).some(([id,u])=>id!==token&&u&&u.falando&&agora-(u.ts||0)<35000);" +
      "if(ocupado)return{ok:false};" +
      "await fb('PUT','/presenca/'+token,{nome:nick,canal:channel,ts:agora,falando:true});return{ok:true}}" +
      "if(op==='send'){await fb('POST','/radar-canais/canal-'+channel+'-frames',{sender:token,voice,ts:agora});" +
      "await fb('PATCH','/presenca/'+token,{ts:agora,falando:true}).catch(()=>{});return{ok:true}}" +
      "const _par=await Promise.all([fb('PUT','/presenca/'+token,{nome:nick,canal:channel,ts:agora,falando:!!tx}).then(()=>fb('GET','/presenca')),fb('GET','/radar-canais/canal-'+channel+'-frames').catch(()=>({}))]);" +
      "const todos=_par[0]||{};const _fr=_par[1]||{};" +
      "const users=Object.entries(todos).filter(([id,u])=>u&&agora-(u.ts||0)<45000)" +
      ".map(([id,u])=>({id,name:u.nome||'Sem nome',room:'19',me:id===token,tx:!!u.falando,talking:!!u.falando}));" +
      "if(!users.some(u=>u.me))users.unshift({id:token,name:nick||'Você',room:'19',me:true,tx:!!tx,talking:!!tx});" +
      "if(!fbCursor)fbCursor=agora;" +
"let frames=[];try{const fr=_fr;" +
      "frames=Object.values(fr).filter(f=>f&&f.sender!==token&&f.ts>fbCursor&&agora-f.ts<60000)" +
      ".sort((a,b)=>a.ts-b.ts);if(frames.length)fbCursor=Math.max(fbCursor,...frames.map(f=>f.ts));}catch{}" +
      "if(users.length!==fbCount){fbCount=users.length;fbOnline=true;note('🟢 Online no canal 19 mundial • '+users.length+' online: '+users.map(u=>u.name+(u.me?' (você)':'')).join(', ')+'. Segure SEGURE PARA FALAR.');}" +
      "return{ok:true,users,frames,cursor};" +
      "}" +
      "let primarioMortoAte=0;" +
      "async function api(op,voice,channel=room){" +
      "if(Date.now()<primarioMortoAte)return apiFb(op,voice,channel);" +
      "try{return await Promise.race([apiPrimario(op,voice,channel)," +
      "new Promise((_,rej)=>setTimeout(()=>rej(Error('lento')),2000))])}" +
      "catch(e){primarioMortoAte=Date.now()+300000;return apiFb(op,voice,channel)}}" +
      "function leaveRoom()");
    out = out.split(
      "Não consegui captar áudio. Confira a permissão do microfone.").join(
      "Não consegui captar áudio. Permita o microfone do Radar nas permissões do app e toque de novo.");
    /* André 2026-12-27 (urgente): entrou e NÃO aparece botão de
       falar, quantidade online não aparece. Causas no srcdoc:
       lista SCAN empurrava o PTT pra fora da tela no celular,
       PTT nascia disabled sem connected, count era "— online"
       e poll falhando apagava users. Correção:
       - PTT grande verde 100% sempre visível após entrar;
       - lista fica no dock (não empurra o botão);
       - entrar já arma o microfone e rola até o PTT;
       - count mostra 1 (você) na hora e 2, 3... com a lista;
       - canal 19 mundial: país é só apelido, todos se ouvem. */
    out = out.replace("<script>(()=>{",
      "<script>(()=>{window.__mxWalkiePTT=1;");
    out = out.replace("</style>",
      "#ptt{width:190px!important;height:190px!important;min-height:190px!important;" +
      "font-size:20px!important;background:radial-gradient(circle at 35% 30%,#22c55e,#15803d 70%)!important;" +
      "color:#fff!important;border:4px solid #7CFFB2!important;" +
      "border-radius:50%!important;display:flex!important;" +
      "box-shadow:0 10px 30px rgba(0,0,0,.55),inset 0 -8px 18px rgba(0,0,0,.35)!important;" +
      "flex-direction:column;align-items:center;justify-content:center;" +
      "gap:6px;margin:14px auto!important;touch-action:none!important;" +
      "opacity:1!important}" +
      "#ptt:disabled{opacity:.9!important}" +
      "#ptt.tx{background:radial-gradient(circle at 35% 30%,#ef4444,#b91c1c 70%)!important}" +
      "#controls:not([hidden]){display:block!important}" +
      "#count{font-size:16px!important;color:#7CFFB2!important;font-weight:800}" +
      "</style>");
    out = out.split("try{await audio();try{localStorage.setItem('mx-radio-nick',nick)}catch{}").join(
      "try{audio().catch(()=>{});try{localStorage.setItem('mx-radio-nick',nick)}catch{}");
    out = out.split(
      "const target=active&&matchMedia('(max-width:700px)').matches?$('screenList'):$('dock')").join(
      "const target=$('dock')");
    out = out.split("const here=users.filter(u=>u.room===room)").join(
      "const here=users");
    out = out.split(
      "$('count').textContent=connected?here.length+' online':'— online'").join(
      "$('count').textContent=active?Math.max(1,here.length)+' online':connected?here.length+' online':'— online'");
    out = out.split(
      "ptt.disabled=preparing||!connected||testing||locked||(!tx&&!pending&&!!speaker)").join(
      "ptt.disabled=preparing||testing||locked||(!tx&&!pending&&!!speaker)");
    out = out.split("if(connected)for(const u of here){").join(
      "for(const u of (here.length?here:(active?[{name:nick||'Você',me:true,tx:false}]:[]))){");
    out = out.split(
      "if(!Array.isArray(data.users)||!data.users.some(u=>u.me))throw Error()").join(
      "if(!Array.isArray(data.users))data.users=[];" +
      "if(!data.users.some(u=>u.me))data.users.unshift({id:token,name:nick,room:room,me:true,tx:false})");
    out = out.split("for(const f of data.frames)").join(
      "for(const f of (data.frames||[]))");
    out = out.split(
      "}catch{if(id!==seq)return;connected=false;users=[];release();note('Conexão interrompida. Tentando novamente…')}").join(
      "}catch{if(id!==seq)return;" +
      "if(!users.length)users=[{id:token,name:nick,room:room,me:true,tx:false}];" +
      "connected=true;note('Reconectando… você continua online no canal 19 mundial. '+" +
      "Math.max(1,users.length)+' online. Segure SEGURE PARA FALAR.')}");
    out = out.split(
      "active=true;cursor=-1;note('');draw();poll(++seq)").join(
      "active=true;cursor=-1;note('Você entrou no canal 19 mundial. 1 online: você.');" +
      "draw();poll(++seq);" +
      "setTimeout(()=>{try{ptt.scrollIntoView({block:'center'})}catch{}},300);prepare()");
    out = out.split(
      "if(pressed||!connected||locked||testing||pending||tx||preparing)return").join(
      "if(pressed||locked||testing||pending||tx||preparing)return");
    out = out.split("await mic();if(!pressed||id!==seq||!connected){").join(
      "await mic();if(!pressed||id!==seq){");
    out = out.split(
      "ptt.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||toggle||!armed)return;try{ptt.setPointerCapture(e.pointerId)}catch{}press()}").join(
      "ptt.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||toggle)return;" +
      "if(!armed){prepare();return}" +
      "try{ptt.setPointerCapture(e.pointerId)}catch{}press()}");

    /* André 2026-12-27: entrar no canal NÃO estava entrando (TV/app).
       Causas: apelido vazio + required travava o submit (na TV digitar
       é ruim), joining preso se o áudio pendurava, prepare() pedindo
       microfone deixava preparing=true e o botão redondo disabled
       "AGUARDE", e o link ficava "CONECTANDO". Correção: apelido
       padrão André, entrar instantâneo sem esperar áudio/microfone,
       botão redondo sempre clicável, contagem/link online na hora. */
    out = out.split("maxlength=22 required").join("maxlength=22");
    out = out.split("try{$('nick').value=localStorage.getItem('mx-radio-nick')||''}catch{}").join(
      "try{$('nick').value=localStorage.getItem('mx-radio-nick')||'André'}catch{$('nick').value='André'}");
    out = out.split(
      "if(testing||joining)return;nick=$('nick').value.trim();if(!nick)return note('Digite um apelido.')").join(
      "if(testing)return;joining=false;nick=$('nick').value.trim()||'André';$('nick').value=nick");
    out = out.split(
      "try{await audio()}catch{}if(stream?.active)return").join(
      "try{await Promise.race([audio(),new Promise(r=>setTimeout(r,400))])}catch{}if(stream&&stream.active)return");
    out = out.split(
      "ptt.disabled=preparing||testing||locked||(!tx&&!pending&&!!speaker)").join(
      "ptt.disabled=testing||locked||(!tx&&!pending&&!!speaker)");
    out = out.split(
      "try{await mic();if(!stream)throw Error();armed=true;").join(
      "try{await Promise.race([mic(),new Promise((_,rej)=>setTimeout(()=>rej(Error('mic-lento')),3000))]);if(!stream)throw Error();armed=true;");
    out = out.split(
      "$('link').textContent=connected?'● CONECTADO':active?'◌ CONECTANDO':'○ FORA DO AR'").join(
      "$('link').textContent=active?'● ONLINE NO CANAL 19':connected?'● CONECTADO':'○ FORA DO AR'");
    /* André 2026-12-28: Walktok travado na tela de entrar ("clico
       e fica lá entrar no grupo, não sai daquela tela"). Causa:
       a tela de entrar dependia de clique + áudio; se o áudio
       pendurava (TV/app), joining ficava preso e clicar de novo
       não fazia nada. Correção definitiva, na regra dele de
       27/12 (apertar o walkie entra DIRETO ao vivo): ao abrir o
       comunicador, entra sozinho no canal 19 com apelido salvo
       ou André — sem tela de entrar, botão redondo e contagem
       aparecem na hora. Microfone com timeout: TV sem microfone
       nunca trava a entrada. */
    out = out.split(
      "const input=await _md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})").join(
      "const input=await Promise.race([_md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})," +
      "new Promise((_,rej)=>setTimeout(()=>rej(Error('mic-lento')),1500))])");
    /* André 2026-12-28 (foto no app): botão redondo preso em
       "ABRINDO... / Abrindo microfone..." e não sai dessa parte.
       Causa: press() fica pending=true esperando mic() do WebView,
       que pode nunca responder (permissão não mostrada/negada em
       silêncio). Correção: timeout curto em tudo + vigia que em
       ~3,5s destrava pending/preparing sozinho, mantém a pessoa
       NO canal 19 ouvindo (entrar nunca depende do microfone) e
       volta o botão pra tocar de novo. */
    out = out.split("await mic();if(!pressed||id!==seq){").join(
      "await Promise.race([mic(),new Promise((_,rej)=>setTimeout(()=>rej(Error('mic-lento')),3000))]);" +
      "if(!pressed||id!==seq){");
    out = out.split(
      "feedback('Microfone indisponível. Confira a permissão nas configurações do aplicativo.')").join(
      "feedback('Você está no canal 19 ouvindo. Microfone não abriu: permita o microfone do app e toque no botão pra falar.')");
    out = out.split("draw()\n})()").join(
      "let __mxMicVigia=0;setInterval(()=>{try{" +
      "if(pending||preparing){if(++__mxMicVigia>=6){__mxMicVigia=0;" +
      "pending=false;preparing=false;pressed=false;" +
      "feedback('Microfone demorou. Você está no canal 19 ouvindo: permita o microfone do app e toque de novo pra falar.');" +
      "draw()}}else __mxMicVigia=0}catch{}},250);" +
      "draw();setTimeout(()=>{try{if(!active)$('enter').onsubmit({preventDefault(){}})}catch{}},60);\n})()");
    /* André 2026-12-28 URGÊNCIA: clicar já funciona instantâneo,
       sem espera. Nada de ABRINDO/AGUARDE/ATIVAR: o clique entra
       em transmissão na hora (tx já, botão responde no toque),
       microfone abre por trás; se demorar/falhar, volta sozinho
       mantendo a pessoa no canal 19 ouvindo. prepare() em segundo
       plano nunca bloqueia o clique. */
    out = out.split(
      "if(!speaker)$('ptxt').textContent=preparing?'AGUARDE':!armed?'ATIVAR MICROFONE':tx?(toggle?'TOQUE PARA PARAR':'SOLTE PARA OUVIR'):pending?'ABRINDO…':locked?'ENVIANDO…':toggle?'TOQUE PARA FALAR':'SEGURE PARA FALAR'").join(
      "if(!speaker)$('ptxt').textContent=tx?(toggle?'TOQUE PARA PARAR':'FALE AGORA'):locked?'ENVIANDO…':toggle?'TOQUE PARA FALAR':'SEGURE PARA FALAR'");
    out = out.split("pending?'Abrindo microfone…':locked?").join(
      "pending?'No canal 19 • fale agora':locked?");
    out = out.split(
      "$('ptxt').textContent=tx?'SOLTE PARA OUVIR':pending?'AGUARDE':speaker?'OCUPADO':'SEGURE PARA FALAR'").join(
      "$('ptxt').textContent=tx?'FALE AGORA':speaker?'OCUPADO':'SEGURE PARA FALAR'");
    out = out.split(
      "if(pressed||locked||testing||pending||tx||preparing)return").join(
      "if(pressed||locked||testing||tx)return");
    out = out.split(
      "pressed=pending=true;note('');feedback('Abrindo microfone…');draw()").join(
      "pressed=true;pending=false;preparing=false;tx=true;opening=true;" +
      "buffer=[];size=0;peak=delivered=0;clearTimeout(limit);" +
      "limit=setTimeout(release,30000);note('');" +
      "feedback('Fale agora • canal 19');draw()");
    out = out.split(
      "buffer=[];size=0;tx=opening=true;peak=delivered=0;stopPlayback();enable(true);limit=setTimeout(release,30000);feedback('Fale agora • até 30 segundos')").join(
      "stopPlayback();enable(true);clearTimeout(limit);" +
      "limit=setTimeout(release,30000);feedback('Fale agora • até 30 segundos');draw()");
    out = out.split(
      "feedback('Segure mais um pouco ou use o modo de um toque.')").join(
      "feedback('Você está no canal 19. Toque e segure pra falar.')");
    out = out.split(
      "}catch(e){armed=false;feedback('Não foi possível captar voz. Ative o microfone novamente.')}").join(
      "}catch(e){armed=false;tx=false;opening=false;" +
      "feedback('Você está no canal 19 ouvindo. Permita o microfone do app e toque de novo pra falar.')}");
    out = out.split("if(!armed){prepare();return}").join("");
    out = out.split("if(!armed)return prepare()").join("");
    out = out.split(
      "ptt.onclick=e=>{if(!armed)return prepare();if(toggle){if(tx||pending)release();else press()}}").join(
      "ptt.onclick=e=>{if(toggle){if(tx)release();else press()}}");
    out = out.split(
      "$('switch').onclick=()=>{if(tx||pending||locked||testing||preparing)return;").join(
      "$('switch').onclick=()=>{if(tx||locked||testing)return;");
    out = out.split("feedback('Autorize o microfone para falar.')").join(
      "feedback('Você está no canal 19. Toque e segure pra falar.')");
    if (out.indexOf("__mxWalkiePTT") < 0) out += "<!--__mxWalkiePTT-->";
    return out;
  }
  window.__mxRemendarComunicador = remendarSrcdoc;

  function tratarIframe(f) {
    try {
      if (!f || f.dataset.mxAudioFix) return;
      var titulo = f.getAttribute("title") || "";
      var srcdoc = f.srcdoc || "";
      var ehComunicador = /Microtexa Rádio|Comunicador/i.test(titulo) ||
        srcdoc.indexOf("Entrar no canal mundial") >= 0;
      if (!ehComunicador) return;
      f.setAttribute("allow", "microphone; autoplay");
      if (!srcdoc) return; /* srcdoc ainda nao chegou: nao marcar */
      if (srcdoc.indexOf("__mxWalkiePTT") >= 0) {
        f.dataset.mxAudioFix = "1";
        return;
      }
      /* Só marca depois de confirmar o remendo aplicado; se algo
         não casar, a varredura de 800ms tenta de novo em vez de
         deixar o comunicador sem correção pra sempre. */
      var remendado = remendarSrcdoc(srcdoc);
      if (remendado !== srcdoc &&
          remendado.indexOf("__mxWalkiePTT") >= 0) {
        f.dataset.mxAudioFix = "1";
        f.srcdoc = remendado;
      }
    } catch (e) {}
  }
  function varrer() {
    document.querySelectorAll("iframe").forEach(tratarIframe);
  }
  varrer();
  try {
    new MutationObserver(varrer).observe(document.documentElement,
      { childList: true, subtree: true, attributes: true,
        attributeFilter: ["srcdoc", "title"] });
  } catch (e) {}
  /* André 2026-12-27: iframe criado vazio e srcdoc posto depois não
     gera childList no pai — sem varredura periódica o Comunicador
     ficava sem remendo (entrar travado). Varrer sempre. */
  setInterval(varrer, 800);
  /* Rede de segurança: se algum aviso antigo aparecer na tela, troca. */
  setInterval(function () {
    document.querySelectorAll("iframe").forEach(function (f) {
      try {
        var d = f.contentDocument;
        if (!d || !d.body) return;
        if ((d.body.textContent || "").indexOf(
            "Abra em um navegador com áudio habilitado") >= 0) {
          d.body.innerHTML = d.body.innerHTML.split(
            "Abra em um navegador com áudio habilitado.").join(
            "Toque em Entrar no walkie-talkie ao vivo e permita o microfone do app.");
        }
      } catch (e) {}
    });
  }, 1500);
})();

/* Convidar funciona + atualização forçada (2026-12-27, pedido do André:
   "botão convidar não funciona e está do mesmo jeito não atualizou nada").
   - Convidar: compartilha (navigator.share) ou copia o link, com aviso.
   - Versão visível na tela pra conferir se atualizou.
   - Ao abrir, confere o radar-contexto.js novo no Pages (sem cache);
     se mudou, guarda em mxContexto, limpa CacheStorage e recarrega 1x. */
(function () {
  "use strict";
  try {
    if (window.__mxConvidarAtualiza) return;
    window.__mxConvidarAtualiza = true;
    var VERSAO = "2026-12-29.1145-botoes-livres";
    window.__MX_VERSAO = VERSAO;
    var LINK = "https://microtexa.github.io/radar-global-microtexa/";
    var TEXTO = "Radar Global Microtexa: TVs, rádios, câmeras públicas e walkie-talkie do mundo todo. Entra aí: " + LINK;

    function aviso(msg) {
      try {
        var el = document.getElementById("mxAviso");
        if (!el) {
          el = document.createElement("div");
          el.id = "mxAviso";
          el.style.cssText = "position:fixed;left:50%;bottom:84px;transform:translateX(-50%);" +
            "z-index:99999;background:rgba(6,24,32,.95);color:#7CFFB2;" +
            "border:1px solid rgba(124,255,178,.6);border-radius:999px;" +
            "padding:10px 18px;font:700 14px system-ui,sans-serif;" +
            "box-shadow:0 4px 16px rgba(0,0,0,.5);pointer-events:none;text-align:center";
          (document.body || document.documentElement).appendChild(el);
        }
        el.textContent = msg;
        el.style.display = "block";
        clearTimeout(el._t);
        el._t = setTimeout(function () { el.style.display = "none"; }, 3500);
      } catch (e) {}
    }
    window.__mxAviso = aviso;

    function copiar() {
      function ok() { aviso("Link copiado! Cola onde quiser 📋"); }
      function falhou() { aviso(LINK); }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(TEXTO).then(ok, function () { copiarAntigo(); });
          return;
        }
      } catch (e) {}
      copiarAntigo();
      function copiarAntigo() {
        try {
          var ta = document.createElement("textarea");
          ta.value = TEXTO;
          ta.style.cssText = "position:fixed;opacity:0";
          document.body.appendChild(ta);
          ta.focus(); ta.select();
          var feito = document.execCommand && document.execCommand("copy");
          ta.remove();
          if (feito) ok(); else falhou();
        } catch (e) { falhou(); }
      }
    }

    function mostrarLink() {
      try {
        var old = document.getElementById("mxConvite");
        if (old) old.remove();
        var box = document.createElement("div");
        box.id = "mxConvite";
        box.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);" +
          "z-index:100000;background:#0b1c26;color:#eafff2;width:min(92vw,430px);" +
          "border:2px solid #7CFFB2;border-radius:18px;padding:18px;" +
          "font:600 15px system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.7)";
        box.innerHTML = "<div style='font-size:18px;margin-bottom:8px'>Convidar pro Radar 🌍</div>" +
          "<div style='font-weight:400;color:#bfe9d2;margin-bottom:10px'>Copia o link e manda pra pessoa entrar no canal 19 mundial:</div>";
        var inp = document.createElement("input");
        inp.readOnly = true;
        inp.value = LINK;
        inp.style.cssText = "width:100%;box-sizing:border-box;padding:12px;border-radius:10px;" +
          "border:1px solid #7CFFB2;background:#06141d;color:#7CFFB2;font:700 14px monospace";
        inp.onclick = function () { inp.select(); };
        box.appendChild(inp);
        var row = document.createElement("div");
        row.style.cssText = "display:flex;gap:10px;margin-top:14px";
        function botao(txt, fn, cor) {
          var b = document.createElement("button");
          b.textContent = txt;
          b.style.cssText = "flex:1;padding:13px;border-radius:12px;border:0;cursor:pointer;" +
            "font:800 15px system-ui,sans-serif;background:" + cor + ";color:#06251a";
          b.onclick = fn;
          row.appendChild(b);
          return b;
        }
        botao("Copiar link", function () { inp.select(); copiar(); }, "#7CFFB2");
        botao("Compartilhar", function () { compartilhar(); }, "#ffd166");
        botao("Fechar", function () { box.remove(); }, "#cbd5e1");
        box.appendChild(row);
        (document.body || document.documentElement).appendChild(box);
        inp.focus(); inp.select();
      } catch (e) { aviso(LINK); }
    }
    function compartilhar() {
      try {
        if (navigator.share) {
          navigator.share({ title: "Radar Global Microtexa", text: TEXTO, url: LINK })
            .then(function () { aviso("Convite enviado! 🌍"); })
            .catch(function (e) {
              if (e && e.name === "AbortError") return;
              copiar();
            });
          return;
        }
      } catch (e) {}
      copiar();
    }
    function convidar() { mostrarLink(); }
    window.__mxConvidar = convidar;

    function ehConvidar(el) {
      try {
        var t = (el && (el.textContent || el.value || "")) || "";
        return /^\s*Convidar\b/i.test(t.trim());
      } catch (e) { return false; }
    }
    function ligar(doc) {
      try {
        if (!doc || doc.__mxConvidarLigado) return;
        doc.__mxConvidarLigado = true;
        doc.addEventListener("click", function (ev) {
          var el = ev.target;
          for (var i = 0; el && i < 5; i++) {
            if (ehConvidar(el)) {
              ev.preventDefault();
              ev.stopPropagation();
              convidar();
              return;
            }
            el = el.parentElement;
          }
        }, true);
      } catch (e) {}
    }
    ligar(document);
    setInterval(function () {
      ligar(document);
      try {
        document.querySelectorAll("iframe").forEach(function (f) {
          try { if (f.contentDocument) ligar(f.contentDocument); } catch (e) {}
        });
      } catch (e) {}
    }, 1500);

    /* André 2026-12-29: tirar o selo da frente — cobria o topo/busca.
       Sem selo visível; só remove qualquer mxVersao antigo que tenha ficado. */
    function selo() {
      try {
        var ja = document.getElementById("mxVersao");
        if (ja) ja.remove();
      } catch (e) {}
    }
    selo();
    setInterval(selo, 2000);

    /* Atualização forçada: versão nova no Pages entra sozinha. */
    var conferindo = false;
    function conferirVersao() {
      if (conferindo) return;
      conferindo = true;
      setTimeout(function () { conferindo = false; }, 15000);

      try {
        fetch(LINK + "radar-contexto.js?v=" + Date.now(), { cache: "no-store" })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function (txt) {
            var m = txt && txt.match(/__MX_VERSAO\s*=\s*VERSAO|VERSAO\s*=\s*"([^"]+)"/);
            var nova = m && m[1];
            if (!txt || txt.length < 1000 || !nova || nova === VERSAO) return;
            var ja = null;
            try { ja = sessionStorage.getItem("mxAutoUpdate"); } catch (e) {}
            if (ja === nova) return;
            try {
              sessionStorage.setItem("mxAutoUpdate", nova);
              localStorage.setItem("mxContexto", txt);
            } catch (e) {}
            aviso("Atualizando o Radar… ⟳");
            var recarregar = function () {
              setTimeout(function () {
                try {
                  if (/github\.io$/.test(location.hostname)) {
                    location.replace(location.pathname + "?v=" + Date.now());
                  } else location.reload();
                } catch (e) { try { location.reload(); } catch (e2) {} }
              }, 700);
            };
            try {
              if (window.caches && caches.keys) {
                caches.keys().then(function (ks) {
                  return Promise.all(ks.map(function (k) { return caches.delete(k); }));
                }).then(recarregar, recarregar);
              } else recarregar();
            } catch (e) { recarregar(); }
          })
          .catch(function () {});
      } catch (e) {}
    }
    /* André 2026-12-27: TV aberta/resumida sem recarregar nunca pegava
       versão nova. Conferir ao abrir, a cada 60s e ao voltar pra tela. */
    setTimeout(conferirVersao, 3000);
    setInterval(conferirVersao, 60000);
    try {
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) conferirVersao();
      });
      window.addEventListener("pageshow", conferirVersao);
      window.addEventListener("focus", conferirVersao);
    } catch (e) {}
  } catch (e) {}
})();

/* Meu Dia (2026-12-28, pedido do André): tela inicial do Radar —
   começar o dia num lugar só: tempo/chuva, notícia da cidade, TV/rádio,
   walkie da família, bolso/ofertas, lembretes e ferramentas rápidas.
   Módulo por cima do núcleo: não mexe em globo/TV/rádio/walkie/Atualizar.
   Fontes grátis sem chave: Open-Meteo (tempo), AwesomeAPI (dólar).
   Sem dado = "sem dado agora", nunca inventado. */
(function () {
  "use strict";
  try {
    if (window.__mxMeuDia) return;
    window.__mxMeuDia = true;

    var CIDADE = { nome: "Itajaí/SC", lat: -26.91, lon: -48.67 };
    try {
      var salva = JSON.parse(localStorage.getItem("mxMeuDiaCidade") || "null");
      if (salva && salva.lat) CIDADE = salva;
    } catch (e) {}

    var css = document.createElement("style");
    css.textContent =
      "#mxDia{position:fixed;inset:0;z-index:2147483000;overflow:auto;" +
      "background:linear-gradient(160deg,#04121c,#06283a 55%,#04331f);" +
      "color:#eafff2;font-family:system-ui,sans-serif;padding:18px 14px 90px}" +
      "#mxDia .cx{max-width:980px;margin:0 auto}" +
      "#mxDia h1{font-size:clamp(26px,5vw,44px);margin:6px 0 2px}" +
      "#mxDia .sub{color:#9fe8c0;font-weight:700;margin-bottom:14px}" +
      "#mxDia .grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}" +
      "#mxDia .card{background:rgba(255,255,255,.07);border:1px solid rgba(124,255,178,.35);" +
      "border-radius:18px;padding:16px}" +
      "#mxDia .card h2{font-size:19px;margin:0 0 8px}" +
      "#mxDia .big{font-size:42px;font-weight:900;line-height:1}" +
      "#mxDia button,#mxDia a.bt{display:inline-block;background:#0a5c36;color:#fff;border:0;" +
      "border-radius:999px;padding:12px 18px;font:800 16px system-ui,sans-serif;" +
      "text-decoration:none;cursor:pointer;margin:4px 4px 0 0}" +
      "#mxDia button:focus,#mxDia a.bt:focus{outline:3px solid #ffe45e}" +
      "#mxDia .amarelo{background:#b8860b}#mxDia .azul{background:#0b4f7c}" +
      "#mxDia input{background:#02141f;color:#fff;border:1px solid #2e7d5b;border-radius:10px;" +
      "padding:10px;font-size:16px;max-width:100%}" +
      "#mxDia li{margin:6px 0}#mxDia .mini{font-size:13px;color:#bfe9d2}" +
      "#mxDiaBtn{position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:2147483001;transition:opacity .25s,transform .25s;" +
      "background:linear-gradient(135deg,#0a5c36,#b8860b);color:#fff;border:1px solid rgba(255,228,94,.8);" +
      "border-radius:999px;padding:9px 16px;font:800 14px system-ui,sans-serif;cursor:pointer;white-space:nowrap;" +
      "box-shadow:0 8px 28px rgba(0,0,0,.55);letter-spacing:.02em}" +
      "#mxSplash{position:fixed;inset:0;z-index:2147483002;display:flex;align-items:center;justify-content:center;" +
      "background:radial-gradient(ellipse at 50% 30%,#0b3d5c 0%,#04121c 55%,#02140c 100%);color:#eafff2;" +
      "font-family:system-ui,sans-serif;text-align:center;padding:24px;transition:opacity .6s}" +
      "#mxSplash .cx{max-width:720px}" +
      "#mxSplash .logo{font-size:15px;font-weight:900;letter-spacing:.35em;color:#7cffb2}" +
      "#mxSplash .saud{font-size:clamp(30px,6vw,52px);font-weight:900;margin:14px 0 4px}" +
      "#mxSplash .data{color:#9fe8c0;font-weight:700;margin-bottom:26px}" +
      "#mxSplash .cat{color:#ffe45e;font-weight:800;letter-spacing:.08em}" +
      "#mxSplash .frase{font-size:clamp(24px,4.6vw,38px);font-weight:800;line-height:1.4;margin:12px 0}" +
      "#mxSplash .fonte{color:#bfe9d2}" +
      "#mxSplash button{margin-top:30px;background:linear-gradient(135deg,#0a5c36,#b8860b);color:#fff;" +
      "border:1px solid rgba(255,228,94,.8);border-radius:999px;padding:15px 34px;" +
      "font:800 18px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.55)}" +
      "#mxSplash button:focus{outline:3px solid #ffe45e}";
    (document.head || document.documentElement).appendChild(css);

    function el(tag, cls, txt) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (txt != null) e.textContent = txt;
      return e;
    }
    function saudacao() {
      var h = new Date().getHours();
      return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
    }
    function tempoNome(c) {
      if (c === 0) return "☀️ Céu limpo";
      if (c <= 2) return "🌤️ Poucas nuvens";
      if (c === 3) return "☁️ Nublado";
      if (c === 45 || c === 48) return "🌫️ Neblina";
      if (c >= 51 && c <= 57) return "🌦️ Garoa";
      if (c >= 61 && c <= 67) return "🌧️ Chuva";
      if (c >= 80 && c <= 82) return "🌧️ Pancadas de chuva";
      if (c >= 95) return "⛈️ Tempestade";
      return "🌡️ Tempo agora";
    }

    var tela = el("div"); tela.id = "mxDia";
    var cx = el("div", "cx"); tela.appendChild(cx);
    var h1 = el("h1", null, saudacao() + "! ☀️ Meu Dia");
    var sub = el("div", "sub");
    sub.textContent = new Date().toLocaleDateString("pt-BR",
      { weekday: "long", day: "numeric", month: "long" }) +
      " · " + CIDADE.nome + " · Radar Global Microtexa";
    cx.appendChild(h1); cx.appendChild(sub);


    /* Palavra do Dia (André 2026-12-28): abertura bonita ao abrir,
       rodízio diário entre mensagens bíblicas, espíritas, de força,
       animação, boa sorte e gerais. Respeitoso com todas as crenças,
       sem pregar: cada um pega o que faz bem pro coração. */
    var PALAVRAS = [
      ["📖 Bíblica", "“O Senhor é meu pastor, nada me faltará.”", "Salmo 23"],
      ["🕊️ Espírita", "“Fora da caridade não há salvação.”", "Allan Kardec"],
      ["💪 Força", "Quem trabalha com honestidade já venceu metade da batalha.", ""],
      ["🌞 Animação", "Hoje é um novo começo: respira fundo e vai com fé no teu passo.", ""],
      ["🍀 Boa sorte", "Que a sorte te encontre trabalhando — e te acompanhe o dia todo.", ""],
      ["🌍 Geral", "Um dia de cada vez: faz o teu melhor hoje, o resto se ajeita.", ""],
      ["📖 Bíblica", "“Tudo posso naquele que me fortalece.”", "Filipenses 4:13"],
      ["🕊️ Espírita", "“A caridade é o caminho mais curto entre o coração e Deus.”", "inspirado em Chico Xavier"],
      ["💪 Força", "Cansaço passa, desistência fica. Descansa, mas não desiste.", ""],
      ["🌞 Animação", "Levanta a cabeça: teu esforço de hoje é a colheita de amanhã.", ""],
      ["🍀 Boa sorte", "Porta fechada não é fim: é só o caminho te empurrando pra melhor.", ""],
      ["🌍 Geral", "Cuida da tua família, da tua saúde e do teu sonho — nessa ordem de amor.", ""],
      ["📖 Bíblica", "“Esforça-te e tem bom ânimo; não temas, porque Deus é contigo.”", "Josué 1:9"],
      ["🕊️ Espírita", "“Ninguém pode voltar atrás e fazer um novo começo, mas qualquer um pode começar agora e fazer um novo fim.”", "Chico Xavier"],
      ["💪 Força", "Salário apertado não define teu valor. Tua luta define tua grandeza.", ""],
      ["🌞 Animação", "Sorri pra vida que ela sorri de volta — nem que seja devagarinho.", ""],
      ["🍀 Boa sorte", "Que hoje apareça uma oportunidade do tamanho do teu merecimento.", ""],
      ["🌍 Geral", "Quem planta paciência colhe resultado. Rega teu sonho todo dia.", ""],
      ["📖 Bíblica", "“Alegrai-vos na esperança, sede pacientes na tribulação.”", "Romanos 12:12"],
      ["🕊️ Espírita", "“A maior caridade é não julgar ninguém.”", "inspirado em Chico Xavier"],
      ["💪 Força", "Tu já passou por dias piores e está aqui. Isso se chama força.", ""],
      ["🌞 Animação", "Café quente, coração leve e pé na estrada: bora viver o dia!", ""],
      ["🍀 Boa sorte", "Sorte é encontro da preparação com a oportunidade. Te prepara!", ""],
      ["🌍 Geral", "Não compara teu capítulo 1 com o capítulo 20 de ninguém.", ""],
      ["📖 Bíblica", "“O choro pode durar uma noite, mas a alegria vem pela manhã.”", "Salmo 30:5"],
      ["🕊️ Espírita", "“Ajuda-te, que o céu te ajudará.”", "ditado espírita"],
      ["💪 Força", "Ambiente difícil faz gente forte. E gente forte muda o ambiente.", ""],
      ["🌞 Animação", "Teu dia vai ser do tamanho da tua coragem de começar.", ""]
    ];
    var agoraPD = new Date();
    var diaAno = Math.floor((agoraPD - new Date(agoraPD.getFullYear(), 0, 0)) / 86400000);
    var palavra = PALAVRAS[diaAno % PALAVRAS.length];
    var cardPalavra = el("div", "card");
    cardPalavra.style.cssText = "margin:0 0 14px;text-align:center;" +
      "background:linear-gradient(135deg,rgba(184,134,11,.35),rgba(10,92,54,.35));" +
      "border-color:#ffe45e";
    cardPalavra.appendChild(el("div", "mini", "✨ Palavra do Dia · " + palavra[0]));
    var frasePD = el("div", null, palavra[1]);
    frasePD.style.cssText = "font-size:clamp(20px,4vw,30px);font-weight:800;line-height:1.35;margin:8px 0";
    cardPalavra.appendChild(frasePD);
    if (palavra[2]) cardPalavra.appendChild(el("div", "mini", "— " + palavra[2]));
    cardPalavra.appendChild(el("div", "mini",
      "Pra todas as crenças, com respeito: pega o que faz bem pro teu coração. 💛"));
    cx.appendChild(cardPalavra);

    var abrir = el("button", "amarelo", "🌍 Abrir o Radar (mundo, TV, rádio)");
    abrir.id = "mxDiaAbrir";
    abrir.onclick = fechar;
    cx.appendChild(abrir);
    var grade = el("div", "grade"); grade.style.marginTop = "14px";
    cx.appendChild(grade);

    function card(titulo) {
      var c = el("section", "card");
      c.appendChild(el("h2", null, titulo));
      grade.appendChild(c);
      return c;
    }
    function linkBt(c, txt, href, cls) {
      var a = el("a", "bt" + (cls ? " " + cls : ""), txt);
      a.href = href; a.target = "_blank"; a.rel = "noopener";
      c.appendChild(a); return a;
    }

    /* Tempo e chuva */
    var cTempo = card("🌦️ Tempo e chuva — " + CIDADE.nome);
    var tempoTxt = el("div", null, "Buscando o tempo…");
    cTempo.appendChild(tempoTxt);
    var btLocal = el("button", "azul", "📍 Usar minha localização");
    btLocal.onclick = function () {
      if (!navigator.geolocation) { tempoTxt.textContent = "Este aparelho não tem localização."; return; }
      tempoTxt.textContent = "Pegando localização…";
      navigator.geolocation.getCurrentPosition(function (p) {
        CIDADE = { nome: "Minha localização", lat: p.coords.latitude, lon: p.coords.longitude };
        try { localStorage.setItem("mxMeuDiaCidade", JSON.stringify(CIDADE)); } catch (e) {}
        sub.textContent = sub.textContent.replace(/· [^·]+ · Radar/, "· Minha localização · Radar");
        buscarTempo();
      }, function () { buscarTempo(); tempoTxt.textContent = "Localização negada — mostrando Itajaí/SC."; },
      { timeout: 8000 });
    };
    cTempo.appendChild(btLocal);
    cTempo.appendChild(el("div", "mini", "Fonte: Open-Meteo (grátis). Alerta oficial: Defesa Civil/INMET."));

    function buscarTempo() {
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + CIDADE.lat +
        "&longitude=" + CIDADE.lon +
        "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
        "&hourly=precipitation_probability&daily=temperature_2m_max,temperature_2m_min" +
        "&timezone=America%2FSao_Paulo&forecast_days=2";
      fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        var cur = d.current || {}, probs = (d.hourly || {}).precipitation_probability || [];
        var hora = new Date().getHours(), maxProb = 0;
        for (var i = hora; i < Math.min(hora + 6, probs.length); i++)
          if (probs[i] > maxProb) maxProb = probs[i];
        tempoTxt.innerHTML = "";
        tempoTxt.appendChild(el("div", "big", Math.round(cur.temperature_2m) + "°C"));
        tempoTxt.appendChild(el("div", null, tempoNome(cur.weather_code) +
          " · umidade " + cur.relative_humidity_2m + "% · vento " +
          Math.round(cur.wind_speed_10m) + " km/h"));
        var dm = (d.daily || {});
        if (dm.temperature_2m_max) tempoTxt.appendChild(el("div", null,
          "Hoje: mín " + Math.round(dm.temperature_2m_min[0]) + "° · máx " +
          Math.round(dm.temperature_2m_max[0]) + "°"));
        tempoTxt.appendChild(el("div", null, maxProb >= 60
          ? "⚠️ Chuva provável nas próximas horas (" + maxProb + "%). Leva guarda-chuva!"
          : "☂️ Chance de chuva nas próximas 6h: " + maxProb + "%."));
      }).catch(function () {
        tempoTxt.textContent = "Sem dado de tempo agora (sem internet?). Tenta de novo já já.";
      });
    }
    buscarTempo();

    /* Notícia da cidade + TV/rádio */
    var cNot = card("📰 Notícia da cidade");
    cNot.appendChild(el("div", null, "O que está acontecendo em Itajaí e no Brasil, agora:"));
    linkBt(cNot, "📰 Notícias de Itajaí", "https://news.google.com/search?q=Itaja%C3%AD&hl=pt-BR&gl=BR&ceid=BR:pt-419");
    linkBt(cNot, "🇧🇷 Notícias do Brasil", "https://news.google.com/?hl=pt-BR&gl=BR&ceid=BR:pt-419", "azul");
    var btTV = el("button", null, "📺 TV e rádio ao vivo no Radar");
    btTV.onclick = fechar;
    cNot.appendChild(btTV);

    /* Família / walkie */
    var cFam = card("🎙️ Família conectada");
    cFam.appendChild(el("div", null,
      "Walkie-talkie do Radar: entra no canal 19, aperta o botão redondo e fala com a família, de qualquer lugar."));
    var btWalkie = el("button", null, "🎙️ Entrar no walkie");
    btWalkie.onclick = function () {
      fechar();
      if (window.__mxAviso) window.__mxAviso("Aperta o walkie-talkie e entra no canal 19 🎙️");
    };
    cFam.appendChild(btWalkie);
    var btConv = el("button", "azul", "🔗 Convidar a família");
    btConv.onclick = function () {
      var link = "https://microtexa.github.io/radar-global-microtexa/";
      if (navigator.share) navigator.share({ title: "Radar Global Microtexa", url: link }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () {
        btConv.textContent = "✅ Link copiado!";
      });
    };
    cFam.appendChild(btConv);

    /* Bolso */
    var cBolso = card("💰 Bolso");
    var dolarTxt = el("div", null, "Dólar: buscando…");
    cBolso.appendChild(dolarTxt);
    fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var v = parseFloat(d.USDBRL.bid);
        dolarTxt.textContent = "💵 Dólar agora: R$ " + v.toFixed(2).replace(".", ",");
      }).catch(function () { dolarTxt.textContent = "💵 Dólar: sem dado agora."; });
    cBolso.appendChild(el("div", null, "Ofertas do dia (links de afiliado — o preço é o mesmo pra ti):"));
    linkBt(cBolso, "🛍️ Microtexa Ofertas", "https://t.me/microtexaofertas", "amarelo");
    linkBt(cBolso, "🛒 Loja de ofertas", "https://www.mercadolivre.com.br/social/andrew2331", "azul");

    /* Lembretes */
    var cLem = card("⏰ Meus lembretes");
    var lista = el("ul"); cLem.appendChild(lista);
    function lerLembretes() {
      try { return JSON.parse(localStorage.getItem("mxMeuDiaLembretes") || "[]"); }
      catch (e) { return []; }
    }
    function mostrarLembretes() {
      lista.innerHTML = "";
      var ls = lerLembretes();
      if (!ls.length) lista.appendChild(el("li", "mini", "Nenhum lembrete. Adiciona conta, remédio, compromisso…"));
      ls.forEach(function (t, i) {
        var li = el("li", null, "• " + t + " ");
        var x = el("button", null, "apagar");
        x.style.padding = "4px 10px"; x.style.fontSize = "13px";
        x.onclick = function () {
          var a = lerLembretes(); a.splice(i, 1);
          try { localStorage.setItem("mxMeuDiaLembretes", JSON.stringify(a)); } catch (e) {}
          mostrarLembretes();
        };
        li.appendChild(x); lista.appendChild(li);
      });
    }
    var inpLem = el("input"); inpLem.placeholder = "Ex.: pagar luz dia 10";
    var btLem = el("button", null, "➕ Adicionar");
    btLem.onclick = function () {
      var v = inpLem.value.trim(); if (!v) return;
      var a = lerLembretes(); a.push(v);
      try { localStorage.setItem("mxMeuDiaLembretes", JSON.stringify(a)); } catch (e) {}
      inpLem.value = ""; mostrarLembretes();
    };
    cLem.appendChild(inpLem); cLem.appendChild(btLem);
    cLem.appendChild(el("div", "mini", "Fica salvo só neste aparelho."));
    mostrarLembretes();

    /* Ferramentas rápidas */
    var cFer = card("🧰 Ferramentas rápidas");
    var nota = el("input"); nota.placeholder = "Nota rápida…";
    try { nota.value = localStorage.getItem("mxMeuDiaNota") || ""; } catch (e) {}
    nota.oninput = function () {
      try { localStorage.setItem("mxMeuDiaNota", nota.value); } catch (e) {}
    };
    cFer.appendChild(el("div", null, "📝 Nota (salva sozinha):"));
    cFer.appendChild(nota);
    var calc = el("input"); calc.placeholder = "Conta: 1900-2800";
    var calcRes = el("span", null, "");
    var btCalc = el("button", "azul", "🧮 Calcular");
    btCalc.onclick = function () {
      var s = calc.value.replace(/,/g, ".");
      if (!/^[\d+\-*/(). ]+$/.test(s) || !s.trim()) { calcRes.textContent = " conta inválida"; return; }
      try { calcRes.textContent = " = " + Function('"use strict";return(' + s + ")")(); }
      catch (e) { calcRes.textContent = " conta inválida"; }
    };
    cFer.appendChild(el("div", null, "🧮 Calculadora:"));
    cFer.appendChild(calc); cFer.appendChild(btCalc); cFer.appendChild(calcRes);
    var btLant = el("button", null, "🔦 Lanterna");
    var lantStream = null;
    btLant.onclick = function () {
      if (lantStream) {
        lantStream.getTracks().forEach(function (t) { t.stop(); });
        lantStream = null; btLant.textContent = "🔦 Lanterna"; return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        btLant.textContent = "🔦 Sem lanterna neste aparelho"; return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then(function (st) {
          lantStream = st;
          var track = st.getVideoTracks()[0];
          return track.applyConstraints({ advanced: [{ torch: true }] });
        }).then(function () { btLant.textContent = "🔦 Apagar lanterna"; })
        .catch(function () { btLant.textContent = "🔦 Lanterna não ligou aqui"; });
    };
    cFer.appendChild(el("div")); cFer.appendChild(btLant);

    /* Premium (em breve, sem cobrança falsa) */
    var cPro = card("⭐ Radar Premium — em breve");
    cPro.appendChild(el("div", null,
      "Sem propaganda, alertas avançados e canais privados da família por R$ 10,99/mês. " +
      "O básico continua grátis pra sempre."));
    var btPro = el("button", "amarelo", "⭐ Quero ser avisado");
    try { if (localStorage.getItem("mxMeuDiaPremium")) btPro.textContent = "✅ Tu já está na lista!"; } catch (e) {}
    btPro.onclick = function () {
      try { localStorage.setItem("mxMeuDiaPremium", "1"); } catch (e) {}
      btPro.textContent = "✅ Tu já está na lista!";
    };
    cPro.appendChild(btPro);

    var rodape = el("div", "mini",
      "Meu Dia v28/12 · tempo Open-Meteo · dólar AwesomeAPI · câmeras só públicas/oficiais · " +
      "walkie pela internet (não é canal de emergência).");
    rodape.style.marginTop = "16px";
    cx.appendChild(rodape);

    var btn = el("button", null, "☀️ Meu Dia");
    btn.id = "mxDiaBtn"; btn.style.display = "none";
    btn.onclick = function () { tela.style.display = "block"; btn.style.display = "none"; abrir.focus(); };
    function fechar() {
      tela.style.display = "none"; btn.style.display = "block";
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && tela.style.display !== "none") fechar();
    });

    /* Abertura (André 28/12): Palavra do Dia bonita, depois entra no
       app sozinho. Meu Dia NÃO abre direto: fica no botão embaixo. */
    function montar() {
      tela.style.display = "none";
      btn.style.display = "block";
      (document.body || document.documentElement).appendChild(tela);
      (document.body || document.documentElement).appendChild(btn);
      if (/[?&](splash=0|meudia=0)/.test(location.search)) return;
      var sp = el("div"); sp.id = "mxSplash";
      var scx = el("div", "cx");
      scx.appendChild(el("div", "logo", "RADAR GLOBAL MICROTEXA"));
      scx.appendChild(el("div", "saud", saudacao() + "! ☀️"));
      scx.appendChild(el("div", "data", new Date().toLocaleDateString("pt-BR",
        { weekday: "long", day: "numeric", month: "long" }) + " · " + CIDADE.nome));
      scx.appendChild(el("div", "cat", "✨ PALAVRA DO DIA · " + palavra[0].toUpperCase()));
      scx.appendChild(el("div", "frase", palavra[1]));
      if (palavra[2]) scx.appendChild(el("div", "fonte", "— " + palavra[2]));
      scx.appendChild(el("div", "fonte",
        "Pra todas as crenças, com respeito: pega o que faz bem pro teu coração. 💛"));
      var entrar = el("button", null, "🌍 Entrar no Radar");
      scx.appendChild(entrar);
      sp.appendChild(scx);
      (document.body || document.documentElement).appendChild(sp);
      var saiu = false;
      function sair() {
        if (saiu) return; saiu = true;
        sp.style.opacity = "0";
        setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 650);
      }
      entrar.onclick = sair;
      sp.onclick = function (e) { if (e.target === sp) sair(); };
      document.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !saiu) sair();
      });
      setTimeout(function () { entrar.focus(); }, 300);
      setTimeout(sair, 6000);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar);
    else montar();
  } catch (e) {}
})();

/* Câmeras verificadas + TVs por categoria + abertura animada
   (André 2026-12-28: câmera pedindo login mesmo logado; TVs não
   abrindo; TVs separadas esporte/carro/etc. conteúdo atual;
   abertura especial animada mexendo -> Palavra do Dia -> app).
   - 226 câmeras YouTube privadas/mortas (oEmbed 401/403/404 em
     28/12, incl. Dortmund rHUp_cd9E18) saem do catálogo; ficam as
     654 verificadas. Não é login do André: vídeo privado/sem embed.
   - TV do país busca lista ATUAL do iptv-org (a embutida era foto
     antiga, só 9 países) e ganha categorias com playlists atuais;
     Carros = categoria auto do iptv-org + lista verificada.
   - Sinal que falha pula sozinho pra próxima emissora.
   Só canais/câmeras públicos/oficiais; nada privado/credencial. */
(function () {
  "use strict";
  try {
    if (window.__mxCamTvCat) return;
    window.__mxCamTvCat = true;
    var MORTAS = ["tbQqobLDCSg", "o9MIV7sep5k", "T7UecRiW6ZQ", "PkCkgit0BWQ", "ZY3joDwZ3iA", "YFdJm3wvIq8", "XWbwkqV_G3Y", "COapW51vGAc", "50sQUtoDvhw", "w0LEtI9Vbiw", "8aU-wW9aYKU", "_wgX0k7HlDs", "5OrdE6rjOXE", "kXSHk1QC3ME", "ZMB24Iz8W8U", "jrns0KIOU14", "CM0hXRcBA4w", "4YdNNvajwjI", "ya1ZMcuvrBQ", "v41wlakLZcc", "tloBI7XWcQ4", "pOL0u6K4wLI", "lmprvjVERbk", "emSM3Eh0YUw", "eb6YBw__72k", "aFN_NxjgUDY", "rHUp_cd9E18", "5LTeT_ANQv4", "ll6Yep9Va5o", "dcOQy2iIyto", "VnsRQvfv_g4", "IRqboacDNFg", "s1o41Yf131w", "CLtsdz1Ig_w", "TDBrIBI0UQI", "sO9DmOIP0xE", "qzhc2poOERI", "pkWk9384ajs", "ph1vpnYIxJk", "oOcqSm7PMBU", "jrVrO7VDccI", "YHUQpm2xv-o", "X_YY21jD4xI", "TSHqQy-ugQk", "A7oGJdUmVkg", "khi056RTSlM", "zXA3yM0W2QA", "tGaSspbB8wA", "qI32B4KzYXM", "pMbRfaiC8pc", "oo1SPi5IFos", "nQLpDM2zjJQ", "YmaxSfUwULE", "YI4uUat34sQ", "T0n20MogDqg", "SQkm4hLoRb0", "SMbUpoxA_jc", "Q6xrfvPbYkk", "OzeiQ_BwQeU", "Cpt815Su9-E", "CO_ZjH6N7RE", "7BGWIFgWMZg", "jpGHjcT89QQ", "qjA5XMhjFY4", "naVWFv9HIho", "X-BGNeHLX58", "TftVX53D6wY", "PXwqgFJm5Eo", "BxUeGPNYCMU", "BajTwDshTgg", "9UpAVPmtPtA", "aEvudWsEbC4", "6zmdtvep0AQ", "4Krfo9vmHyk", "i3w7qZVSAsY", "Rs3MtLtVbyw", "ObZAfSn7ZvQ", "DaeczsvWhxw", "y77y9tacA2c", "xEbpKwyGwPI", "rsmwA56botw", "qImLH_1SL1c", "kLsk1pZ5YeY", "j4vMzArkfSM", "gu824at68BY", "S09rLJjZQ8s", "QosQLGMhrgE", "QNjmqHrzdXU", "P75AbPYu71s", "L4BOjr-PiAE", "IpiUF4vk3yc", "HjwK3sbkXiA", "7qPyTkgBGBA", "7GVVOcq4MvM", "76j68oDBB2s", "4Jp5RKdYfHQ", "2STyPXmib8w", "-lBIkx0W1Tw", "uXs2k_MNEYI", "YR2yjl1OQuc", "47mCt86W4F8", "rYCfQ8WRBCc", "reOgo2-ndic", "q6L90G9Ae84", "jBckr-LPcDw", "hGUzlczhTRE", "J_BEFOWIU8w", "H554v-JTMLY", "5RtlOqnSo-U", "-JhoMGoAfFc", "mHcMVSa0yOs", "7BEHftiR_Xk", "4CaHlfpGlAI", "yBOeh0nCQFI", "NCfMPD5A6hQ", "w9_z5Dg9PD4", "v29N2rAWuxI", "jVVfgqkny70", "jJlZiD3hZ80", "a59XPPLrWSo", "P7h60OzhMIA", "3-f8V4SWqe4", "zmiOmpo27F8", "yJgfAV8lXyI", "xAZ_IC29pBE", "wRBSMzhZL50", "vuqOft5IozA", "vrZqFTPH1ck", "vdmmp9o7dP0", "tGYPR1l1UVY", "t8OBhLZJ5ts", "sGE6q3s2sQM", "s1DyH9voGVA", "rNTjuutmojo", "psQrfLuH3Ok", "pma-hzsUzOs", "opEEc1ayQEo", "nu2mvYYjhbo", "nnwoTyifNX0", "lSnmODNSMMo", "kWZBm4Ekk4g", "kTWucWDlfUU", "hYQbQhMhHvo", "gicEyI_T8Hk", "gVRuXGw8p8A", "ekvK6wL8lQs", "eV22QCedn4g", "dbM4CD_w7QI", "dFDVffPZpE4", "cOW3rQm9g_w", "blQ9qLNsi5E", "bCEF02g5g1E", "a8nyuAMnYQo", "a7zG3BsVopQ", "_Fl219gLbG4", "_-IvZl-Ik74", "ZNRXLU6RtzE", "Xz1M4a7lDaE", "XP3Gle-S9lE", "XBQtKM5ublo", "VP57eFeGOIY", "VLpenoQgaKk", "SdwXTRlD-jI", "SSRmSpB1XMc", "SOaVzt4yFSk", "RManbLSTXuc", "PFnJfAPaS7s", "OqPGUSY-QCo", "NQEOfN-HU2o", "MMb9Yz3EVgw", "K_lq262_KSg", "KFIwg8IQ7KA", "K77ahIkmPGw", "Je1Rvq3tjhs", "J1xmyhHvjJo", "HtNji7rdV0E", "Gh6ozBVWlwU", "D9flnb2pQDc", "F1Q7iN_RWUs", "E8LsKcVpL5A", "CWisr5zg3so", "BrDoJBHB9QM", "AuSHKAlk_X0", "9dbmtSAYh9E", "8KzJYSh8J-g", "7q2S2Stei6M", "6gkEh027kFs", "6Jth3YIN7ko", "6IKZS6guYO0", "5WigaeKCzJs", "5TW6KVJUojs", "4GRBiTazE-U", "3NZYi-BCCDY", "3-T-6V7QzqI", "0NbGYSHQh-Q", "Qtz5gXCjTjM", "O3s9iDICWW0", "Ihxkd2hPvh4", "AWK9l1i04Do", "MgMWOQIgIBY", "bAjFVgLZjmM", "zM2d_2k9Nj0", "xWC8StvdwiY", "o4fKtgPVpoU", "g9wkcROfPIM", "OLrV_Hgl5Wo", "-aH2532VfmY", "l2oWs9cdDhM", "vSpQq5EnBvU", "huEcPtSsdLc", "W-rgkFv8azY", "54ZyYMfyGnE", "3gTHiUWrCAE", "BJKEMzg2D0k", "G05wmWFDtSo", "_TdjZrw0AHU", "xbBKbDwlR0E", "pCS-fnjVcdg", "qgRRF63Jyik", "njLfO0eQ_Ug", "IY8n8McOVpI", "PnuW0CYMq3o", "FTC8ZYHJMuw", "CzoaZyGqUsE", "Arf54yKFp2Y", "qYy_7AJ4DKo"];
    var CARROS = [["Garage TV Latin America", "https://stream1.sersat.com/hls/garagetv.m3u8", "AR"], ["Sky Racing 1", "https://636ffd31f0e12.streamlock.net/RacingStream1/RacingStream1/playlist.m3u8", "AU"], ["Sky Racing 1", "https://skylivetab-new.akamaized.net/hls/live/2038780/sky1/index.m3u8", "AU"], ["Sky Racing 2", "https://skylivetab-new.akamaized.net/hls/live/2038781/sky2/index.m3u8", "AU"], ["wedotv Cars", "https://a-cdn.klowdtv.com/live3/cars_720p/playlist.m3u8", "CH"], ["Motorvision", "https://jmp2.uk/plu-60e5ea9a9bb4200008376f76.m3u8", "DE"], ["Motorvision+", "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/motorvision_en/live.livx/playlist.m3u8", "DE"], ["Pluto TV Motor", "https://jmp2.uk/plu-6080345ebb49b90007ce0baf.m3u8", "DE"], ["Turbo", "https://jmp2.uk/plu-66f55c3955567d0008ef9b68.m3u8", "DE"], ["Automoto la chaine", "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/automoto/live.livx/playlist.m3u8", "FR"], ["Formula", "https://c4635.cdn.xsg.ge/c4635/TVFormula/index.m3u8", "GE"], ["Formula", "https://tv.cdn.xsg.ge/c4635/TVFormula/playlist.m3u8", "GE"], ["F1 Channel", "https://amg12058-c15studio-amg12058c1-lg-us-5787.playouts.now.amagi.tv/playlist.m3u8", "IE"], ["Discovery Turbo", "https://streaming.aurora.enhanced.live/live/mpc/enl0eG1mLmVncmVzcy5mZDJ2eHI=/out/v1/IT_SIMULCAST/TURBO/CMAF/index.m3u8", "IT"], ["Canal Motor", "https://digicom.hls.iptvdc.com/canalmotor/index.m3u8", "NO"], ["Canal Motor", "https://digicom.hls.iptvdc.com/motorstv/index.m3u8", "NO"], ["Turbo Mix Radio TV", "https://live-evg11.tv360.bitel.com.pe/bitel/turbomixSRT/playlist.m3u8", "PE"], ["Turbo Mix Radio TV", "https://7.innovatestream.pe:19360/turbomixoficial/turbomixoficial.m3u8", "PE"], ["Car City Adventures", "https://d39g1vxj2ef6in.cloudfront.net/v1/master/3fec3e5cac39a52b2132f9c66c83dae043dc17d4/prod-rakuten-stitched/master.m3u8?ads.xumo_channelId=88883095", "PL"], ["Pluto TV Motor", "https://jmp2.uk/plu-68ac51dede4a734954b5a67a.m3u8", "SE"], ["Pluto TV Motor", "https://jmp2.uk/plu-68ac52b05190a45dc990ee39.m3u8", "SE"], ["Pluto TV Motor", "https://jmp2.uk/plu-68ac52fac9b5923e0585578b.m3u8", "SE"], ["Turbo TV", "https://dash3.antik.sk/live/turbo_tv_avc_25p/playlist.m3u8", "SK"], ["30A We Love Cars", "https://30a-tv.com/feeds/vidaa/cars.m3u8", "US"], ["Car Chase", "https://dai.google.com/linear/hls/pa/event/RjvF1cd0Qx-65Dz14THpPA/stream/cf7f8205-55a7-40a2-8ca7-4738939275aa:MRN2/variant/cb3c5924b3340b99a76a07ebf3295cbe/bandwidth/4143876.m3u8", "US"], ["Car Chase", "https://jmp2.uk/plu-65244c403fd33c0008ffff31.m3u8", "US"], ["Cars.TV", "https://a-cdn.klowdtv.com/live2/carstv_720p/playlist.m3u8", "US"], ["Discovery Turbo", "https://amg00136-wbd-amg00136c57-vizio-us-8927.playouts.now.amagi.tv/playlist.m3u8", "US"], ["Pluto TV Cars", "https://jmp2.uk/plu-69c592dff0f1a7d732dc6e36.m3u8", "US"], ["Pluto TV Cars", "https://jmp2.uk/plu-5812b3a4249444e05d09cc46.m3u8", "US"], ["Pluto TV Turbo", "https://jmp2.uk/plu-6014761dfb91870008ea6463.m3u8", "US"], ["Rally TV", "https://jmp2.uk/plu-696e02423b9ce349c90edef9.m3u8", "US"], ["Rally TV", "https://jmp2.uk/plu-696e0fe49ba4ac18057433ac.m3u8", "US"], ["Rally TV", "https://jmp2.uk/plu-696e024a7e92438c27a425a8.m3u8", "US"], ["Rally TV", "https://rally-tv-live.akamaized.net/hls/live/2117704/RallyTV-Pri/master.m3u8", "US"], ["TVS Turbo", "https://rpn.bozztv.com/gusa/gusa-tvsturbo/index.m3u8", "US"]];
    var mortasSet = {};
    MORTAS.forEach(function (id) { mortasSet[id] = 1; });

    /* ---- Câmeras: tira as privadas/mortas do catálogo ---- */
    function limparCameras() {
      try {
        if (typeof publicCams !== "undefined" && Array.isArray(publicCams)) {
          for (var i = publicCams.length - 1; i >= 0; i--) {
            if (publicCams[i] && mortasSet[publicCams[i].youtubeId]) publicCams.splice(i, 1);
          }
        }
      } catch (e) {}
    }
    limparCameras();
    setInterval(limparCameras, 3000);
    /* Se algum iframe morto escapar, troca por aviso + próxima. */
    setInterval(function () {
      try {
        document.querySelectorAll("iframe[src*='youtube']").forEach(function (f) {
          var m = String(f.src).match(/embed\/([\w-]{6,})/);
          if (m && mortasSet[m[1]] && !f.__mxMorta) {
            f.__mxMorta = true;
            var d = document.createElement("div");
            d.style.cssText = "padding:18px;border:1px solid #ffd166;border-radius:12px;color:#ffe9b0;background:rgba(40,30,0,.35);font:600 15px system-ui,sans-serif";
            d.textContent = "📹 Essa câmera saiu do ar (vídeo privado/removido na fonte). Toque em › pra próxima câmera pública verificada.";
            f.replaceWith(d);
            var nx = document.getElementById("camNext");
            if (nx) setTimeout(function () { try { nx.click(); } catch (e) {} }, 1200);
          }
        });
      } catch (e) {}
    }, 900);

    /* ---- TVs por categoria (conteúdo atual iptv-org) ---- */
    /* Categorias como os ícones bonitos de cima: quadrado colorido,
       ícone grande e nome embaixo — nada espremido/sobreposto. */
    var CATS = [
      ["pais", "🌍", "País", "#1565ff,#00b0ff"], ["sports", "⚽", "Esporte", "#00a651,#00e676"],
      ["carros", "🚗", "Carros", "#ff6d00,#ffb300"], ["news", "📰", "Notícias", "#d81b60,#ff4081"],
      ["movies", "🎬", "Filmes", "#6a1b9a,#ab47bc"], ["series", "📺", "Séries", "#283593,#5c6bc0"],
      ["music", "🎵", "Música", "#00897b,#26c6da"], ["kids", "🧒", "Kids", "#f9a825,#ffee58"],
      ["documentary", "🦁", "Documentário", "#2e7d32,#9ccc65"], ["comedy", "😂", "Comédia", "#ef6c00,#ffca28"],
      ["religious", "🙏", "Religião", "#5e35b1,#9575cd"], ["travel", "✈️", "Viagem", "#0277bd,#4fc3f7"],
      ["weather", "🌦️", "Clima", "#00695c,#4db6ac"], ["cooking", "🍳", "Cozinha", "#c62828,#ff8a65"],
      ["science", "🔬", "Ciência", "#4527a0,#7e57c2"], ["culture", "🎭", "Cultura", "#ad1457,#f06292"],
      ["outdoor", "🏕️", "Aventura", "#33691e,#8bc34a"], ["entertainment", "🎉", "Variedades", "#6a1b9a,#ec407a"],
      ["shop", "🛍️", "Compras", "#00838f,#26c6da"], ["general", "📡", "Geral", "#37474f,#78909c"]
    ];
    var cacheCat = {}, tvEstado = { cat: "pais", canais: [], idx: 0, pais: "", hls: null, falhas: 0, seq: 0 };
    /* Verificados em 28/12 (200 + CORS + manifesto): abrem primeiro. */
    var VERIF_BR = [["Adesso TV","https://cdn.jmvstream.com/w/LVW-9715/LVW9715_12B26T62tm/playlist.m3u8","BR"],["Amazon Sat","https://amazonsat.brasilstream.com.br/hls/amazonsat/index.m3u8","BR"],["Aratu On","https://cdn.live.br1.jmvstream.com/w/LVW-9359/LVW9359_XSyReL0QVf/playlist.m3u8","BR"],["Bem Mais TV","https://video09.logicahost.com.br/bemmaistv01/bemmaistv01/playlist.m3u8","BR"],["Canal 38","https://cdn.jmvstream.com/w/LVW-8503/LVW8503_d0V5oduFlK/playlist.m3u8","BR"],["COM Brasil","https://dfr80qz435crc.cloudfront.net/EFGH/Amagi/NewCo/New_Brasil_BR/New_Brasil.m3u8","BR"],["ConecTV Brasil","https://stream01.msolutionbrasil.com.br/hls/conectv/live.m3u8","BR"],["Araruna TV","https://video05.logicahost.com.br/ararunatv/ararunatv/playlist.m3u8","BR"]];
    var VERIF_ESPORTE = [["30A Golf Kingdom","https://30a-tv.com/feeds/vidaa/golf.m3u8","US"],["A Spor","https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8","TR"],["ACC Digital Network","https://raycom-accdn-firetv.amagi.tv/playlist.m3u8","US"],["Africa 24 Sport","https://africa24.vedge.infomaniak.com/livecast/ik:africa24sport/manifest.m3u8","FR"],["beIN SPORTS XTRA en Espanol","https://dc1644a9jazgj.cloudfront.net/beIN_Sports_Xtra_Espanol.m3u8","US"],["CBS Sports Golazo","https://dai.google.com/linear/hls/event/7f3Wv6f7QEKfQna22jHqLQ/master.m3u8","US"],["DD Sports","https://d3qs3d2rkhfqrt.cloudfront.net/out/v1/b17adfe543354fdd8d189b110617cddd/index.m3u8","IN"]];
    function nomePais() {
      try {
        if (typeof chosen !== "undefined" && chosen && chosen.name) return chosen.name;
      } catch (e) {}
      return codigoPais();
    }
    function codigoPais() {
      try {
        if (typeof chosen !== "undefined" && chosen && chosen.iso2) return chosen.iso2;
      } catch (e) {}
      var p = document.getElementById("pick");
      return (p && p.value) || "BR";
    }
    function parseM3u(txt, pais) {
      var out = [], linhas = String(txt || "").split(/\r?\n/), nome = "", tvg = "", grupo = "";
      for (var i = 0; i < linhas.length; i++) {
        var l = linhas[i].trim();
        if (l.indexOf("#EXTINF") === 0) {
          var m = l.match(/tvg-id="([^"]*)"/); tvg = m ? m[1] : "";
          var g = l.match(/group-title="([^"]*)"/); grupo = g ? g[1] : "";
          nome = l.slice(l.lastIndexOf(",") + 1).trim() || "Canal";
        } else if (/^https:\/\//.test(l) && nome) {
          var cp = (tvg.match(/\.([a-z]{2})(?:@|$)/i) || [])[1];
          out.push({ nome: nome, url: l, pais: cp ? cp.toUpperCase() : "", grupo: grupo,
                     geo: /geo-blocked/i.test(nome) ? 1 : 0 });
          nome = ""; tvg = ""; grupo = "";
        }
      }
      out.sort(function (a, b) {
        var pa = (a.pais === pais ? 0 : 1) + a.geo * 2;
        var pb = (b.pais === pais ? 0 : 1) + b.geo * 2;
        return pa - pb || a.nome.localeCompare(b.nome, "pt-BR");
      });
      var vistos = {}, limpo = [];
      out.forEach(function (c) { if (!vistos[c.url]) { vistos[c.url] = 1; limpo.push(c); } });
      return limpo;
    }
    /* Sem canal na categoria: busca a TV daquele país (fechada e
       aberta) só em fonte pública/legal (playlist pública iptv-org
       do próprio país, sinal HTTPS). Nunca outro país, nunca
       credencial/privado. Primeiro tenta a categoria pelo
       group-title; se não houver, mostra os canais públicos do
       país avisando que a categoria não tem sinal público agora. */
    function fallbackPais(cat, pais) {
      var url = "https://iptv-org.github.io/iptv/countries/" + pais.toLowerCase() + ".m3u";
      return fetch(url, { cache: "no-cache" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (txt) {
          var todos = parseM3u(txt, pais).filter(function (c) {
            return c.pais === pais || !c.pais;
          });
          var mapa = { sports: "sport", carros: "auto", news: "news", movies: "movies",
            series: "series", music: "music", kids: "kids", documentary: "documentary",
            comedy: "comedy", religious: "religious", travel: "travel", weather: "weather",
            cooking: "cooking", science: "science", culture: "culture", outdoor: "outdoor",
            entertainment: "entertainment", shop: "shop", general: "general" };
          var alvo = mapa[cat] || cat;
          var exatos = todos.filter(function (c) {
            return String(c.grupo || "").toLowerCase().indexOf(alvo) >= 0;
          });
          var lista = exatos.length ? exatos : todos;
          lista.fallbackPais = !exatos.length;
          lista.categoriaVazia = cat;
          return lista;
        });
    }
    function buscarCat(cat, pais) {
      var chave = cat + ":" + pais;
      if (cacheCat[chave]) return Promise.resolve(cacheCat[chave]);
      var urls = cat === "pais"
        ? ["https://iptv-org.github.io/iptv/countries/" + pais.toLowerCase() + ".m3u"]
        : cat === "carros"
          ? ["https://iptv-org.github.io/iptv/categories/auto.m3u"]
          : ["https://iptv-org.github.io/iptv/categories/" + cat + ".m3u"];
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      if (ctrl) setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 12000);
      return fetch(urls[0], { cache: "no-cache", signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (txt) {
          var lista = parseM3u(txt, pais).filter(function (c) {
            /* André 28/12: cada país SÓ o dele. Categoria mundial
               entra filtrada pelo país escolhido (Mali só Mali,
               Brasil só Brasil). Na playlist do próprio país,
               canal sem código no tvg-id continua (a fonte já é
               daquele país); em categoria, sem código = fora. */
            return c.pais === pais || (cat === "pais" && !c.pais);
          });
          if (cat === "carros") {
            var tem = {}; lista.forEach(function (c) { tem[c.url] = 1; });
            CARROS.forEach(function (c) {
              if (!tem[c[1]] && c[2] === pais) lista.push({ nome: c[0], url: c[1], pais: c[2] || "", geo: 0 });
            });
            lista.sort(function (a, b) {
              return ((a.pais === pais ? 0 : 1) - (b.pais === pais ? 0 : 1)) ||
                     a.nome.localeCompare(b.nome, "pt-BR");
            });
          }
          var verif = ((cat === "pais" && pais === "BR") ? VERIF_BR
            : cat === "sports" ? VERIF_ESPORTE : [])
            .filter(function (c) { return c[2] === pais; });
          if (verif.length) {
            var urlsVerif = {}; verif.forEach(function (c) { urlsVerif[c[1]] = 1; });
            lista = verif.map(function (c) { return { nome: c[0] + " ✓", url: c[1], pais: c[2], geo: 0 }; })
              .concat(lista.filter(function (c) { return !urlsVerif[c.url]; }));
          }
          /* Lista vazia = buscar TV fechada/aberta pública DESTE
             país. Nunca completar com outro país. */
          if (!lista.length && cat !== "pais") {
            return fallbackPais(cat, pais).then(function (fb) {
              cacheCat[chave] = fb;
              return fb;
            }).catch(function () { cacheCat[chave] = lista; return lista; });
          }
          cacheCat[chave] = lista;
          return lista;
        })
        .catch(function () {
          if (cat === "carros") {
            var lista = CARROS.filter(function (c) { return c[2] === pais; })
              .map(function (c) { return { nome: c[0], url: c[1], pais: c[2] || "", geo: 0 }; });
            cacheCat[chave] = lista;
            return lista;
          }
          throw new Error("sem lista");
        });
    }
    function tocar(idx, auto) {
      var media = document.getElementById("media"), list = document.getElementById("list");
      if (!media || !tvEstado.canais.length) return;
      tvEstado.idx = (idx + tvEstado.canais.length) % tvEstado.canais.length;
      var c = tvEstado.canais[tvEstado.idx];
      var st = document.getElementById("mxTvStation"), pl = document.getElementById("mxTvPlayer"),
          er = document.getElementById("mxTvErr");
      if (!st || !pl) return;
      st.textContent = c.nome + (c.pais ? " · " + c.pais : "");
      if (er) er.textContent = "Abrindo canal…";
      var seq = ++tvEstado.seq;
      Array.prototype.forEach.call(list ? list.children : [], function (b, j) {
        b.classList.toggle("sel", j === tvEstado.idx);
      });
      if (tvEstado.hls) { try { tvEstado.hls.destroy(); } catch (e) {} tvEstado.hls = null; }
      pl.innerHTML = "";
      var v = document.createElement("video");
      v.controls = true; v.playsInline = true; v.autoplay = true;
      v.style.cssText = "width:100%;max-height:42vh;background:#000;border-radius:12px;display:block";
      pl.appendChild(v);
      var falhou = false;
      function erro() {
        if (falhou || seq !== tvEstado.seq) return; falhou = true;
        tvEstado.falhas++;
        if (er) er.textContent = "Esse sinal não abriu. Pulando pra próxima emissora…";
        if (tvEstado.falhas <= 12) setTimeout(function () {
          if (seq === tvEstado.seq) tocar(tvEstado.idx + 1, true);
        }, 700);
        else if (er) er.textContent = "Vários sinais falharam agora. Toca em outra categoria ou canal da lista.";
      }
      v.onerror = erro;
      v.onplaying = function () { tvEstado.falhas = 0; if (er) er.textContent = ""; };
      /* Vigia: canal travado sem erro (timeout) pula sozinho em 8s. */
      setTimeout(function () {
        if (seq === tvEstado.seq && !falhou && v.readyState < 3) erro();
      }, 8000);
      try {
        /* HLS.js primeiro (nativo do Android/WebView falha calado);
           nativo só onde não há MSE (iPhone/Safari). */
        if (/\.m3u8($|\?)/.test(c.url) &&
            typeof Hls !== "undefined" && Hls.isSupported()) {
          tvEstado.hls = new Hls({ maxBufferLength: 15 });
          tvEstado.hls.attachMedia(v);
          tvEstado.hls.loadSource(c.url);
          tvEstado.hls.on(Hls.Events.ERROR, function (_, d) { if (d && d.fatal) erro(); });
        } else v.src = c.url;
      } catch (e) { v.src = c.url; }
      var p = v.play(); if (p && p.catch) p.catch(function () {
        /* Autoplay com som barrado: abre mudo, som no toque. */
        v.muted = true;
        var p2 = v.play();
        if (p2 && p2.catch) p2.catch(function () {
          if (er) er.textContent = "Toque no ▶ do player pra assistir.";
        }); else if (er) er.textContent = "Abriu sem som: toca no alto-falante do player.";
      });
    }
    function montarTv(cat) {
      var media = document.getElementById("media"), list = document.getElementById("list");
      if (!media || !list) return;
      var pais = codigoPais();
      tvEstado.cat = cat; tvEstado.pais = pais; tvEstado.falhas = 0;
      /* André 29/12: "Onde eu assisto aqui com tudo isso, tire isso"
         — grade gigante de categorias cobria a tela e o player ficava
         embaixo. Agora: player PRIMEIRO (assistir na hora), categorias
         viram uma fileira fina que rola pro lado, lista depois. */
      media.innerHTML =
        '<h3 id="mxTvStation" style="margin:6px 0">Procurando canais atuais…</h3>' +
        '<div id="mxTvPlayer"></div>' +
        '<div class="row"><button id="mxTvPrev" type="button">‹ Anterior</button>' +
        '<button id="mxTvNext" type="button">Próxima ›</button></div>' +
        '<div id="mxTvErr" class="msg" role="status"></div>' +
        '<div id="mxTvCats" style="display:flex;gap:7px;overflow-x:auto;padding:8px 2px;box-sizing:border-box;-webkit-overflow-scrolling:touch;scrollbar-width:none"></div>' +
        '<small id="mxTvInfo">TV aberta atual • iptv-org • só sinal HTTPS • só ' + nomePais() + '</small>' +
        '<input id="mxTvFind" style="margin:10px 0" placeholder="Buscar canal de " + nomePais() + " nesta categoria">';
      var bar = document.getElementById("mxTvCats");
      CATS.forEach(function (par) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "TV " + par[2] + " de " + nomePais());
        b.innerHTML = '<span style="font-size:17px;line-height:1">' + par[1] + "</span> " +
          '<span style="font-size:13px;font-weight:900;white-space:nowrap">' + par[2] + "</span>";
        b.style.cssText = "flex:0 0 auto;box-sizing:border-box;border-radius:999px;padding:9px 14px;cursor:pointer;color:#fff;" +
          "background:linear-gradient(145deg," + par[3] + ");box-shadow:0 3px 9px rgba(0,0,0,.35);" +
          (par[0] === cat
            ? "border:3px solid #00e676;outline:2px solid rgba(0,230,118,.45)"
            : "border:1px solid rgba(255,255,255,.28)");
        b.onclick = function () { montarTv(par[0]); };
        bar.appendChild(b);
        if (par[0] === cat) setTimeout(function(){ try{ b.scrollIntoView({inline:"center",block:"nearest"}); }catch(e){} }, 50);
      });
      document.getElementById("mxTvPrev").onclick = function () { tocar(tvEstado.idx - 1, true); };
      document.getElementById("mxTvNext").onclick = function () { tocar(tvEstado.idx + 1, true); };
      list.innerHTML = "Carregando categoria…";
      buscarCat(cat, pais).then(function (lista) {
        if (!document.getElementById("mxTvCats") || tvEstado.cat !== cat) return;
        tvEstado.canais = lista;
        var info = document.getElementById("mxTvInfo");
        if (info) info.textContent = lista.fallbackPais
          ? "Essa categoria não tem sinal público em " + nomePais() + " agora. Mostrando a TV fechada/aberta de " +
            nomePais() + " com sinal público oficial (iptv-org, HTTPS) — nenhum canal de outro país."
          : lista.length + " canais HTTPS atuais • iptv-org • só " +
            nomePais() + " (" + pais + ")" +
            (cat === "pais" ? "" : " • categoria " + cat) +
            " • nenhum canal de outro país • sinal pode variar por região";
        list.innerHTML = "";
        lista.slice(0, 150).forEach(function (c, j) {
          var b = document.createElement("button");
          b.innerHTML = "<b>" + String(j + 1).padStart(2, "0") + "</b> ";
          b.appendChild(document.createTextNode(c.nome + (c.pais ? " · " + c.pais : "")));
          var s = document.createElement("span"); s.textContent = "▷"; b.appendChild(s);
          b.onclick = function () { tvEstado.falhas = 0; tocar(j, true); };
          list.appendChild(b);
        });
        if (lista.length > 150) {
          var mais = document.createElement("small");
          mais.textContent = "Mostrando 150 de " + lista.length + " — usa a busca pra achar o canal.";
          list.appendChild(mais);
        }
        var find = document.getElementById("mxTvFind");
        if (find) find.oninput = function () {
          var q = find.value.toLowerCase();
          Array.prototype.forEach.call(list.children, function (b, j) {
            if (tvEstado.canais[j]) b.style.display =
              tvEstado.canais[j].nome.toLowerCase().indexOf(q) >= 0 ? "flex" : "none";
          });
        };
        if (!lista.length) {
          var st0 = document.getElementById("mxTvStation");
          if (st0) st0.textContent = "Sem canal dessa categoria em " + nomePais() + " agora.";
          var er0 = document.getElementById("mxTvErr");
          if (er0) er0.textContent = "Nem TV fechada/aberta de " + nomePais() + " tem sinal público legal agora. Só entra canal de " + nomePais() + " aqui — nada de outro país nem sinal pirata. Toca em 🌍 País ou outra categoria.";
          list.innerHTML = "";
          return;
        }
        tocar(0, false);
        var pl = document.getElementById("mxTvPlayer");
        if (pl) pl.innerHTML = '<button type="button" id="mxTvPlay" style="width:100%;padding:26px;border-radius:14px;' +
          'background:linear-gradient(135deg,#00e676,#00b0ff);color:#04240f;font:900 20px system-ui,sans-serif;border:0;cursor:pointer">' +
          "▶ Assistir " + (lista[0] ? lista[0].nome : "") + "</button>";
        var pb = document.getElementById("mxTvPlay");
        if (pb) pb.onclick = function () { tocar(0, true); };
      }).catch(function () {
        var st = document.getElementById("mxTvStation");
        if (st) st.textContent = "Não consegui buscar a lista atual agora. Tenta outra categoria.";
        list.innerHTML = "";
      });
    }
    /* Detecta aba TV aberta (media+list sem categorias) e troca
       pela lista atual categorizada. Rádio não é mexido. */
    setInterval(function () {
      try {
        var media = document.getElementById("media"), list = document.getElementById("list");
        if (!media || !list || document.getElementById("mxTvCats")) return;
        var over = media.parentElement && media.parentElement.querySelector(".over");
        var titulo = over ? over.textContent : "";
        if (/TV aberta/i.test(titulo)) montarTv("pais");
      } catch (e) {}
    }, 800);

    /* ---- Abertura especial animada mexendo -> Palavra -> app ---- */
    var css = document.createElement("style");
    css.textContent =
      "@keyframes mxGira{from{transform:rotate(0)}to{transform:rotate(360deg)}}" +
      "@keyframes mxPulso{0%,100%{transform:scale(1);opacity:.55}50%{transform:scale(1.18);opacity:1}}" +
      "@keyframes mxSobe{from{transform:translateY(26px);opacity:0}to{transform:translateY(0);opacity:1}}" +
      "@keyframes mxBrilho{0%,100%{filter:drop-shadow(0 0 6px #00e676)}50%{filter:drop-shadow(0 0 22px #00e5ff)}}" +
      "#mxSplash .mxAnim{position:relative;width:190px;height:190px;margin:0 auto 14px}" +
      "#mxSplash .mxAnel{position:absolute;inset:0;border:3px solid rgba(0,230,118,.5);border-radius:50%;animation:mxPulso 1.6s ease-in-out infinite}" +
      "#mxSplash .mxAnel2{inset:26px;border-color:rgba(0,229,255,.55);animation-delay:.35s}" +
      "#mxSplash .mxVarre{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(0,230,118,.75),transparent 22%);animation:mxGira 1.5s linear infinite}" +
      "#mxSplash .mxGlobo{position:absolute;inset:44px;font-size:88px;line-height:1;display:flex;align-items:center;justify-content:center;animation:mxGira 9s linear infinite,mxBrilho 1.8s ease-in-out infinite}" +
      "#mxSplash .mxPonto{position:absolute;width:11px;height:11px;border-radius:50%;background:#ffd166;box-shadow:0 0 12px #ffd166;animation:mxPulso 1.1s ease-in-out infinite}" +
      "#mxSplash .frase,#mxSplash .cat,#mxSplash .fonte{animation:mxSobe .8s ease both}";
    (document.head || document.documentElement).appendChild(css);
    var animado = false;
    setInterval(function () {
      try {
        var sp = document.getElementById("mxSplash");
        if (!sp || animado) return;
        animado = true;
        var cx = sp.querySelector(".cx") || sp.firstElementChild;
        if (!cx) return;
        var anim = document.createElement("div");
        anim.className = "mxAnim";
        anim.innerHTML = '<div class="mxAnel"></div><div class="mxAnel mxAnel2"></div>' +
          '<div class="mxVarre"></div><div class="mxGlobo">🌍</div>' +
          '<div class="mxPonto" style="left:18%;top:26%"></div>' +
          '<div class="mxPonto" style="right:16%;top:58%;animation-delay:.4s"></div>' +
          '<div class="mxPonto" style="left:44%;bottom:8%;animation-delay:.7s"></div>';
        cx.insertBefore(anim, cx.firstChild);
        /* Palavra do Dia entra depois da animação (2,2s). */
        [".cat", ".frase", ".fonte"].forEach(function (sel) {
          cx.querySelectorAll(sel).forEach(function (el) {
            el.style.opacity = "0";
            setTimeout(function () { el.style.opacity = ""; }, 2200);
          });
        });
      } catch (e) {}
    }, 200);
  } catch (e) {}
})();

/* Mapa + Tempo (2026-12-29, pedido do André): juntar o melhor do
   Organic Maps e do Breezy Weather no Radar, pelas FONTES abertas.
   - Organic Maps (github.com/organicmaps/organicmaps, código
     Apache-2.0; arquivos de mapa .mwm têm licença própria e NÃO são
     embutidos aqui): o Radar usa a mesma base, OpenStreetMap
     (© OpenStreetMap contributors, ODbL), via Nominatim (busca e
     lugares) e OSRM público routing.openstreetmap.de (rotas
     carro/bicicleta/a pé). Favoritos com exportar/importar
     GPX/KML/GeoJSON, como nos marcadores do Organic. Mapa offline
     de verdade (baixar a região) é no aplicativo Organic Maps —
     links Android/iOS/macOS/Linux dentro do painel.
   - Breezy Weather (github.com/breezy-weather/breezy-weather,
     LGPL-3.0 — nenhum código copiado, só o conceito): tempo de
     várias fontes grátis sem chave — Open-Meteo (previsão até 16
     dias, hora a hora, chuva na próxima hora, UV, nascer/pôr do
     sol), Open-Meteo Air Quality (qualidade do ar/pólen onde há
     dado) e MET Norway (comparação de fonte). Alerta oficial
     continua INMET/Defesa Civil; sem dado = "sem dado", nunca
     inventado. Último resultado fica em cache no aparelho pra
     abrir mesmo sem internet (com a hora do dado).
   Módulo por cima do núcleo: não mexe em globo/TV/rádio/Walktok/
   Meu Dia/abertura/Atualizar. Botões embaixo: Mapa (esquerda) e
   Tempo (direita); Meu Dia continua no meio. */
(function () {
  "use strict";
  try {
    if (window.__mxMapaTempo) return;
    window.__mxMapaTempo = true;

    var centro = { nome: "Itajaí/SC", lat: -26.91, lon: -48.67 };
    try {
      var salva = JSON.parse(localStorage.getItem("mxMeuDiaCidade") || "null");
      if (salva && salva.lat) centro = salva;
    } catch (e) {}

    var css = document.createElement("style");
    css.textContent =
      "#mxMapaBtn,#mxTempoBtn{position:fixed;bottom:10px;z-index:2147483001;transition:opacity .25s,transform .25s;" +
      "color:#fff;border:1px solid rgba(255,228,94,.8);border-radius:999px;" +
      "padding:9px 13px;font:800 14px system-ui,sans-serif;cursor:pointer;white-space:nowrap;" +
      "box-shadow:0 8px 28px rgba(0,0,0,.55)}" +
      "#mxMapaBtn{left:12px;background:linear-gradient(135deg,#0b4f7c,#0a5c36)}" +
      "#mxTempoBtn{right:12px;background:linear-gradient(135deg,#b8860b,#0b4f7c)}" +
      "@media(max-width:640px){#mxMapaBtn,#mxTempoBtn{padding:8px 10px;font-size:13px;bottom:10px}#mxDiaBtn{padding:8px 12px;font-size:13px}}" +
      "#mxMT{position:fixed;inset:0;z-index:2147483003;overflow:auto;color:#eafff2;" +
      "background:linear-gradient(160deg,#04121c,#06283a 55%,#04331f);" +
      "font-family:system-ui,sans-serif;padding:16px 14px 90px}" +
      "#mxMT .cx{max-width:980px;margin:0 auto}" +
      "#mxMT h1{font-size:clamp(24px,5vw,40px);margin:4px 0}" +
      "#mxMT .sub{color:#9fe8c0;font-weight:700;margin-bottom:12px}" +
      "#mxMT .card{background:rgba(255,255,255,.07);border:1px solid rgba(124,255,178,.35);" +
      "border-radius:18px;padding:16px;margin:0 0 12px}" +
      "#mxMT .card h2{font-size:19px;margin:0 0 8px}" +
      "#mxMT .big{font-size:44px;font-weight:900;line-height:1}" +
      "#mxMT button,#mxMT a.bt{display:inline-block;background:#0a5c36;color:#fff;border:0;" +
      "border-radius:999px;padding:11px 17px;font:800 15px system-ui,sans-serif;" +
      "text-decoration:none;cursor:pointer;margin:4px 4px 0 0}" +
      "#mxMT button:focus,#mxMT a.bt:focus{outline:3px solid #ffe45e}" +
      "#mxMT .amarelo{background:#b8860b}#mxMT .azul{background:#0b4f7c}" +
      "#mxMT .vermelho{background:#8c2b2b}" +
      "#mxMT .aba{opacity:.65}#mxMT .aba.on{opacity:1;outline:3px solid #ffe45e}" +
      "#mxMT input,#mxMT select{background:#02141f;color:#fff;border:1px solid #2e7d5b;" +
      "border-radius:10px;padding:11px;font-size:16px;max-width:100%}" +
      "#mxMT .mini{font-size:13px;color:#bfe9d2}" +
      "#mxMT .item{display:block;width:100%;text-align:left;background:rgba(255,255,255,.06);" +
      "border:1px solid rgba(124,255,178,.3);border-radius:14px;padding:12px;margin:6px 0}" +
      "#mxMT .cats{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px}" +
      "#mxMT .cats button{margin:0;border-radius:16px;padding:14px 6px;min-height:76px}" +
      "#mxMT iframe{width:100%;height:340px;border:0;border-radius:14px;background:#dbeafe}" +
      "#mxMT .grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}" +
      "#mxMT .num{font-size:26px;font-weight:900}" +
      "#mxMT .dia{display:flex;justify-content:space-between;gap:8px;padding:8px 2px;" +
      "border-bottom:1px solid rgba(255,255,255,.12)}" +
      "#mxMT canvas{width:100%;height:150px;background:rgba(0,0,0,.25);border-radius:12px}";
    (document.head || document.documentElement).appendChild(css);

    function el(tag, cls, txt) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (txt != null) e.textContent = txt;
      return e;
    }
    function distKm(a, b, c, d) {
      var R = 6371, p = Math.PI / 180;
      var x = Math.sin((c - a) * p / 2), y = Math.sin((d - b) * p / 2);
      var h = x * x + Math.cos(a * p) * Math.cos(c * p) * y * y;
      return 2 * R * Math.asin(Math.sqrt(h));
    }
    function fmtDist(km) {
      return km < 1 ? Math.round(km * 1000) + " m" : km.toFixed(1).replace(".", ",") + " km";
    }
    function cacheGrava(chave, dados) {
      try {
        localStorage.setItem("mxCache_" + chave,
          JSON.stringify({ quando: Date.now(), dados: dados }));
      } catch (e) {}
    }
    function cacheLe(chave) {
      try { return JSON.parse(localStorage.getItem("mxCache_" + chave) || "null"); }
      catch (e) { return null; }
    }
    function horaCache(c) {
      return c ? new Date(c.quando).toLocaleString("pt-BR") : "";
    }
    function favoritos() {
      try { return JSON.parse(localStorage.getItem("mxFavoritos") || "[]"); }
      catch (e) { return []; }
    }
    function gravaFavoritos(f) {
      try { localStorage.setItem("mxFavoritos", JSON.stringify(f)); } catch (e) {}
    }
    function baixar(nome, texto, tipo) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
      a.download = nome;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    }
    function escXml(s) {
      return String(s).replace(/[<>&'"]/g, function (c) {
        return { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c];
      });
    }

    var tela = null, abaAtual = "mapa";
    function fechar() { if (tela) { tela.remove(); tela = null; } }
    function abrir(aba) {
      abaAtual = aba;
      fechar();
      tela = el("div"); tela.id = "mxMT";
      var cx = el("div", "cx"); tela.appendChild(cx);
      cx.appendChild(el("h1", null, aba === "mapa" ? "🗺️ Mapa e lugares" : "🌦️ Tempo completo"));
      var sub = el("div", "sub",
        centro.nome + " · " + centro.lat.toFixed(4) + ", " + centro.lon.toFixed(4) +
        " · fontes abertas, sem chave");
      cx.appendChild(sub);
      var abas = el("div");
      [["mapa", "🗺️ Mapa (Organic/OSM)"], ["tempo", "🌦️ Tempo (Breezy/fontes)"]].forEach(function (par) {
        var b = el("button", "aba" + (aba === par[0] ? " on" : ""), par[1]);
        b.onclick = function () { abrir(par[0]); };
        abas.appendChild(b);
      });
      var fecharBt = el("button", "vermelho", "✖ Fechar");
      fecharBt.onclick = fechar;
      abas.appendChild(fecharBt);
      cx.appendChild(abas);
      var corpo = el("div"); corpo.style.marginTop = "12px"; cx.appendChild(corpo);
      document.body.appendChild(tela);
      if (aba === "mapa") montarMapa(corpo); else montarTempo(corpo);
    }

    /* ---------- MAPA (Organic Maps / OpenStreetMap) ---------- */
    function montarMapa(corpo) {
      var cBusca = el("section", "card");
      cBusca.appendChild(el("h2", null, "🔎 Buscar lugar no mundo todo"));
      var inp = el("input"); inp.placeholder = "Cidade, rua, hospital, posto…";
      inp.style.width = "min(520px,100%)";
      var btBuscar = el("button", "amarelo", "Buscar");
      var btLocal = el("button", "azul", "📍 Minha localização");
      var res = el("div");
      cBusca.appendChild(inp); cBusca.appendChild(btBuscar); cBusca.appendChild(btLocal);
      cBusca.appendChild(res);
      cBusca.appendChild(el("div", "mini",
        "Busca: Nominatim/OpenStreetMap (© OpenStreetMap contributors, ODbL). " +
        "Toca num resultado pra virar o centro do mapa, do tempo e dos lugares perto."));
      corpo.appendChild(cBusca);

      function buscar() {
        var q = inp.value.trim();
        if (!q) return;
        res.textContent = "Buscando…";
        fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8" +
          "&accept-language=pt-BR&q=" + encodeURIComponent(q))
          .then(function (r) { return r.json(); })
          .then(function (lista) {
            cacheGrava("busca", lista);
            mostrarResultados(lista, "");
          })
          .catch(function () {
            var c = cacheLe("busca");
            if (c) mostrarResultados(c.dados, "Sem internet — última busca guardada (" + horaCache(c) + "):");
            else res.textContent = "Sem dado agora (sem internet?). Tenta de novo já já.";
          });
      }
      function mostrarResultados(lista, aviso) {
        res.innerHTML = "";
        if (aviso) res.appendChild(el("div", "mini", aviso));
        if (!lista || !lista.length) { res.appendChild(el("div", null, "Nada achado com esse nome.")); return; }
        lista.forEach(function (item) {
          var b = el("button", "item", "📍 " + item.display_name);
          b.onclick = function () {
            centro = { nome: (item.name || item.display_name.split(",")[0]),
              lat: parseFloat(item.lat), lon: parseFloat(item.lon) };
            try { localStorage.setItem("mxMeuDiaCidade", JSON.stringify(centro)); } catch (e) {}
            abrir("mapa");
          };
          res.appendChild(b);
        });
      }
      btBuscar.onclick = buscar;
      inp.onkeydown = function (ev) { if (ev.key === "Enter") buscar(); };
      btLocal.onclick = function () {
        if (!navigator.geolocation) { res.textContent = "Este aparelho não tem localização."; return; }
        res.textContent = "Pegando localização…";
        navigator.geolocation.getCurrentPosition(function (p) {
          centro = { nome: "Minha localização", lat: p.coords.latitude, lon: p.coords.longitude };
          try { localStorage.setItem("mxMeuDiaCidade", JSON.stringify(centro)); } catch (e) {}
          abrir("mapa");
        }, function () { res.textContent = "Localização negada — segue em " + centro.nome + "."; },
        { timeout: 8000 });
      };

      var cMapa = el("section", "card");
      cMapa.appendChild(el("h2", null, "🗺️ " + centro.nome));
      var d = 0.045;
      var frame = document.createElement("iframe");
      frame.loading = "lazy";
      frame.title = "Mapa OpenStreetMap de " + centro.nome;
      frame.src = "https://www.openstreetmap.org/export/embed.html?bbox=" +
        (centro.lon - d) + "," + (centro.lat - d) + "," + (centro.lon + d) + "," + (centro.lat + d) +
        "&layer=mapnik&marker=" + centro.lat + "," + centro.lon;
      cMapa.appendChild(frame);
      function linkBt(txt, href, cls) {
        var a = el("a", "bt" + (cls ? " " + cls : ""), txt);
        a.href = href; a.target = "_blank"; a.rel = "noopener";
        cMapa.appendChild(a); return a;
      }
      linkBt("🌍 Abrir no OpenStreetMap",
        "https://www.openstreetmap.org/#map=14/" + centro.lat + "/" + centro.lon);
      linkBt("🧭 Abrir no app de mapas (geo:)",
        "geo:" + centro.lat + "," + centro.lon + "?q=" + centro.lat + "," + centro.lon +
        "(" + encodeURIComponent(centro.nome) + ")", "azul");
      var btFav = el("button", "amarelo", "⭐ Guardar nos favoritos");
      btFav.onclick = function () {
        var f = favoritos();
        f.push({ nome: centro.nome, lat: centro.lat, lon: centro.lon });
        gravaFavoritos(f); abrir("mapa");
      };
      cMapa.appendChild(btFav);
      var btTempoAqui = el("button", null, "🌦️ Tempo daqui");
      btTempoAqui.onclick = function () { abrir("tempo"); };
      cMapa.appendChild(btTempoAqui);
      cMapa.appendChild(el("div", "mini", "Mapa © OpenStreetMap contributors (ODbL)."));
      corpo.appendChild(cMapa);

      /* Lugares perto (POI do OSM) */
      var cPoi = el("section", "card");
      cPoi.appendChild(el("h2", null, "📌 Lugares perto de " + centro.nome));
      var raio = el("select");
      [[2, "até 2 km"], [5, "até 5 km"], [10, "até 10 km"]].forEach(function (par) {
        var o = el("option", null, par[1]); o.value = par[0]; raio.appendChild(o);
      });
      raio.value = "5";
      cPoi.appendChild(raio);
      var cats = el("div", "cats"); cats.style.marginTop = "10px";
      var poiRes = el("div");
      var CATEGORIAS = [
        ["⛽ Posto", "fuel station"], ["🏥 Hospital", "hospital"],
        ["💊 Farmácia", "pharmacy"], ["🛒 Mercado", "supermarket"],
        ["🍽️ Restaurante", "restaurant"], ["🅿️ Estacionamento", "parking"],
        ["🚌 Ônibus", "bus stop"], ["🏧 Banco/Caixa", "bank"],
        ["🏫 Escola", "school"], ["🚓 Polícia", "police"],
        ["🔌 Recarga elétrica", "charging station"], ["🏨 Hotel", "hotel"]
      ];
      CATEGORIAS.forEach(function (par) {
        var b = el("button", "azul", par[0]);
        b.onclick = function () { buscarPoi(par[0], par[1]); };
        cats.appendChild(b);
      });
      cPoi.appendChild(cats); cPoi.appendChild(poiRes);
      cPoi.appendChild(el("div", "mini",
        "Lugares do OpenStreetMap (a mesma base do Organic Maps). Nome pode vir vazio no OSM — aí mostro o endereço."));
      corpo.appendChild(cPoi);

      function buscarPoi(rotulo, termo) {
        var r = parseFloat(raio.value) || 5;
        var dLat = r / 111, dLon = r / (111 * Math.max(0.2, Math.cos(centro.lat * Math.PI / 180)));
        poiRes.textContent = "Buscando " + rotulo + "…";
        var url = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=30" +
          "&accept-language=pt-BR&q=" + encodeURIComponent(termo) +
          "&viewbox=" + (centro.lon - dLon) + "," + (centro.lat + dLat) + "," +
          (centro.lon + dLon) + "," + (centro.lat - dLat) + "&bounded=1";
        fetch(url).then(function (resp) { return resp.json(); })
          .then(function (lista) {
            cacheGrava("poi", { rotulo: rotulo, lista: lista });
            mostrarPoi(rotulo, lista, "");
          })
          .catch(function () {
            var c = cacheLe("poi");
            if (c) mostrarPoi(c.dados.rotulo, c.dados.lista,
              "Sem internet — últimos lugares guardados (" + horaCache(c) + "):");
            else poiRes.textContent = "Sem dado agora (sem internet?). Tenta de novo já já.";
          });
      }
      function mostrarPoi(rotulo, lista, aviso) {
        poiRes.innerHTML = "";
        if (aviso) poiRes.appendChild(el("div", "mini", aviso));
        var itens = (lista || []).map(function (item) {
          return { item: item, km: distKm(centro.lat, centro.lon,
            parseFloat(item.lat), parseFloat(item.lon)) };
        }).sort(function (a, b) { return a.km - b.km; });
        if (!itens.length) {
          poiRes.appendChild(el("div", null,
            "Nenhum " + rotulo + " mapeado nesse raio no OpenStreetMap. Aumenta o raio ou busca pelo nome."));
          return;
        }
        itens.slice(0, 20).forEach(function (x) {
          var nome = x.item.name || x.item.display_name.split(",").slice(0, 2).join(",");
          var b = el("button", "item", rotulo.split(" ")[0] + " " + nome + " · " + fmtDist(x.km));
          b.onclick = function () {
            centro = { nome: nome, lat: parseFloat(x.item.lat), lon: parseFloat(x.item.lon) };
            try { localStorage.setItem("mxMeuDiaCidade", JSON.stringify(centro)); } catch (e) {}
            abrir("mapa");
          };
          poiRes.appendChild(b);
        });
      }

      /* Rota (OSRM público) */
      var cRota = el("section", "card");
      cRota.appendChild(el("h2", null, "🧭 Rota da minha localização até " + centro.nome));
      var perfil = el("select");
      [["routed-car", "🚗 Carro"], ["routed-bike", "🚲 Bicicleta"], ["routed-foot", "🚶 A pé"]]
        .forEach(function (par) {
          var o = el("option", null, par[1]); o.value = par[0]; perfil.appendChild(o);
        });
      var btRota = el("button", "amarelo", "Traçar rota");
      var rotaRes = el("div");
      cRota.appendChild(perfil); cRota.appendChild(btRota); cRota.appendChild(rotaRes);
      cRota.appendChild(el("div", "mini",
        "Rota OSRM/OpenStreetMap (routing.openstreetmap.de), sem trânsito ao vivo. " +
        "Navegação curva a curva com voz e mapa offline: aplicativo Organic Maps (embaixo)."));
      corpo.appendChild(cRota);
      btRota.onclick = function () {
        if (!navigator.geolocation) { rotaRes.textContent = "Este aparelho não tem localização."; return; }
        rotaRes.textContent = "Pegando localização e traçando…";
        navigator.geolocation.getCurrentPosition(function (p) {
          var url = "https://routing.openstreetmap.de/" + perfil.value +
            "/route/v1/driving/" + p.coords.longitude + "," + p.coords.latitude +
            ";" + centro.lon + "," + centro.lat + "?overview=false&steps=true";
          fetch(url).then(function (r) { return r.json(); }).then(function (d) {
            rotaRes.innerHTML = "";
            if (!d.routes || !d.routes.length) {
              rotaRes.textContent = "Sem rota achada pra esse destino/perfil.";
              return;
            }
            var rota = d.routes[0];
            rotaRes.appendChild(el("div", "num",
              fmtDist(rota.distance / 1000) + " · " +
              Math.round(rota.duration / 60) + " min"));
            var passos = ((rota.legs || [])[0] || {}).steps || [];
            passos.slice(0, 14).forEach(function (s, i) {
              var m = s.maneuver || {};
              rotaRes.appendChild(el("div", null,
                (i + 1) + ". " + (m.type || "") + (m.modifier ? " " + m.modifier : "") +
                (s.name ? " — " + s.name : "") + " (" + fmtDist((s.distance || 0) / 1000) + ")"));
            });
            if (passos.length > 14)
              rotaRes.appendChild(el("div", "mini", "… e mais " + (passos.length - 14) + " trechos."));
          }).catch(function () {
            rotaRes.textContent = "Sem dado de rota agora (sem internet?).";
          });
        }, function () { rotaRes.textContent = "Localização negada — sem origem não traço rota."; },
        { timeout: 8000 });
      };

      /* Favoritos + exportar/importar */
      var cFav = el("section", "card");
      cFav.appendChild(el("h2", null, "⭐ Favoritos (marcadores)"));
      var favs = favoritos();
      if (!favs.length) cFav.appendChild(el("div", null, "Nenhum favorito ainda. Busca um lugar e toca em Guardar."));
      favs.forEach(function (f, i) {
        var linha = el("div");
        var b = el("button", "item", "⭐ " + f.nome + " · " + fmtDist(distKm(centro.lat, centro.lon, f.lat, f.lon)));
        b.style.width = "calc(100% - 64px)"; b.style.display = "inline-block";
        b.onclick = function () {
          centro = { nome: f.nome, lat: f.lat, lon: f.lon };
          try { localStorage.setItem("mxMeuDiaCidade", JSON.stringify(centro)); } catch (e) {}
          abrir("mapa");
        };
        var x = el("button", "vermelho", "✖");
        x.onclick = function () { var g = favoritos(); g.splice(i, 1); gravaFavoritos(g); abrir("mapa"); };
        linha.appendChild(b); linha.appendChild(x);
        cFav.appendChild(linha);
      });
      var btGpx = el("button", "azul", "⬇ Exportar GPX");
      btGpx.onclick = function () {
        var pts = favoritos().map(function (f) {
          return '<wpt lat="' + f.lat + '" lon="' + f.lon + '"><name>' + escXml(f.nome) + "</name></wpt>";
        }).join("");
        baixar("radar-favoritos.gpx",
          '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Radar Global Microtexa">' + pts + "</gpx>",
          "application/gpx+xml");
      };
      var btKml = el("button", "azul", "⬇ Exportar KML");
      btKml.onclick = function () {
        var pts = favoritos().map(function (f) {
          return "<Placemark><name>" + escXml(f.nome) + "</name><Point><coordinates>" +
            f.lon + "," + f.lat + ",0</coordinates></Point></Placemark>";
        }).join("");
        baixar("radar-favoritos.kml",
          '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document>' + pts + "</Document></kml>",
          "application/vnd.google-earth.kml+xml");
      };
      var btGeo = el("button", "azul", "⬇ Exportar GeoJSON");
      btGeo.onclick = function () {
        baixar("radar-favoritos.geojson", JSON.stringify({ type: "FeatureCollection",
          features: favoritos().map(function (f) {
            return { type: "Feature", properties: { name: f.nome },
              geometry: { type: "Point", coordinates: [f.lon, f.lat] } };
          }) }, null, 2), "application/geo+json");
      };
      var arq = el("input"); arq.type = "file"; arq.accept = ".gpx,.kml,.geojson,.json";
      arq.onchange = function () {
        var file = arq.files && arq.files[0];
        if (!file) return;
        file.text().then(function (txt) {
          var novos = [], m;
          var reGpx = /<(?:wpt|trkpt|rtept)[^>]*lat="([\d.-]+)"[^>]*lon="([\d.-]+)"/g;
          while ((m = reGpx.exec(txt))) novos.push({ nome: "Importado", lat: +m[1], lon: +m[2] });
          if (!novos.length) {
            var reKml = /<coordinates>\s*([\d.-]+),([\d.-]+)/g;
            while ((m = reKml.exec(txt))) novos.push({ nome: "Importado", lat: +m[2], lon: +m[1] });
          }
          if (!novos.length) {
            try {
              (JSON.parse(txt).features || []).forEach(function (f) {
                if (f.geometry && f.geometry.type === "Point")
                  novos.push({ nome: (f.properties || {}).name || "Importado",
                    lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] });
              });
            } catch (e) {}
          }
          if (novos.length) { gravaFavoritos(favoritos().concat(novos)); abrir("mapa"); }
          else alert("Não achei pontos nesse arquivo (GPX/KML/GeoJSON).");
        });
      };
      cFav.appendChild(btGpx); cFav.appendChild(btKml); cFav.appendChild(btGeo);
      cFav.appendChild(el("div", "mini", "Importar marcadores/trilha (GPX, KML ou GeoJSON — igual ao Organic Maps):"));
      cFav.appendChild(arq);
      corpo.appendChild(cFav);

      /* Organic Maps em outros aparelhos + offline de verdade */
      var cApp = el("section", "card");
      cApp.appendChild(el("h2", null, "📱 Organic Maps em outros aparelhos (offline de verdade)"));
      cApp.appendChild(el("div", null,
        "Sim: além do Android, tem iPhone/iPad, macOS e Linux. É nele que baixa o mapa da região " +
        "e navega sem internet, com voz. O Radar usa a mesma base (OpenStreetMap) online + cache; " +
        "os arquivos de mapa do Organic têm licença própria, por isso não vão embutidos aqui."));
      [["🤖 Android (Google Play)", "https://play.google.com/store/apps/details?id=app.organicmaps"],
       ["🤖 Android (F-Droid)", "https://f-droid.org/en/packages/app.organicmaps/"],
       ["🍎 iPhone/iPad/macOS", "https://apps.apple.com/app/organic-maps/id1567437057"],
       ["🐧 Linux e código-fonte (GitHub)", "https://github.com/organicmaps/organicmaps"],
       ["⬇ Release Android que tu mandaste", "https://github.com/organicmaps/organicmaps/releases/tag/2026.12.26-2-android"]
      ].forEach(function (par) {
        var a = el("a", "bt azul", par[0]);
        a.href = par[1]; a.target = "_blank"; a.rel = "noopener";
        cApp.appendChild(a);
      });
      corpo.appendChild(cApp);
    }

    /* ---------- TEMPO (Breezy Weather / fontes abertas) ---------- */
    function tempoNome(c) {
      if (c === 0) return "☀️ Céu limpo";
      if (c <= 2) return "🌤️ Poucas nuvens";
      if (c === 3) return "☁️ Nublado";
      if (c === 45 || c === 48) return "🌫️ Neblina";
      if (c >= 51 && c <= 57) return "🌦️ Garoa";
      if (c >= 61 && c <= 67) return "🌧️ Chuva";
      if (c >= 71 && c <= 77) return "❄️ Neve";
      if (c >= 80 && c <= 82) return "🌧️ Pancadas de chuva";
      if (c >= 95) return "⛈️ Tempestade";
      return "🌡️ Tempo";
    }
    function bussola(graus) {
      if (graus == null) return "";
      var dirs = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
      return dirs[Math.round(graus / 45) % 8];
    }
    function montarTempo(corpo) {
      var caixa = el("div", null, "Buscando o tempo de " + centro.nome + "…");
      corpo.appendChild(caixa);
      var lat = centro.lat, lon = centro.lon;
      var urlForecast = "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day," +
        "precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m," +
        "wind_direction_10m,wind_gusts_10m" +
        "&minutely_15=precipitation" +
        "&hourly=temperature_2m,precipitation_probability,precipitation,weather_code" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset," +
        "uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max" +
        "&forecast_days=16&timezone=auto";
      var urlAr = "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + lat +
        "&longitude=" + lon +
        "&current=european_aqi,us_aqi,pm2_5,pm10,ozone,grass_pollen,birch_pollen,ragweed_pollen" +
        "&timezone=auto";
      var urlMet = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" +
        lat.toFixed(4) + "&lon=" + lon.toFixed(4);
      function pega(url) {
        return fetch(url).then(function (r) { return r.json(); }).catch(function () { return null; });
      }
      Promise.all([pega(urlForecast), pega(urlAr), pega(urlMet)]).then(function (res) {
        var fc = res[0], ar = res[1], met = res[2];
        if (!fc) {
          var c = cacheLe("tempo");
          if (c) { fc = c.dados.fc; ar = c.dados.ar; met = c.dados.met; }
          else { caixa.textContent = "Sem dado de tempo agora (sem internet?). Tenta de novo já já."; return; }
          desenhar(fc, ar, met, "Sem internet — último tempo guardado (" + horaCache(c) + ").");
          return;
        }
        cacheGrava("tempo", { fc: fc, ar: ar, met: met });
        desenhar(fc, ar, met, "");
      });

      function desenhar(fc, ar, met, aviso) {
        caixa.innerHTML = "";
        if (aviso) caixa.appendChild(el("div", "mini", aviso));
        var cur = fc.current || {}, daily = fc.daily || {}, hourly = fc.hourly || {};

        var cAgora = el("section", "card");
        cAgora.appendChild(el("h2", null, "🌦️ Agora em " + centro.nome));
        cAgora.appendChild(el("div", "big",
          (cur.temperature_2m != null ? Math.round(cur.temperature_2m) + "°C" : "sem dado")));
        cAgora.appendChild(el("div", null, tempoNome(cur.weather_code) +
          (cur.apparent_temperature != null
            ? " · sensação " + Math.round(cur.apparent_temperature) + "°C" : "")));
        var grade = el("div", "grade"); grade.style.marginTop = "10px";
        [["💧 Umidade", cur.relative_humidity_2m != null ? cur.relative_humidity_2m + "%" : "sem dado"],
         ["💨 Vento", cur.wind_speed_10m != null
            ? Math.round(cur.wind_speed_10m) + " km/h " + bussola(cur.wind_direction_10m) : "sem dado"],
         ["🌬️ Rajadas", cur.wind_gusts_10m != null ? Math.round(cur.wind_gusts_10m) + " km/h" : "sem dado"],
         ["🧭 Pressão", cur.pressure_msl != null ? Math.round(cur.pressure_msl) + " hPa" : "sem dado"],
         ["☁️ Nuvens", cur.cloud_cover != null ? cur.cloud_cover + "%" : "sem dado"],
         ["☔ Chuva agora", cur.precipitation != null ? cur.precipitation + " mm" : "sem dado"],
         ["🌡️ Hoje", daily.temperature_2m_max
            ? Math.round(daily.temperature_2m_min[0]) + "° a " + Math.round(daily.temperature_2m_max[0]) + "°" : "sem dado"],
         ["☀️ UV máx hoje", daily.uv_index_max ? daily.uv_index_max[0] : "sem dado"],
         ["🌅 Nascer do sol", daily.sunrise ? daily.sunrise[0].slice(11, 16) : "sem dado"],
         ["🌇 Pôr do sol", daily.sunset ? daily.sunset[0].slice(11, 16) : "sem dado"]
        ].forEach(function (par) {
          var cel = el("div");
          cel.appendChild(el("div", "mini", par[0]));
          cel.appendChild(el("div", "num", String(par[1])));
          grade.appendChild(cel);
        });
        cAgora.appendChild(grade);
        var btOuvir = el("button", "amarelo", "🔊 Ouvir o tempo");
        btOuvir.onclick = function () {
          try {
            var u = new SpeechSynthesisUtterance(
              "Tempo em " + centro.nome + ": " + Math.round(cur.temperature_2m) +
              " graus, " + tempoNome(cur.weather_code).replace(/[^\wÀ-ÿ ]/g, "") +
              ", umidade " + cur.relative_humidity_2m + " por cento, vento " +
              Math.round(cur.wind_speed_10m) + " quilômetros por hora.");
            u.lang = "pt-BR";
            speechSynthesis.cancel(); speechSynthesis.speak(u);
          } catch (e) {}
        };
        cAgora.appendChild(btOuvir);
        caixa.appendChild(cAgora);

        /* Chuva na próxima hora (nowcasting estilo Breezy) */
        var min15 = (fc.minutely_15 || {}).precipitation || [];
        var tempos15 = (fc.minutely_15 || {}).time || [];
        var agoraIdx = 0, agoraMs = Date.now();
        tempos15.forEach(function (t, i) {
          if (new Date(t).getTime() <= agoraMs) agoraIdx = i;
        });
        var prox = min15.slice(agoraIdx, agoraIdx + 8);
        var cChuva = el("section", "card");
        cChuva.appendChild(el("h2", null, "☔ Chuva nas próximas 2 horas (de 15 em 15 min)"));
        if (prox.length) {
          var total = prox.reduce(function (s, v) { return s + (v || 0); }, 0);
          cChuva.appendChild(el("div", null, total <= 0.1
            ? "Sem chuva prevista nas próximas 2 horas. ☀️"
            : "Chuva prevista: " + total.toFixed(1).replace(".", ",") + " mm nas próximas 2 horas. Leva guarda-chuva! ☂️"));
          cChuva.appendChild(el("div", "mini", prox.map(function (v, i) {
            return "+" + (i * 15) + "min: " + (v || 0).toFixed(1).replace(".", ",") + "mm";
          }).join(" · ")));
        } else cChuva.appendChild(el("div", null, "Sem dado de chuva de curto prazo pra cá."));
        caixa.appendChild(cChuva);

        /* Hora a hora 24h: gráfico + lista */
        var cHoras = el("section", "card");
        cHoras.appendChild(el("h2", null, "📊 Próximas 24 horas"));
        var canvas = document.createElement("canvas");
        canvas.width = 900; canvas.height = 300;
        cHoras.appendChild(canvas);
        var hTempos = hourly.time || [], hTemp = hourly.temperature_2m || [],
            hProb = hourly.precipitation_probability || [];
        var hi = 0;
        hTempos.forEach(function (t, i) { if (new Date(t).getTime() <= agoraMs) hi = i; });
        var h24 = [];
        for (var k = hi; k < Math.min(hi + 24, hTempos.length); k++)
          h24.push({ hora: hTempos[k].slice(11, 16), temp: hTemp[k], prob: hProb[k] });
        try {
          var ctx = canvas.getContext("2d");
          var temps = h24.map(function (x) { return x.temp; }).filter(function (v) { return v != null; });
          var tMin = Math.min.apply(null, temps), tMax = Math.max.apply(null, temps);
          if (tMax - tMin < 2) { tMax += 1; tMin -= 1; }
          ctx.strokeStyle = "#7cffb2"; ctx.lineWidth = 4; ctx.beginPath();
          h24.forEach(function (x, i) {
            var px = 30 + i * (840 / Math.max(1, h24.length - 1));
            var py = 250 - (x.temp - tMin) / (tMax - tMin) * 190;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.fillStyle = "rgba(0,176,255,.75)";
          h24.forEach(function (x, i) {
            var px = 30 + i * (840 / Math.max(1, h24.length - 1));
            var alt = (x.prob || 0) / 100 * 110;
            ctx.fillRect(px - 7, 285 - alt, 14, alt);
          });
          ctx.fillStyle = "#eafff2"; ctx.font = "700 22px system-ui,sans-serif";
          ctx.fillText("🌡️ " + Math.round(tMin) + "° a " + Math.round(tMax) + "° · barras azuis = chance de chuva", 30, 34);
        } catch (e) {}
        var listaH = el("div", "mini", h24.map(function (x) {
          return x.hora + " " + Math.round(x.temp) + "°" +
            (x.prob != null ? " ☔" + x.prob + "%" : "");
        }).join(" · "));
        cHoras.appendChild(listaH);
        caixa.appendChild(cHoras);

        /* 16 dias */
        var cDias = el("section", "card");
        cDias.appendChild(el("h2", null, "📅 Previsão de até 16 dias"));
        (daily.time || []).forEach(function (dia, i) {
          var linha = el("div", "dia");
          var data = new Date(dia + "T12:00:00").toLocaleDateString("pt-BR",
            { weekday: "short", day: "numeric", month: "short" });
          linha.appendChild(el("span", null, data + " " + tempoNome((daily.weather_code || [])[i])));
          linha.appendChild(el("span", null,
            Math.round(daily.temperature_2m_min[i]) + "° / " + Math.round(daily.temperature_2m_max[i]) + "°" +
            ((daily.precipitation_probability_max || [])[i] != null
              ? " · ☔" + daily.precipitation_probability_max[i] + "%" : "") +
            ((daily.precipitation_sum || [])[i] ? " · " + daily.precipitation_sum[i] + "mm" : "")));
          cDias.appendChild(linha);
        });
        cDias.appendChild(el("div", "mini",
          "Quanto mais longe o dia, menos certeza — igual no Breezy Weather."));
        caixa.appendChild(cDias);

        /* Qualidade do ar / pólen */
        var cAr = el("section", "card");
        cAr.appendChild(el("h2", null, "🏭 Qualidade do ar e pólen"));
        var arCur = (ar || {}).current || {};
        if (arCur.european_aqi != null || arCur.us_aqi != null) {
          var aqi = arCur.european_aqi != null ? arCur.european_aqi : arCur.us_aqi;
          var nivel = aqi <= 20 ? "boa 😊" : aqi <= 40 ? "razoável 🙂" : aqi <= 60
            ? "moderada 😐" : aqi <= 80 ? "ruim 😷" : "muito ruim 🚨";
          cAr.appendChild(el("div", "num", "Índice do ar: " + Math.round(aqi) + " — " + nivel));
          cAr.appendChild(el("div", null,
            "PM2.5 " + (arCur.pm2_5 != null ? arCur.pm2_5 + " µg/m³" : "sem dado") +
            " · PM10 " + (arCur.pm10 != null ? arCur.pm10 + " µg/m³" : "sem dado") +
            " · Ozônio " + (arCur.ozone != null ? arCur.ozone + " µg/m³" : "sem dado")));
          var polen = [["grama", arCur.grass_pollen], ["bétula", arCur.birch_pollen],
                       ["ambrósia", arCur.ragweed_pollen]]
            .filter(function (p) { return p[1] != null; });
          cAr.appendChild(el("div", "mini", polen.length
            ? "Pólen: " + polen.map(function (p) { return p[0] + " " + p[1]; }).join(" · ")
            : "Pólen: sem dado pra esta região (a fonte cobre principalmente a Europa)."));
        } else cAr.appendChild(el("div", null, "Sem dado de qualidade do ar agora."));
        caixa.appendChild(cAr);

        /* Comparação de fontes (conceito Breezy: várias fontes) */
        var cFontes = el("section", "card");
        cFontes.appendChild(el("h2", null, "🔀 Comparando fontes (jeito Breezy Weather)"));
        var metAgora = null;
        try {
          metAgora = met.properties.timeseries[0].data.instant.details;
        } catch (e) {}
        cFontes.appendChild(el("div", null,
          "Open-Meteo: " + Math.round(cur.temperature_2m) + "°C · vento " +
          Math.round(cur.wind_speed_10m) + " km/h"));
        cFontes.appendChild(el("div", null, metAgora
          ? "MET Norway (Noruega): " + Math.round(metAgora.air_temperature) + "°C · vento " +
            Math.round((metAgora.wind_speed || 0) * 3.6) + " km/h · nuvens " +
            Math.round(metAgora.cloud_area_fraction || 0) + "%"
          : "MET Norway: sem dado agora."));
        cFontes.appendChild(el("div", "mini",
          "Breezy Weather tem 50+ fontes; aqui entram as grátis sem chave que funcionam no mundo todo. " +
          "Fontes com chave própria (AccuWeather etc.) não entram sem a tua chave."));
        var aBreezy = el("a", "bt azul", "🌦️ Breezy Weather no GitHub (Android)");
        aBreezy.href = "https://github.com/breezy-weather/breezy-weather";
        aBreezy.target = "_blank"; aBreezy.rel = "noopener";
        cFontes.appendChild(aBreezy);
        caixa.appendChild(cFontes);

        /* Alertas oficiais */
        var cAlerta = el("section", "card");
        cAlerta.appendChild(el("h2", null, "🚨 Alerta oficial é com INMET e Defesa Civil"));
        cAlerta.appendChild(el("div", null,
          "Este tempo é previsão de fonte aberta, não é alerta oficial. " +
          "Tempestade, enchente e deslizamento: confere o órgão oficial da tua cidade/estado."));
        [["🇧🇷 INMET", "https://portal.inmet.gov.br/"],
         ["🛟 Defesa Civil (gov.br)", "https://www.gov.br/mdr/pt-br/assuntos/protecao-e-defesa-civil"]
        ].forEach(function (par) {
          var a = el("a", "bt amarelo", par[0]);
          a.href = par[1]; a.target = "_blank"; a.rel = "noopener";
          cAlerta.appendChild(a);
        });
        cAlerta.appendChild(el("div", "mini",
          "Fontes: Open-Meteo (CC BY 4.0), MET Norway. Conceito de várias fontes/16 dias/" +
          "chuva na próxima hora/ar/pólen inspirado no Breezy Weather (LGPL-3.0, sem código copiado)."));
        caixa.appendChild(cAlerta);
      }
    }

    var btMapa = el("button", null, "🗺️ Mapa");
    btMapa.id = "mxMapaBtn";
    btMapa.onclick = function () { abrir("mapa"); };
    var btTempo = el("button", null, "🌦️ Tempo");
    btTempo.id = "mxTempoBtn";
    btTempo.onclick = function () { abrir("tempo"); };
    function porBotoes() {
      var alvo = document.body || document.documentElement;
      if (!document.getElementById("mxMapaBtn")) alvo.appendChild(btMapa);
      if (!document.getElementById("mxTempoBtn")) alvo.appendChild(btTempo);
    }
    porBotoes();
    setInterval(porBotoes, 3000);
  } catch (e) {}
})();

/* Botões livres (2026-12-29, André: "fica na frente em qualquer
   tela, tem que remover"): Mapa/Meu Dia/Tempo viram uma fileira
   fina embaixo e SOMEM sozinhos quando qualquer painel/tela está
   aberto (país/TV/busca, modal, Meu Dia, Mapa/Tempo) ou quando
   um campo de texto está em uso. Fechou o painel, eles voltam.
   Nada fica na frente do conteúdo. */
(function () {
  "use strict";
  try {
    if (window.__mxBotoesLivres) return;
    window.__mxBotoesLivres = true;
    var css = document.createElement("style");
    css.textContent =
      "html.mxBotoesOcultos #mxMapaBtn,html.mxBotoesOcultos #mxTempoBtn" +
      "{opacity:0;pointer-events:none;transform:translateY(10px)}" +
      "html.mxBotoesOcultos #mxDiaBtn" +
      "{opacity:0;pointer-events:none;transform:translate(-50%,10px)}";
    (document.head || document.documentElement).appendChild(css);
    function visivelGrande(el) {
      if (!el) return false;
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden") return false;
      var r = el.getBoundingClientRect();
      return r.width > window.innerWidth * 0.6 &&
             r.height > window.innerHeight * 0.38 &&
             r.bottom > window.innerHeight * 0.7 &&
             (el.textContent || "").trim().length > 20;
    }
    function painelAberto() {
      var ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName || "")) return true;
      var ids = ["mxDia", "mxMT", "mxSplash", "mxmodal", "content", "area"];
      for (var i = 0; i < ids.length; i++) {
        if (visivelGrande(document.getElementById(ids[i]))) return true;
      }
      return false;
    }
    function conferir() {
      try {
        document.documentElement.classList.toggle(
          "mxBotoesOcultos", painelAberto());
      } catch (e) {}
    }
    conferir();
    setInterval(conferir, 400);
    document.addEventListener("focusin", conferir, true);
    document.addEventListener("focusout", function () {
      setTimeout(conferir, 150);
    }, true);
  } catch (e) {}
})();
