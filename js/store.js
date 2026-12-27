// Offline-first store. Everything is a small dated record in localStorage; js/web.js syncs them. Newest record wins;
// deletions are kept as {gone:true} so another device cannot bring them back. Backups and copies: see SYNC.md.
const Store = (() => {
  const KEY='ortho-anatomy-v1', COPIES='osteon-copies', KEEP=10, mem=new Map(); let status='', saved=true, damaged=localStorage.getItem(KEY+'-damaged')!==null, listener=()=>{};
  const newer=(k,v)=>(v?.at||0)>(mem.get(k)?.at||0);
  // Takes in what another window of the app has saved since, so that saving here does not wipe it. Data that cannot be read is set aside, never overwritten.
  const disk=()=>{ const t=localStorage.getItem(KEY); try{ const o=JSON.parse(t||'{}'); if(o&&typeof o==='object'&&!Array.isArray(o)) return o; }catch{} damaged=true; try{ localStorage.removeItem(KEY); localStorage.setItem(KEY+'-damaged',t); }catch{ try{ localStorage.setItem(KEY,t); }catch{} } return {}; };
  const absorb=()=>{ let n=0; for(const [k,v] of Object.entries(disk())) if(!mem.has(k)||newer(k,v)){ mem.set(k,v); n++; } return n; };
  absorb();
  // Two windows can save in the same instant and miss each other: whoever then finds something of its own missing saves again.
  addEventListener('storage',e=>{ if(e.key!==KEY) return; const n=absorb(), d=disk(); if([...mem].some(([k,v])=>(v.at||0)>(d[k]?.at||0))) local(); if(n) listener('data'); });
  const local=()=>{ absorb(); let ok=true; try{ localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(mem))); }catch{ ok=false; } if(ok!==saved){ saved=ok; listener('status'); } };
  // What a backup or another device may bring in: a known kind of record, dated before the year 2096, with the parts the app reads.
  const OK=/^(srs|entry|note|chk|set|plate|quiz)-[a-z0-9-]+$/, HAS={note:v=>typeof v.text==='string',quiz:v=>Array.isArray(v.items),plate:v=>typeof v.asset==='string',entry:(v,k)=>v.entry?.id===k.slice(6)};
  const good=(k,v)=>OK.test(k)&&!!v&&typeof v==='object'&&v.at>0&&v.at<4e12&&(v.gone===true||(HAS[k.split('-')[0]]?.(v,k)??true));
  function merge(o){ let n=0; for(const [k,v] of Object.entries(o)) if(good(k,v)&&newer(k,v)){ mem.set(k,v); n++; } if(n) local(); return n; }
  const get=id=>{ const v=mem.get(id); return v&&!v.gone?v:null; };
  // over: a date the new version must be later than.
  const stamp=(id,v,over=0)=>mem.set(id,{...v,at:Math.max(Date.now(),(mem.get(id)?.at||0)+1,over+1)});
  const put=(id,v,over)=>{ stamp(id,v,over); local(); Web.touched(); };
  const bare=({at,...v})=>JSON.stringify(v), records=()=>Object.fromEntries(mem), dump=()=>JSON.stringify(records());
  const connect=name=>{ Web.start({name,good,copy,all:records,put:(k,v,over)=>{ put(k,v,over); listener('data'); },merge:o=>{ const n=merge(o); if(n) listener('data'); return n; },status:t=>{ status=t; listener('status'); }});
    daily(); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) daily(); }); };

  // Copies of all records on this device, without pictures: one a day, and one before anything is replaced.
  async function copy(why){ const c=await caches.open(COPIES); await c.put(new URL(`_copy/${Date.now()}?${encodeURIComponent(why)}`,document.baseURI).href,new Response(dump())); for(const r of (await c.keys()).slice(0,-KEEP)) await c.delete(r); }
  const copies=async()=>(await (await caches.open(COPIES)).keys()).map(r=>{ const u=new URL(r.url); return {url:r.url,at:+u.pathname.split('/').pop(),why:decodeURIComponent(u.search.slice(1))}; }).reverse();
  const daily=async()=>{ try{ if(mem.size&&!damaged&&!((await copies())[0]?.at>Date.now()-864e5)) await copy('Daily copy'); }catch{} };

  const sum=async o=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(o))))].map(b=>b.toString(16).padStart(2,'0')).join('');
  async function file(){ const r=records(), p={}; for(const v of mem.values()) if(v.asset&&!v.gone){ const b=await Web.files.read(v.asset); if(b) p[v.asset]=b; } return JSON.stringify({app:'osteon',format:1,made:new Date().toISOString(),sum:await sum([r,p]),records:r,pictures:p}); }
  // Reads a backup without changing anything. Takes a backup file, and the plain text that versions up to 8.1 copied.
  async function check(text){ let o; try{ o=JSON.parse(text); }catch{ throw Error('That is not a whole backup from Osteon. Part of it may be missing.'); }
    if(!o||typeof o!=='object'||Array.isArray(o)) throw Error('That is not a backup from Osteon.'); const f=o.app==='osteon'; if(f&&o.format!==1) throw Error('A newer Osteon made this backup. Update first, then try again.');
    if(f&&await sum([o.records,o.pictures])!==o.sum) throw Error('This backup is damaged or was edited. Nothing was changed.');
    const b={records:{},pictures:f?o.pictures||{}:{},made:f?Date.parse(o.made)||0:0,n:0,bad:0,same:0,missing:0,older:0,newer:0,nopic:0};
    for(const [k,v] of Object.entries((f?o.records:o)||{})){ if(!good(k,v)){ b.bad++; continue; } b.records[k]=v; if(v.gone) continue; b.n++; const l=get(k); b[!l?'missing':bare(l)===bare(v)?'same':v.at>l.at?'newer':'older']++; if(v.asset&&!b.pictures[v.asset]&&!await Web.files.read(v.asset)) b.nopic++; }
    if(!b.n) throw Error('There is nothing from Osteon in it.'); return b; }
  // how: 'newest' adds what is missing and newer. 'back' returns every item in it to that version. 'exact' also removes what was added since.
  async function restore(b,how){ await copy('Before restoring'); let n=0;
    for(const [id,p] of Object.entries(b.pictures)) if(/^[\w-]+$/.test(id)&&typeof p==='string'&&p.startsWith('/9j/')) if(!await Web.files.read(id)) await Web.files.put(id,new Blob([Uint8Array.from(atob(p),c=>c.charCodeAt(0))]));
    if(how==='newest') n=merge(b.records); else { for(const [k,v] of Object.entries(b.records)) if((!v.gone||how==='exact'&&get(k))&&(!mem.has(k)||bare(mem.get(k))!==bare(v))){ stamp(k,v); n++; } if(how==='exact') for(const [k,v] of [...mem]) if(!b.records[k]&&!v.gone){ stamp(k,{gone:true}); n++; } if(n) local(); }
    for(const v of Object.values(b.records)) if(v.asset&&!v.gone) Web.files.again(v.asset); damaged=false; localStorage.removeItem(KEY+'-damaged'); Web.touched(); listener('data'); return n; }
  return { connect,get,put,copies,file,check,restore,files:Web.files,
    drop:id=>{ if(mem.has(id)) put(id,{gone:true}); },
    all:kind=>[...mem].filter(([,v])=>v.kind===kind&&!v.gone).map(([id,v])=>({key:id,...v})), dump,
    saved:()=>saved, status:()=>saved?status:'This browser is not saving. Save a backup file.',
    alarm:()=>!saved?['Not saving: this device has no room left.','Save a backup']:damaged?['The saved data on this device was damaged.','Go back to a copy']:Web.held()?[Web.held()===1?'One item was changed on two devices.':Web.held()+' items were changed on two devices.','Choose']:null, onChange:f=>listener=f };
})();
