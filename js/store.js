// Offline-first store. Everything is a small dated record in localStorage; js/web.js syncs them. Newest record wins;
// deletions are kept as {gone:true} so another device cannot bring them back.
const Store = (() => {
  const KEY='ortho-anatomy-v1', mem=new Map(); let status='', saved=true, listener=()=>{};
  const newer=(k,v)=>(v?.at||0)>(mem.get(k)?.at||0);
  // Takes in what another window of the app has saved since, so that saving here does not wipe it.
  const disk=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch{ return {}; } };
  const absorb=()=>{ let n=0; for(const [k,v] of Object.entries(disk())) if(!mem.has(k)||newer(k,v)){ mem.set(k,v); n++; } return n; };
  absorb();
  // Two windows can save in the same instant and miss each other: whoever then finds something of its own missing saves again.
  addEventListener('storage',e=>{ if(e.key!==KEY) return; const n=absorb(), d=disk(); if([...mem].some(([k,v])=>(v.at||0)>(d[k]?.at||0))) local(); if(n) listener('data'); });
  const local=()=>{ absorb(); let ok=true; try{ localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(mem))); }catch{ ok=false; } if(ok!==saved){ saved=ok; listener('status'); } };
  const OK=/^(srs|entry|note|chk|set|plate|quiz)-[a-z0-9-]+$/;
  // Used by backups and by sync.
  function merge(o){ let n=0; for(const [k,v] of Object.entries(o)) if(OK.test(k)&&v&&typeof v==='object'&&newer(k,v)){ mem.set(k,v); n++; } if(n) local(); return n; }
  const connect=()=>Web.start({all:()=>Object.fromEntries(mem),merge:o=>{ const n=merge(o); if(n) listener('data'); return n; },status:t=>{ status=t; listener('status'); }});
  const get=id=>{ const v=mem.get(id); return v&&!v.gone?v:null; };
  const put=(id,v)=>{ mem.set(id,{...v,at:Math.max(Date.now(),(mem.get(id)?.at||0)+1)}); local(); Web.touched(); };
  return { connect,get,put,files:Web.files,
    drop:id=>{ if(mem.has(id)) put(id,{gone:true}); },
    all:kind=>[...mem].filter(([,v])=>v.kind===kind&&!v.gone).map(([id,v])=>({key:id,...v})),
    dump:()=>JSON.stringify(Object.fromEntries(mem)),
    load(text){ const o=JSON.parse(text); if(!o||typeof o!=='object'||Array.isArray(o)) throw Error('shape'); const n=merge(o); Web.touched(); return n; },
    saved:()=>saved, status:()=>saved?status:'This browser is not saving. Copy a backup.', onChange:f=>listener=f };
})();
