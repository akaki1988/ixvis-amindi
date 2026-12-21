// ინახავს აპს და უკვე ნანახ რუკის ფილებს, რომ ტყეში ინტერნეტის გარეშეც იმუშაოს
const APP='ixvi-app-v2',TILES='ixvi-tiles',MAXT=6000;
const SHELL=['./','./index.html','./manifest.json','./icon.png','./leaflet.css','./leaflet.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==APP&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(){const c=await caches.open(TILES),ks=await c.keys();if(ks.length>MAXT)for(const k of ks.slice(0,ks.length-MAXT))await c.delete(k)}
let n=0;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.includes('open-meteo'))return;
  if(u.hostname==='server.arcgisonline.com'){
    e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(r);if(hit)return hit;
      try{const res=await fetch(r);if(res.ok||res.type==='opaque'){c.put(r,res.clone());if(++n%200===0)trim()}return res}catch(x){return new Response('',{status:504})}}));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(APP).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(APP).then(c=>c.put(r,cp));return res})));
});
