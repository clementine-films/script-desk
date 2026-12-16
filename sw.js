/* Script Desk offline copy.
   The page itself is fetched fresh whenever there's a connection (so updates arrive right away) and falls back to
   the saved copy offline. Everything else the app needs is kept on the device and refreshed in the background.
   Sign-in and account saving go straight to Firebase and are never touched here. */
const CACHE='scriptdesk-v30';
const SHELL=['./','index.html','cf-account.js','slug.js','fonts.js','pdf.min.js','pdf.worker.min.js','jspdf.umd.min.js',
  'vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js',
  'wm_closed_r11.png','wm_closed_r14.png','wm_open.png','wm_closed_bw_r11.png','wm_closed_bw_r14.png','wm_open_bw.png','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
function fresh(req){return caches.open(CACHE).then(c=>new Promise(res=>{let done=false;const fall=()=>c.match(req,{ignoreSearch:true}).then(m=>m&&!done&&(done=true,res(m)));
  const t=setTimeout(fall,4000);
  fetch(req).then(r=>{clearTimeout(t);if(r&&r.ok)c.put(req,r.clone());if(!done){done=true;res(r);}}).catch(()=>{clearTimeout(t);c.match(req,{ignoreSearch:true}).then(m=>{if(!done){done=true;res(m||Response.error());}});});}));}
function kept(req){return caches.open(CACHE).then(c=>c.match(req,{ignoreSearch:!FONTS.test(req.url)}).then(m=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r;}).catch(()=>m||Response.error());return m||net;}));}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){if(req.mode==='navigate'||/\.(html|png|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/'))e.respondWith(fresh(req));else e.respondWith(kept(req));}
  else if(FONTS.test(req.url))e.respondWith(kept(req));});
