/* Radar Global Microtexa — Walkie-Talkie (acréscimo, sem redesenhar)
   Push-to-talk pela INTERNET entre usuários do Radar (Firebase do André,
   nó radar-canais). NÃO é rádio RF, NÃO é canal privado e NÃO é emergência:
   qualquer pessoa no mesmo canal ouve. Segura o botão pra falar, solta pra ouvir. */
(function(){
"use strict";
var DB="https://radar-microtexa-default-rtdb.firebaseio.com";
var CANAIS=[["geral","📻 Canal Geral · 462.5625"],["brasil","🇧🇷 Brasil · 462.5875"],["itajai","🌊 Itajaí/SC · 462.6125"],["recife","🦀 Recife/PE · 462.6375"],["mundo","🌍 Mundo · 462.6625"],["estrada","🚗 Estrada · 462.6875"]];
var canal=localStorage.getItem("radar-walkie-canal")||"geral";
var nome=localStorage.getItem("radar-walkie-nome")||"";
var meuId=localStorage.getItem("radar-walkie-id")||("u"+Math.random().toString(36).slice(2,10));
try{localStorage.setItem("radar-walkie-id",meuId)}catch(e){}
var ultimoTs=Date.now(), ouvindo=false, timer=null, gravando=false, rec=null, chunks=[], stream=null, ac=null;

var css=document.createElement("style");
css.textContent=
"#radar-walkie-btn{position:fixed;left:14px;bottom:114px;z-index:99998;background:#0a1626;color:#22ff88;border:1px solid #22ff88;border-radius:999px;padding:10px 16px;font:700 14px system-ui;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.55)}"+
"#radar-walkie-panel{position:fixed;left:14px;bottom:164px;z-index:99999;width:min(340px,calc(100vw - 28px));max-height:min(84vh,780px);overflow:auto;background:#071120;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:14px;padding:14px;font:14px/1.5 system-ui;box-shadow:0 10px 40px rgba(0,0,0,.7);display:none}"+
"#radar-walkie-panel .radio{background:linear-gradient(160deg,#10233d,#0a1626);border:2px solid #1d3a5f;border-radius:22px;padding:14px;position:relative}"+
"#radar-walkie-panel .antena{width:10px;height:64px;background:#1d3a5f;border-radius:6px 6px 0 0;margin:-58px 0 6px 26px}"+
"#radar-walkie-panel .visor{background:#04140a;color:#22ff88;border:1px solid #22ff88;border-radius:10px;padding:8px 10px;font:700 15px monospace;text-align:center}"+
"#radar-walkie-panel .led{display:inline-block;width:11px;height:11px;border-radius:50%;background:#335;margin-right:6px;vertical-align:middle}"+
"#radar-walkie-panel .led.tx{background:#ff4444;box-shadow:0 0 10px #ff4444}"+
"#radar-walkie-panel .led.rx{background:#22ff88;box-shadow:0 0 10px #22ff88}"+
"#radar-walkie-panel .grade{height:74px;margin:12px 4px;border-radius:12px;background:repeating-linear-gradient(0deg,#1d3a5f 0 4px,#0a1626 4px 10px)}"+
"#radar-walkie-ptt{display:block;width:100%;padding:22px 10px;border-radius:18px;border:2px solid #22ff88;background:#10233d;color:#22ff88;font:800 18px system-ui;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}"+
"#radar-walkie-ptt.on{background:#5a1010;border-color:#ff4444;color:#fff}"+
"#radar-walkie-panel select,#radar-walkie-panel input{width:100%;box-sizing:border-box;background:#0a1626;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:8px;padding:9px;margin:6px 0}"+
"#radar-walkie-log{margin-top:10px;font-size:13px;max-height:150px;overflow:auto}"+
"#radar-walkie-panel .aviso{background:#2a1a05;border:1px solid #8a5a12;border-radius:8px;padding:9px;margin:10px 0;font-size:13px}";
document.head.appendChild(css);

var btn=document.createElement("button");
btn.id="radar-walkie-btn";btn.type="button";btn.textContent="📻 Walkie-Talkie";
btn.setAttribute("aria-label","Abrir walkie-talkie do Radar");
document.body.appendChild(btn);

var panel=document.createElement("section");
panel.id="radar-walkie-panel";
panel.innerHTML=
'<div class="radio"><div class="antena"></div>'+
'<div class="visor"><span class="led" id="rw-led"></span><span id="rw-visor">PRONTO</span></div>'+
'<div class="grade"></div>'+
'<label>Canal<select id="rw-canal">'+CANAIS.map(function(c){return '<option value="'+c[0]+'">'+c[1]+'</option>'}).join("")+'</select></label>'+
'<label>Seu nome de rádio<input id="rw-nome" maxlength="24" placeholder="Ex.: André de Itajaí"></label>'+
'<button id="rw-ptt" type="button">🎙️ SEGURA PRA FALAR</button>'+
'<div style="text-align:center;margin-top:6px">Segura o botão, fala e solta pra ouvir. Máx. 30s por vez.</div></div>'+
'<div class="aviso">📡 Rádio <strong>pela internet</strong> entre usuários do Radar — <strong>não é RF</strong>, não é privado (quem estiver no canal ouve) e <strong>não serve pra emergência</strong>. Emergência: 190/193.</div>'+
'<div id="radar-walkie-log"></div>';
document.body.appendChild(panel);

var $=function(id){return document.getElementById(id)};
var ptt=$("rw-ptt"),visor=$("rw-visor"),led=$("rw-led"),log=$("radar-walkie-log");
$("rw-canal").value=canal;$("rw-nome").value=nome;
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function anota(t){log.innerHTML="<div>"+esc(t)+"</div>"+log.innerHTML}
function estado(t,cls){visor.textContent=t;led.className="led"+(cls?" "+cls:"")}

/* sons de rádio: clique + bipe + chiado (WebAudio, sem arquivo) */
function audio(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();return ac}
function bipe(freq,dur){try{var a=audio(),o=a.createOscillator(),g=a.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.12,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur)}catch(e){}}
function chiado(dur){try{var a=audio(),b=a.createBuffer(1,a.sampleRate*dur,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.06;var s=a.createBufferSource();s.buffer=b;var f=a.createBiquadFilter();f.type="bandpass";f.frequency.value=1800;s.connect(f);f.connect(a.destination);s.start()}catch(e){}}
function cliqueTx(){bipe(1200,.07);chiado(.12)}
function cliqueRx(){chiado(.12);bipe(880,.09)}

btn.onclick=function(){
  var aberto=panel.style.display==="block";
  panel.style.display=aberto?"none":"block";
  if(!aberto){audio();estado("OUVINDO "+canal.toUpperCase(),"rx");comecarOuvir()}
  else pararOuvir();
};
$("rw-canal").onchange=function(){canal=this.value;try{localStorage.setItem("radar-walkie-canal",canal)}catch(e){}ultimoTs=Date.now();estado("OUVINDO "+canal.toUpperCase(),"rx");anota("📻 Canal: "+canal)};
$("rw-nome").onchange=function(){nome=this.value.trim();try{localStorage.setItem("radar-walkie-nome",nome)}catch(e){}};

function comecarOuvir(){if(ouvindo)return;ouvindo=true;ouvir();timer=setInterval(ouvir,4000)}
function pararOuvir(){ouvindo=false;if(timer)clearInterval(timer);timer=null;estado("PRONTO","")}
function ouvir(){
  if(!ouvindo||gravando)return;
  fetch(DB+"/radar-canais/walkie-"+canal+"/mensagens.json?orderBy=%22ts%22&startAt="+(ultimoTs+1)+"&limitToLast=5")
  .then(function(r){return r.json()}).then(function(d){
    if(!d)return;
    Object.keys(d).map(function(k){return d[k]}).sort(function(a,b){return a.ts-b.ts}).forEach(function(m){
      if(m.ts>ultimoTs)ultimoTs=m.ts;
      if(m.de===meuId||!m.audio)return;
      estado("RECEBENDO: "+(m.nome||"alguém"),"rx");cliqueRx();
      var au=new Audio(m.audio);au.play().catch(function(){});
      au.onended=function(){chiado(.1);estado("OUVINDO "+canal.toUpperCase(),"rx")};
      anota("🔊 "+(m.nome||"Alguém")+" falou no canal "+canal);
    });
  }).catch(function(){});
}

function comecarFalar(ev){
  ev.preventDefault();if(gravando)return;
  if(!navigator.mediaDevices||!window.MediaRecorder){anota("⚠️ Este navegador não grava áudio aqui.");return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
    stream=s;chunks=[];rec=new MediaRecorder(s);
    rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};
    rec.onstop=enviar;
    rec.start();gravando=true;cliqueTx();
    ptt.classList.add("on");ptt.textContent="🔴 FALANDO… SOLTA PRA ENVIAR";
    estado("TRANSMITINDO","tx");
    setTimeout(function(){if(gravando)pararFalar()},30000);
  }).catch(function(){anota("⚠️ Microfone bloqueado — libera o mic pro Radar falar.")});
}
function pararFalar(){if(!gravando)return;gravando=false;try{rec.stop()}catch(e){}
  if(stream)stream.getTracks().forEach(function(t){t.stop()});
  ptt.classList.remove("on");ptt.textContent="🎙️ SEGURA PRA FALAR";estado("ENVIANDO…","tx")}
