(function(){
'use strict'
const by=id=>document.getElementById(id),panel=by('panel'),entry=by('remote')
const tv=/Smart[ -]?TV|Tizen|Web[O0]S|Titan[ -]?OS|NetTV|Philips|Android.*( TV|AFT|BRAVIA|Shield)|HbbTV|Viera|VIDAA|Hisense|Roku|GoogleTV|Chromecast|TV Safari|CE-HTML|AQUOS|BRAVIA|MiTV|TV Box|FireTV/i.test(navigator.userAgent)||location.search.includes('tv=1')||window.mxTelevision===true
let live=tv,locked=tv,returnTo=entry,editing=null
const key=e=>({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',13:'Enter',10009:'Back',461:'Back',4:'Back',23:'Enter',29443:'Back',415:'MediaPlay'})[e.keyCode]||({OK:'Enter',Select:'Enter',Accept:'Enter'}[e.key]||e.key)
const isBack=k=>['Escape','Back','GoBack','BrowserBack','Backspace','XF86Back'].includes(k)
const root=()=>by('tvOptions')||by('tvChoose')||by('mxmodal')||(document.body.classList.contains('opened')?panel:document)
function enable(){
 live=true;document.body.classList.add('remote')
 if(locked){document.body.classList.add('tvLocked');entry.textContent='Países • OK'}
 by('headline').querySelector('p').textContent='Setas para escolher • OK para abrir • Voltar para sair'
}
function visible(b){return b&&!b.disabled&&!b.closest('[inert],[hidden]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden'}
function nodes(box){return Array.from(box.querySelectorAll('button,select,summary,input:not([type=hidden]),a[href],iframe[title="Microtexa Rádio"],video[controls],audio[controls]')).filter(visible)}
function aim(b){
 if(!visible(b))return
 if(b.tagName==='IFRAME'){
 const doc=b.contentDocument,n=doc&&doc.getElementById('nick')
 if(n){b.scrollIntoView({block:'nearest'});aim(visible(n)?n:doc.getElementById('ptt'))}
 return
 }

 try{b.focus({preventScroll:true})}catch(e){b.focus()}
 if(b.closest('#content,#tvCountries,#mxmodal,#tvOptions,#rooms,#radio,main'))b.scrollIntoView({block:'nearest',inline:'nearest'})
}
function first(box){
 if(box===document)return visible(returnTo)?returnTo:entry
 if(box===panel)return by('tabs').querySelector('.on')||by('hub')?.querySelector('button')||by('backhub')||panel.querySelector('iframe[title="Microtexa Rádio"]')||by('close')
 if(box===by('mxmodal'))return by('applyLayers')
 return nodes(box)[0]
}
function recover(){
 if(!live||document.hidden)return
 const box=root(),active=document.activeElement
 if(box!==document&&(!box.contains(active)||active===document.body||!visible(active)))aim(first(box))
 else if(box===document&&(!visible(active)||active===document.body||panel.contains(active)))aim(first(box))
}
function dismiss(){by('tvChoose')?.remove();aim(first(root()))}
function choose(){
 if(by('tvChoose'))return
 const d=document.createElement('section');d.id='tvChoose';d.setAttribute('role','dialog');d.setAttribute('aria-label','Países');d.setAttribute('aria-modal','true')
 d.innerHTML='<div class="row"><h2>Escolha o país</h2><button id="tvExit">Voltar</button></div><p>Setas para navegar • OK para selecionar • Voltar para sair</p><div id="shortcuts"><button data-open="layers">Camadas</button><button data-open="monitor">Monitor</button><button data-open="worldradio">Rádio</button><button data-open="dossie">Dossiê</button></div><div id="tvCountries"></div>'
 document.body.append(d);by('tvExit').onclick=dismiss
 d.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{d.remove();activate(by(b.dataset.open))})
 const hot=['BR','PT','US','JP','AR','DE','IT','FR','ES','GB','CA','MX']
 const list=Array.from(by('pick').options).filter(o=>o.value).sort((a,b)=>(hot.includes(a.value)?hot.indexOf(a.value):99)-(hot.includes(b.value)?hot.indexOf(b.value):99))
 for(const o of list){
 const b=document.createElement('button');b.textContent=o.textContent;b.dataset.code=o.value
 b.onclick=()=>{d.remove();by('pick').value=o.value;by('pick').dispatchEvent(new Event('change'));returnTo=entry;aim(first(panel))}
 by('tvCountries').append(b)}
 aim(by('tvCountries').querySelector('[data-code="'+by('pick').value+'"]')||by('tvCountries').firstChild)
}
function options(sel){
 const box=document.createElement('section');box.id='tvOptions';box.setAttribute('role','dialog')
 box.innerHTML='<div class="row"><h2>Escolha uma opção</h2><button>Voltar</button></div><div id="choices"></div>'
 const close=()=>{box.remove();aim(sel);recover()}
 box.querySelector('button').onclick=close
 document.body.append(box)
 Array.from(sel.options).forEach((o,i)=>{if(o.disabled)return
 let b=document.createElement('button');b.textContent=o.textContent;b.dataset.index=i
 b.onclick=()=>{sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));close()}
 by('choices').append(b)})
 aim(by('choices').querySelector('[data-index="'+sel.selectedIndex+'"]')||by('choices').firstChild)
}
function layerGrid(){
 const frame=by('mxmap'),box=by('mxmodal')
 if(!box||!frame||!live||by('tvGrid'))return
 const doc=frame.contentDocument
 const inputs=Array.from(doc?.querySelectorAll('input[aria-label^="Camada "]')||[])
 if(!inputs.length){setTimeout(()=>{if(frame===by('mxmap'))layerGrid()},250);return}
 const list=document.createElement('section');list.id='tvGrid'
 list.innerHTML='<div class="row"><b id="howMany"></b><button id="allOn">Ligar todas</button><button id="allOff">Desligar todas</button></div><p>Use as setas e marque com OK. Suba até Aplicar ou pressione Voltar para revisar.</p><div id="tvChecks"></div>'
 frame.style.cssText='position:absolute;left:-200vw;top:0;width:980px;height:680px;pointer-events:none'
 frame.tabIndex=-1;box.append(list)
 const grid=by('tvChecks')
 function update(){
 let count=0
 Array.from(grid.children).forEach((b,i)=>{const on=inputs[i].checked;b.setAttribute('aria-pressed',String(on));b.firstChild.textContent=on?'✓':'';if(on)count++})
 by('howMany').textContent=count+' de '+inputs.length+' camadas'
 }
 inputs.forEach((inp,i)=>{
 let b=document.createElement('button');b.innerHTML='<span></span><b></b>'
 b.style.setProperty('--layer',inp.style.accentColor||inp.closest('label')?.querySelector('span')?.style.background||'#69f5d2')
 b.lastChild.textContent=inp.getAttribute('aria-label').replace(/^Camada /,'').replace(/^[^a-zA-ZÀ-ÿ0-9]+/u,'')
 b.onclick=()=>{inp.click();update();requestAnimationFrame(update)};grid.append(b)})
 function changeAll(on){
 const button=doc.querySelector('[aria-label="'+(on?'Ligar':'Desligar')+' todas as camadas do mapa"]')
 if(button)button.click();else inputs.forEach(x=>{if(x.checked!==on)x.click()})
 update();requestAnimationFrame(update)}
 by('allOn').onclick=()=>changeAll(true);by('allOff').onclick=()=>changeAll(false)
 update();aim(grid.firstChild)
}
function back(){
 if(editing){const input=editing;editing=null;input.blur();aim(input);return true}
 if(document.fullscreenElement){document.exitFullscreen();return true}
 if(by('tvOptions'))by('tvOptions').querySelector('button').click()
 else if(by('tvChoose'))dismiss()
 else if(by('mxmodal')){
 if(document.activeElement.closest('#tvGrid'))aim(by('applyLayers'))
 else{by('undoLayers').click();aim(by('layers'))}}
 else if(by('backhub')){by('backhub').click();aim(first(panel))}
 else if(root()===panel){by('close').click();aim(first(document))}
 else return false
 return true
}
window.mxTVBack=back
// Some TV browsers translate the Back key to history navigation.
function rememberScreen(){
 if(!locked||location.hostname==='appassets.androidplatform.net'||root()===document||history.state?.mxRemote)return
 try{history.pushState({mxRemote:true},'',location.href)}catch(e){}
}
window.addEventListener('popstate',()=>{if(locked&&root()!==document){back();rememberScreen()}})
new MutationObserver(rememberScreen).observe(document.body,{childList:true,attributes:true,attributeFilter:['class']})
function activate(b){
 if(b===entry||b===by('pick')){choose();return}
 if(b.tagName==='SELECT'){options(b);return}
 if(b.matches('video,audio')){if(b.paused)b.play().catch(()=>{});else b.pause();return}
 if(b.matches('input:not([type=checkbox])')){editing=b;b.focus();b.click();return}
 if(root()===document)returnTo=b
 const before=root()
 b.click()
 const after=root()
 if(after!==before)aim(first(after))
 if(after===by('mxmodal'))layerGrid()
 if(b===by('close')||!b.isConnected)recover()
 requestAnimationFrame(recover)
}
function move(f,k,box){
 let vert=k==='ArrowUp'||k==='ArrowDown',sign=k==='ArrowUp'||k==='ArrowLeft'?-1:1
 let group=f.closest('#tvChecks,#tvCountries,#shortcuts,#choices,#hub,#topics,#tabs')
 if(group&&group.id!=='tabs'){
 let set=nodes(group),i=set.indexOf(f),n=set.filter(b=>b.offsetTop===set[0]?.offsetTop).length||1
 if(group.id==='tvChecks'||group.id==='tvCountries'||group.id==='choices'||group.id==='shortcuts'){
 if(!vert){if(Math.floor(i/n)===Math.floor((i+sign)/n))aim(set[i+sign]);return}
 if(set[i+sign*n]){aim(set[i+sign*n]);return}
 if(sign>0&&group.id==='shortcuts'){aim(by('tvCountries').children[i]);return}
 if(sign<0&&group.id==='tvCountries'){aim(by('shortcuts').children[i]);return}
 if(sign<0&&group.id==='tvChecks'){aim(by('applyLayers'));return}
 if(sign>0){aim(set[set.length-1]);return}
 }}
 if(group?.id==='tabs'&&vert&&sign<0&&f.offsetTop===group.firstElementChild.offsetTop){aim(by('close'));return}
 if(by('tvGrid')&&box===by('mxmodal')&&k==='ArrowDown'&&['allOn','allOff'].includes(f.id)){aim(by('tvChecks').firstChild);return}
 const r=f.getBoundingClientRect();let best=null,dist=Infinity
 for(const b of nodes(box)){
 if(b===f)continue
 let z=b.getBoundingClientRect(),x=(z.left+z.right-r.left-r.right)/2,y=(z.top+z.bottom-r.top-r.bottom)/2
 const delta=sign*(vert?y:x),cross=Math.abs(vert?x:y)
 if(delta<4)continue
 if(!vert&&cross>Math.max(20,(z.height+r.height)*.46))continue
 if(vert&&Math.min(r.bottom,z.bottom)-Math.max(r.top,z.top)>10)continue
 const gap=vert?Math.max(0,z.left-r.right,r.left-z.right):0
 const score=delta+cross*.55+gap*2
 if(score<dist){dist=score;best=b}}
 if(best)aim(best)
 else if(box===panel&&vert)by('content').scrollBy(0,sign*160)
 else if(box===document&&vert)aim(k==='ArrowUp'?by('pick'):entry)
}
function handle(e){
 if(e.ctrlKey||e.altKey||e.metaKey)return
 const k=key(e),f=document.activeElement
 if(isBack(k)&&!(k==='Backspace'&&f.matches('input,textarea'))){if(back()){e.preventDefault();e.stopImmediatePropagation()}return}
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(k))return
 if(!live&&k==='Enter'&&f!==document.body)return
 if(f.matches('input,textarea')&&(editing===f||!live)&&['ArrowLeft','ArrowRight','Enter'].includes(k)){if(k==='Enter'&&editing===f){editing=null;f.blur();aim(f);e.preventDefault()}return}
 enable();editing=null
 e.preventDefault();e.stopImmediatePropagation()
 if(e.repeat&&k==='Enter')return
 const box=root()
 if(box===by('mxmodal')&&!by('tvGrid'))layerGrid()
 if(k==='Enter'&&f===document.body&&box===document){choose();return}
 if(!box.contains(f)||f===document.body||!visible(f)){aim(first(box));return}
 if(k==='Enter')activate(f);else move(f,k,box)
}
entry.onclick=()=>{locked=true;enable();choose()}
if(tv){enable();aim(entry)}
document.addEventListener('keydown',handle,true)
document.addEventListener('pointerdown',e=>{
 if(e.target===by('space')){if(locked)enable();return}
 if(!locked&&e.pointerType!=='mouse'){live=false;document.body.classList.remove('remote')}
},true)
document.addEventListener('pointerup',e=>{if(e.target===by('space')&&live)requestAnimationFrame(()=>{if(root()===panel)aim(first(panel));else recover()})},true)
new MutationObserver(()=>{if(live)requestAnimationFrame(recover)}).observe(panel,{childList:true,subtree:true})
document.addEventListener('load',e=>{
 const frame=e.target
 if(frame.id==='mxmap'){layerGrid();return}
 if(!frame.matches?.('iframe[title="Microtexa Rádio"]'))return
 const inner=frame.contentDocument;if(!inner)return
 const style=inner.createElement('style');style.textContent=':focus{outline:4px solid #ffca49!important;outline-offset:-4px!important}';inner.head.appendChild(style)
 inner.addEventListener('keydown',ev=>{
 const f=inner.activeElement,k=key(ev)
 const leave=()=>aim(by('tabs').querySelector('.on')||by('close'))
 if(isBack(k)&&!(k==='Backspace'&&f.matches('input'))){ev.preventDefault();leave();return}
 if(!k?.startsWith('Arrow')||f.matches('input')&&['ArrowLeft','ArrowRight'].includes(k))return
 ev.preventDefault();let first=nodes(inner)[0]
 if(k==='ArrowUp'&&first===f)leave();else move(f,k,inner)
 },true)
 if(live&&root()===panel&&by('tabs').childElementCount===0)aim(frame)
},true)
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})
})()
