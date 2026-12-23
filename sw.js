/* PuttClub Gym service worker (https only) — v3.5 offline-first.
   Shell: stale-while-revalidate (instant offline start + background update).
   Static images/fonts/icons: cache-first. The 18MB 3D player is stored by app.js in
   IndexedDB («offline package»); the SW only caches the small site shell + static assets. */
const V='pcgym-shell-0ceff0debf';
const STATIC_CACHE='pcgym-static-0ceff0debf';
const CORE=['./','index.html','manifest.webmanifest','icons/favicon-64.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','fonts/vazirmatn-arabic-wght-normal.woff2','fonts/vazirmatn-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>fetch(u,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==STATIC_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function putQuiet(cache,req,res){try{if(res&&res.ok)await cache.put(req,res.clone());}catch(e){}}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  let u;try{u=new URL(req.url);}catch(err){return;}
  if(u.origin!==location.origin)return; /* Supabase/auth/RPC always network */
  const path=u.pathname;
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      const cache=await caches.open(V);
      const cached=await cache.match('index.html',{ignoreSearch:true});
      const net=fetch(req,{cache:'no-store'}).then(r=>{putQuiet(cache,'index.html',r);return r;}).catch(()=>null);
      if(cached){e.waitUntil(net);return cached;}
      const r=await net;return r||Response.error();
    })());
    return;
  }
  if(path.endsWith('/version.json')||path==='version.json'){
    e.respondWith((async()=>{
      const cache=await caches.open(STATIC_CACHE);
      try{const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),3000);
        const r=await fetch(req,{cache:'no-store',signal:ctl.signal});clearTimeout(to);
        putQuiet(cache,req,r);return r;}
      catch(err){const c=await cache.match(req);return c||Response.error();}
    })());
    return;
  }
  const isStatic=/\/(assets|fonts|icons)\//.test(path)||path.endsWith('.webmanifest');
  if(isStatic){
    e.respondWith((async()=>{
      const cache=await caches.open(STATIC_CACHE);
      const hit=await cache.match(req);
      if(hit)return hit;
      const r=await fetch(req);putQuiet(cache,req,r);return r;
    })());
    return;
  }
  /* play/bench-press.html and everything else: network only (player lives in IndexedDB) */
});
