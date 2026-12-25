// Offline-first store. Everything is a small dated record: localStorage always, plus the
// owner's private artifact database when the page runs on claude.ai. Newest record wins;
// deletions are kept as {gone:true} so another device cannot bring them back.
const Store = (() => {
  const KEY='ortho-anatomy-v1', mem=new Map(), dirty=new Set();
  let assets=null, col=null, busy=false, ready=false, status='Saved in this browser only', listener=()=>{};
  try { for (const [k,v] of Object.entries(JSON.parse(localStorage.getItem(KEY)||'{}'))) mem.set(k,v); } catch {}
  let localOk=true;
  const local=()=>{ try { localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(mem))); localOk=true; } catch { localOk=false; if(!col) status='This browser is not saving. Copy a backup.'; } };
  async function flush(){
    if(!col||!ready||busy) return; busy=true;
    while(dirty.size){
      const id=dirty.values().next().value, v=mem.get(id); dirty.delete(id);
      try { await col.doc(id).set(v); status='Synced to your Claude account'; }
      catch { dirty.add(id); status=localOk?'Saved here, waiting to sync':'Not saved yet, retrying'; setTimeout(flush,15000); break; }
    }
    busy=false; listener('status');
  }
  const OK=/^(srs|entry|note|chk|set|plate|quiz)-[a-z0-9-]+$/;
  // Newest record wins. Used by backups and by the web app's sync.
  function merge(o){ let n=0; for(const [k,v] of Object.entries(o)) if(OK.test(k)&&v&&typeof v==='object'&&(v.at||0)>(mem.get(k)?.at||0)){ mem.set(k,v); n++; if(!self.Web) dirty.add(k); } if(n) local(); return n; }
  async function connect(){
    if(self.Web){ assets=Web.files; Web.start({all:()=>Object.fromEntries(mem),merge:o=>{ const n=merge(o); if(n) listener('data'); return n; },status:t=>{ status=localOk?t:'This browser is not saving. Copy a backup.'; listener('status'); }}); listener('assets'); return; }
    if(!self.claude?.use) return;
    try {
      claude.use('assets').then(a=>{ assets=a; listener('assets'); }).catch(()=>{});
      const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
      const uid=user&&await user.id(); if(!db||!uid) return;
      col=db.collection('data/users/'+uid);
      col.onSnapshot(s=>{
        let changed=false; const seen=new Map();
        s.docs.forEach(d=>{ const r=d.data(); seen.set(d.id,r.at||0);
          if((r.at||0)>(mem.get(d.id)?.at||0)){ mem.set(d.id,JSON.parse(JSON.stringify(r))); changed=true; } });
        if(!s.metadata?.fromCache){
          if(!ready) for(const [id,v] of mem) if((v.at||0)>(seen.get(id)??-1)) dirty.add(id);
          ready=true; if(!dirty.size) status='Synced to your Claude account';
        }
        if(changed){ local(); listener('data'); } else listener('status');
        flush();
      },()=>{ status=localOk?'Saved in this browser only':'Not saving. Copy a backup.'; listener('status'); });
    } catch {}
  }
  const get=id=>{ const v=mem.get(id); return v&&!v.gone?v:null; };
  const put=(id,v)=>{ mem.set(id,{...v,at:Math.max(Date.now(),(mem.get(id)?.at||0)+1)}); local(); if(self.Web) return Web.touched(); dirty.add(id); flush(); };
  return { connect,get,put,
    files:()=>assets,
    drop:id=>{ if(mem.has(id)) put(id,{gone:true}); },
    all:kind=>[...mem].filter(([,v])=>v.kind===kind&&!v.gone).map(([id,v])=>({key:id,...v})),
    dump:()=>JSON.stringify(Object.fromEntries(mem)),
    load(text){ const o=JSON.parse(text); if(!o||typeof o!=='object'||Array.isArray(o)) throw Error('shape'); const n=merge(o); self.Web?Web.touched():flush(); return n; },
    status:()=>status, onChange:f=>listener=f };
})();
