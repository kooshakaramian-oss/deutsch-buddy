/* Deutsch Buddy – Offline-Cache. Skripte/Daten laden erst aus dem Netz, daher ist die Zahl nur noch für neue Dateien nötig. */
const CACHE='deutsch-buddy-v161';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./wortschatz-syn.js','./wortschatz-satz.js','./wortformen.js','./grammar-a1.js','./grammar-a2.js','./grammar-b1.js','./grammar-b2.js','./grammar-more-a.js','./grammar-more-b.js','./grammar-more-c.js','./grammar-more-d.js','./grammar-fa.js','./beispiele-x.js','./korrekturen-57.js','./korrekturen-58.js','./synonyme-58.js','./synonyme-60.js','./synonyme-61.js','./wortschatz-62.js','./wortschatz-glossar.js','./wortschatz-gegenstaende.js','./beispiele-challenge.js','./beispiele-besser.js','./beispiele-fix.js','./icon-sets.js','./i18n-fa.js','./font-vazirmatn.woff2','./font-notosans-ar.woff2','./font-naskh-ar.woff2','./font-inter.woff2','./font-inter-500.woff2','./font-lora.woff2','./font-lora-500.woff2','./font-nunito.woff2','./font-nunito-500.woff2','./font-atkinson-hyperlegible.woff2','./grammar-tricks.js','./grammar-puzzle.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // Seite: erst Netz (damit Updates ankommen), ohne Netz aus dem Cache
  if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html'))){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
  // Schriften: Cache zuerst
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res}).catch(()=>m)));return}
  // Schrift-Dateien (ändern sich nie): Cache zuerst
  if(u.origin===location.origin&&/\.woff2?$/.test(u.pathname)){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
  // Skripte & Daten: erst Netz (max. 4 s), sonst Cache – so kommen Updates ohne Versionszahl an
  if(u.origin===location.origin){e.respondWith(new Promise(res=>{let done=false;const fb=()=>caches.match(r).then(m=>m||fetch(r));
    const t=setTimeout(()=>{if(!done){done=true;fb().then(res,()=>res(Response.error()))}},4000);
    fetch(r).then(n=>{if(done){return}done=true;clearTimeout(t);if(n&&n.ok){const cp=n.clone();caches.open(CACHE).then(c=>c.put(r,cp))}res(n)}).catch(()=>{if(done)return;done=true;clearTimeout(t);fb().then(res,()=>res(Response.error()))})}))}
});
