// Only in the standalone web app: offline copy, plate pictures kept on the device, and sync through one JSON file
// in a private GitHub repository the owner chooses (the same way OrthoLens does it).
const Web = self.Web = (() => {
  const CFG='ortho-anatomy-cloud', FILE='ortho-anatomy-sync.json', IMG='ortho-anatomy-img/', PICS='orthoanatomy-plates';
  let cfg={repo:'',token:'',last:0,up:[],del:[]}, api=null, running=null, timer=0, changed=false, err='';
  try{ cfg={...cfg,...JSON.parse(localStorage.getItem(CFG)||'{}')}; }catch{}
  const keep=()=>{ try{ localStorage.setItem(CFG,JSON.stringify(cfg)); }catch{} }, on=()=>!!(cfg.repo&&cfg.token);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const url=id=>new URL('_blob/'+encodeURIComponent(id),document.baseURI).href, pics=()=>caches.open(PICS);
  const b64=blob=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).split(',')[1]||''); r.onerror=()=>no(r.error); r.readAsDataURL(blob); });

  const gh=(path,o={})=>fetch('https://api.github.com/repos/'+cfg.repo+path,{method:o.method||'GET',cache:'no-store',body:o.body&&JSON.stringify(o.body),
    headers:{Authorization:'Bearer '+cfg.token,'X-GitHub-Api-Version':'2022-11-28',Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json'}});
  const fail=r=>{ throw Error({401:'The token is wrong or has expired.',403:'The token cannot write to this repository. Give it Contents: Read and write.',404:'Repository not found, or the token cannot see it.'}[r.status]||'GitHub answered with error '+r.status+'.'); };
  async function mustBePrivate(){ const r=await gh(''); if(!r.ok) fail(r); if(!(await r.json()).private) throw Error('That repository is public. Use a private one.'); }
  async function pull(){
    const r=await gh('/contents/'+FILE); if(r.status===404){ await mustBePrivate(); return {sha:null,data:{}}; } if(!r.ok) fail(r);
    const {sha}=await r.json(), raw=await gh('/contents/'+FILE,{raw:true}); if(!raw.ok) fail(raw); return {sha,data:await raw.json()};
  }
  // Pictures of deleted plates wait in cfg.del until GitHub has removed them.
  async function sweep(){ for(const id of [...cfg.del]){ const p='/contents/'+IMG+id+'.jpg'; let r=await gh(p); if(r.ok) r=await gh(p,{method:'DELETE',body:{message:'Plate picture deleted',sha:(await r.json()).sha}}); if(!r.ok&&r.status!==404) fail(r); cfg.del=cfg.del.filter(x=>x!==id); keep(); } }
  async function pictures(all){
    await sweep();
    const live=Object.entries(all).filter(([k,v])=>k.startsWith('plate-')&&!v.gone&&/^[\w-]+$/.test(v.asset||'')).map(([,v])=>v.asset), c=await pics(); let got=0;
    for(const id of live){
      const hit=await c.match(url(id));
      if(!hit){ const r=await gh('/contents/'+IMG+id+'.jpg',{raw:true}); if(r.ok){ await c.put(url(id),new Response(await r.blob(),{headers:{'content-type':'image/jpeg'}})); cfg.up.push(id); got++; } }
      else if(!cfg.up.includes(id)){ const r=await gh('/contents/'+IMG+id+'.jpg',{method:'PUT',body:{message:'Plate picture',content:await b64(await hit.blob())}}); if(r.ok||r.status===422) cfg.up.push(id); else fail(r); }
    }
    return got;
  }
  async function once(){
    for(let i=0;;i++){
      const {sha,data}=await pull(); api.merge(data); changed=false;
      const all=api.all(); if(!Object.entries(all).some(([k,v])=>(v.at||0)>(data[k]?.at||0))) return all;
      const text=JSON.stringify(all), r=await gh('/contents/'+FILE,{method:'PUT',body:{message:'Anatomy sync',content:await b64(new Blob([text])),...(sha&&{sha})}});
      if(r.ok) return all; if((r.status!==409&&r.status!==422)||i>3) fail(r);
    }
  }
  function sync(){
    if(!on()||!api) return Promise.resolve(); if(running) return running; clearTimeout(timer); api.status('Syncing');
    return running=(async()=>{ try{ const got=await pictures(await once()); cfg.last=Date.now(); err=''; if(got) document.querySelectorAll('img[src^="_blob/"]').forEach(i=>i.src=i.getAttribute('src')); }
      catch(e){ err=navigator.onLine===false||e instanceof TypeError?'Offline. Changes will sync later.':e.message; }
      running=null; keep(); tell(); if(changed) touched(); })();
  }
  const word=()=>!on()?'Saved on this device':err?'Saved here. '+err:cfg.last?'Synced '+new Date(cfg.last).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'Saved on this device';
  function tell(){ api?.status(word()); const s=document.getElementById('cloudmsg'); if(s) s.textContent=word(); }
  function touched(){ changed=true; if(on()){ clearTimeout(timer); timer=setTimeout(sync,15000); } }
  const panel=()=>`<section id="cloud"><h2>Sync between devices</h2>${on()?`<p>Using <strong>${esc(cfg.repo)}</strong>. <span id="cloudmsg" role="status">${esc(word())}</span></p><div class="row" style="margin-top:12px"><button data-cloud="now">Sync now</button><button data-cloud="off">Stop syncing here</button></div>`
    :`<p>Use the same private GitHub repository and token as OrthoLens. This app writes its own files there and leaves OrthoLens's alone.</p><form id="cloudform" autocomplete="off" style="display:grid;gap:14px;margin-top:12px"><label>Private repository<input id="cloudrepo" placeholder="owner/name" autocapitalize="off" spellcheck="false" required></label><label>GitHub token<input id="cloudtoken" type="password" placeholder="github_pat_" autocomplete="off" required></label><p class="soft small">In OrthoLens: Settings, Cloud sync, Repository and token, then copy the token. It stays on this device. Your PDF books never sync.</p><p id="cloudmsg" role="alert"></p><div><button>Connect</button></div></form>`}</section>`;
  const redraw=()=>{ const p=document.getElementById('cloud'); if(p) p.outerHTML=panel(); };
  document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-cloud]'); if(!b) return;
    if(b.dataset.cloud==='now') sync();
    else if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to stop'; }
    else { clearTimeout(timer); cfg={repo:'',token:'',last:0,up:[],del:[]}; err=''; keep(); redraw(); tell(); } });
  document.addEventListener('submit',async e=>{ if(e.target.id!=='cloudform') return; e.preventDefault(); e.stopPropagation();
    const m=document.getElementById('cloudmsg'), repo=document.getElementById('cloudrepo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$|\/+$/g,''), token=document.getElementById('cloudtoken').value.trim();
    if(!/^[\w.-]+\/[\w.-]+$/.test(repo)){ m.textContent='Write the repository as owner/name.'; return; }
    m.textContent='Connecting'; cfg={repo,token,last:0,up:[],del:[]};
    try{ await mustBePrivate(); keep(); await sync(); redraw(); }
    catch(x){ cfg={repo:'',token:'',last:0,up:[],del:[]}; m.textContent=x instanceof TypeError?'GitHub could not be reached. Check your connection.':x.message; }
  },true);

  // Offline copy. A new version downloads whole in the background. It takes over when Update is pressed, or the next time the app opens.
  let reg; const sw=navigator.serviceWorker, update={state:'',changed(){},
    apply(){ if(!reg?.waiting) return location.reload(); let once; sw.addEventListener('controllerchange',()=>{ if(!once){ once=1; location.reload(); } }); reg.waiting.postMessage('take-over'); },
    async check(){ if(!reg||['ready','loading'].includes(update.state)) return; say('checking');
      try{ await reg.update(); if(update.state==='checking') say(reg.waiting?'ready':reg.installing?'loading':'latest'); }catch{ say(navigator.onLine?'':'offline'); } } };
  const say=s=>{ update.state=s; update.changed(); };
  if(sw) sw.register('sw.js').then(r=>{ reg=r; const follow=()=>{ const w=r.installing; if(!w||!sw.controller) return; say('loading'); w.addEventListener('statechange',()=>{ if(w.state==='installed') say('ready'); else if(w.state==='redundant') say(''); }); };
      r.addEventListener('updatefound',follow); follow(); if(sw.controller&&r.waiting) update.apply();
      let last=Date.now(); document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&Date.now()-last>6e4){ last=Date.now(); r.update().catch(()=>{}); } });
    }).catch(()=>{});
  return { panel, touched, sync, update,
    start(a){ api=a; tell(); navigator.storage?.persist?.().catch(()=>{}); setTimeout(sync,1000);
      document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(changed) sync(); } else setTimeout(sync,800); });
      addEventListener('online',()=>sync()); },
    files:{
      async upload(blob){ const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8); await (await pics()).put(url(id),new Response(blob,{headers:{'content-type':'image/jpeg'}})); return {id}; },
      async delete(id){ await (await pics()).delete(url(id)); if(!on()||!cfg.up.includes(id)) return; cfg.up=cfg.up.filter(x=>x!==id); cfg.del.push(id); keep(); }
    } };
})();
