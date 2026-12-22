const cache='kyo-shell-1',assets=['/','/style.css','/app.js','/shop.js','/context','/manifest.webmanifest','/icon.svg','/icon.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET'||!assets.includes(u.pathname))return
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(cache)).put(e.request,r.clone());return r}).catch(()=>caches.match(e.request)))
})
