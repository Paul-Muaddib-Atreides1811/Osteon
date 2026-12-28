// Only in the standalone web app: offline copy, plate pictures kept on the device, and sync through one JSON file
// in a private GitHub repository the owner chooses. How it works, and what it cannot protect: SYNC.md.
const Web = self.Web = (() => {
  const CFG='ortho-anatomy-cloud', SEEN='ortho-anatomy-seen', HELD='ortho-anatomy-conflicts', FILE='ortho-anatomy-sync.json', IMG='ortho-anatomy-img/', PICS='orthoanatomy-plates';
  const read=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))||d; }catch{ return d; } }, write=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} };
  const load=()=>({repo:'',token:'',last:0,up:[],del:[],...read(CFG,{})});
  let cfg=load(), held=read(HELD,{}), shown='', api=null, running=null, timer=0, changed=false, err='', stop=false, tries=0;
  const keep=()=>write(CFG,cfg), on=()=>!!(cfg.repo&&cfg.token), at=v=>v?.at||0;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const url=id=>new URL('_blob/'+encodeURIComponent(id),document.baseURI).href, pics=()=>caches.open(PICS);
  const b64=blob=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).split(',')[1]||''); r.onerror=()=>no(r.error); r.readAsDataURL(blob); });

  async function gh(path,o={}){ const c=cfg, r=await fetch('https://api.github.com/repos/'+c.repo+path,{method:o.method||'GET',cache:'no-store',body:o.body&&JSON.stringify(o.body),signal:AbortSignal.timeout?.(6e4),
    headers:{Authorization:'Bearer '+c.token,'X-GitHub-Api-Version':'2022-11-28',Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json'}}); if(c!==cfg) throw Error('stopped'); return r; }   // syncing was stopped or moved to another repository meanwhile
  // Only these messages reach the screen. The text of any other error could hold parts of a request. again: worth trying later without help.
  class Say extends Error{ constructor(text,again){ super(text); this.again=again; } }
  const fail=r=>{ if(r.status===429||r.status===403&&(r.headers.get('retry-after')||r.headers.get('x-ratelimit-remaining')==='0')) throw new Say('GitHub asks to wait. Osteon tries again by itself.',true);
    if([409,422].includes(r.status)) throw new Say('Another device is saving at the same time. Osteon tries again by itself.',true); if(r.status>=500) throw new Say('GitHub has a problem right now. Osteon tries again by itself.',true);
    throw new Say({401:'The token is wrong, was revoked or has expired. Put in a new one.',403:'The token cannot write to this repository. Give it Contents: Read and write.',404:'Repository not found, or the token cannot see it.'}[r.status]||'GitHub answered with error '+r.status+'.'); };
  async function mustBePrivate(){ const r=await gh(''); if(!r.ok) fail(r); if(!(await r.json()).private) throw new Say('That repository is public. Nothing was sent. Use a private one.'); }
  async function pull(){
    await mustBePrivate(); const r=await gh('/contents/'+FILE); if(r.status===404) return {sha:null,data:{}}; if(!r.ok) fail(r);
    // Read by its sha, so the content is that exact version even if another device saves in between.
    const {sha}=await r.json(), raw=await gh('/git/blobs/'+sha,{raw:true}); if(!raw.ok) fail(raw); let data; try{ data=JSON.parse(await raw.text()); }catch(e){ if(!(e instanceof SyntaxError)) throw e; }
    if(!data||typeof data!=='object'||Array.isArray(data)) throw new Say('The sync file on GitHub is damaged. Nothing was changed, here or there. Put back an earlier version from its history on GitHub.');
    return {sha,data};
  }

  // SEEN remembers which version of every record this device last had in common with GitHub: at, and sent for a save whose answer never came.
  // A record that is newer than that on both sides was changed twice. Texts and edits of yours then wait for your choice, everything else keeps the newest.
  const MINE=/^(note|entry|plate|set-mri)-/, bare=({at,...v})=>JSON.stringify(v);
  const seen=ats=>{ const s=read(SEEN,{}); s.at={...s.at}; s.sent={}; for(const k in ats) s.at[k]=Math.max(s.at[k]||0,ats[k]); write(SEEN,s); };
  // Joins two versions only when nothing written in either gets lost.
  function join(k,l,r){ const longer=(a,b)=>{ a=String(a??''); b=String(b??''); return a.includes(b)?a:b.includes(a)?b:null; }; if(l.gone||r.gone) return null;
    if(k.startsWith('note-')){ const text=longer(l.text,r.text); return text===null?null:{kind:'note',text}; }
    if(k.startsWith('set-mri-')){ const notes={...r.notes}; for(const [i,t] of Object.entries(l.notes||{})) if((notes[i]=longer(t,notes[i]))===null) return null; return {kind:'mri',done:[...new Set([...l.done||[],...r.done||[]])],notes}; }
    return null; }
  // out: what GitHub should hold. take: what this device should take in. clash: changed twice, GitHub's version.
  function weigh(here,there){ const s=read(SEEN,{}), out={...there}, take={}, clash={};
    for(const [k,r] of Object.entries(there)){ const l=here[k]; if(!api.good(k,r)) continue; if(!l){ take[k]=r; continue; } if(bare(l)===bare(r)){ if(r.at>at(l)) take[k]=r; continue; }
      // Up to 8.1 nothing was remembered: then whatever is older than the last sync counts as known.
      const was=s.sent?.[k]===r.at?r.at:s.at?s.at[k]||0:at(l)<=cfg.last?at(l):r.at<=cfg.last?r.at:0;
      if(MINE.test(k)&&at(l)>was&&r.at>was){ const j=join(k,l,r); if(j) take[k]={...j,at:Math.max(at(l),r.at)+1}; else clash[k]=r; } else if(r.at>at(l)) take[k]=r; }
    for(const [k,l] of Object.entries({...here,...take})) if(!clash[k]&&at(l)>at(out[k])) out[k]=l;
    return {out,take,clash}; }

  // Pictures of deleted plates wait in cfg.del until GitHub has removed them. One that a plate on GitHub still uses stays.
  async function sweep(live){ for(const id of cfg.del.filter(id=>!live.includes(id))){ const p='/contents/'+IMG+id+'.jpg'; let r=await gh(p); if(r.ok) r=await gh(p,{method:'DELETE',body:{message:'Plate picture deleted',sha:(await r.json()).sha}}); if(!r.ok&&r.status!==404) fail(r); cfg.del=cfg.del.filter(x=>x!==id); keep(); } }
  async function pictures(all){
    const live=Object.entries(all).filter(([k,v])=>k.startsWith('plate-')&&!v?.gone&&/^[\w-]+$/.test(v?.asset||'')).map(([,v])=>v.asset), c=await pics(); let got=0; await sweep(live);
    for(const id of live){
      const hit=await c.match(url(id));
      if(!hit){ const r=await gh('/contents/'+IMG+id+'.jpg',{raw:true}); if(r.ok){ await c.put(url(id),new Response(await r.blob(),{headers:{'content-type':'image/jpeg'}})); cfg.up.push(id); got++; } else if(r.status!==404) fail(r); }
      else if(!cfg.up.includes(id)){ const r=await gh('/contents/'+IMG+id+'.jpg',{method:'PUT',body:{message:'Plate picture',content:await b64(await hit.blob())}}); if(r.ok||r.status===422) cfg.up.push(id); else fail(r); }
    }
    return got;
  }
  async function once(){
    for(let i=0;;i++){
      const {sha,data}=await pull(), {out,take,clash}=weigh(api.all(),data); changed=false; if(!sha) cfg.up=[];   // a new or emptied repository needs every picture again
      api.merge(take); held=clash; write(HELD,held); seen(Object.fromEntries(Object.entries(data).filter(([k])=>!clash[k]).map(([k,v])=>[k,at(v)])));
      const send=Object.fromEntries(Object.entries(out).filter(([k,v])=>at(v)>at(data[k])).map(([k,v])=>[k,v.at])); if(!Object.keys(send).length) return out;
      write(SEEN,{...read(SEEN,{}),sent:send});
      const r=await gh('/contents/'+FILE,{method:'PUT',body:{message:'Anatomy sync',content:await b64(new Blob([JSON.stringify(out)])),...(sha&&{sha})}});
      if(r.ok){ seen(send); return out; } if((r.status!==409&&r.status!==422)||i>3) fail(r);
    }
  }
  // now: asked for by hand. After an error only you can solve, syncing waits for that.
  function sync(now){
    if(!on()||!api||stop&&!now) return Promise.resolve(); if(running) return running; clearTimeout(timer); const mine=cfg; api.status('Syncing');
    return running=(async()=>{ try{ const got=await pictures(await once()); cfg.last=Date.now(); err=''; stop=false; tries=0; if(got) document.querySelectorAll('img[src^="_blob/"]').forEach(i=>i.src=i.getAttribute('src')); }
      catch(e){ changed=true; const own=e instanceof Say; stop=own&&!e.again; err=own?e.message:navigator.onLine===false?'Offline. Changes will sync later.':'GitHub could not be reached. Osteon tries again by itself.'; }
      running=null; if(cfg!==mine) return; keep(); tell(); if(err&&!stop) timer=setTimeout(sync,Math.min(6e4*2**tries++,9e5)); else if(changed) touched(); })();
  }
  const when=t=>{ const d=new Date(t), time=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); return d.toDateString()===new Date().toDateString()?time:d.toLocaleDateString([],{day:'numeric',month:'short'})+', '+time; };
  const waiting=()=>{ const s=read(SEEN,{}).at||{}; return Object.entries(api?.all()||{}).filter(([k,v])=>!held[k]&&at(v)>(s[k]||0)).length; };
  const word=()=>{ if(!on()) return 'Saved on this device'; const n=waiting(), w=n?` ${n} ${n===1?'change waits':'changes wait'} to sync.`:''; return err?'Saved here. '+err+w:cfg.last?'Synced '+when(cfg.last)+(w&&'.'+w):'Saved on this device'; };
  function tell(){ api?.status(word()); const s=document.getElementById('cloudmsg'), c=document.getElementById('clashes'); if(s) s.textContent=word(); if(c){ const h=clashes(); if(shown!==h) c.innerHTML=shown=h; } if(stop){ const d=document.querySelector('#cloud details'); if(d) d.open=true; } }
  function touched(){ changed=true; if(on()&&!stop){ clearTimeout(timer); timer=setTimeout(sync,15000); } }

  // Changed on two devices: both versions side by side, showing only what differs.
  const SKIP=['kind','id','asset','at'], words=(o,n='')=>typeof o==='string'?[n?n+': '+o:o]:o&&typeof o==='object'?Object.entries(o).flatMap(([k,x])=>SKIP.includes(k)?[]:words(x,/^(\d+|entry|notes|text|t)$/.test(k)?n:k)):[];
  function clashes(){ const L=Object.keys(held); if(!L.length) return ''; const all=api?.all()||{}, side=(k,a,b,t,how,go)=>{ const no=new Set(words(b)), w=a.gone?['Deleted']:words(a).filter(x=>!no.has(x)); return `<div><strong>${t}</strong><small class="soft">${esc(when(a.at))}</small><p>${esc(w.join('\n')||(b.gone?'Kept':'Nothing that the other one lacks'))}</p><button data-cloud="settle" data-k="${esc(k)}" data-how="${how}">${go}</button></div>`; };
    return `<h3>Changed on two devices</h3><p class="soft small">Nothing is lost: this device keeps its version and GitHub the other one until you choose.</p>${L.map(k=>{ const l=all[k]||{gone:true,at:0}, r=held[k]; return `<article class="clash"><h4>${esc(api?.name(k,l.gone?r:l)||k)}</h4><div class="two">${side(k,l,r,'This device','here','Keep this one')}${side(k,r,l,'Other device','there','Use the other one')}</div>${k.startsWith('note-')&&!l.gone&&!r.gone?`<button data-cloud="settle" data-k="${esc(k)}" data-how="both">Keep both texts</button>`:''}</article>`; }).join('')}`; }
  async function settle(k,how){ const r=held[k], l=api.all()[k]; if(!r||!l) return; await api.copy('Before choosing a version');
    const v=how==='there'?r:how==='both'?{kind:'note',text:l.text+'\n\n'+r.text}:l; api.put(k,v,r.at); if(r.asset||l.asset) v.gone?await files.delete(r.asset||l.asset):files.again(v.asset);
    seen({[k]:r.at}); delete held[k]; write(HELD,held); tell(); sync(true); }

  const form=()=>`<form id="cloudform" autocomplete="off"><label>Private repository<input id="cloudrepo" placeholder="owner/name" autocapitalize="off" spellcheck="false" value="${esc(cfg.repo)}" required></label><label>GitHub token<input id="cloudtoken" type="password" placeholder="github_pat_" autocomplete="off" required></label><p id="cloudnote" role="alert"></p><div><button>${on()?'Save':'Connect'}</button></div></form>
    <ol class="soft small"><li>On GitHub, make a private repository that only Osteon uses. Do not use the one of OrthoLens.</li><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">new fine-grained token</a>. Choose an end date, then Only select repositories and that one repository.</li><li>Under Repository permissions set Contents to Read and write. Leave everything else off.</li></ol>
    <p class="soft small">The token is stored in this browser without protection. Someone who can use this unlocked device, or another app on the same web address such as OrthoLens, can read it. That is why it should open one repository only. If a device is lost, delete the token on GitHub.</p>`;
  const panel=()=>{ shown=clashes(); return `<section id="cloud"><h2>Sync between devices</h2>${on()?`<p>Using <strong>${esc(cfg.repo)}</strong>. <span id="cloudmsg" role="status">${esc(word())}</span></p><div id="clashes">${shown}</div>${/^github_pat_/.test(cfg.token)?'':'<p class="note-old">Your token is an old type that can open all your repositories. Replace it with a fine-grained one.</p>'}<div class="row"><button data-cloud="now">Sync now</button><button data-cloud="off">Stop syncing here</button></div><details${stop?' open':''}><summary>Change token or repository</summary>${form()}</details>`
    :`<p>Optional. Without it everything stays on this device. Your PDF books never sync.</p>${form()}`}</section>`; };
  const redraw=()=>{ const p=document.getElementById('cloud'); if(p) p.outerHTML=panel(); };
  document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-cloud]'); if(!b) return;
    if(b.dataset.cloud==='now') sync(true);
    else if(b.dataset.cloud==='settle') settle(b.dataset.k,b.dataset.how).catch(()=>{ document.getElementById('cloudmsg').textContent='There is no room for a safety copy, so nothing was changed.'; });
    else if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to stop'; }
    else { clearTimeout(timer); for(const k of [CFG,SEEN,HELD]) localStorage.removeItem(k); cfg=load(); held={}; err=''; stop=false; redraw(); tell(); } });
  document.addEventListener('submit',async e=>{ if(e.target.id!=='cloudform') return; e.preventDefault(); e.stopPropagation();
    const m=document.getElementById('cloudnote'), repo=document.getElementById('cloudrepo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$|\/+$/g,''), token=document.getElementById('cloudtoken').value.trim();
    if(!/^[\w.-]+\/[\w.-]+$/.test(repo)){ m.textContent='Write the repository as owner/name.'; return; }
    if(!/^github_pat_\w+$/.test(token)){ m.textContent='That is not a fine-grained token. It starts with github_pat_ and can be limited to one repository.'; return; }
    m.textContent='Connecting'; await running; clearTimeout(timer); const old=cfg, same=repo===old.repo;
    try{ cfg=same?{...old,token}:{repo,token,last:0,up:[],del:[]}; await mustBePrivate(); if(!same){ await api.copy('Before connecting to GitHub'); localStorage.removeItem(SEEN); held={}; write(HELD,held); } keep(); await sync(true); redraw(); tell(); }
    catch(x){ cfg=old; m.textContent=x instanceof Say?x.message:'GitHub could not be reached. Check your connection.'; }
  },true);
  // Another window connected, stopped or chose: follow it, or this one would write the old token back.
  addEventListener('storage',e=>{ if(e.key===CFG){ const n=load(); if(n.repo===cfg.repo&&n.token===cfg.token) Object.assign(cfg,n); else { cfg=n; err=''; stop=false; redraw(); } tell(); } if(e.key===HELD){ held=read(HELD,{}); tell(); } });

  // Offline copy. A new version downloads whole in the background. It takes over when Update is pressed, or the next time the app opens.
  let reg, clear, chosen=false; const sw=navigator.serviceWorker, update={state:'',changed(){},clear:new Promise(r=>clear=r),
    apply(){ chosen=true; if(reg?.waiting) reg.waiting.postMessage('take-over'); else location.reload(); },
    async check(){ if(!reg||['ready','loading'].includes(update.state)) return; say('checking');
      try{ await reg.update(); if(update.state==='checking') say(reg.waiting?'ready':reg.installing?'loading':'latest'); }catch{ say(navigator.onLine?'':'offline'); } } };
  // Reloads by itself only before the opening begins. Later the Update button is shown instead.
  // shortcut: Chrome sometimes keeps the old version for up to 40 s after 'take-over', so that moment can come late. Look again if Chrome fixes it.
  const say=s=>{ update.state=s; update.changed(); };
  // Another version took over, here or from another window. The very first one has nothing to replace.
  let had=!!sw?.controller; sw?.addEventListener('controllerchange',()=>{ if(!had) had=true; else if(chosen||!Opening.begun) location.reload(); else say('ready'); });
  if(sw) sw.register('sw.js').then(r=>{ reg=r; const follow=()=>{ const w=r.installing; if(!w||!sw.controller) return; say('loading'); w.addEventListener('statechange',()=>{ if(w.state==='installed') say('ready'); else if(w.state==='redundant'&&update.state==='loading') say('failed'); }); };
      r.addEventListener('updatefound',follow); follow(); if(sw.controller&&r.waiting){ r.waiting.postMessage('take-over'); setTimeout(()=>r.waiting&&say('ready'),1600); } else clear();
      let last=Date.now(); document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&Date.now()-last>6e4){ last=Date.now(); r.update().catch(()=>{}); } });
    }).catch(()=>clear()); else clear();
  const files={
    async upload(blob){ const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8); await files.put(id,blob); return {id}; },
    async put(id,blob){ await (await pics()).put(url(id),new Response(blob,{headers:{'content-type':'image/jpeg'}})); },
    async read(id){ const r=await (await pics()).match(url(id)); return r?b64(await r.blob()):''; },
    async delete(id){ await (await pics()).delete(url(id)); if(!on()||!cfg.up.includes(id)) return; cfg.up=cfg.up.filter(x=>x!==id); cfg.del.push(id); keep(); },
    again(id){ cfg.up=cfg.up.filter(x=>x!==id); keep(); }   // a plate that came back: its picture may be gone from GitHub
  };
  return { panel, touched, sync, update, files, held:()=>Object.keys(held).length,
    start(a){ api=a; tell(); navigator.storage?.persist?.().catch(()=>{});
      const soon=()=>Opening.quiet.then(()=>setTimeout(sync,1000)); soon();   // not while the opening moves: what arrives redraws the page
      document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(changed) sync(); } else soon(); });
      addEventListener('online',()=>sync()); } };
})();
