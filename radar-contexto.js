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
        box.className = "row";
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
          list.innerHTML = "<p><strong>Contatos até 250 km:</strong> " +
            (near.length ? "" : "nenhum nas camadas ativas.") + "</p>";
          near.forEach(function (e) {
            var b = document.createElement("button");
            b.type = "button"; b.className = "wide";
            b.textContent = (e.kind ? e.kind + " • " : "") + (e.name || "Ponto") +
              " — " + Math.round(gevDistKm(alvo.lat, alvo.lng, e.lat, e.lng)) + " km";
            b.onclick = function () { gevTry(function () { openEvent(e); }); };
            list.appendChild(b);
          });
          box.appendChild(list);
        };
        var bWx = document.createElement("button");
        bWx.type = "button"; bWx.textContent = "🌡️ Clima aqui";
        bWx.onclick = function () {
          bWx.textContent = "🌡️ Consultando…";
          fetch("https://api.open-meteo.com/v1/forecast?latitude=" + alvo.lat +
            "&longitude=" + alvo.lng +
            "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
            { credentials: "omit" })
            .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function (d) {
              var c = d.current || {};
              bWx.textContent = "🌡️ " + c.temperature_2m + "°C • umidade " +
                c.relative_humidity_2m + "% • vento " + c.wind_speed_10m +
                " km/h (Open-Meteo)";
            })
            .catch(function () { bWx.textContent = "🌡️ Clima indisponível agora"; });
        };
        box.appendChild(bTrack); box.appendChild(bNear); box.appendChild(bWx);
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
        wrapBox.style.cssText = "display:inline-flex;gap:6px;flex-wrap:wrap;align-items:center";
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
            url: img || "https://tfl.gov.uk", paint: palette.cameras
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

/* C-Rádio dentro do Radar: libera microfone no iframe já embutido,
   sem painel solto e sem mudar layout/cor. */
(function () {
  "use strict";
  try {
    var ALLOW = "microphone; autoplay";
    var TEXTO = "C-Rádio · canais online aqui dentro · 18+";

    function fixEmbed(f) {
      try {
        if (!f || f.dataset.mxCradio === "1") return;
        var src = f.getAttribute("src") || "";
        if (src.indexOf("cbradio.pages.dev") === -1 && f.id !== "embed") return;
        f.dataset.mxCradio = "1";
        if (f.getAttribute("allow") !== ALLOW) f.setAttribute("allow", ALLOW);
        /* recarrega uma vez pra permissão nova valer */
        if (src) f.setAttribute("src", src);
      } catch (e) { /* nunca quebra o Radar */ }
    }

    function fixButton(doc) {
      try {
        var b = doc.getElementById("outside");
        if (b && b.textContent !== TEXTO) b.textContent = TEXTO;
      } catch (e) {}
    }

    function watchDoc(doc) {
      try {
        if (!doc || doc.__mxCradio) return;
        doc.__mxCradio = true;
        var scan = function () {
          try {
            doc.querySelectorAll("iframe#embed, iframe[src*='cbradio.pages.dev']")
              .forEach(fixEmbed);
            fixButton(doc);
            /* Comunicador pode viver em iframe srcdoc (mesma origem) */
            doc.querySelectorAll("iframe").forEach(function (fr) {
              try {
                if (fr.contentDocument) watchDoc(fr.contentDocument);
                fr.addEventListener("load", function () {
                  try { watchDoc(fr.contentDocument); } catch (e) {}
                });
              } catch (e) { /* cross-origin: ignora */ }
            });
          } catch (e) {}
        };
        scan();
        new MutationObserver(scan).observe(doc.documentElement || doc,
          { childList: true, subtree: true, characterData: true });
      } catch (e) {}
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { watchDoc(document); });
    } else {
      watchDoc(document);
    }
  } catch (e) { /* C-Rádio é extra; Radar abre igual sem ele */ }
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
        var area = document.getElementById("area");
        var place = document.getElementById("place");
        var noMonitor = hub || (place && /Monitor mundial/.test(place.textContent || ""));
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
      new MutationObserver(injetar).observe(document.body,
        { childList: true, subtree: true });
    } catch (e) {}
    setInterval(injetar, 1000);
  } catch (e) {}
})();
