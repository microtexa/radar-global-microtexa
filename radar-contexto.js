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
        camada.show = true;
        camada.alpha = i === 0 ? 1 : 0.92;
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
      baseLayer: new Cesium.ImageryLayer(
        provedorEsri("World_Imagery",
          "Esri, Maxar, Earthstar Geographics"),
        { alpha: 1, brightness: 1.12, contrast: 1, gamma: 1,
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
        viewer.imageryLayers.remove(viewer.imageryLayers.get(0), true);
        var camada = viewer.imageryLayers.addImageryProvider(
          proxima.criar(), 0);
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
                sucessosTile++;
                if (sucessosTile >= 3) {
                  tilesProntos = true;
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
    vigiarImagery(viewer.imageryLayers.get(0).imageryProvider);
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
      (EH_TV ? 8 : (window.__mxNoApp ? 4 : 2));
    viewer.resolutionScale = baixo ? 0.4 :
      (EH_TV ? 0.5 : (window.__mxNoApp ? 1 :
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
          var teto = pais==="Brasil" ? 200 : pais==="Reino Unido" ? 90 : 45;
          amostrar(porPais[pais], teto).forEach(function (c, i) {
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
    var out = html;
    out = out.split("context=new AudioContext()").join(
      "context=new (window.AudioContext||window.webkitAudioContext||parent.AudioContext||parent.webkitAudioContext)()");
    out = out.split("await context.resume()").join(
      "try{await Promise.race([context.resume(),new Promise(r=>setTimeout(r,900))])}catch{}" +
      "if(context.state==='suspended'){try{await context.resume()}catch{}}");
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
      "draw();" +
      "};\nfunction mapAt");
    /* André 2026-12-27: clica walkie e não fica online. Causa:
       servidor do canal (MX_BASE chatgpt.site) responde 503.
       Fallback Firebase do Radar: presença online visível +
       voz por frames em radar-canais. Primário volta, usa ele. */
    out = out.split("async function api(op,voice,channel=room){").join(
      "async function apiPrimario(op,voice,channel=room){");
    out = out.split("function leaveRoom()").join(
      "const FB='https://radar-microtexa-default-rtdb.firebaseio.com';" +
      "async function fb(met,path,body){const r=await fetch(FB+path+'.json',{method:met,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});if(!r.ok)throw Error('fb');return r.json()}" +
      "let fbCursor=0,fbOnline=false;" +
      "async function apiFb(op,voice,channel){" +
      "const agora=Date.now();" +
      "if(op==='leave'){await fb('DELETE','/presenca/'+token).catch(()=>{});return{ok:true}}" +
      "if(op==='stop'){await fb('PATCH','/presenca/'+token,{falando:false,ts:agora}).catch(()=>{});return{ok:true}}" +
      "if(op==='start'){const todos=await fb('GET','/presenca')||{};" +
      "const ocupado=Object.entries(todos).some(([id,u])=>id!==token&&u&&u.canal===channel&&u.falando&&agora-(u.ts||0)<35000);" +
      "if(ocupado)return{ok:false};" +
      "await fb('PUT','/presenca/'+token,{nome:nick,canal:channel,ts:agora,falando:true});return{ok:true}}" +
      "if(op==='send'){await fb('POST','/radar-canais/canal-'+channel+'-frames',{sender:token,voice,ts:agora});" +
      "await fb('PATCH','/presenca/'+token,{ts:agora,falando:true}).catch(()=>{});return{ok:true}}" +
      "await fb('PUT','/presenca/'+token,{nome:nick,canal:channel,ts:agora,falando:!!tx});" +
      "const todos=await fb('GET','/presenca')||{};" +
      "const users=Object.entries(todos).filter(([id,u])=>u&&u.canal===channel&&agora-(u.ts||0)<20000)" +
      ".map(([id,u])=>({id,name:u.nome||'Sem nome',room:channel,me:id===token,talking:!!u.falando}));" +
      "if(!fbCursor)fbCursor=agora;" +
      "let frames=[];try{const fr=await fb('GET','/radar-canais/canal-'+channel+'-frames')||{};" +
      "frames=Object.values(fr).filter(f=>f&&f.sender!==token&&f.ts>fbCursor&&agora-f.ts<60000)" +
      ".sort((a,b)=>a.ts-b.ts);if(frames.length)fbCursor=Math.max(fbCursor,...frames.map(f=>f.ts));}catch{}" +
      "if(!fbOnline){fbOnline=true;note('Online no canal '+channel+' • '+users.length+' pessoa(s) aqui. Segure SEGURE PARA FALAR.');}" +
      "return{ok:true,users,frames,cursor};" +
      "}" +
      "async function api(op,voice,channel=room){" +
      "try{return await Promise.race([apiPrimario(op,voice,channel)," +
      "new Promise((_,rej)=>setTimeout(()=>rej(Error('lento')),7000))])}" +
      "catch(e){return apiFb(op,voice,channel)}}" +
      "function leaveRoom()");
    out = out.split(
      "Não consegui captar áudio. Confira a permissão do microfone.").join(
      "Não consegui captar áudio. Permita o microfone do Radar nas permissões do app e toque de novo.");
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
      f.dataset.mxAudioFix = "1";
      f.setAttribute("allow", "microphone; autoplay");
      if (srcdoc && srcdoc.indexOf("Abra em um navegador") >= 0) {
        f.srcdoc = remendarSrcdoc(srcdoc);
      }
    } catch (e) {}
  }
  function varrer() {
    document.querySelectorAll("iframe").forEach(tratarIframe);
  }
  varrer();
  try {
    new MutationObserver(varrer).observe(document.documentElement,
      { childList: true, subtree: true });
  } catch (e) {}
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
