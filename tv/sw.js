const name='mx-web-180a',files=['./','./index.html','./remote.js','./remote.css','./manifest.webmanifest','./icon-192.png','./icon-512.png','./camadas.html']
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url);url.search=''
 if(!files.some(p=>new URL(p,self.registration.scope).href===url.href))return
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(name).then(c=>c.put(url.href,copy)).catch(()=>{})}return r}).catch(()=>caches.match(url.href)))
})