function enviar(){
  var blob=new Blob(chunks,{type:(rec&&rec.mimeType)||"audio/webm"});
  if(blob.size<800){estado("OUVINDO "+canal.toUpperCase(),"rx");return}
  if(blob.size>900000){anota("⚠️ Áudio grande demais, fala mais curto.");estado("OUVINDO "+canal.toUpperCase(),"rx");return}
  var fr=new FileReader();
  fr.onload=function(){
    fetch(DB+"/radar-canais/walkie-"+canal+"/mensagens.json",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({de:meuId,nome:nome||"Sem nome",audio:fr.result,ts:Date.now(),tipo:"walkie"})})
    .then(function(r){if(!r.ok)throw 0;cliqueRx();estado("OUVINDO "+canal.toUpperCase(),"rx");anota("✅ Você falou no canal "+canal+" — câmbio!")})
    .catch(function(){estado("SEM SINAL","");anota("⚠️ Não enviou — confere a internet e tenta de novo.")});
  };
  fr.readAsDataURL(blob);
}
ptt.addEventListener("pointerdown",comecarFalar);
ptt.addEventListener("pointerup",pararFalar);
ptt.addEventListener("pointerleave",pararFalar);
ptt.addEventListener("pointercancel",pararFalar);
ptt.addEventListener("contextmenu",function(e){e.preventDefault()});
})();
