/* Radar Global Microtexa — IA Grok (xAI)
   A chave API fica SÓ no aparelho do usuário (localStorage deste navegador).
   Nunca é enviada para o Radar, GitHub ou qualquer servidor nosso:
   as chamadas vão direto do navegador para api.x.ai com a chave do usuário. */
(function () {
  "use strict";
  var LS_KEY = "radar-grok-api-key";
  var LS_MODEL = "radar-grok-model";
  var API = "https://api.x.ai/v1";

  function chave() { try { return localStorage.getItem(LS_KEY) || ""; } catch (e) { return ""; } }
  function modelo() { try { return localStorage.getItem(LS_MODEL) || "grok-3-mini"; } catch (e) { return "grok-3-mini"; } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function linkify(s) {
    return esc(s).replace(/https?:\/\/[^\s<>"')]+/g, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener noreferrer" style="color:#22ff88;word-break:break-all">' + u + "</a>";
    }).replace(/\n/g, "<br>");
  }

  var css = document.createElement("style");
  css.textContent =
    "#radar-grok-btn{position:fixed;right:14px;bottom:14px;z-index:99998;background:#0a1626;color:#22ff88;border:1px solid #22ff88;border-radius:999px;padding:10px 16px;font:700 14px system-ui;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.55)}" +
    "#radar-grok-panel{position:fixed;right:14px;bottom:64px;z-index:99999;width:min(430px,calc(100vw - 28px));max-height:min(78vh,720px);overflow:auto;background:#071120;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:14px;padding:16px;font:14px/1.5 system-ui;box-shadow:0 10px 40px rgba(0,0,0,.7);display:none}" +
    "#radar-grok-panel h2{margin:0 0 4px;font-size:18px;color:#22ff88}" +
    "#radar-grok-panel input,#radar-grok-panel select,#radar-grok-panel textarea{width:100%;box-sizing:border-box;background:#0a1626;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:8px;padding:9px;margin:6px 0}" +
    "#radar-grok-panel button{background:#10233d;color:#e8f4ff;border:1px solid #2b5a8f;border-radius:8px;padding:8px 12px;margin:4px 4px 4px 0;cursor:pointer;font-weight:600}" +
    "#radar-grok-panel button:hover{border-color:#22ff88}" +
    "#radar-grok-out{background:#0a1626;border:1px solid #1d3a5f;border-radius:8px;padding:10px;margin-top:10px;white-space:normal;word-break:break-word}" +
    "#radar-grok-panel .aviso{background:#2a1a05;border:1px solid #8a5a12;border-radius:8px;padding:9px;margin:8px 0}" +
    "#radar-grok-panel .ok{color:#22ff88}#radar-grok-panel .erro{color:#ff7b7b}";
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.id = "radar-grok-btn"; btn.type = "button"; btn.textContent = "🤖 IA Grok";
  btn.setAttribute("aria-label", "Abrir área IA Grok");
  document.body.appendChild(btn);

  var panel = document.createElement("section");
  panel.id = "radar-grok-panel";
  panel.setAttribute("aria-label", "IA Grok do Radar");
  panel.innerHTML =
    "<h2>🤖 IA Grok — o olho do mundo</h2>" +
    "<div>A inteligência artificial expande o Radar: resume as notícias do país clicado, corre atrás de mais fontes públicas (TV, rádio, jornal, câmera pública) e responde perguntas sobre o lugar selecionado.</div>" +
    '<div class="aviso">🔒 <strong>Sua chave fica só neste aparelho</strong> (navegador). Ela nunca vai pro Radar, pro GitHub nem pra servidor nenhum. Não compartilhe sua chave com ninguém.</div>' +
    '<div id="radar-grok-status"></div>' +
    '<label>Chave API do Grok (xAI)<input id="radar-grok-key" type="password" autocomplete="off" placeholder="cole aqui sua chave xai-..."></label>' +
    '<label>Modelo<select id="radar-grok-model">' +
    '<option value="grok-3-mini">grok-3-mini (barato e rápido)</option>' +
    '<option value="grok-4-fast-non-reasoning">grok-4-fast (mais esperto)</option>' +
    '<option value="grok-4">grok-4 (topo, mais caro)</option></select></label>' +
    '<div><button id="radar-grok-save" type="button">💾 Salvar chave</button>' +
    '<button id="radar-grok-test" type="button">🧪 Testar chave</button>' +
    '<button id="radar-grok-remove" type="button">🗑️ Remover chave</button></div>' +
    "<hr style='border-color:#1d3a5f'>" +
    '<div><button id="radar-grok-resumo" type="button">📰 Resumir notícias do país</button>' +
    '<button id="radar-grok-expandir" type="button">🌍 Expandir: buscar mais fontes</button></div>' +
    '<label>Pergunte sobre o país/local selecionado<textarea id="radar-grok-q" rows="2" placeholder="Ex.: o que está acontecendo aí hoje?"></textarea></label>' +
    '<button id="radar-grok-ask" type="button">❓ Perguntar ao Grok</button>' +
    '<div id="radar-grok-out">Sem chave ainda? Pegue a sua em <a href="https://console.x.ai" target="_blank" rel="noopener noreferrer" style="color:#22ff88">console.x.ai</a> (API Keys). Atenção: a API é <strong>paga por uso</strong>, separada da assinatura Grok Plus — você coloca crédito lá e cada pergunta gasta um pouquinho.</div>';
  document.body.appendChild(panel);

  var $ = function (id) { return document.getElementById(id); };
  var out = $("radar-grok-out"), status = $("radar-grok-status");
  $("radar-grok-model").value = modelo();

  function refreshStatus() {
    status.innerHTML = chave()
      ? '<span class="ok">✅ Chave salva neste aparelho.</span>'
      : '<span class="erro">Sem chave salva neste aparelho.</span>';
  }
  refreshStatus();

  btn.onclick = function () {
    panel.style.display = panel.style.display === "block" ? "none" : "block";
    refreshStatus();
  };

  $("radar-grok-save").onclick = function () {
    var v = $("radar-grok-key").value.trim();
    if (!v) { out.innerHTML = '<span class="erro">Cole a chave primeiro.</span>'; return; }
    try {
      localStorage.setItem(LS_KEY, v);
      localStorage.setItem(LS_MODEL, $("radar-grok-model").value);
    } catch (e) { out.innerHTML = '<span class="erro">O navegador bloqueou guardar aqui.</span>'; return; }
    $("radar-grok-key").value = "";
    refreshStatus();
    out.innerHTML = '<span class="ok">Chave salva só neste aparelho. Agora teste a chave.</span>';
  };
  $("radar-grok-model").onchange = function () {
    try { localStorage.setItem(LS_MODEL, this.value); } catch (e) {}
  };
  $("radar-grok-remove").onclick = function () {
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
    refreshStatus();
    out.innerHTML = "Chave removida deste aparelho.";
  };

  function erroAmigavel(e, http) {
    if (http === 401 || http === 403) return "Chave inválida ou sem permissão. Confira a chave no console.x.ai.";
    if (http === 429) return "Limite/crédito da API acabou ou foi atingido. Veja o saldo no console.x.ai.";
    if (http) return "A xAI respondeu erro " + http + ". Tente de novo daqui a pouco.";
    return "Não consegui falar com a xAI (rede ou bloqueio do navegador/CORS). Confira a internet e tente de novo.";
  }

  function chamar(path, opts) {
    var k = chave();
    if (!k) return Promise.reject(new Error("sem-chave"));
    opts = opts || {};
    opts.headers = Object.assign({ "Authorization": "Bearer " + k, "Content-Type": "application/json" }, opts.headers || {});
    return fetch(API + path, opts).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = JSON.parse(t); } catch (e) {}
        if (!r.ok) { var err = new Error(erroAmigavel(null, r.status)); err.http = r.status; throw err; }
        return j;
      });
    }, function () { throw new Error(erroAmigavel()); });
  }

  $("radar-grok-test").onclick = function () {
    if (!chave()) { out.innerHTML = '<span class="erro">Salve a chave primeiro.</span>'; return; }
    out.textContent = "Testando a chave…";
    chamar("/models").then(function () {
      out.innerHTML = '<span class="ok">✅ Chave funcionando! O Grok já pode expandir o Radar.</span>';
    }).catch(function (e) { out.innerHTML = '<span class="erro">' + esc(e.message) + "</span>"; });
  };

  function contextoDaTela() {
    var titulos = [];
    document.querySelectorAll("h1,h2,h3").forEach(function (h) {
      var t = (h.textContent || "").trim();
      if (t && t.length < 140 && titulos.indexOf(t) < 0) titulos.push(t);
    });
    var manchetes = [];
    document.querySelectorAll("a").forEach(function (a) {
      var t = (a.textContent || "").trim().replace(/\s+/g, " ");
      if (t.length > 35 && t.length < 220 && manchetes.indexOf(t) < 0) manchetes.push(t);
    });
    return { titulos: titulos.slice(0, 12), manchetes: manchetes.slice(0, 25) };
  }

  function perguntar(system, user) {
    if (!chave()) { out.innerHTML = '<span class="erro">Salve sua chave API primeiro (aí em cima).</span>'; return; }
    out.textContent = "🤖 Grok pensando…";
    chamar("/chat/completions", {
      method: "POST",
      body: JSON.stringify({
        model: modelo(),
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        temperature: 0.4
      })
    }).then(function (j) {
      var txt = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      out.innerHTML = txt ? linkify(txt) : '<span class="erro">O Grok respondeu vazio. Tente de novo.</span>';
    }).catch(function (e) { out.innerHTML = '<span class="erro">' + esc(e.message) + "</span>"; });
  }

  var BASE_SYS = "Você é a IA do Radar Global Microtexa, o olho do mundo: uma ferramenta para a humanidade acompanhar o planeta. Responda em português brasileiro simples e direto. Nunca invente fato, número, índice ou link: se não tiver certeza, diga que é sugestão para conferir. Índices só com fonte e ano.";

  $("radar-grok-resumo").onclick = function () {
    var c = contextoDaTela();
    perguntar(BASE_SYS,
      "Resuma e explique em pt-BR simples o que está acontecendo no país/local selecionado no Radar, usando só estes títulos e manchetes visíveis na tela. Se não houver manchete suficiente, diga isso e peça para clicar num país primeiro.\n\nTítulos da tela:\n- " +
      c.titulos.join("\n- ") + "\n\nManchetes visíveis:\n- " + c.manchetes.join("\n- "));
  };

  $("radar-grok-expandir").onclick = function () {
    var c = contextoDaTela();
    perguntar(BASE_SYS,
      "EXPANDIR O RADAR: sugira mais fontes PÚBLICAS e oficiais do país/cidade selecionado para o Radar acompanhar: TVs ao vivo abertas, rádios FM online, jornais locais e câmeras públicas oficiais. Para cada sugestão: nome, tipo, link completo (https) e por que vale. Marque tudo como SUGESTÃO para conferir antes de entrar no Radar. Nunca sugira câmera privada, Insecam, Shodan ou fonte pirata. Se não souber o link exato, diga o nome para buscar em vez de inventar URL.\n\nContexto da tela (títulos):\n- " +
      c.titulos.join("\n- "));
  };

  $("radar-grok-ask").onclick = function () {
    var q = $("radar-grok-q").value.trim();
    if (!q) { out.innerHTML = '<span class="erro">Escreva a pergunta primeiro.</span>'; return; }
    var c = contextoDaTela();
    perguntar(BASE_SYS,
      "Pergunta do usuário sobre o país/local selecionado no Radar: " + q +
      "\n\nContexto da tela (títulos):\n- " + c.titulos.join("\n- ") +
      "\n\nManchetes visíveis:\n- " + c.manchetes.join("\n- "));
  };
})();
