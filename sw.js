/* Spellbook offline safety net: the app shell always opens, even when the network hiccups. Every cache step is optional: if storage misbehaves, requests just go to the network. */
const C="sb-shell-1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
async function cacheGet(key){try{const c=await caches.open(C); return (await c.match(key))||null;}catch(e){return null;}}
async function cachePut(key,res){try{const c=await caches.open(C); await c.put(key,res);}catch(e){}}
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url); if(u.origin!==self.location.origin)return;
  if(r.mode==="navigate"){
    e.respondWith((async()=>{
      try{const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),7000);
        const res=await fetch(r.url,{cache:"no-store",signal:ctl.signal,credentials:"same-origin"}); clearTimeout(t);
        if(res.ok){cachePut("index",res.clone()); return res;}
        return (await cacheGet("index"))||res;
      }catch(err){const hit=await cacheGet("index"); if(hit)return hit; return fetch(r);}})());
    return;}
  if(/\/art\/[^/]+\.(jpg|png|webp)$/.test(u.pathname)){
    e.respondWith((async()=>{const hit=await cacheGet(r.url); if(hit)return hit;
      let res; try{res=await fetch(r);}catch(err){res=await fetch(r.url,{cache:"reload"});} /* one retry on a dropped connection */
      if(res&&res.ok&&res.status===200)cachePut(r.url,res.clone()); return res;})());
  }
});
