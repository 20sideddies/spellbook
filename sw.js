/* Spellbook offline safety net: the app shell always opens, even when the network hiccups. */
const C="sb-shell-1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url); if(u.origin!==self.location.origin)return;
  if(r.mode==="navigate"){
    e.respondWith((async()=>{const c=await caches.open(C);
      try{const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),7000);
        const res=await fetch(r.url,{cache:"no-store",signal:ctl.signal,credentials:"same-origin"}); clearTimeout(t);
        if(res.ok){c.put("index",res.clone()); return res;}
        const hit=await c.match("index"); return hit||res;
      }catch(err){const hit=await c.match("index"); if(hit)return hit; throw err;}})());
    return;}
  if(/\/art\/[^/]+\.(jpg|png|webp)$/.test(u.pathname)){
    e.respondWith((async()=>{const c=await caches.open(C), hit=await c.match(r.url); if(hit)return hit;
      const res=await fetch(r); if(res.ok&&res.status===200)c.put(r.url,res.clone()).catch(()=>{}); return res;})());
  }
});
