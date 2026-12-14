const V="jornada-v8";
const CORE=["/","/manifest.webmanifest","/icon-192.png","/icon-512.png","/apple-touch-icon.png?v=2","/favicon.png?v=2","/fvs-trava.js","/midia/fundo/01.webp","/midia/logo.webp"];
// As 34 fotos ficam guardadas para uso sem internet. Se alguma falhar, o app instala mesmo assim.
const IMG=Array.from({length:34},(_,i)=>"/midia/"+String(i+1).padStart(2,"0")+".webp");
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>Promise.allSettled(IMG.map(u=>c.add(u))))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  const ok=u.origin===location.origin||u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com";
  if(!ok)return;
  if(r.headers.has("range")||u.pathname.endsWith(".mp4"))return; // vídeo vai direto à rede
  if(r.mode==="navigate"){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put("/",c));return res}).catch(()=>caches.match("/")));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
