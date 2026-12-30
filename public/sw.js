// Keeps the last page for use without a signal. The network always wins when it answers in time.
const store='musculos-v1',page=new URL('./',self.registration.scope).href;
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(caches.open(store).then(c=>c.add(new Request(page,{cache:'reload'}))))});
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url),here=url.origin+url.pathname;
 if(ev.request.method!=='GET'||here!==page&&here!==page+'index.html')return;
 ev.respondWith((async()=>{
  const cache=await caches.open(store),old=await cache.match(page);
  const fresh=fetch(page,{cache:'no-cache'}).then(async r=>{if(r.ok)await cache.put(page,r.clone());return r});
  ev.waitUntil(fresh.catch(()=>{}));
  if(!old)return fresh;
  const late=new Promise(ok=>setTimeout(ok,4000,old));
  return Promise.race([fresh.then(r=>r.ok?r:old,()=>old),late])
 })())
});
