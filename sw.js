/* Script Desk offline copy.
   App code (the page, cf-account.js, slug.js, spot.js, syn.js) always comes from the network first and falls back to the saved copy only
   when offline, so an update can never run with old account code or an old heading reader. Every file is matched by its full
   address, version tag included (cf-account.js?v=9 is a different file from cf-account.js?v=6). The large libraries, pictures
   and fonts are kept on the device and refreshed in the background. Sign-in and account saving go straight to Firebase. */
const CACHE='scriptdesk-v71';
const SHELL=['./','index.html','cf-account.js?v=9','slug.js?v=5','spot-words.js?v=1','spot.js?v=1','syn.js?v=1','fonts.js','pdf.min.js','pdf.worker.min.js','jspdf.umd.min.js',
  'vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js',
  'wm_closed_r11.png','wm_closed_r14.png','wm_open.png','wm_closed_bw_r11.png','wm_closed_bw_r14.png','wm_open_bw.png','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
// Script Desk, Shot Plot and The Grove share one address, so they share this storage: each clears only its own old copies
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('scriptdesk-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const APP=/(\/|\.html|\/cf-account\.js|\/slug\.js|\/spot\.js|\/spot-words\.js|\/syn\.js|\/sw\.js|\.webmanifest)$/;
// network first; the saved copy of this exact address only when the network can't answer
// (the page is kept once, under its plain address: a link to a scene or a shared script opens the same page)
function fresh(req){const at=req.mode==='navigate'?req.url.split(/[?#]/)[0]:req;return caches.open(CACHE).then(c=>fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok)c.put(at,r.clone());return r;}).catch(()=>c.match(at).then(m=>m||(req.mode==='navigate'?c.match('./').then(x=>x||c.match('index.html')):null)).then(m=>m||Response.error())));}
// the saved copy of this exact address first, refreshed in the background
function kept(req){return caches.open(CACHE).then(c=>c.match(req).then(m=>{const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r;}).catch(()=>m||Response.error());return m||net;}));}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){if(req.mode==='navigate'||APP.test(u.pathname))e.respondWith(fresh(req));else e.respondWith(kept(req));}
  else if(FONTS.test(req.url))e.respondWith(kept(req));});
