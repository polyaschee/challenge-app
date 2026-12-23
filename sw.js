const base=self.registration.scope
const standalone=new URL(self.location.href).searchParams.has('static')
const cache='kyo-shell-2-'+base
const assets=['./','style.css','app.js','shop.js','manifest.webmanifest','icon.svg','icon.png',
 ...(standalone?['context.json','estimate.js','assessment.js']:['context'])].map(file=>new URL(file,base).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!assets.includes(e.request.url))return
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(cache)).put(e.request,r.clone());return r}).catch(()=>caches.match(e.request,{cacheName:cache})))
})
