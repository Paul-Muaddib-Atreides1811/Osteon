// Opens from the copy saved on the device. A file whose content did not change is copied from the old version, not downloaded again: FILES holds the start of every file's SHA-256. A new version is saved as one complete set and used from the next open.
const CACHE='orthoanatomy-__VERSION__', PICS='orthoanatomy-plates', SCANS='osteon-mri', FILES=__FILES__, POLICY=__POLICY__;
const same=async(r,h)=>!!r&&[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('').startsWith(h);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{ const need=[]; for(const [f,h] of Object.entries(FILES)){ if(await same(await c.match(f),h)) continue; const old=await caches.match(f); await same(old,h)?await c.put(f,old):need.push([f,h]); }
  // A download is checked too: for a few minutes after a release the server may still hand out a file of the version before. A wrong or missing file stops the update, the saved version stays in use, and the next try goes on from what arrived.
  return Promise.all(need.map(async([f,h])=>{ const r=await fetch(f,{cache:'reload'}); if(!r.ok||!await same(r,h)) throw Error(f); await c.put(f,r); })); }).then(()=>self.registration.active?null:self.skipWaiting())));
self.addEventListener('message',e=>{ if(e.data==='take-over') self.skipWaiting(); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('orthoanatomy-')&&n!==CACHE&&n!==PICS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(u.pathname.includes('/_blob/')) return e.respondWith(caches.open(PICS).then(c=>c.match(u.href)).then(r=>r||new Response('',{status:404})));
  // MRI slices are not part of the app's own copy: each one seen is kept, a whole study when asked (js/mri.js).
  if(u.pathname.includes('/mri/')) return e.respondWith(caches.open(SCANS).then(async c=>{ const hit=await c.match(u.href); if(hit) return hit; const r=await fetch(e.request); if(r.ok) c.put(u.href,r.clone()).catch(()=>{}); return r; }));
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)).then(r=>e.request.mode==='navigate'?new Response(r.body,{status:r.status,headers:{'content-type':r.headers.get('content-type')||'text/html','content-security-policy':POLICY}}):r)); });
