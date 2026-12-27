// Opens from the copy saved on the device. Pictures already saved are copied, not downloaded again (build-web.py refuses a changed picture under an old name). A new version is saved as one complete set and used from the next open.
const CACHE='orthoanatomy-__VERSION__', PICS='orthoanatomy-plates', SCANS='osteon-mri', FILES=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{ const need=[]; for(const f of FILES){ const old=f.startsWith('images/')&&await caches.match(f); old?await c.put(f,old):need.push(new Request(f,{cache:'reload'})); } return c.addAll(need); }).then(()=>self.registration.active?null:self.skipWaiting())));
self.addEventListener('message',e=>{ if(e.data==='take-over') self.skipWaiting(); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('orthoanatomy-')&&n!==CACHE&&n!==PICS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(u.pathname.includes('/_blob/')) return e.respondWith(caches.open(PICS).then(c=>c.match(u.href)).then(r=>r||new Response('',{status:404})));
  // MRI slices are not part of the app's own copy: each one seen is kept, a whole study when asked (js/mri.js).
  if(u.pathname.includes('/mri/')) return e.respondWith(caches.open(SCANS).then(async c=>{ const hit=await c.match(u.href); if(hit) return hit; const r=await fetch(e.request); if(r.ok) c.put(u.href,r.clone()).catch(()=>{}); return r; }));
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request))); });
