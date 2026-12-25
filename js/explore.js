// The 3D explorer screen: search, layers, peel, structure sheet, operative walk-through and 3D questions.
// app.js passes in what it shares: entries, cards, formatting and navigation.
const Explore = app => {
  const {$,esc,E,RN}=app, V=Viewer, S=V.st;
  const LAYERS=[['skin','Skin'],['fascia','Fascia'],['muscle','Muscle'],['vessel','Vessels'],['nerve','Nerves'],['joint','Ligaments'],['bone','Bone'],['print','Attachments']];
  const KIND={bone:'Bone',joint:'Ligament or cartilage',muscle:'Muscle',fascia:'Fascia or bursa',vessel:'Vessel',nerve:'Nerve',skin:'Surface region',print:'Attachment'};
  const x={core:null,peel:100,sel:null,entry:'',walk:null,find:'',closed:false,tall:false,group:null,tree:false,tab:'parts',open:new Set(),bad:new Set(),msg:'',region:'',stack:[]};
  const depths=MODELS.filter(m=>m.l==='muscle').map(m=>m.d).sort((a,b)=>a-b);
  const narrow=()=>innerWidth<760, icon=(p,s=18)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${p}</svg>`;
  const I={list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',fit:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect x="9" y="9" width="6" height="6" rx="1"/>',close:'<path d="M18 6 6 18M6 6l12 12"/>',back:'<path d="m15 18-6-6 6-6"/>',next:'<path d="m9 18 6-6-6-6"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',tag:'<path d="M12 3H4v8l9 9 8-8zM8 8h.01"/>',down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m18 15-6-6-6 6"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>',view:'<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',eye:'<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>',off:'<path d="M4 4l16 16M9.500 5.800A10 10 0 0 1 12 5.500C18.500 5.500 22 12 22 12a17 17 0 0 1-3 3.800M6 7.700A16.500 16.500 0 0 0 2 12s3.500 6.500 10 6.500a10 10 0 0 0 4-.800"/>',
    alone:'<circle cx="12" cy="12" r="4"/><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>',ghost:'<circle cx="9" cy="12" r="6"/><path d="M12.500 6.200a6 6 0 1 1 0 11.600" stroke-dasharray="2.500 3"/>',pin:'<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.200"/>',aim:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',branch:'<path d="M12 3v7M12 10c0 4-6 4-6 9M12 10c0 4 6 4 6 9M12 10v10"/>',bone:'<path d="M8 8.500 15.500 16M8 8.500A2.500 2.500 0 1 0 4.500 5 2.500 2.500 0 1 0 5 9.500M15.500 16a2.500 2.500 0 1 0 3.500 3 2.500 2.500 0 1 0 0-4.500"/>'};

  // A muscle's footprints: names differ slightly between the muscle and its attachment marks.
  const core=n=>n.toLowerCase().replace(/ (muscle|muscles)$/,'').replace(/ muscle(s)? of /,' of ').replace(/ (part|head)s? of /,' of ').trim();
  const GROUP=[[/quadriceps/i,/^(Rectus femoris|Vastus)/],[/triceps surae/i,/^(Soleus|Calcaneal|.*gastroc)/],[/^triceps brachii/i,/triceps brachii/],[/^biceps brachii/i,/biceps brachii/],[/^biceps femoris/i,/biceps femoris/],[/^deltoid/i,/deltoid/],[/^pectoralis major/i,/pectoralis major/],[/^iliopsoas/i,/^(Iliacus|Psoas major)/],[/^erector/i,/^(Iliocost|Longiss|Spinalis)/],[/^common flexor/i,/^(Flexor carpi radialis|Palmaris longus|Humeral head of flexor carpi|Superficial head of pron|Humero-ulnar)/],[/^common extensor/i,/^(Extensor carpi radialis brevis|Extensor digitorum$|Extensor digiti|Humeral head of extensor)/],[/^flexor digitorum superficialis/i,/flexor digitorum superficialis/],[/^flexor carpi ulnaris/i,/flexor carpi ulnaris/],[/^extensor carpi ulnaris/i,/extensor carpi ulnaris/],[/^pronator teres/i,/pronator teres/],[/^adductor pollicis/i,/adductor pollicis/],[/^patellar/i,/^(Rectus femoris|Vastus)/],[/^latissimus/i,/^Latissimus/]];
  const prints=ms=>MODELS.filter(p=>p.l==='print'&&ms.some(m=>m.l==='muscle'&&(core(p.n)===core(m.n)||GROUP.some(([a,b])=>a.test(p.n)&&b.test(m.n)))));
  const muscleOf=p=>MODELS.filter(m=>m.l==='muscle'&&prints([m]).includes(p));

  const clear=()=>({plain:false,only:null,extra:null,ghost:null,risk:null,hot:new Set(),sel:null,oneSide:false,quiz:false,find:false,pins:null,aside:''});
  function peelState(v){   // 0 skin ... 100 bone
    const on={skin:v<5,fascia:v<14,muscle:v<82,vessel:v<90,nerve:v<90,joint:v<97,bone:true,print:S.on.print}, q=(v-14)/68; return {on,peel:v<5?0:v<14?.001:v<82?depths[Math.min(depths.length-1,Math.max(0,q*depths.length|0))]+.0001:99}; }
  const base=()=>{ x.scene=false; return set({...clear(),...peelState(x.peel)}); };
  // Back to browsing: the layers you chose stay as they are. Only a scene that set its own layers is put back.
  const browse=()=>x.scene?base():set(clear());
  const set=o=>V.set(o).catch(()=>{ x.msg='A layer did not download. Check your connection, then try it again.'; bar(); trouble(); });

  function html(){
    const flip=icon(I.eye).replace('<svg','<svg class="on-i"')+icon(I.off).replace('<svg','<svg class="off-i"');
    return `<section class="x${x.closed?' closed':''}" id="x"><div class="host3" id="stage"></div>
    <div class="xfind"><label class="field">${icon(I.search,16)}<span class="vh">Find a structure</span><input id="xq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Find any structure" value="${esc(x.find)}"><kbd>/</kbd></label><button class="listbtn" data-act="xtree" aria-label="All structures" data-tip="All structures">${icon(I.list,20)}</button><div class="res" id="xres" hidden></div></div>
    <section class="lay" id="lay" aria-label="Layers and depth"><div class="pk"><span>Depth</span><b id="peelv"></b></div><input id="peel" type="range" min="0" max="100" step=".5" value="${x.peel}" aria-label="Depth, from skin to bone"><button class="laytog" data-act="xlay" aria-expanded="false" aria-controls="lbody">${icon(I.layers)}Layers</button>
      <div class="lbody" id="lbody"><div class="dock" role="group" aria-label="Layers">${LAYERS.map(([k,n])=>`<button data-act="xlayer" data-l="${k}" aria-pressed="false"><i class="sw ${k}"></i><span>${n}</span>${flip}</button>`).join('')}</div>
      <div class="disp" role="group" aria-label="Display"><button data-act="xlabels" aria-pressed="${S.labels}">Names${flip}</button><button data-act="xfocus" aria-pressed="${S.focus!==false}">Fade far parts${flip}</button></div><button class="resetvis" id="resetvis" data-act="xreset" disabled>Reset visibility</button></div></section>
    <div class="tools" role="group" aria-label="View"><button class="laybtn" data-act="xlay" aria-expanded="false" aria-controls="lbody" aria-label="Layers" data-tip="Layers">${icon(I.layers,20)}</button><button class="viewbtn" data-act="xviews" aria-expanded="false" aria-controls="looks" aria-label="View from" data-tip="View from">${icon(I.view,20)}</button><button class="zoomer" data-act="xzoom" data-f=".6" aria-label="Zoom in" data-tip="Zoom in">${icon(I.plus,20)}</button><button class="zoomer" data-act="xzoom" data-f="1.6" aria-label="Zoom out" data-tip="Zoom out">${icon(I.minus,20)}</button><button data-act="xfit" aria-label="Fit to screen" data-tip="Fit to screen">${icon(I.fit,20)}</button><button data-act="xcam" aria-label="Whole body" data-tip="Whole body">${icon(I.reset,20)}</button></div>
    <div class="looks seg" id="looks" role="group" aria-label="View from">${[['front','Front'],['back','Back'],['side','Side'],['inside','Inner'],['top','Top'],['under','Under']].map(([k,n])=>`<button data-act="xlook" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="deep" id="deep" hidden></div><div class="undo" id="undo" role="status" hidden></div>${localStorage.getItem('osteon-hint')?'':`<p class="hint3" id="hint3">${matchMedia('(pointer:coarse)').matches?'Drag to turn. Pinch to zoom. Tap a structure to open it.':'Drag to turn. Scroll to zoom. Click a structure to open it. Right-drag to move.'}</p>`}
    <p class="load" id="xload" role="status"></p><div class="panel oops" id="oops" role="alert" hidden></div><aside class="sheet" id="sheet" aria-label="Details"></aside></section>`;
  }
  function bar(t,busy){ const l=$('#xload'); if(l) l.innerHTML=(busy?'<i class="spin"></i>':'')+esc(t??x.msg); }
  // A layer that did not download says so in its own row; without the skeleton there is nothing to show, so that gets a card.
  function trouble(){ LAYERS.forEach(([k,n])=>{ const b=$(`[data-act=xlayer][data-l=${k}]`); if(!b) return; const bad=x.bad.has(k); b.classList.toggle('bad',bad); b.querySelector('span').textContent=bad?n+', try again':n; }); const o=$('#oops'); if(!o) return; const bone=x.bad.has('bone')&&!V.loaded('bone'); o.hidden=!bone; if(bone) o.innerHTML='<h2>The skeleton did not download</h2><p class="soft">Check your connection. Everything already on this device still works.</p><button class="go" data-act="xretry">Try again</button>'; }
  // What the depth slider means right now, in words.
  const level=v=>v<5?'Skin':v<14?'Fascia':v<82?['Superficial muscle','Middle muscle','Deep muscle'][Math.min(2,(v-14)/68*3|0)]:v<90?'Vessels and nerves':v<97?'Ligaments':'Bone';
  // Going deeper: the structures under the point that was tapped, one behind the other.
  function dig(h){ x.core=null; if(!h?.m||x.entry||x.walk||x.q) return; const p=h.point||(q=>({x:h.side==='l'?-q[0]:q[0],y:q[1],z:q[2]}))(V.mid(h.m)); let L=V.through(p); const i=L.findIndex(o=>o.m===h.m&&o.side===h.side); L=i<0?[{m:h.m,side:h.side},...L.filter(o=>o.m!==h.m)]:L.slice(i); L=L.filter((o,j)=>L.findIndex(q=>q.m===o.m)===j); x.core={p,L,i:0,dir:null}; }
  function deeper(i){ const c=x.core; if(!c||i<0||i>=c.L.length) return; c.i=i; c.L.forEach((o,j)=>{ const k=V.key(o.m,o.side); j<i?S.hide.add(k):S.hide.delete(k); }); const o=c.L[i], keep=c; const shut=x.closed; reset(); x.core=keep; x.closed=shut; $('#x').classList.toggle('closed',shut); x.sel={m:o.m,side:o.side}; S.sel={m:o.m,side:o.side}; V.apply(); sheet(); }
  function deck(){ const d=$('#deep'), c=x.core, wrap=$('#x'); if(!d) return; const show=!!(c&&x.sel?.m&&!S.only); d.hidden=!show; wrap.classList.toggle('fixed',!!(x.walk||x.entry)); state();
    if(show){ const last=c.i===c.L.length-1, nx=c.L[c.i+1]; d.innerHTML=`<button data-act="xup"${c.i?'':' disabled'} aria-label="Back up one layer">${icon(I.up)}</button><div><b>${esc(V.plain(c.L[c.i].m.n))}</b><span>${last?(c.L.length>1?'Deepest here':'Nothing beneath here'):'Under it: '+esc(V.plain(nx.m.n))}</span></div><button class="go" data-act="xdown"${last?' disabled':''}>Go deeper${icon(I.down)}</button>`; }
  }
  // Where the thing in the panel belongs: Body, region, kind. The first two are links.
  const trail=(kind,r,g)=>{ const a=['<button data-act="xhome">Body</button>']; if(r&&kind!=='Region') a.push(`<button data-act="xregion" data-r="${r}">${esc(RN[r])}</button>`); if(g) a.push(`<button data-act="xgroup" data-g="${g.id}">${esc(g.n)}</button>`); else if(kind!=='Region'&&kind!=='Group') a.push(`<span>${esc(kind)}</span>`); return `<p>${a.join(icon(I.next,12))}</p>`; };
  const groupOfSel=()=>{ const m=x.sel?.m; return m&&m.l!=='print'?Groups.of(m):null; };
  const regionOfSel=()=>{ const h=x.sel?.mark||x.sel?.m, g=groupOfSel(); return x.group?x.group.r:g?g.r:x.entry?E().get(x.entry)?.region:h?regionAt(h.p||V.mid(h)):''; };
  // The list of the same layers in the side panel.
  const stackHtml=()=>{ const c=x.core; return c&&c.L.length>1&&!S.only?`<section class="stack"><h2>Layers at this spot</h2><ol>${c.L.map((o,i)=>`<li class="${i<c.i?'gone':i===c.i?'now':''}"><button data-act="xlevel" data-i="${i}"${i===c.i?' aria-current="step"':''}><i class="sw ${o.m.l}"></i><strong>${esc(V.plain(o.m.n))}</strong><span>${i<c.i?'Removed':i===c.i?'Here':''}</span></button></li>`).join('')}</ol></section>`:''; };
  function dock(){ const w=$('#peelv'); if(w) w.textContent=level(x.peel);  document.querySelectorAll('[data-act=xlayer]').forEach(b=>b.setAttribute('aria-pressed',!!S.on[b.dataset.l])); const p=$('#peel'); if(p){ p.value=x.peel; } trouble(); }

  // Sheet contents.
  const ACT={xalone:'alone',xhide:'off',xkeep:'eye',xghost:'ghost',xprints:'pin',xsupply:'branch',xfly:'aim',xbone:'bone'};
  const acts3=(a)=>`<div class="acts" role="group" aria-label="Actions">${a.map(([k,t,on])=>`<button data-act="${k}"${on==null?'':` aria-pressed="${!!on}"`}>${icon(I[ACT[k]],20)}${t}</button>`).join('')}</div>`;
  function sheet(){
    const el=$('#sheet'); if(!el) return; let h='';
    if(x.walk) h=walkHtml(); else if(x.entry){ const e=E().get(x.entry); if(e) h=`${top(TYPES[e.type].label,e.name)}${tools(Link.scene(e))}${app.fields(e)}${more(e)}`; }
    else if(x.sel) h=selHtml(x.sel); else if(x.group) h=groupHtml(x.group); else if(x.region) h=regionHtml(x.region); else if(x.tree) h=treeHtml();
    if(!h) x.tall=false; el.innerHTML=h; $('#x').classList.toggle('has',!!h); el.scrollTop=0; deck(); eyes(); fit();
  }
  // Decides how the panels share the screen, and tells the viewer how much room is left for the model.
  function fit(){ const wrap=$('#x'), el=$('#sheet'); if(!wrap) return; const has=wrap.classList.contains('has'), W=wrap.clientWidth, H=wrap.clientHeight, slim=narrow(), t=(k,v)=>wrap.classList.toggle(k,v); t('closed',x.closed&&has); t('tall',slim&&x.tall&&!x.closed); const pw=!slim&&has&&!x.closed?el.offsetWidth:0; t('compact',slim||has&&W-pw<800); t('roomy',!slim&&W-pw>=860);
    wrap.style.setProperty('--pw',pw+'px'); wrap.style.setProperty('--sh',(slim&&has?el.offsetHeight:0)+'px'); document.querySelectorAll('[data-act=xlay]').forEach(b=>b.setAttribute('aria-expanded',wrap.classList.contains('layopen')));
    const lay=$('#lay'), deep=$('#deep'), low=slim?H-Math.min(H,...[el,deep,wrap.classList.contains('layopen')?null:lay].filter(e=>e?.offsetHeight).map(e=>e.offsetTop)):0;
    V.inset(slim?[0,x.tall?H*.47:low,64,0]:[pw,has?70:56,0,lay.offsetWidth&&!wrap.classList.contains('compact')?lay.offsetLeft+lay.offsetWidth:0],covers()); }
  addEventListener('resize',()=>{ if($('#x')) fit(); });
  // Panels over the canvas, so that labels keep clear of them.
  const covers=()=>{ const o=$('#stage')?.getBoundingClientRect(); return o?[...document.querySelectorAll('.lay,.tools,.looks,.xfind .field,.deep:not([hidden]),.undo:not([hidden]),#ver')].map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-o.left-4,r.top-o.top-4,r.width+8,r.height+8]):[]; };
  const top=(kind,title)=>`<header><div>${trail(kind,regionOfSel(),groupOfSel())}<h1>${esc(title)}</h1></div>${x.stack.length?`<button class="ib" data-act="xback" aria-label="Back">${icon(I.back)}</button>`:''}<button class="ib fold" data-act="xfold" aria-label="${x.closed?'Open details':'Fold details'}" aria-expanded="${!x.closed}">${icon(x.closed===narrow()?I.up:I.down)}</button><button class="ib" data-act="xclose" aria-label="Close">${icon(I.close)}</button></header>`;
  const tools=s=>acts3([['xalone','Isolate',S.only&&!x.walk],...(s.main.some(m=>m.l==='muscle')?[['xprints','Attachments',x.pr]]:[]),...(s.main.some(m=>m.l==='nerve')?[['xsupply','Supplies',x.su]]:[]),['xfly','Centre']]);
  const more=e=>`<div class="row foot">${e.type==='approach'&&(e.layers||[]).length?`<button class="go" data-act="xwalk" data-id="${e.id}">Walk through in 3D</button>`:`<button class="go" data-act="drill" data-id="${e.id}">Drill these cards</button>`}<a class="btn" href="#e-${e.id}">Notes and full entry</a></div>`;
  function selHtml(s){
    if(s.mark){ const m=s.mark, b=MODELS.find(q=>q.n===m.on&&q.l==='bone'), at=near(m,s.side), es=[...E().values()].filter(e=>text(e).includes(V.plain(m.n).toLowerCase().replace(/ of .*/,''))&&V.plain(m.n).replace(/ of .*/,'').length>6).slice(0,8);
      return `${top('Landmark on the '+V.plain(m.on).toLowerCase(),V.plain(m.n))}${acts3([['xfly','Centre'],['xbone','Whole bone']])}${at.length?`<section><h2>Attached here</h2><ul class="list">${at.map(p=>`<li><button data-act="xpick" data-k="${MODELS.indexOf(muscleOf(p)[0]||p)}"><strong>${esc(V.plain(p.n))}</strong><span class="${p.k}">${p.k==='O'?'Origin':'Insertion'}</span></button></li>`).join('')}</ul></section>`:''}${es.length?`<section><h2>Mentioned in</h2>${list(es)}</section>`:''}`; }
    const m=s.m, es=m.l==='print'?muscleOf(m).flatMap(q=>Link.entries(q,E())):Link.entries(m,E()), own=es[0]&&app.isOwn(es[0])?es[0]:null, rest=es.filter(e=>e!==own).slice(0,12), sc={main:[m]}, ms=m.l==='bone'?boneMuscles(m):null;
    return `${top(KIND[m.l],V.name(m,s.side))}${acts3([['xalone','Isolate',!!S.only],V.shown(m,s.side)?['xhide','Hide']:['xkeep','Show'],['xghost','See through',(S.alpha.get(m)??100)<50],...(m.l==='muscle'?[['xprints','Attachments',x.pr]]:[]),...(m.l==='nerve'?[['xsupply','Supplies',x.su]]:[])])}${fader()}${stackHtml()}
    ${own?app.fields(own):m.l==='print'&&muscleOf(m)[0]?'':es.length?'':'<p class="soft">No entry covers this structure yet. Search the library, or add your own.</p>'}
    ${related(m,s.side)}
    ${ms?.length?`<section><h2>Attached to this bone</h2><ul class="list tight">${ms.map(([n,o,i,mm])=>`<li><button data-act="xpick" data-k="${mm}"><strong>${esc(n)}</strong><span>${o?'<b class="O">Origin</b>':''}${i?'<b class="I">Insertion</b>':''}</span></button></li>`).join('')}</ul></section>`:''}
    ${rest.length?`<section><h2>${own?'Also in':'Found in'}</h2>${list(rest)}</section>`:''}${own?more(own):''}`;
  }
  const list=es=>`<ul class="list tight">${es.map(e=>`<li><button data-act="xentry" data-id="${e.id}"><strong>${esc(e.name)}</strong><span>${TYPES[e.type].label}</span></button></li>`).join('')}</ul>`;
  const texts=new WeakMap(), text=e=>{ let t=texts.get(e); if(!t) texts.set(e,t=JSON.stringify(e).toLowerCase()); return t; };
  function boneMuscles(b){ const r=new Map(); for(const p of MODELS) if(p.l==='print'&&p.on===b.n){ const n=V.plain(p.n), q=r.get(n)||[n,0,0,MODELS.indexOf(muscleOf(p)[0]||p)]; q[p.k==='O'?1:2]=1; r.set(n,q); } return [...r.values()].sort((a,b)=>a[0]<b[0]?-1:1); }
  function near(m){ const p=m.p; return MODELS.filter(q=>q.l==='print'&&q.on===m.on&&[0,1,2].every(i=>p[i]>q.b[i]-.9&&p[i]<q.b[i+3]+.9)); }
  function readHtml(r){ const es=[...E().values()].filter(e=>e.region===r), g=Object.entries(TYPES).map(([k,d])=>[k,d.plural,es.filter(e=>e.type===k)]).filter(q=>q[2].length); return `<div class="row"><button class="go" data-act="xquiz" data-r="${r}">Find it in 3D</button><a class="btn" href="#r-${r}">Open in library</a></div>${g.map(([k,n,q])=>`<details${/muscle|approach/.test(k)?' open':''}><summary>${n}<span>${q.length}${icon(I.down)}</span></summary>${list(q)}</details>`).join('')}`; }

  // Structure lists. A row selects; its eye shows or hides. Both always say what the model is really doing.
  const NM=m=>V.plain(m.n), row=m=>`<li class="part"><button data-act="xpick" data-k="${MODELS.indexOf(m)}"><i class="sw ${m.l==='vessel'?(m.t==='v'?'vein':'artery'):m.l}"></i><strong>${esc(NM(m))}</strong></button><button class="eye" data-act="xeye" data-k="${MODELS.indexOf(m)}" aria-pressed="false" aria-label="Show ${esc(NM(m))}">${EYE}</button></li>`;
  const EYE=icon(I.eye).replace('<svg','<svg class="on-i"')+icon(I.off).replace('<svg','<svg class="off-i"'), byName=(a,b)=>NM(a).localeCompare(NM(b),undefined,{numeric:true});
  const rows=ms=>{ const seen=new Set(), out=[], list=ms[0]?.l==='bone'||ms[0]?.l==='joint'?[...ms].sort(byName):ms; for(const m of list){ if(seen.has(m)) continue; const w=Groups.whole(m), kin=w?ms.filter(q=>w.ms.includes(q)):[]; if(kin.length>1){ kin.forEach(q=>seen.add(q)); out.push(`<li class="kin">${esc(w.n)}</li>`,...kin.map(q=>row(q).replace('class="part"','class="part sub"'))); } else out.push(row(m)); } return out.join(''); };
  const next=r=>`<section><h2>Next to it</h2><div class="chips">${Groups.NEXT[r].map(k=>`<button data-act="xregion" data-r="${k}">${esc(RN[k])}</button>`).join('')}</div></section>`;
  function regionHtml(r){ const parts=x.tab==='parts'; return `${top('Region',RN[r])}<div class="seg" role="group" aria-label="Show"><button data-act="xtab" data-t="parts" aria-pressed="${parts}">Structures</button><button data-act="xtab" data-t="read" aria-pressed="${!parts}">Reading and quiz</button></div>${parts?`<div class="tree">${Groups.region(r).map(g=>`<details data-g="${g.id}"${x.open.has(g.id)?' open':''}><summary><i class="sw ${g.l}"></i>${esc(g.n)}<span>${g.ms.length}${icon(I.down)}</span></summary><div class="gbar"><button data-act="xgroup" data-g="${g.id}">Highlight group</button><button class="geye" data-act="xgeye" data-g="${g.id}">Hide group</button></div><ul class="list tight parts">${x.open.has(g.id)?rows(g.ms):''}</ul></details>`).join('')}</div>${next(r)}`:readHtml(r)}`; }
  function treeHtml(){ return `<header><div><p><span>Whole body</span></p><h1>All structures</h1></div><button class="ib fold" data-act="xfold" aria-label="${x.closed?'Open details':'Fold details'}" aria-expanded="${!x.closed}">${icon(x.closed===narrow()?I.up:I.down)}</button><button class="ib" data-act="xclose" aria-label="Close">${icon(I.close)}</button></header><ul class="list tight">${REGIONS.map(([k,n])=>`<li><button data-act="xregion" data-r="${k}"><strong>${esc(n)}</strong><span>${new Set(Groups.region(k).flatMap(g=>g.ms)).size}${icon(I.next,16)}</span></button></li>`).join('')}</ul>`; }
  function groupHtml(g){ const on=g.ms.some(V.visible); return `${top('Group',g.n)}${acts3([['xalone','Isolate',!!S.only],on?['xhide','Hide']:['xkeep','Show'],['xghost','See through',g.ms.every(m=>(S.alpha.get(m)??100)<50)],...(g.ms[0].l==='muscle'?[['xprints','Attachments',x.pr]]:[])])}${fader()}<section><h2>${g.ms.length} structure${g.ms.length>1?'s':''}</h2><ul class="list tight parts">${rows(g.ms)}</ul></section>`; }
  // Two sliders: the thing you picked, and everything around it.
  const fader=()=>{ const ms=main(), a=S.alpha.get(ms[0])??100, r=Math.round(S.rest*100), one=(id,t,v)=>`<label class="fade"><span>${t}</span><input id="${id}" type="range" min="10" max="100" step="5" value="${v}"><output>${v}%</output></label>`; return `<section class="faders" aria-label="Opacity"><h2>Opacity</h2>${one('fade1',x.group?'This group':'This structure',a)}${S.only?'':one('fade2','Everything else',r)}</section>`; };
  // Structures that belong with the one that is selected, from the model's own names and the entries.
  function related(m,side){ const out=[], mine=side==='l'?/^Right /:/^Left /, add=(t,ms)=>{ ms=[...new Set(ms)].filter(q=>q&&q!==m&&!mine.test(q.n)); if(ms.length) out.push([t,ms]); };
    const w=Groups.whole(m), own=Link.entries(m,E()).filter(e=>app.isOwn(e)&&({muscle:'muscle',joint:'ligament',nerve:'nerve',vessel:'vessel',bone:'bone'})[m.l]===e.type), boneN=n=>MODELS.find(b=>b.l==='bone'&&b.n===n);
    if(w) add('Parts of '+w.n.replace(/^([A-Z])(?=[a-z])/,c=>c.toLowerCase()),w.ms);
    if(m.l==='muscle'){ add('Nerve supply',own.flatMap(e=>Link.find(String(e.nerve||''))).filter(q=>q.l==='nerve')); add('Attaches to',prints([m]).map(p=>boneN(p.on))); }
    if(m.l==='joint') add('Attaches to',own.flatMap(e=>Link.find([].concat(e.attach||[]).join('; '))).map(q=>q.mark?boneN(q.on):q).filter(q=>q?.l==='bone'));
    if(m.l==='bone') add('Ligaments',[...E().values()].filter(e=>e.type==='ligament'&&Link.find([].concat(e.attach||[]).join('; ')).some(q=>q===m||q.mark&&q.on===m.n)).flatMap(e=>Link.scene(e).main).filter(q=>q.l==='joint'));
    if(m.l==='nerve'||m.l==='vessel'){ const v=m.t==='v'; add(v?'Drains into':'Comes from',Groups.up(m)); add(v?'Receives':'Branches',Groups.down(m)); }
    if(m.l==='print') add('Muscle',muscleOf(m));
    const g=Groups.of(m); if(g&&g.ms.length>1&&g.ms.length<13) add('Also in '+g.n.replace(/^([A-Z])(?=[a-z])/,c=>c.toLowerCase()),g.ms.filter(q=>!w?.ms.includes(q)));
    return out.length?`<section class="rel"><h2>Related</h2>${out.map(([t,ms])=>`<div><h3>${esc(t)}</h3><div class="chips">${ms.slice(0,14).map(q=>`<button data-act="xpick" data-k="${MODELS.indexOf(q)}"><i class="sw ${q.t==='v'?'vein':q.l==='vessel'?'artery':q.l}"></i>${esc(NM(q))}</button>`).join('')}</div></div>`).join('')}</section>`:''; }
  // Says at the top of the model what has been changed, with the way back next to it.
  const altered=()=>S.hide.size||S.show.size||S.alpha.size||S.rest<1||S.only&&!x.walk;
  function state(){ const u=$('#undo'); if(!u||x.q) return; const n=S.hide.size, only=S.only&&!x.walk, r=$('#resetvis'); if(r) r.disabled=!altered()||!!x.walk; u.hidden=!altered()||!!x.walk; if(u.hidden) return; const a=S.alpha.size, t=[only?'Isolated':n?n+' hidden':'',a||S.rest<1?`${a&&!(S.rest<1)?a+' ':''}see-through`:''].filter(Boolean).join(', ')||'Changed'; const h=`<span>${t[0].toUpperCase()+t.slice(1)}</span>${!only&&n&&x.last?'<button data-act="xundo">Undo</button>':''}<button data-act="xnormal">Reset</button>`; if(u.dataset.h!==h) u.innerHTML=u.dataset.h=h; }
  function eyes(){ const hb=x.group&&$('#sheet .acts [data-act=xhide],#sheet .acts [data-act=xkeep]'); if(hb){ const on=x.group.ms.some(V.visible); hb.dataset.act=on?'xhide':'xkeep'; hb.innerHTML=icon(on?I.off:I.eye,20)+(on?'Hide':'Show'); } document.querySelectorAll('#sheet [data-act=xeye]').forEach(b=>b.setAttribute('aria-pressed',V.visible(MODELS[+b.dataset.k]))); document.querySelectorAll('#sheet .part button:first-child').forEach(b=>b.toggleAttribute('data-sel',main().includes(MODELS[+b.dataset.k]))); document.querySelectorAll('#sheet .geye').forEach(b=>{ b.textContent=Groups.all()[+b.dataset.g].ms.some(V.visible)?'Hide group':'Show group'; }); state(); }
  const sides=m=>m.s?['r','l']:[''], keysOf=m=>sides(m).map(s=>V.key(m,s));
  function veil(ms,on,side){ x.last=on?null:[...S.hide]; for(const m of ms){ const ks=side!=null&&m.s?[V.key(m,side)]:keysOf(m); if(on){ ks.forEach(k=>S.hide.delete(k)); if(S.only) S.only.add(m); else if(!V.shown(m,m.s?'r':'')) S.show.add(m); } else { ks.forEach(k=>S.hide.add(k)); if(side==null) S.show.delete(m); } } }

  // Operative walk-through: skin to bone, one named layer at a time.
  function walk(id){ const e=E().get(id); if(!e) return; const sc=Link.scene(e), L=[].concat(e.layers||[]), steps=L.map(t=>({t,m:[...Link.find(t).filter(m=>!m.mark),...(/capsul/i.test(t)?capsule(e.region):[])]})), risk=Link.find([].concat(e.danger||[]).join('; ')).filter(m=>m.l==='nerve'||m.l==='vessel'); x.walk={id,e,i:0,steps,risk,main:sc.main.filter(m=>!m.mark),view:sc.view,blind:x.walk?.blind||false}; step(0,true); }
  const capsule=r=>{ const g=V.RGN[r]; return MODELS.filter(m=>m.l==='joint'&&/capsule/i.test(m.n)&&({shoulder:/glenohumeral/,hip:/hip/,knee:/of knee/,elbow:/elbow|humeroulnar/,foot:/ankle|talocrural/}[r]||/./).test(m.n)&&Math.hypot((m.b[0]+m.b[3])/2-g[0],(m.b[1]+m.b[4])/2-g[1],(m.b[2]+m.b[5])/2-g[2])<g[3]*.45); };
  function step(i,fly){
    const w=x.walk, n=w.steps.length; x.scene=true; w.i=Math.max(0,Math.min(n-1,i)); w.shown=!w.blind; const cur=new Set(w.steps[w.i].m.filter(m=>m.l!=='bone'||w.i>=n-2)), later=new Set(w.steps.slice(w.i).flatMap(s=>s.m)), past=w.steps.slice(0,w.i).flatMap(s=>s.m).filter(m=>!later.has(m)&&['muscle','fascia'].includes(m.l));
    const only=new Set([...w.main,...w.risk,...w.steps.flatMap(s=>s.m)]); for(const m of [...only]) if(w.main.length&&!w.main.includes(m)&&['bone','joint'].includes(m.l)&&!cur.has(m)) only.delete(m);
    // Past the plane, the muscles that bound it are retracted: show them faintly.
    if(w.i>=Math.ceil(n*.4)) for(const m of w.main) if(['muscle','fascia'].includes(m.l)&&!cur.has(m)) past.push(m);
    set({...clear(),plain:true,only,ghost:new Set(past),hot:cur,risk:new Set(w.risk.filter(m=>!cur.has(m))),oneSide:true,aside:w.e.region}); sheet(); if(fly){ const tgt=w.main.filter(m=>['muscle','fascia'].includes(m.l)), all=tgt.length?tgt:w.main; V.frame(focus(all,w.e.region),w.view,{pad:!narrow()&&$('#x').clientWidth-$('#sheet').offsetWidth<520?1.7:1.15}); }
  }
  // Long structures would pull the view away from the wound, so frame the part inside the region.
  const focus=(ms,r)=>{ const g=V.RGN[r]; if(!g) return ms; const h=g[3]/2; return [{b:[g[0]-h*.45,g[1]-h,g[2]-h*.4,g[0]+h*.45,g[1]+h,g[2]+h*.4]}]; };
  function walkHtml(){ const w=x.walk, n=w.steps.length;
    return `<header><div><p>Skin to bone, step ${w.i+1} of ${n}</p><h1>${esc(w.e.name)}</h1></div><button class="ib fold" data-act="xfold" aria-label="${x.closed?'Open details':'Fold details'}" aria-expanded="${!x.closed}">${icon(x.closed===narrow()?I.up:I.down)}</button><button class="ib" data-act="xclose" aria-label="Close">${icon(I.close)}</button></header>
    <ol class="steps">${w.steps.map((s,i)=>`<li class="${i<w.i?'past':i===w.i?'now':'next'}">${i===w.i&&w.shown?`<div class="st" aria-current="step">${app.rich(s.t)}</div>`:`<button class="st" data-act="xstep" data-i="${i}">${w.blind&&i>=w.i?`<span class="blank">${i===w.i?'Say this layer, then tap to check':'Hidden'}</span>`:esc(s.t)}</button>`}</li>`).join('')}</ol>
    ${w.e.danger?`<div class="riskbox"><h2>At risk</h2><ul>${[].concat(w.e.danger).map(d=>`<li>${app.rich(d)}</li>`).join('')}</ul></div>`:''}
    <div class="row foot walkbar"><button data-act="xstep" data-i="${w.i-1}"${w.i?'':' disabled'}>Back</button><button class="go" data-act="xstep" data-i="${w.i+1}"${w.i<n-1?'':' disabled'}>Next layer</button><label class="chk"><input type="checkbox" id="blind"${w.blind?' checked':''}>Recite first</label></div>`; }

  // Moving between things.
  const push=()=>{ const s={sel:x.sel,entry:x.entry,region:x.region,group:x.group,tree:x.tree,at:$('#sheet')?.scrollTop||0}; if(s.sel||s.entry||s.region||s.group||s.tree) x.stack.push(s); if(x.stack.length>12) x.stack.shift(); };
  function reset(){ x.core=null; x.group=null; x.tree=false; x.sel=null; x.entry=''; x.walk=null; x.region=''; x.pr=x.su=false; x.closed=false; x.tall=false; $('#x')?.classList.remove('closed','tall','layopen'); }
  function pick(h,keep){
    if(x.q) return choose(h);
    if(!h){ if(x.walk) return; if(narrow()&&(x.sel||x.entry||x.region||x.group||x.tree)){ x.closed=!x.closed; x.tall=false; $('#x').classList.toggle('closed',x.closed); sheet(); } else if(x.sel||x.group){ const g=x.group; reset(); x.stack=[]; S.sel=null; if(g) browse(); else V.apply(); sheet(); } return; }
    if(h.region){ if(app.route()!=='explore'){ app.to('x-r-'+h.region); return; } push(); reset(); x.region=h.region; browse(); sheet(); V.region(h.region); return; }
    if(x.walk){ if(h.m){ bar(V.name(h.m,h.side)); setTimeout(()=>bar(''),1800); } return; }
    if(!keep) push(); reset();
    if(h.mark){ x.sel=h; S.sel=null; V.apply(); sheet(); return; }
    try{ localStorage.setItem('osteon-hint','1'); }catch{} $('#hint3')?.remove(); dig(h); x.sel=h; if(narrow()&&h.point&&x.core?.L.length>1){ x.closed=true; $('#x')?.classList.add('closed'); } const pr=S.extra; S.sel={m:h.m,side:h.side}; if(!S.only) set({hot:new Set(),ghost:S.ghost,extra:pr}); else V.apply(); sheet();
    if(h.point&&!keep) V.reveal([h.point.x,h.point.y,h.point.z]);
    // From far away, go to what was tapped. Up close, stay put.
    const b=h.m.b, size=Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2]); if(!keep&&h.point&&V.cam().d>150&&size<90) V.frame([h.m],undefined,{side:h.side,min:18,pad:1.5,ms:750,keep:true});
  }
  const main=()=>x.group?x.group.ms:x.entry?Link.scene(E().get(x.entry)).main.filter(m=>!m.mark):x.sel?.m?[x.sel.m.l==='print'&&muscleOf(x.sel.m)[0]||x.sel.m]:[];
  // A whole group at once: outlined, named, and framed.
  function group(g,keep){ if(!g) return; if(!keep) push(); reset(); x.group=g; const ms=g.ms; S.sel=null; set({hot:new Set(ms),oneSide:true,ghost:null,extra:null,risk:null,aside:'',quiz:false}); sheet(); if(!keep) V.frame(big(ms)&&g.r!=='spine'?focus(ms,g.r):ms,undefined,{min:8}); }
  function entry(id,keep){
    const e=E().get(id); if(!e) return; if(!keep) push(); reset(); x.entry=id; x.scene=true; app.seen(id); const s=Link.scene(e), ms=s.main.filter(m=>!m.mark), bones=ms.filter(m=>m.l==='bone'), soft=ms.filter(m=>m.l!=='bone'), extra=new Set([...ms,...s.context.filter(m=>!m.mark&&m.l!=='bone'&&m.l!=='skin'&&e.type!=='muscle'),...(e.type==='muscle'?prints(ms):[])]);
    const single=['muscle','nerve','vessel','ligament'].includes(e.type)&&!SCENES[e.id]; const on={bone:true,joint:e.type==='ligament'||e.type==='joint',muscle:false,fascia:false,vessel:false,nerve:false,skin:false,print:false};
    const ghost=!soft.length&&bones.length&&bones.length<30?new Set(MODELS.filter(m=>m.l==='bone'&&!bones.includes(m))):null; if(e.type==='ligament') for(const m of MODELS) if(m.l==='joint'&&/capsule/i.test(m.n)&&!ms.includes(m)) (S.capsules??=new Set()).add(m);
    set({...clear(),on,peel:0,extra,hot:new Set(single?soft:[]),ghost:ghost||(e.type==='ligament'||e.type==='joint'?new Set(MODELS.filter(m=>m.l==='joint'&&/capsule/i.test(m.n)&&!ms.includes(m))):null),oneSide:true,aside:e.region}); x.peel=e.type==='ligament'?95:100; sheet(); dock();
    const g=V.RGN[e.region]; if(!ms.length){ const k=s.main.filter(m=>m.mark); if(k.length) V.frame(k,s.view,{min:14}); else V.region(e.region); }
    else if(single){ let view=s.view; if(e.type==='muscle'&&ms[0].b){ const z=(ms[0].b[2]+ms[0].b[5])/2; view=/gluteus|piriformis|soleus|gastroc|infraspin|supraspin|teres m|trapez|rhomb|levator sc|latiss|triceps|anconeus|extensor (carpi|digitorum com|indicis|pollicis|digiti)|abductor pollicis longus|supinator|hamstr|semi|biceps fem|popliteus|plantaris|multif|erector|splen|subocc|quadratus (lum|fem)|gemell|obturator int|flexor hallucis longus|tibialis posterior|flexor digitorum longus/i.test(e.name)?'back':/of the foot|plantae|hallucis brevis|flexor digitorum brevis|abductor hallucis|adductor hallucis/i.test(e.name)?'under':/tensor|peroneus|deltoid/i.test(e.name)?'side':'front'; } else if(/sciatic|gluteal|sural|dorsal scap|accessory|suprascap|tibial nerve|posterior interosseous|axillary nerve|posterior/i.test(e.name)) view='back'; else if(/peroneal|talofib|calcaneofib|lateral coll|lateral uln/i.test(e.name)) view='side'; else if(/deltoid|spring|medial coll/i.test(e.name)) view='inside'; V.frame(soft.length?soft:ms,view,{min:8}); }
    else { const big=ms.some(m=>m.b[4]-m.b[1]>45)&&g; V.frame(big?focus(ms,e.region):ms,s.view,{min:10}); }
  }

  // 3D questions. mode: find (tap the named thing), name (say what is lit).
  function pool(region,kind){
    const r=[]; if(kind!=='landmark') for(const e of E().values()) if((!region||e.region===region)&&app.isOwn(e)&&(!kind||e.type===kind)){ const m=Link.scene(e).main.filter(q=>!q.mark); if(m.length&&!(e.type==='bone'&&m.length>3)) r.push({e,m,n:e.name}); }
    if(!kind||kind==='landmark') for(const k of Link.marks){ const reg=regionAt(k.p); if((!region||reg===region)&&/tubercle|trochanter|epicondyle|tuberosity|malleolus|coracoid|acromion|olecranon$|spine\b|styloid|sustent|hook|linea|dens axis$|pars|pedicle|groove|neck|notch|fossa|line|crest/i.test(k.n)&&!/intermediate|inner lip|outer lip|crest of|third|costal|sacral (hiatus|horn)|groove for (spinal|tendon)/i.test(k.n)) r.push({mark:k,n:V.plain(k.n)+(/ of | iliac |tibia|fibul|trochanter|glenoid|malleolus|sublime|lister|gerdy|olecranon|coracoid|acromion|linea/i.test(k.n)?'':', '+V.plain(k.on).toLowerCase()),reg}); }
    return r;
  }
  const regionAt=p=>{ let b='',d=1e9; for(const [r,g] of Object.entries(V.RGN)){ const e=Math.hypot(p[0]-g[0],p[1]-g[1],p[2]-g[2])/g[3]; if(e<d){ d=e; b=r; } } return b; };
  // What was asked, in a form that can be saved and asked again.
  const keyOf=q=>q.mark?'mk:'+q.mark.n+'|'+q.mark.on:q.e.id;
  function quiz(region,kind,mode,n,keys){ const all=app.shuffle(pool(region,kind).filter(q=>(q.m||mode!=='name')&&(!keys||keys.includes(keyOf(q))))); if(!all.length) return false; const w=all.sort((a,b)=>rank(b)-rank(a)).slice(0,n); x.q={mode,items:app.shuffle(w),i:0,region,kind,done:null,pick:null,hint:false}; return true; }
  const rank=q=>{ const s=q.e&&app.srs(q.e.id+'-see'); return (s?(s.due<=today()?2:0):1)+Math.random()*.9; };
  const kindOf=q=>q.mark?'landmark':q.e.type, regOf=q=>q.reg||q.e.region;
  function qscene(){ const Q=x.q, q=Q.items[Q.i]; if(!q) return; Object.assign(Q,{done:null,pick:null,hint:false,t0:Date.now()}); const reg=regOf(q), kind=kindOf(q), on={bone:true,joint:kind==='ligament',muscle:kind==='muscle',fascia:false,vessel:kind==='vessel',nerve:kind==='nerve',skin:false,print:false}, d=q.m?Math.min(...q.m.map(m=>m.d||0)):0;
    set({...clear(),on,peel:kind==='muscle'?Math.max(0,d-.25):0,hide:new Set(),quiz:true,find:Q.mode==='find',hot:new Set(Q.mode==='name'?q.m||[]:[]),oneSide:true,aside:reg}); qview(); }
  // The view a question starts from, or, closer, the answer itself.
  function qview(near){ const q=x.q?.items[x.q.i]; if(!q) return; const reg=regOf(q); if(near&&q.mark) return V.frame([q.mark],q.mark.p[2]<V.RGN[reg][2]-1?'back':'front',{min:22});
    if(q.m&&(near||x.q.mode==='name'||kindOf(q)!=='bone')){ const v=Link.scene(q.e).view; V.frame(big(q.m)?focus(q.m,reg):q.m,v==='front'&&/back/.test(backish(q.e))?'back':v,{min:18,pad:near?1.35:1.7}); } else V.region(reg,q.mark&&q.mark.p[2]<V.RGN[reg][2]-2?'back':undefined); }
  const big=ms=>ms.some(m=>m.b[4]-m.b[1]>60), backish=e=>/gluteus|piriformis|soleus|gastroc|infraspin|supraspin|teres m|trapez|rhomb|levator|latiss|triceps|anconeus|extensor (carpi|digitorum com|indicis|pollicis|digiti)|semi|biceps fem|popliteus|plantaris|multif|erector|splen|sciatic|gluteal|sural|dorsal scap|suprascap|tibial nerve|interosseous nerve|posterior/i.test(e.name)?'back':'front';
  // Find it: a tap only marks a choice, and can be changed until it is checked.
  function choose(h){ const Q=x.q, q=Q.items[Q.i]; if(!q||Q.done||Q.mode==='name'||!h?.m) return; const p=h.point?[h.point.x,h.point.y,h.point.z]:V.mid(h.m); Q.pick={m:h.m,side:h.side,p}; set({hot:new Set(q.mark?[]:[h.m]),oneSide:h.side!=='l',pins:[{n:'Your pick',p,m:h.m,side:h.side}]}); app.redrawQuiz(); }
  function under(){ const Q=x.q; if(!Q?.pick||Q.done) return; S.hide.add(Q.pick.m); Q.pick=null; set({hot:new Set(),pins:null}); app.redrawQuiz(); }
  function hint(){ const Q=x.q; if(!Q||Q.done) return; Q.hint=true; const q=Q.items[Q.i]; if(q.m) set({ghost:others(q)}); qview(true); app.redrawQuiz(); }
  // A hint fades everything of that kind except the answer and its three nearest neighbours.
  function others(q){ const l=q.m[0].l, c=V.mid(q.m[0]), names=new Set(q.m.map(m=>m.n)), all=MODELS.filter(m=>m.l===l&&!names.has(m.n)), far=m=>{ const p=V.mid(m); return Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]); }, near=new Set(); for(const m of all.map(m=>[far(m),m]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])){ if(near.size>=3) break; if(!S.hide.has(m)) near.add(m.n); } return new Set(all.filter(m=>!near.has(m.n))); }
  function check(){ const Q=x.q, q=Q?.items[Q.i], h=Q?.pick; if(!h||Q.done) return; let ok;
    if(q.mark){ const P=q.mark.p, far=s=>Math.hypot(h.p[0]-s*P[0],h.p[1]-P[1],h.p[2]-P[2]); ok=Math.min(far(1),q.mark.s?far(-1):99)<(/fossa|line|crest|groove|spine of/i.test(q.mark.n)?3:1.9); }
    else ok=q.m.includes(h.m)||q.m.some(m=>m.n===h.m.n);
    settle(ok,q.mark&&h.m.n===q.mark.on?'another spot on the same bone':V.name(h.m,'')); }
  function answer(h){ choose(h); check(); }
  // Shows the answer on the model, with a wrong pick beside it, and saves the result.
  function settle(ok,picked=''){ const Q=x.q, q=Q.items[Q.i], h=Q.pick, find=Q.mode==='find'; if(Q.done) return; Q.done={ok,picked:ok?'':picked}; if(q.e) app.score(q.e.id+'-see',ok?Q.hint?1:2:0);
    const left=h?.side==='l'&&ok, at=p=>left?[-p[0],p[1],p[2]]:p, pins=find&&h&&!ok?[{n:'Your pick',p:h.p,bad:true,m:h.m,side:h.side}]:[]; if(q.mark) pins.unshift({n:V.plain(q.mark.n),p:h&&ok&&h.p[0]*q.mark.p[0]<0?[-q.mark.p[0],q.mark.p[1],q.mark.p[2]]:q.mark.p}); else pins.unshift({n:q.n,p:at(V.mid(q.m[0])),m:q.m[0]}); if(q.m) q.m.forEach(m=>S.hide.delete(m));
    set({quiz:false,find:false,ghost:null,hot:new Set(q.m||[]),oneSide:!left,risk:find&&h&&!ok&&!q.mark?new Set([h.m]):null,pins}); if(!ok&&find) qview(true);
    app.answered({k:keyOf(q),n:q.n,ok,...(Q.hint&&{hint:true}),s:Math.min(600,Math.round((Date.now()-Q.t0)/1000)),r:regOf(q),ty:kindOf(q),...(!ok&&picked&&find&&{a:picked}),...(q.e&&{id:q.e.id})}); app.redrawQuiz(); }
  const leave=()=>{ x.q=null; S.hide.clear(); Object.assign(S,{quiz:false,find:false,pins:null}); };

  // Search over everything at once.
  const NAMES=(()=>{ const seen=new Map(); MODELS.forEach((m,i)=>{ if(m.l==='print') return; const n=V.plain(m.n); if(!seen.has(n+m.l)) seen.set(n+m.l,{n,k:KIND[m.l],i,alt:m.n}); }); Link.marks.forEach((m,i)=>seen.set('k'+i,{n:V.plain(m.n),k:'Landmark',mk:i,alt:m.n})); return [...seen.values()]; })();
  function results(q){ const w=q.toLowerCase().split(/\s+/).filter(Boolean); if(!w.length) return []; const t=q.toLowerCase(), sc=(n,b)=>(n.toLowerCase()===t?0:n.toLowerCase().startsWith(t)?1:3)+b+n.length/200;
    const a=[...E().values()].filter(e=>w.every(v=>(e.name+' '+TYPES[e.type].label).toLowerCase().includes(v))).map(e=>({s:sc(e.name,0),n:e.name,k:TYPES[e.type].label+', '+RN[e.region].toLowerCase(),d:`data-act="xentry" data-id="${e.id}"`}));
    const b=NAMES.filter(o=>w.every(v=>(o.n+' '+o.alt).toLowerCase().includes(v))).map(o=>({s:sc(o.n,o.mk!=null?.5:.3),n:o.n,k:o.k,d:o.mk!=null?`data-act="xmark" data-i="${o.mk}"`:`data-act="xpick" data-k="${o.i}"`}));
    const r=REGIONS.filter(([,n])=>n.toLowerCase().includes(t)).map(([k,n])=>({s:n.toLowerCase().startsWith(t)?-1:3.2,n,k:'Region',d:`data-act="xregion" data-r="${k}"`}));
    // Abbreviations and everyday names: ACL, PIN, FDS.
    const said=t.length>1?Link.find(q):[], al=said.length&&said.length<25?[...new Set(said.filter(m=>!m.mark).flatMap(m=>Link.entries(m,E()).filter(e=>app.isOwn(e)).slice(0,1)))].map((e,i)=>({s:.4+i/100+(Link.scene(e).main.every(m=>m.mark||said.includes(m))?0:.5),n:e.name,k:TYPES[e.type].label+', '+RN[e.region].toLowerCase(),d:`data-act="xentry" data-id="${e.id}"`})):[];
    const body=a.length+b.length+al.length<4&&t.length>1?[...E().values()].filter(e=>!w.every(v=>e.name.toLowerCase().includes(v))&&w.every(v=>text(e).includes(v))).slice(0,6).map(e=>({s:6,n:e.name,k:'Mentions it',d:`data-act="xentry" data-id="${e.id}"`})):[];
    const seen=new Set(); return [...r,...al,...a,...b,...body].sort((p,q)=>p.s-q.s).filter(o=>{ const k=o.n.toLowerCase(); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0,14); }
  // One wrong, missing or extra letter still finds the word.
  const near1=(a,b)=>{ if(Math.abs(a.length-b.length)>1) return false; let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i); };
  let words=null; const mend=q=>{ words??=[...new Set([...E().values()].map(e=>e.name).concat(NAMES.map(o=>o.n)).join(' ').toLowerCase().match(/[a-z]{4,}/g))]; return q.toLowerCase().split(/\s+/).map(w=>w.length<4||words.some(k=>k.startsWith(w))?w:words.find(k=>near1(w,k))||words.find(k=>near1(w,k.slice(0,w.length)))||w).join(' '); };
  function find(q){ x.find=q; const el=$('#xres'); if(!el) return; if(!q.trim()) return suggest(); el.classList.remove('tips'); let r=results(q); if(!r.length) r=results(mend(q)); el.hidden=!q.trim(); el.innerHTML=r.map(o=>`<button ${o.d}><strong>${esc(o.n)}</strong><span>${esc(o.k)}</span></button>`).join('')||'<p>Nothing by that name. Try a shorter word.</p>'; }
  // Before anything is typed: what was open last, and the regions.
  function suggest(){ const el=$('#xres'); if(!el||x.find.trim()) return; const rec=app.recent().slice(0,4); el.classList.add('tips'); el.hidden=false; el.innerHTML=`${rec.length?`<h2>Recent</h2>${rec.map(e=>`<button data-act="xentry" data-id="${e.id}"><strong>${esc(e.name)}</strong><span>${TYPES[e.type].label}</span></button>`).join('')}`:''}<h2>Go to a region</h2><div class="quick">${REGIONS.map(([k,n])=>`<button data-act="xregion" data-r="${k}">${esc(n)}</button>`).join('')}</div>`; }
  const shut=()=>{ x.find=''; const i=$('#xq'); if(i){ i.value=''; i.blur(); } const e=$('#xres'); if(e) e.hidden=true; };

  function flyTo(keep){ const ms=main(); if(x.walk) return step(x.walk.i,true); if(x.sel?.mark) V.frame([x.sel.mark],undefined,{min:9,side:x.sel.side,keep}); else if(ms.length) V.frame(ms,undefined,{side:x.sel?.side,min:6,keep}); else if(x.region) V.region(x.region); }
  const actions={
    xlayer(b){ const l=b.dataset.l; if(x.bad.has(l)) return actions.xretry(); const on={...S.on,[l]:!S.on[l]}; if(S.only) S.only=null; if(on[l]&&l==='muscle'&&S.peel>50){ S.peel=0; x.peel=14; } if(on[l]&&l==='muscle') V.load('muscle').then(()=>Promise.all([V.load('nerve'),V.load('vessel'),V.load('joint')])).catch(()=>{}); set({on,ghost:S.ghost,extra:S.extra}); dock(); },
    xlook(b){ V.look(b.dataset.v); still(b.dataset.v); $('#looks').classList.remove('open'); $('.viewbtn')?.setAttribute('aria-expanded',false); }, xzoom(b){ V.zoom(+b.dataset.f); },
    xtree(){ shut(); $('#looks').classList.remove('open'); $('#x').classList.remove('layopen'); if(x.tree&&!x.closed) return actions.xclose(); push(); reset(); x.tree=true; browse(); if(narrow()) x.tall=true; sheet(); if(V.cam().d>150) V.home(); },
    xtab(b){ x.tab=b.dataset.t; sheet(); $(`#sheet [data-t=${x.tab}]`)?.focus({preventScroll:true}); },
    xgroup(b){ group(Groups.all()[+b.dataset.g]); },
    xeye(b){ const m=MODELS[+b.dataset.k]; veil([m],!V.visible(m)); set({}); },
    xgeye(b){ const ms=Groups.all()[+b.dataset.g].ms; veil(ms,!ms.some(V.visible)); set({}); },
    xkeep(){ const ms=x.group?x.group.ms:x.sel?.m?[x.sel.m]:[]; veil(ms,true,x.group?null:x.sel?.side); set({}); sheet(); },
    xundo(){ if(!x.last) return; S.hide=new Set(x.last); x.last=null; x.core=null; V.apply(); sheet(); },
    // Everything hidden, isolated or see-through goes back to solid. Layers, depth, camera and what is open stay as they are.
    xnormal(){ const was=S.only; S.hide.clear(); S.show.clear(); S.alpha.clear(); S.rest=1; S.only=null; x.last=null; x.core=null; if(x.group) S.hot=new Set(x.group.ms); set({}); sheet(); dock(); if(was) flyTo(); },
    xreset(){ S.hide.clear(); S.show.clear(); S.alpha.clear(); S.rest=1; x.last=null; x.core=null; x.peel=100; const {sel,hot,extra}=S, was=S.only; if(x.walk) step(x.walk.i); else set({...peelState(100),only:null,ghost:x.entry?S.ghost:null,extra,sel,hot}); sheet(); dock(); if(was) flyTo(); },
    xcam(){ V.home(); }, xfit(){ if(main().length||x.sel?.mark||x.region||x.walk) flyTo(true); else if(S.only) V.frame([...S.only],undefined,{keep:true}); else V.home(); },
    xhome(){ S.show.clear(); S.alpha.clear(); S.rest=1; x.last=null; reset(); x.stack=[]; x.peel=x.peel<5?0:x.peel; S.hide.clear(); base(); sheet(); dock(); V.home(); if(location.hash!=='#explore') history.replaceState(null,'','#explore'); },
    xlabels(b){ V.set({labels:!S.labels}); b.setAttribute('aria-pressed',S.labels); },
    xfocus(b){ V.set({focus:S.focus===false}); b.setAttribute('aria-pressed',S.focus!==false); },
    xalone(){ const ms=main(); if(!ms.length) return; if(S.only) set({only:null}); else set({only:new Set([...ms,...(x.pr?prints(ms):[])]),oneSide:x.sel?.side!=='l'}); sheet(); flyTo(); },
    xhide(){ if(x.group){ const g=x.group; veil(g.ms,false); group(g,true); S.hot=new Set(); V.apply(); sheet(); return; } if(!x.sel?.m) return; veil([x.sel.m],false,x.sel.side); reset(); S.sel=null; V.apply(); sheet(); },
    xdown(){ x.core&&deeper(x.core.i+1); }, xup(){ x.core&&deeper(x.core.i-1); }, xlevel(b){ deeper(+b.dataset.i); },
    xshow(){ S.hide.clear(); x.last=null; if(x.core) x.core=null; const was=S.only; S.only=null; if(x.group) S.hot=new Set(x.group.ms); set({}); sheet(); if(was) flyTo(); },
    xesc(){ if(x.core?.i) deeper(x.core.i-1); else if(x.sel||x.entry||x.region||x.walk||x.group||x.tree) actions.xclose(); else actions.xhome(); },
    xghost(){ const ms=main(); if(!ms.length) return; const thin=ms.every(m=>(S.alpha.get(m)??100)<50); ms.forEach(m=>thin?S.alpha.delete(m):S.alpha.set(m,25)); V.apply(); sheet(); },
    xprints(){ const ms=main(), p=prints(ms); x.pr=!x.pr; if(x.pr){ S.sel=null; set({extra:new Set([...(S.extra||[]),...p]),ghost:new Set(ms),hot:new Set(),oneSide:x.sel?.side!=='l',on:{...S.on,bone:true}}); if(!p.length) bar('This muscle has no attachment marks in the model.'); } else x.entry?entry(x.entry,true):set({extra:null,ghost:null}); if(x.pr) sheet(); },
    xsupply(){ const n=main().filter(m=>m.l==='nerve'); x.su=!x.su; if(!x.su){ x.entry?entry(x.entry,true):set({extra:null}); return; } const own=x.entry&&E().get(x.entry), set1=new Set(); for(const e of E().values()) if(e.type==='muscle'){ const f=Link.find(e.nerve||''); if(f.some(m=>n.includes(m))) Link.scene(e).main.forEach(m=>set1.add(m)); } if(own) Link.find([].concat(own.motor||'').join('; ')).forEach(m=>m.l==='muscle'&&set1.add(m)); S.sel=null; set({extra:set1,hot:new Set(n),oneSide:true}); sheet(); if(set1.size) V.frame([...set1,...n]); },
    xfly:flyTo,
    xbone(){ const b=MODELS.find(q=>q.n===x.sel.mark.on&&q.l==='bone'); if(b){ const side=x.sel.side; pick({m:b,side}); flyTo(); } },
    xclose(){ if(x.q) return; reset(); x.stack=[]; browse(); sheet(); dock(); if(location.hash!=='#explore') history.replaceState(null,'','#explore'); },
    xfold(){ x.closed=!x.closed; x.tall=false; $('#x').classList.toggle('closed',x.closed); sheet(); $('.fold')?.focus({preventScroll:true}); },
    xlay(){ $('#looks').classList.remove('open'); $('#x').classList.toggle('layopen'); fit(); },
    xviews(b){ b.setAttribute('aria-expanded',$('#looks').classList.toggle('open')); },
    xretry(){ x.bad.clear(); x.msg=''; bar(); trouble(); set({}); },
    xback(){ const p=x.stack.pop(); if(!p) return; if(p.entry) entry(p.entry,true); else if(p.sel){ browse(); pick(p.sel,true); flyTo(); } else if(p.group) group(p.group,true); else if(p.region){ reset(); x.region=p.region; browse(); sheet(); if(p.at) $('#sheet').scrollTop=p.at; else V.region(p.region); } else if(p.tree){ reset(); x.tree=true; browse(); sheet(); } },
    xentry(b){ shut(); if(app.route()!=='explore') app.to('x-'+b.dataset.id); else entry(b.dataset.id); },
    xpick(b){ shut(); const m=MODELS[+b.dataset.k]; if(!m) return; const s=m.s?(x.sel?.side||'r'):''; if(!S.on[m.l]&&!S.only) S.on={...S.on,[m.l]:true}, S.peel=m.d&&S.peel>m.d?Math.max(.001,m.d-.01):S.peel; if(S.only&&!S.only.has(m)) S.only=null; pick({m,side:s}); set({}); dock(); flyTo(); },
    xmark(b){ shut(); const m=Link.marks[+b.dataset.i]; if(!S.on.bone) S.on.bone=true; x.peel=100; base(); pick({mark:m,side:m.s?'r':''}); const g=V.RGN[regionAt(m.p)]; V.frame([m],m.p[2]<g[2]-1.5?'back':'front',{min:11}); dock(); },
    xregion(b){ shut(); pick({region:b.dataset.r}); },
    xwalk(b){ if(app.route()!=='explore'){ app.to('w-'+b.dataset.id); return; } push(); reset(); walk(b.dataset.id); },
    xstep(b){ const i=+b.dataset.i, w=x.walk; if(w.blind&&i===w.i&&!w.shown){ w.shown=true; sheet(); $('#sheet')?.querySelector('.now')?.scrollIntoView({block:'nearest'}); return; } step(i); $('#sheet')?.querySelector('.now')?.scrollIntoView({block:'nearest'}); },
    xquiz(b){ app.quiz3(b.dataset.r); },
    // words in entry text that name a structure
    span3(b){ const ms=Link.find(b.textContent); if(app.route()!=='explore'){ x.pending=b.textContent; app.to('explore'); return; } light(ms); }
  };
  function light(ms){ const k=ms.find(m=>m.mark), solid=ms.filter(m=>!m.mark); if(!solid.length&&k){ V.frame([k],undefined,{min:11}); return; } if(!solid.length) return; if(x.walk){ bar(''); V.frame(solid,undefined,{min:9}); return; } S.sel=null; set({extra:new Set([...(S.extra||[]),...solid]),hot:new Set(solid.filter(m=>m.l!=='bone')),ghost:null}); V.frame(solid,undefined,{min:9}); }

  const still=v=>document.querySelectorAll('#looks [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
  V.on({pick,still,change:()=>{ if($('#undo')) eyes(); },load(l,f){ const n=LAYERS.find(q=>q[0]===l)?.[1].toLowerCase(), b=$(`[data-act=xlayer][data-l=${l}]`); f<0?x.bad.add(l):x.bad.delete(l); if(f>=0&&!x.bad.size) x.msg=''; if(b) b.style.setProperty('--p',f>0&&f<1?f:0); if(f<0||f===1) trouble(); bar(f<0?`The ${n} layer did not download`:f<1?`Loading ${n}, ${Math.round(f*100)}%`:'',f>=0&&f<1); }});
  async function open(arg){
    const el=$('#stage'); if(!el) return; try{ await V.mount(el); }catch(e){ const net=/import|module|fetch/i.test(e?.message||''); el.innerHTML=`<div class="nogl"><p>${net?'The 3D engine did not download. Check your connection and open Osteon again. Until then, use the map below.':'3D is not available in this browser. Turn on hardware acceleration, or use the map below.'}</p>`+SKELETON(r=>[...E().values()].filter(e=>e.region===r).length)+'</div>'; return; }
    if($('#stage')!==el) return; x.q=null; S.quiz=false; dock(); sheet();
    const first=!x.seen; x.seen=true; const early=!arg&&!x.pending&&first&&(x.entry||x.sel||x.region||x.walk);
    if(early){ V.home(1); if(x.walk) step(x.walk.i,true); else if(x.entry) entry(x.entry,true); else { base(); if(x.sel?.m) S.sel={m:x.sel.m,side:x.sel.side}; set({}); sheet(); flyTo(); } return; }
    if(arg.startsWith('w-')) walk(arg.slice(2)); else if(arg.startsWith('r-')&&RN[arg.slice(2)]){ reset(); x.region=arg.slice(2); base(); sheet(); if(first) V.home(1); V.region(x.region); } else if(arg){ if(first) V.home(1); entry(arg); }
    else if(x.pending){ const t=x.pending; x.pending=''; reset(); base(); sheet(); light(Link.find(t)); }
    else if(first||x.was3){ x.was3=false; reset(); base(); V.home(first?1:700); } else if(x.walk) step(x.walk.i); else if(x.entry) entry(x.entry,true); else base();
  }
  // Small stages elsewhere: Today, a card, a question.
  async function stage(el,mode,o){ if(!el.offsetParent){ if(mode!=='quiz') x.q=null; return; } try{ await V.mount(el); }catch{ el.classList.add('off'); return; } if(!el.isConnected) return; x.was3=true; V.inset(mode==='quiz'?[el.clientWidth<760?64:84,Math.max(110,$('.qbar')?.offsetHeight+24||0),($('.ask')?.offsetHeight||80)+20]:mode==='home'?[0,44]:[0,0]); x.q&&mode!=='quiz'&&(x.q=null); x.walk=null;
    if(mode==='home'){ set({...clear(),on:{bone:true,joint:true},peel:0,labels:true,plain:true}); V.home(1); }
    if(mode==='quiz') qscene();
    if(mode==='card'){ const s=Link.scene(o.e), ms=s.main.filter(m=>!m.mark); set({...clear(),plain:true,on:{bone:true},peel:0,extra:new Set(ms),hot:new Set(ms.filter(m=>m.l!=='bone')),ghost:ms.every(m=>m.l==='bone')?new Set(MODELS.filter(m=>m.l==='bone'&&!ms.includes(m))):null,quiz:!o.open,oneSide:true,aside:o.e.region}); if(o.fly) V.frame(big(ms)?focus(ms,o.e.region):ms,backish(o.e)==='back'?'back':s.view,{min:16,pad:1.6}); } }
  document.addEventListener('input',e=>{ const f=e.target; if(f.id!=='fade1'&&f.id!=='fade2') return; const v=+f.value; f.nextElementSibling.textContent=v+'%'; if(f.id==='fade2') V.fade(v/100); else { V.live(); main().forEach(m=>v<100?S.alpha.set(m,v):S.alpha.delete(m)); V.apply(); $('#sheet [data-act=xghost]')?.setAttribute('aria-pressed',v<50); } state(); });
  // Rows are written when a group is opened, so a long list costs nothing until it is read.
  document.addEventListener('toggle',e=>{ const d=e.target, id=d.dataset?.g; if(id==null||!d.closest('.tree')) return; d.open?x.open.add(+id):x.open.delete(+id); const u=d.querySelector('ul'); if(d.open&&!u.children.length){ u.innerHTML=rows(Groups.all()[+id].ms); eyes(); } },true);
  // However fast the finger moves, the model is peeled once per picture.
  let peeling=0; const slide=()=>{ peeling=0; if(!$('#peel')||x.q) return; const keep=x.sel; if(x.entry||x.walk){ reset(); sheet(); } set({...clear(),...peelState(x.peel),sel:keep?.m&&S.on[keep.m.l]?S.sel:null}); dock(); };
  document.addEventListener('input',e=>{ if(e.target.id==='xq') find(e.target.value); if(e.target.id==='peel'){ x.peel=+e.target.value; V.live(); $('#peelv').textContent=level(x.peel); peeling||=requestAnimationFrame(slide); } });
  document.addEventListener('keydown',e=>{ if(app.route()!=='explore'||x.q||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.id!=='peel'||document.querySelector('dialog[open]')) return; const v={1:'front',2:'back',3:'side',4:'inside',5:'top',6:'under'}[e.key]; if(v){ V.look(v); still(v); return; } const f={d:'xdown',u:'xup',Escape:'xesc',h:'xhide',i:'xalone',a:'xshow',f:'xfit',0:'xcam',l:'xtree'}[e.key]; if(f){ e.preventDefault(); actions[f](); } });
  document.addEventListener('change',e=>{ if(e.target.id==='blind'){ x.walk.blind=e.target.checked; step(x.walk.i); } });
  document.addEventListener('focusin',e=>{ if(!e.target.closest?.('.xfind')){ const r=$('#xres'); if(r) r.hidden=true; } else if(e.target.id==='xq') find(x.find); });
  document.addEventListener('pointerdown',e=>{ if(!e.target.closest?.('.xfind')){ const r=$('#xres'); if(r) r.hidden=true; } if(!e.target.closest?.('.looks,.viewbtn')&&$('#looks.open')){ $('#looks').classList.remove('open'); $('.viewbtn').setAttribute('aria-expanded',false); } });
  // With the layers open on a small screen, a tap outside only closes them.
  document.addEventListener('pointerdown',e=>{ if(!$('.compact.layopen')||e.target.closest?.('.lay,.laybtn')) return; $('#x').classList.remove('layopen'); fit(); if(!e.target.closest?.('#stage')) return; e.stopPropagation(); const eat=c=>{ if(c.target.closest?.('#stage')) c.stopPropagation(); }; document.addEventListener('click',eat,{capture:true,once:true}); setTimeout(()=>document.removeEventListener('click',eat,true),600); },true);
  document.addEventListener('keydown',e=>{ if(!e.target.closest?.('.xfind')) return; if(e.key==='Escape'){ shut(); $('#stage')?.querySelector('canvas')?.focus?.(); return; } if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return; const l=[$('#xq'),...document.querySelectorAll('#xres button')], i=l.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1); e.preventDefault(); l[Math.max(0,Math.min(l.length-1,i))]?.focus(); });
  // Phone: pull the panel by its header. Down folds it, up opens it, further up fills the screen.
  let pull=null; document.addEventListener('pointerdown',e=>{ const h=e.target.closest?.('.sheet header'); const link=e.target.closest('button'); if(!h||!narrow()||link?.matches('[aria-label]')) return; const s=$('#sheet'); pull={id:e.pointerId,y:e.clientY,h:s.offsetHeight,s}; h.setPointerCapture?.(e.pointerId); });
  document.addEventListener('pointermove',e=>{ if(pull?.id!==e.pointerId) return; const max=$('#x').clientHeight-64; Object.assign(pull.s.style,{height:Math.max(64,Math.min(max,pull.h+pull.y-e.clientY))+'px',maxHeight:'none'}); });
  const drop=e=>{ if(pull?.id!==e.pointerId) return; const d=e.type==='pointercancel'?0:pull.y-e.clientY, s=pull.s; pull=null; s.style.height=s.style.maxHeight=''; if(Math.abs(d)<24) return; const eat=c=>{ c.stopPropagation(); c.preventDefault(); }; document.addEventListener('click',eat,{capture:true,once:true}); setTimeout(()=>document.removeEventListener('click',eat,true),80); if(d>0) x.closed?x.closed=false:x.tall=true; else x.tall?x.tall=false:x.closed=true; const at=s.scrollTop; sheet(); s.scrollTop=at; };
  document.addEventListener('pointerup',drop); document.addEventListener('pointercancel',drop);
  return {html,open,stage,actions,quiz,x,settle,answer,check,under,hint,leave,kindOf,regOf,qview,look:v=>V.look(v),zoom:f=>V.zoom(f),next(){ x.q.i++; },find,results};
};
