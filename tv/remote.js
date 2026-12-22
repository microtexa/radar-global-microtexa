(function(){
const tvMode=/SmartTV|Smart-TV|Tizen|Web0S|WebOS|TitanOS|NetTV|Android.* TV|HbbTV|BRAVIA/i.test(navigator.userAgent)||location.search.includes('tv=1')
const by=id=>document.getElementById(id)
let remote=tvMode
const room=by('panel')
function aim(el){
 if(!el)return
 if(el.tagName==='IFRAME'){
 const inner=el.contentDocument
 if(!inner||!inner.body)return
 const first=inner.querySelector('#nick')||inner.querySelector('input[aria-label^="Camada "]')
 if(first){el.scrollIntoView({block:'nearest'});first.focus();return}
 }
 try{el.focus({preventScroll:true})}catch(e){el.focus()}
 if(el.closest('#content,#tvCountries,#mxmodal'))el.scrollIntoView({block:'nearest',inline:'nearest'})
}
function dismiss(){by('tvChoose')?.remove();aim(by('remote'))}
function choose(){
 if(by('tvChoose'))return
 const d=document.createElement('section');d.id='tvChoose';d.setAttribute('role','dialog');d.setAttribute('aria-label','Países');d.setAttribute('aria-modal','true')
 d.innerHTML='<div class="row"><h2>Escolha o país</h2><button id="tvExit">Voltar</button></div><p>Use as setas e OK. Voltar ou Esc fecha o painel.</p><div id="tvCountries"></div>'
 document.body.append(d);by('tvExit').onclick=dismiss
 const hot=['BR','PT','US','JP','AR','DE','IT','FR','ES','GB','CA','MX']
 const list=Array.from(by('pick').options).filter(o=>o.value).sort((a,b)=>(hot.includes(a.value)?hot.indexOf(a.value):99)-(hot.includes(b.value)?hot.indexOf(b.value):99))
 for(const o of list){const b=document.createElement('button');b.textContent=o.textContent;b.dataset.code=o.value
 b.onclick=()=>{d.remove();by('pick').value=o.value;by('pick').dispatchEvent(new Event('change'));aim(by('tabs').querySelector('.on'))}
 by('tvCountries').append(b)}
 aim(by('tvCountries').querySelector('[data-code="'+by('pick').value+'"]')||by('tvCountries').firstChild)
}
function enable(){remote=true;document.body.classList.add('remote')
 const msg=by('headline').querySelector('p')
 if(msg)msg.textContent='Setas para navegar • OK para abrir • Voltar para sair'
}
by('remote').onclick=()=>{enable();choose()}
if(tvMode){enable();aim(by('remote'))}
document.addEventListener('pointerdown',()=>{if(!tvMode){remote=false;document.body.classList.remove('remote')}},true)
function scope(){return by('tvChoose')||by('mxmodal')||(document.body.classList.contains('opened')?room:document)}
function nodes(root){return [...root.querySelectorAll('button,select,summary,input:not([type=hidden]),iframe#mxmap,iframe[title="Microtexa Rádio"],a[href],video[controls],audio[controls]')].filter(b=>!b.disabled&&!b.closest('[inert],[hidden]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden')}
function back(){
 if(by('tvChoose'))dismiss()
 else if(by('mxmodal')){by('undoLayers').click();aim(by('layers'))}
 else if(document.fullscreenElement){document.exitFullscreen()}
 else if(document.body.classList.contains('opened')){by('close').click();aim(by('remote'))}
 else return false
 return true
}
function navigate(e){
 const k=({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',13:'Enter',10009:'Back',461:'Back',4:'Back'})[e.keyCode]||e.key
 const f=document.activeElement
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(['Escape','GoBack','Back','BrowserBack','Backspace'].includes(k)&&!(k==='Backspace'&&f.matches('input,textarea'))){
 if(back()){e.preventDefault();e.stopImmediatePropagation()}return}
 if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Enter'].includes(k))return
 if(f.matches('input,textarea')&&['ArrowLeft','ArrowRight','Enter'].includes(k))return
 if(f.matches('select')&&f.id!=='pick'&&['ArrowLeft','ArrowRight','Enter'].includes(k))return
 if(f.matches('video,audio')&&['ArrowLeft','ArrowRight','Enter'].includes(k))return
 enable();const root=scope()
 e.preventDefault();e.stopImmediatePropagation()
 if(k==='Enter'&&f===document.body&&root===document){choose();return}
 if(f===document.body||!root.contains(f)){aim(root===document?by('remote'):nodes(root)[0]);return}
 if(k==='Enter'){
 if(f.id==='pick')choose()
 else {f.click();setTimeout(()=>{if(!remote)return;let root=scope(),cur=document.activeElement
 if(root===room&&(!root.contains(cur)||cur===document.body))aim(by('tabs').querySelector('.on')||by('backhub')||by('hub')?.querySelector('button')||by('close'))
 if(root===document&&cur===document.body)aim(by('remote'))
 if(root===by('mxmodal')&&!root.contains(cur))aim(by('applyLayers'))
 },60)}
 return}
 let items=nodes(root),r=f.getBoundingClientRect(),vert=k==='ArrowUp'||k==='ArrowDown',sign=k==='ArrowUp'||k==='ArrowLeft'?-1:1
 let best=null,dist=Infinity
 for(const b of items){
 if(b===f)continue
 let z=b.getBoundingClientRect(),x=(z.left+z.right-r.left-r.right)/2,y=(z.top+z.bottom-r.top-r.bottom)/2
 let delta=sign*(vert?y:x),cross=Math.abs(vert?x:y)
 if(delta<3)continue
 if(!vert&&cross>Math.max(20,(z.height+r.height)*.45))continue
 const gap=vert?Math.max(0,z.left-r.right,r.left-z.right):0
 const score=delta+cross*.55+gap*4
 if(score<dist){dist=score;best=b}}
 if(best)aim(best)
 else if(root===room&&vert)by('content').scrollBy(0,sign*160)
}
document.addEventListener('keydown',navigate,true)
document.addEventListener('load',e=>{
 let fr=e.target
 if(!fr.matches?.('iframe#mxmap,iframe[title="Microtexa Rádio"]'))return
 const inner=fr.contentDocument;if(!inner)return
 let style=inner.createElement('style');style.textContent=':focus{outline:4px solid #ffb629!important;outline-offset:-3px!important}label:focus-within{background:#215674!important}'
 inner.head.appendChild(style)
 inner.addEventListener('keydown',ev=>{
 const current=inner.activeElement,k=ev.key,layer=fr.id==='mxmap'
 const leave=()=>aim(layer?by('applyLayers'):by('tabs').querySelector('.on')||by('close'))
 if(['Escape','Back','BrowserBack','GoBack'].includes(k)||[461,10009].includes(ev.keyCode)){ev.preventDefault();leave();return}
 if(k==='Enter'&&current.type==='checkbox'){ev.preventDefault();current.click();return}
 if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(k))return
 if(!layer&&current.matches('input')&&['ArrowLeft','ArrowRight'].includes(k))return
 const options=layer?[...inner.querySelectorAll('input[aria-label^="Camada "]')]:nodes(inner),index=options.indexOf(current)
 if(layer&&['ArrowLeft','ArrowRight'].includes(k)){ev.preventDefault();leave();return}
 const next=index+(['ArrowUp','ArrowLeft'].includes(k)?-1:1)
 ev.preventDefault()
 if(!options[next])leave()
 else{options[next].focus();options[next].scrollIntoView({block:'nearest'})}
 },true)
},true)
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})
})()
