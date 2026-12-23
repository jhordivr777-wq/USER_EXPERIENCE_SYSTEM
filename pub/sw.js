const CACHE='system-xp-user-v8';
const ASSETS=['./','./index.html','./tailwind.css','./css/styles.css','./js/clock.js','./js/app.js','./js/streak.js','./js/goals.js','./js/seasons.js','./js/charts.js','./js/system.js','./js/penalty.js','./js/public.js','./js/music.js','./js/themes.js','./js/help.js','./js/main.js','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'})))))});
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  // El audio y la hoja de Google NO pasan por el service worker (así la música y los efectos siempre suenan)
  if(r.method!=='GET'||r.headers.has('range')||r.destination==='audio'||r.destination==='video'||/\.(mp3|wav|ogg)$/i.test(u.pathname)||u.hostname.endsWith('google.com')||u.hostname.endsWith('googleusercontent.com'))return;
  // Todo sale de la caché de ESTA versión, para no mezclar archivos viejos y nuevos
  const key=r.mode==='navigate'?'./index.html':r;
  e.respondWith(caches.open(CACHE).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.status===200||res.type==='opaque')c.put(r,res.clone());return res}))))});
