const NAME='ain-app-pilot-20261224-v14';
const ROOT=self.registration.scope;
const SHELL=['./','./index.html','./app.js','./app.css','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png','./news.json'];
self.addEventListener('install',event=>event.waitUntil(caches.open(NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ain-app-pilot-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const {request}=event; const url=new URL(request.url);
 if(request.method!=='GET'||!url.href.startsWith(ROOT))return;
 if(url.href===new URL('news.json',ROOT).href){event.respondWith((async()=>{const cache=await caches.open(NAME);try{const response=await fetch(request);if(!response.ok)throw new Error('Feed unavailable');await cache.put(request,response.clone());return response;}catch{const old=await cache.match(request);if(!old)return new Response('{}',{status:503});const headers=new Headers(old.headers);headers.set('X-Ain-Cached','yes');return new Response(old.body,{status:old.status,headers});}})());return;}
 if(request.mode==='navigate'){event.respondWith(fetch(request).catch(()=>caches.open(NAME).then(c=>c.match('./index.html'))));return;}
 if(SHELL.some(x=>new URL(x,ROOT).href===url.href)){event.respondWith(caches.open(NAME).then(async cache=>await cache.match(request)||fetch(request)));}
});
