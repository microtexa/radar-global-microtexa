/* Radar Global Microtexa — Olho do Mundo (acréscimo, sem redesenhar)
   Aviões 3D (OpenSky), navios (AIS público Digitraffic), notícias Brasil+mundo
   e redes (GDELT, com fonte) e resumo pelo Grok com a chave do próprio
   usuário (localStorage, nunca no código/repo). */
(function () {
  "use strict";
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  var css=document.createElement("style");
  css.textContent=
   "#radar-olho-btn{position:fixed;left:14px;bottom:14px;z-index:99998;background:#0a1626;color:#22ff88;border:1px solid #22ff88;border-radius:999px;padding:10px 16px;font:700 14px system-ui;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.55)}"+
   "#radar-olho-panel{position:fixed;left:14px;bottom:64px;z-index:99999;width:min(460px,calc(100vw - 28px));max-height:min(80vh,740px);overflow:auto;background:#071120;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:14px;padding:16px;font:14px/1.5 system-ui;box-shadow:0 10px 40px rgba(0,0,0,.7);display:none}"+
   "#radar-olho-panel h2{margin:0 0 6px;font-size:18px;color:#22ff88}"+
   "#radar-olho-panel button{background:#10233d;color:#e8f4ff;border:1px solid #2b5a8f;border-radius:8px;padding:8px 12px;margin:4px 4px 4px 0;cursor:pointer;font-weight:600}"+
   "#radar-olho-panel button:hover{border-color:#22ff88}"+
   "#radar-olho-panel a{color:#22ff88}"+
   ".olho-item{display:block;width:100%;text-align:left}"+
   "#olho-palco{position:relative;height:150px;overflow:hidden;background:linear-gradient(#0a2a4a,#071120);border:1px solid #1d3a5f;border-radius:10px;margin:10px 0;perspective:600px}"+
   ".olho-3d{position:absolute;left:-90px;top:52px;font-size:64px;transform:rotateY(-28deg) rotateX(12deg);animation:olhoCruza 7s linear infinite;filter:drop-shadow(0 14px 10px rgba(0,0,0,.6))}"+
   "@keyframes olhoCruza{0%{left:-90px;transform:rotateY(-28deg) rotateX(12deg) translateY(0)}50%{transform:rotateY(0deg) rotateX(6deg) translateY(-16px)}100%{left:calc(100% + 30px);transform:rotateY(28deg) rotateX(12deg) translateY(0)}}"+
   ".olho-fonte{opacity:.75;font-size:12px}";
  document.head.appendChild(css);
  var btn=document.createElement("button");btn.id="radar-olho-btn";btn.type="button";
  btn.textContent="👁️ Olho do Mundo";btn.setAttribute("aria-label","Abrir Olho do Mundo: aviões, navios e notícias");
  document.body.appendChild(btn);
  var panel=document.createElement("section");panel.id="radar-olho-panel";
  panel.innerHTML="<h2>👁️ Olho do Mundo</h2>"+
   "<div>Aviões e navios ao vivo, notícias do Brasil e do mundo e o que passa nas redes — sempre com a fonte. Toque num avião ou navio pra ver ele cruzando em 3D.</div>"+
   '<div><button data-aba="avioes" type="button">✈️ Aviões 3D</button><button data-aba="navios" type="button">🚢 Navios</button><button data-aba="noticias" type="button">📰 Notícias + redes</button></div>'+
   '<div id="olho-palco" hidden><div class="olho-3d" id="olho-icone">✈️</div></div>'+
   '<div id="olho-out">Escolha uma aba acima.</div>';
  document.body.appendChild(panel);
  var out=panel.querySelector("#olho-out"),palco=panel.querySelector("#olho-palco"),icone=panel.querySelector("#olho-icone");
  btn.onclick=function(){panel.style.display=panel.style.display==="block"?"none":"block";};
  function palco3d(emoji,html){palco.hidden=false;icone.textContent=emoji;out.innerHTML=html;}
  function erro(e){out.innerHTML='<span style="color:#ff7b7b">Não consegui buscar agora ('+esc(e.message||e)+'). Tente de novo em instantes — nada foi inventado.</span>';}

  function avioes(){
    out.textContent="Buscando aviões ao vivo (OpenSky)…";palco.hidden=true;
    fetch("https://opensky-network.org/api/states/all?lamin=-35&lomin=-75&lamax=10&lomax=-30")
    .then(function(r){if(!r.ok)throw new Error("OpenSky HTTP "+r.status);return r.json();})
    .then(function(d){
      var s=(d.states||[]).filter(function(x){return x[5]!=null&&x[6]!=null;}).slice(0,30);
      if(!s.length){out.textContent="Nenhum avião retornado agora nesta área.";return;}
      out.innerHTML="<strong>"+s.length+" aviões sobre o Brasil/América do Sul</strong> <span class='olho-fonte'>(OpenSky Network, ADS-B público)</span>"+
       s.map(function(x,i){return '<button class="olho-item" data-i="'+i+'" type="button">✈️ '+esc((x[1]||"sem indicativo").trim())+" · "+esc(x[2]||"")+" · "+Math.round((x[7]||0))+" m · "+Math.round((x[9]||0)*3.6)+" km/h</button>";}).join("");
      out.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){
        var x=s[+b.dataset.i];
        palco3d("✈️","<strong>✈️ "+esc((x[1]||"").trim())+"</strong><br>País de registro: "+esc(x[2]||"—")+
        "<br>Posição: "+(+x[6]).toFixed(3)+", "+(+x[5]).toFixed(3)+"<br>Altitude: "+Math.round(x[7]||0)+" m · Velocidade: "+Math.round((x[9]||0)*3.6)+" km/h · Rumo: "+Math.round(x[10]||0)+"°"+
        "<br><span class='olho-fonte'>Fonte: OpenSky Network (ADS-B público). Avião 3D ilustrativo cruzando a tela.</span>");
      };});
    }).catch(erro);
  }
  function navios(){
    out.textContent="Buscando navios ao vivo (AIS público)…";palco.hidden=true;
    fetch("https://meri.digitraffic.fi/api/ais/v1/locations")
    .then(function(r){if(!r.ok)throw new Error("AIS HTTP "+r.status);return r.json();})
    .then(function(d){
      var f=(d.features||[]).slice(0,30);
      if(!f.length){out.textContent="Nenhum navio retornado agora.";return;}
      out.innerHTML="<strong>"+f.length+" navios (AIS público, Mar Báltico/Finlândia — cobertura desta fonte gratuita)</strong>"+
       f.map(function(x,i){var p=x.properties||{};return '<button class="olho-item" data-i="'+i+'" type="button">🚢 MMSI '+esc(p.mmsi||"—")+" · "+esc(p.sog!=null?Math.round(p.sog*1.852)+" km/h":"")+"</button>";}).join("")+
       "<div class='olho-fonte'>Fonte: Digitraffic AIS (Fintraffic, dados abertos). AIS mundial completo exige chave paga; sem inventar posição.</div>";
      out.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){
        var x=f[+b.dataset.i],p=x.properties||{},c=(x.geometry||{}).coordinates||[];
        palco3d("🚢","<strong>🚢 Navio MMSI "+esc(p.mmsi||"—")+"</strong><br>Posição: "+(+c[1]||0).toFixed(3)+", "+(+c[0]||0).toFixed(3)+
        "<br>Velocidade: "+(p.sog!=null?Math.round(p.sog*1.852)+" km/h":"—")+" · Rumo: "+(p.cog!=null?Math.round(p.cog)+"°":"—")+
        "<br><span class='olho-fonte'>Fonte: Digitraffic AIS público. Navio 3D ilustrativo cruzando a tela.</span>");
      };});
    }).catch(erro);
  }
  function noticias(){
    out.textContent="Buscando notícias do Brasil e do mundo (GDELT)…";palco.hidden=true;
    var q=encodeURIComponent("(Brasil OR Brazil OR mundo) sourcelang:por");
    fetch("https://api.gdeltproject.org/api/v2/doc/doc?query="+q+"&mode=artlist&maxrecords=25&format=json&sort=datedesc")
    .then(function(r){if(!r.ok)throw new Error("GDELT HTTP "+r.status);return r.json();})
    .then(function(d){
      var a=d.articles||[];
      if(!a.length){out.textContent="Nenhuma notícia retornada agora.";return;}
      window.__olhoManchetes=a.map(function(x){return x.title+" ("+(x.domain||"fonte")+")";});
      out.innerHTML="<strong>Manchetes agora</strong> <span class='olho-fonte'>(GDELT, fonte em cada item)</span>"+
       a.map(function(x){return '<div style="margin:8px 0">📰 <a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+'</a><br><span class="olho-fonte">'+esc(x.domain||"")+" · "+esc(x.seendate||"")+"</span></div>";}).join("")+
       '<div><button id="olho-grok" type="button">🤖 Grok resume e vincula tudo</button></div><div id="olho-resumo"></div>'+
       "<div class='olho-fonte'>Redes sociais: o GDELT monitora mídia e redes públicas; abra cada fonte pra conferir. Nada aqui é inventado.</div>";
      panel.querySelector("#olho-grok").onclick=resumirGrok;
    }).catch(erro);
  }
  function resumirGrok(){
    var el=panel.querySelector("#olho-resumo");
    var chave="";try{chave=localStorage.getItem("radar-grok-api-key")||"";}catch(e){}
    if(!chave){el.innerHTML="Salve sua chave na área 🤖 IA Grok primeiro (fica só neste aparelho).";return;}
    el.textContent="Grok lendo as manchetes…";
    fetch("https://api.x.ai/v1/chat/completions",{method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+chave},
      body:JSON.stringify({model:"grok-3-mini",messages:[{role:"user",content:
        "Resuma em pt-BR simples e vincule os acontecimentos do Brasil e do mundo destas manchetes, citando a fonte de cada fato. Não invente nada fora da lista:\n"+
        (window.__olhoManchetes||[]).join("\n")}]})})
    .then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error((d.error&&d.error.message)||("HTTP "+r.status));return d;});})
    .then(function(d){el.textContent=((d.choices||[])[0]||{}).message?d.choices[0].message.content:"Sem resposta.";})
    .catch(function(e){el.innerHTML='<span style="color:#ff7b7b">Grok: '+esc(e.message||e)+"</span>";});
  }
  panel.querySelectorAll("[data-aba]").forEach(function(b){b.onclick=function(){
    ({avioes:avioes,navios:navios,noticias:noticias})[b.dataset.aba]();
  };});
})();
