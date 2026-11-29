// The app's offline copy. Rules: network first, never wait more than 3-4 seconds, never save a bad response,
// and ?reset on any page address wipes this saved copy and loads straight from the network.
const C='people-v3',SHELL=['./','index.html','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const saved=req=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('index.html',{ignoreSearch:true}):undefined)).catch(()=>undefined);
const good=r=>r&&r.ok&&r.type==='basic'&&!r.redirected;
async function wipe(){try{for(const k of await caches.keys())await caches.delete(k)}catch(x){}try{await self.registration.unregister()}catch(x){}}
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==location.origin)return;
  if(req.mode==='navigate'&&u.searchParams.has('reset')){e.respondWith(wipe().then(()=>fetch(req,{cache:'reload'})));return}
  e.respondWith(new Promise(resolve=>{let done=false;const finish=r=>{if(!done&&r){done=true;resolve(r)}};
    const net=fetch(req).then(r=>{if(good(r)){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp)).catch(()=>{})}finish(r);return r});
    const timer=setTimeout(()=>saved(req).then(finish),req.mode==='navigate'?3000:4000);
    net.catch(()=>saved(req).then(r=>finish(r||Response.error()))).finally(()=>clearTimeout(timer))}))});
