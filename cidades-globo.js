/* Radar Global Microtexa — Cidades no globo (acréscimo, sem redesenhar)
   Capitais + cidades famosas marcadas; ao aproximar, mapa de ruas
   OpenStreetMap (tiles públicos, atribuição no mapa). Sem chave, sem dado inventado:
   coordenadas são das cidades; ruas vêm do OpenStreetMap ao vivo. */
(function(){
"use strict";
// [nome, país, lat, lon, capital?]
var C=[
["Brasília","Brasil",-15.7939,-47.8828,1],["São Paulo","Brasil",-23.5505,-46.6333,0],
["Rio de Janeiro","Brasil",-22.9068,-43.1729,0],["Itajaí","Brasil",-26.9078,-48.6619,0],
["Recife","Brasil",-8.0476,-34.877,0],["Salvador","Brasil",-12.9714,-38.5014,0],
["Manaus","Brasil",-3.119,-60.0217,0],["Fortaleza","Brasil",-3.7319,-38.5267,0],
["Buenos Aires","Argentina",-34.6037,-58.3816,1],["Santiago","Chile",-33.4489,-70.6693,1],
["Lima","Peru",-12.0464,-77.0428,1],["Bogotá","Colômbia",4.7109,-74.0721,1],
["Cidade do México","México",19.4326,-99.1332,1],["Washington","EUA",38.9072,-77.0369,1],
["Nova York","EUA",40.7128,-74.006,0],["Los Angeles","EUA",34.0522,-118.2437,0],
["Miami","EUA",25.7617,-80.1918,0],["Toronto","Canadá",43.6532,-79.3832,0],
["Ottawa","Canadá",45.4215,-75.6972,1],["Lisboa","Portugal",38.7223,-9.1393,1],
["Porto","Portugal",41.1579,-8.6291,0],["Madri","Espanha",40.4168,-3.7038,1],
["Barcelona","Espanha",41.3874,2.1686,0],["Paris","França",48.8566,2.3522,1],
["Londres","Reino Unido",51.5074,-0.1278,1],["Berlim","Alemanha",52.52,13.405,1],
["Roma","Itália",41.9028,12.4964,1],["Amsterdã","Holanda",52.3676,4.9041,1],
["Bruxelas","Bélgica",50.8503,4.3517,1],["Viena","Áustria",48.2082,16.3738,1],
["Praga","Tchéquia",50.0755,14.4378,1],["Varsóvia","Polônia",52.2297,21.0122,1],
["Kiev","Ucrânia",50.4501,30.5234,1],["Moscou","Rússia",55.7558,37.6173,1],
["Istambul","Turquia",41.0082,28.9784,0],["Ancara","Turquia",39.9334,32.8597,1],
["Atenas","Grécia",37.9838,23.7275,1],["Estocolmo","Suécia",59.3293,18.0686,1],
["Oslo","Noruega",59.9139,10.7522,1],["Copenhague","Dinamarca",55.6761,12.5683,1],
["Helsinque","Finlândia",60.1699,24.9384,1],["Dublin","Irlanda",53.3498,-6.2603,1],
["Reykjavík","Islândia",64.1466,-21.9426,1],["Cairo","Egito",30.0444,31.2357,1],
["Lagos","Nigéria",6.5244,3.3792,0],["Nairóbi","Quênia",-1.2921,36.8219,1],
["Joanesburgo","África do Sul",-26.2041,28.0473,0],["Pretória","África do Sul",-25.7479,28.2293,1],
["Luanda","Angola",-8.839,13.2894,1],["Maputo","Moçambique",-25.9155,32.5729,1],
["Casablanca","Marrocos",33.5731,-7.5898,0],["Rabat","Marrocos",34.0209,-6.8416,1],
["Dubai","Emirados Árabes",25.2048,55.2708,0],["Abu Dhabi","Emirados Árabes",24.4539,54.3773,1],
["Riad","Arábia Saudita",24.7136,46.6753,1],["Doha","Catar",25.2854,51.531,1],
["Jerusalém","Israel",31.7683,35.2137,1],["Teerã","Irã",35.6892,51.389,1],
["Bagdá","Iraque",33.3152,44.3661,1],["Nova Délhi","Índia",28.6139,77.209,1],
["Mumbai","Índia",19.076,72.8777,0],["Karachi","Paquistão",24.8608,67.0011,0],
["Islamabad","Paquistão",33.7294,73.0931,1],["Daca","Bangladesh",23.8103,90.4125,1],
["Bangkok","Tailândia",13.7563,100.5018,1],["Hanói","Vietnã",21.0278,105.8342,1],
["Jacarta","Indonésia",-6.2088,106.8456,1],["Manila","Filipinas",14.5995,120.9842,1],
["Kuala Lumpur","Malásia",3.139,101.6869,1],["Singapura","Singapura",1.3521,103.8198,1],
["Hong Kong","China",22.3193,114.1694,0],["Pequim","China",39.9042,116.4074,1],
["Xangai","China",31.2304,121.4737,0],["Seul","Coreia do Sul",37.5665,126.978,1],
["Tóquio","Japão",35.6762,139.6503,1],["Osaka","Japão",34.6937,135.5023,0],
["Sydney","Austrália",-33.8688,151.2093,0],["Canberra","Austrália",-35.2809,149.13,1],
["Melbourne","Austrália",-37.8136,144.9631,0],["Wellington","Nova Zelândia",-41.2865,174.7762,1],
["Auckland","Nova Zelândia",-36.8485,174.7633,0],["Havana","Cuba",23.1136,-82.3666,1],
["Assunção","Paraguai",-25.2637,-57.5759,1],["Montevidéu","Uruguai",-34.9011,-56.1645,1],
["La Paz","Bolívia",-16.4897,-68.1193,1],["Quito","Equador",-0.1807,-78.4678,1],
["Caracas","Venezuela",10.4806,-66.9036,1],["Panamá","Panamá",8.9824,-79.5199,1]];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var css=document.createElement("style");
css.textContent=
"#radar-cidades-btn{position:fixed;left:14px;bottom:64px;z-index:99998;background:#0a1626;color:#22ff88;border:1px solid #22ff88;border-radius:999px;padding:10px 16px;font:700 14px system-ui;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.55)}"+
"#radar-cidades-panel{position:fixed;left:14px;bottom:114px;z-index:99999;width:min(520px,calc(100vw - 28px));max-height:min(82vh,760px);overflow:auto;background:#071120;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:14px;padding:14px;font:14px/1.5 system-ui;box-shadow:0 10px 40px rgba(0,0,0,.7);display:none}"+
"#radar-cidades-panel h2{margin:0 0 4px;font-size:18px;color:#22ff88}"+
"#radar-cidades-panel input{width:100%;box-sizing:border-box;background:#0a1626;color:#e8f4ff;border:1px solid #1d3a5f;border-radius:8px;padding:9px;margin:6px 0}"+
"#radar-cidades-lista{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}"+
"#radar-cidades-lista button{background:#10233d;color:#e8f4ff;border:1px solid #2b5a8f;border-radius:999px;padding:6px 10px;cursor:pointer;font-weight:600}"+
"#radar-cidades-lista button.cap{border-color:#22ff88;color:#22ff88}"+
"#radar-cidades-mapa{width:100%;height:340px;border:1px solid #1d3a5f;border-radius:10px;background:#0a1626}"+
"#radar-cidades-panel .zoom button{background:#10233d;color:#e8f4ff;border:1px solid #2b5a8f;border-radius:8px;padding:8px 12px;margin:6px 6px 0 0;cursor:pointer;font-weight:700}";
document.head.appendChild(css);
var btn=document.createElement("button");btn.id="radar-cidades-btn";btn.type="button";
btn.textContent="🏙️ Cidades e ruas";btn.setAttribute("aria-label","Capitais, cidades famosas e ruas");
document.body.appendChild(btn);
var panel=document.createElement("section");panel.id="radar-cidades-panel";
panel.innerHTML="<h2>🏙️ Capitais e cidades famosas</h2>"+
"<div>⭐ = capital. Toque numa cidade pra aproximar: quanto mais perto, mais aparecem as <strong>cidades e as ruas</strong> (mapa OpenStreetMap).</div>"+
'<input id="radar-cidades-busca" type="search" placeholder="Buscar cidade ou país…">',
panel.innerHTML+='<div id="radar-cidades-lista"></div><div id="radar-cidades-info"></div>'+
'<iframe id="radar-cidades-mapa" title="Mapa de ruas OpenStreetMap" loading="lazy"></iframe>'+
'<div class="zoom"><button id="rc-mais" type="button">🔍 Aproximar (ruas)</button>'+
'<button id="rc-menos" type="button">🌍 Afastar (país)</button></div>'+
'<div style="opacity:.8;margin-top:6px">Ruas © contribuidores do OpenStreetMap.</div>';
document.body.appendChild(panel);
var atual=C[3], span=0.6; // Itajaí, perto
function mapa(){
  var la=atual[2],lo=atual[3];
  var bbox=[lo-span,la-span*0.62,lo+span,la+span*0.62].join(",");
  document.getElementById("radar-cidades-mapa").src=
   "https://www.openstreetmap.org/export/embed.html?bbox="+bbox+"&layer=mapnik&marker="+la+","+lo;
  document.getElementById("radar-cidades-info").innerHTML=
   "<strong>"+(atual[4]?"⭐ ":"")+esc(atual[0])+"</strong> — "+esc(atual[1])+
   (span<=0.05?" · nível ruas 🏘️":span<=0.6?" · nível cidade 🏙️":" · nível país/continente 🌍");
}
function lista(filtro){
  var el=document.getElementById("radar-cidades-lista");el.innerHTML="";
  C.filter(function(c){return !filtro||(c[0]+" "+c[1]).toLowerCase().indexOf(filtro)>=0;})
   .forEach(function(c){
     var b=document.createElement("button");b.type="button";
     if(c[4])b.className="cap";
     b.textContent=(c[4]?"⭐ ":"")+c[0];
     b.title=c[0]+", "+c[1];
     b.onclick=function(){atual=c;span=0.25;mapa();};
     el.appendChild(b);
   });
}
lista("");
document.getElementById("radar-cidades-busca").oninput=function(){lista(this.value.trim().toLowerCase());};
document.getElementById("rc-mais").onclick=function(){span=Math.max(0.008,span/3);mapa();};
document.getElementById("rc-menos").onclick=function(){span=Math.min(40,span*3);mapa();};
btn.onclick=function(){
  var aberto=panel.style.display==="block";
  panel.style.display=aberto?"none":"block";
  if(!aberto)mapa();
};
})();
