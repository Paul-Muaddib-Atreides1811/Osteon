{
const $=s=>document.querySelector(s), main=$('#main');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const RN=Object.fromEntries(REGIONS), arr=v=>Array.isArray(v)?v:v?[String(v)]:[];
// Lower-case a name inside a sentence, but leave abbreviations and people's names alone.
const low=n=>/^([A-Z][A-Z\d]|[A-Z]['\d]|Kocher|Guyon|Lisfranc|Struthers|Testut|Grayson|Neviaser|Bennett|Monteggia|Galeazzi|Maisonneuve|Dupuytren|De Q|Achilles|Morton|Meralgia|Spurling|Hoffmann|Babinski|Hawkins|Jobe|Hornblower|O'Brien|Speed|Watson|Durkan|Phalen|Finkelstein|Allen|Froment|Bunnell|Elson|Trendelenburg|Thomas|Ober|Ely|Stinchfield|Barlow|Ortolani|Lachman|McMurray|Thompson|Coleman|Mulder|Judet|Zanca|Stryker|Harris|Q angle)/.test(n)?n:n[0].toLowerCase()+n.slice(1);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const opt=(list,sel)=>list.map(([v,t])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(t)}</option>`).join('');
const regionOpts=(sel,all='All regions')=>opt([...(all?[['',all]]:[]),...REGIONS],sel);

// Entries: built-in content with your own additions and edits laid over it.
// An entry you edited in an older release cannot know the newer fields, so it borrows them from the built-in one.
const late=e=>{ const b=BASE.find(b=>b.id===e.id); return b?Object.fromEntries(Object.entries(TYPES[e.type].fields).filter(([k,d])=>(d.v||0)>(e.v||0)&&b[k]&&(k!=='deep'||arr(e.layers).length===b.layers.length)).map(([k])=>[k,b[k]])):{}; };
// The borrowed parts come with their sources, added to the ones the older edit already names.
const cited=e=>{ const b=BASE.find(b=>b.id===e.id); return (e.v||0)<7&&b?.src?{src:[...new Set([e.src,b.src].flatMap(s=>String(s||'').split('; ')).filter(Boolean))].join('; ')}:{}; };
let E=new Map(), C=new Map(), P=new Map();
function rebuild(){
  E=new Map(BASE.map(e=>[e.id,e]));
  for(const r of Store.all('entry')) if(r.entry&&r.key==='entry-'+r.entry.id&&TYPES[r.entry.type]&&RN[r.entry.region]&&r.entry.name) E.set(r.entry.id,{...late(r.entry),...r.entry,...cited(r.entry),mine:true});
  C=new Map();
  for(const e of E.values()) for(const [f,d] of Object.entries(TYPES[e.type].fields)) if(d.card&&arr(e[f]).length&&!(d.own&&String(e[f])===String(BASE.find(b=>b.id===e.id)?.[f])))
    C.set(e.id+'-'+f,{id:e.id+'-'+f,e,f,q:d.card.replace('{n}',low(e.name)).replace('{prompt}',e.prompt||e.name)});
  for(const e of E.values()) if(isOwn(e)) C.set(e.id+'-see',{id:e.id+'-see',e,f:'see',see:true,q:`Name the highlighted ${e.type==='muscle'?'muscle':e.type}`});
  P=new Map(Store.all('plate').map(p=>[p.key.slice(6),{...p,id:p.key.slice(6),labels:arr(p.labels),region:RN[p.region]?p.region:'shoulder'}]));
  for(const p of P.values()) for(const l of p.labels){ const id='plate-'+p.id+'-'+l.id; C.set(id,{id,e:{id:'plate-'+p.id,region:p.region,type:'plate',name:p.title},plate:p,label:l,q:l.w?'What is under the red cover?':'What is at the red pin?'}); }
}
// An entry about one structure that the 3D model has.
const isOwn=e=>['muscle','nerve','vessel','ligament','bone'].includes(e.type)&&!SCENES[e.id]&&Link.scene(e).main.some(m=>!m.mark&&(e.type!=='bone'||m.l==='bone'));
const srs=id=>Store.get('srs-'+id), cardsOf=e=>[...C.values()].filter(c=>c.e.id===e.id);
const settings=()=>{ const s={focus:'',perDay:15,...Store.get('set-main')}; return {...s,focus:RN[s.focus]?s.focus:'',perDay:+s.perDay||0}; };
// What is known about a card's past. Counting began with 5.0, so an older card says since when.
const past=s=>{ if(!s) return 'New card.'; const d=today()-lastDay(s), on=n=>new Date(n*864e5).toLocaleDateString(undefined,{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}); return `Last answered ${d<1?'today':d===1?'yesterday':d+' days ago'}.${s.n?` ${s.since?`Since ${on(s.since)}: a`:'A'}nswered ${s.n} ${s.n===1?'time':'times'}, missed ${s.bad||0}.`:''}`; };
// Cards answered per day, one record per device so that two devices do not overwrite each other. The key starts with set- because
// older versions of the app, on a device not updated yet, only pass on the kinds of record they know.
const device=(()=>{ try{ let d=localStorage.getItem('osteon-device'); if(!/^[a-z0-9]{4}$/.test(d||'')) localStorage.setItem('osteon-device',d=Math.random().toString(36).slice(2,6).padEnd(4,'0')); return d; }catch{ return 'this'; } })();
const tally=(day,n,ok)=>{ const k=`set-day-${day}-${device}`, o=Store.get(k), add=(a,b)=>Math.max(0,(+a||0)+b); Store.put(k,{kind:'day',d:day,n:add(o?.n,n),ok:add(o?.ok,ok)}); };
const learned=c=>(srs(c.id)?.ivl||0)>=7;
function plan(){
  const t=today(), {focus,perDay}=settings(), due=[], fresh=[]; let done=0;
  for(const c of C.values()){ const s=srs(c.id); if(!s) fresh.push(c); else { if(s.first===t) done++; if(s.due<=t) due.push(c); } }
  const mixed=shuffle(fresh); if(focus) mixed.sort((a,b)=>(b.e.region===focus)-(a.e.region===focus));
  // The longest overdue for its interval comes first, in case there is no time for all of them.
  const late=c=>{ const s=srs(c.id); return (t-s.due)/Math.max(1,s.ivl); };
  return {due:shuffle(due).sort((a,b)=>late(b)-late(a)),fresh:mixed.slice(0,Math.max(0,perDay-done))};
}
// What was opened last, on this device only.
const seen=id=>{ try{ localStorage.setItem('osteon-recent',JSON.stringify([id,...seenIds().filter(i=>i!==id)].slice(0,12))); }catch{} };
const seenIds=()=>{ try{ const a=JSON.parse(localStorage.getItem('osteon-recent')||'[]'); return Array.isArray(a)?a:[]; }catch{ return []; } }, recent=()=>seenIds().map(i=>E.get(i)).filter(Boolean);
const recentList=n=>{ const l=recent().slice(0,n); return l.length?`<section class="sect"><h2>Continue</h2><ul class="list tight">${l.map(e=>`<li><a href="#e-${e.id}"><strong>${esc(e.name)}</strong><span>${TYPES[e.type].label}, ${RN[e.region].toLowerCase()}</span></a></li>`).join('')}</ul></section>`:''; };
const ico=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, IC={back:'<path d="m15 18-6-6 6-6"/>',down:'<path d="m6 9 6 6 6-6"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',find:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',plate:'<path d="M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4"/>',lost:'<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5.500M12 16.300v.2"/>'};
const empty=(i,h,p,a='')=>`<div class="empty">${ico(IC[i])}<h2>${h}</h2><p>${p}</p>${a?`<div class="row">${a}</div>`:''}</div>`;
const prog=(a,b,l)=>`<div class="prog" role="progressbar" aria-label="${l}" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><b style="width:${b?a/b*100:0}%"></b></div>`;
const page=(h,p='',a='')=>`<header class="phead"><div><h1>${h}</h1>${p?`<p class="soft">${p}</p>`:''}</div>${a?`<div class="row">${a}</div>`:''}</header>`;
// Words that name a structure open it in 3D.
const rich=(t,region)=>{ t=String(t??''); let o='',at=0; for(const s of Link.spans(t,region)){ if(s.at<at) continue; o+=esc(t.slice(at,s.at))+`<button type="button" class="t3" data-act="span3"${s.say?` value="${esc(s.say)}"`:''}>${esc(s.text)}</button>`; at=s.at+s.len; } return o+esc(t.slice(at)); };
const doi=t=>esc(t).replace(/doi (10\.\d+\/[^\s;,]+)/g,'<a href="https://doi.org/$1" target="_blank" rel="noopener">doi $1</a>');
const show=(e,f,plain)=>{const v=arr(e[f]), t=plain?esc:f==='src'?doi:x=>rich(x,e.region); if(f==='aka'||f==='parts') return esc(v.join(', ')); return v.length>1?(f==='layers'?'<ol>':'<ul>')+v.map(x=>`<li>${t(x)}</li>`).join('')+(f==='layers'?'</ol>':'</ul>'):t(v[0])};
const BOOKS={campbell:'Campbell',netter:'Netter',sobotta:'Sobotta',yokochi:'Yokochi'};
const refs=e=>{ const b=Object.keys(BOOKS).map(k=>[BOOKS[k],pagesOf(e,k),k]).filter(x=>x[1].length).map(([n,P,k])=>`<span>${n}${P.map(p=>/^\d+/.test(p)?` <button type="button" data-act="book" data-b="${k}" data-p="${parseInt(p)}">${esc(p)}</button>`:' '+esc(p)).join('')}</span>`); return b.length?`<p class="refs">${b.join('')}</p>`:''; };
// "Netter 101" under the sources is a page like any other: it goes with the page buttons, and only the rest is listed as a source.
const PAGE=/^(Campbell|Netter|Sobotta|Yokochi) (\d[\d, to]*)$/, sources=e=>String(e.src||'').split('; ').filter(Boolean), pagesOf=(e,k)=>[...new Set([...arr(e[k]),...sources(e).map(s=>s.match(PAGE)).filter(m=>m?.[1]===BOOKS[k]).map(m=>m[2])].join(', ').split(/,\s*/).filter(Boolean))];
const facts=(e0,only)=>{ const e={...e0,src:sources(e0).filter(s=>!PAGE.test(s)).join('; ')}, h=Object.entries(TYPES[e.type].fields).filter(([f])=>!BOOKS[f]&&f!=='site'&&f!=='deep'&&arr(e[f]).join('')&&(!only||only.includes(f))).map(([f,d])=>`<dt class="f-${f}">${d.label}</dt><dd class="f-${f}">${show(e,f)}</dd>`).join(''); return h&&`<dl class="facts">${h}</dl>`; },
  picture=e=>{ if(!PICTURES[e.id]) return ''; const [f,w,h,say,who,year,doi,lic,edit]=PICTURES[e.id], [,k,v]=lic.split(' '), a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
    return `<figure class="pic"><button type="button" data-act="pic" data-id="${e.id}" aria-label="Enlarge the picture of ${esc(e.name)}"><img src="images/${f}" width="${w}" height="${h}" loading="lazy" alt=""></button><figcaption>${esc(say)}<small>${esc(who)}, ${year}, ${a('https://doi.org/'+doi,'open the paper')}. Licence ${a('https://creativecommons.org/'+'licenses/'+k.toLowerCase()+'/'+v+'/',lic)}${edit?', '+edit:''}.</small></figcaption></figure>`; },
  fieldsHtml=e=>picture(e)+facts(e)+refs(e)+(/^(injury|test|imaging)$/.test(e.type)?'<p class="note">For learning. It does not replace judging the patient in front of you.</p>':'');
// Relationships as chips. In the 3D panel a chip opens the entry there, elsewhere on its own page.
const links=(e,only,in3,title=only?'In practice':'Connected')=>{ const r=Relate.of(e,E,only), chip=x=>in3?`<button data-act="xentry" data-id="${x.id}">${esc(x.name)}</button>`:`<a class="btn" href="#e-${x.id}">${esc(x.name)}</a>`, tendon=h=>TENDONS.some(t=>t[0]===h);
  return r.length?`<section class="rel">${title?`<h2>${title}</h2>`:''}${r.map(([h,es])=>`<div><h3>${tendon(h)?esc(h)+', shared with':h}</h3><div class="chips">${es.slice(0,10).map(chip).join('')}</div>${es.length>10?`<details><summary>${es.length-10} more</summary><div class="chips">${es.slice(10).map(chip).join('')}</div></details>`:''}</div>`).join('')}</section>`:''; };
const pct=v=>(v*100).toFixed(2)+'%';
// mode: study (tap a cover to lift it), card (one target), edit
const plateView=(p,mode,target,open)=>`<div class="pan" id="pan"><div class="plate ${mode}" id="plate" data-id="${p.id}" style="width:${ui.zoom*100}%;aspect-ratio:${+p.w||3}/${+p.h||4}"><img src="_blob/${encodeURIComponent(p.asset)}" alt="${esc(p.title)}" draggable="false">${p.labels.map((l,i)=>{const on=l.id===target;
  return `<button class="cov${l.w?'':' pin'}${on?' target':''}${on&&open?' up':''}" data-act="cover" data-i="${i}" style="left:${pct(+l.x)};top:${pct(+l.y)};${l.w?`width:${pct(+l.w)};height:${pct(+l.h)}`:''}" aria-label="Label ${i+1}"${mode==='card'?' tabindex="-1"':''}></button>`}).join('')}</div></div>`;
const zoomBtns=()=>`<div class="seg" role="group" aria-label="Zoom">${[1,1.75,3].map((z,i)=>`<button data-act="zoom" data-z="${z}" aria-pressed="${ui.zoom===z}">${['Fit','Closer','Closest'][i]}</button>`).join('')}</div>`;
const answer=c=>{ if(c.see) return esc(c.e.name); if(c.plate) return esc(c.label.t)||'See the label on the plate.'; const d=TYPES[c.e.type].fields[c.f]; return show(c.e,c.f,1)+(d.plus&&c.e[d.plus]?` (${esc(c.e[d.plus])})`:'')};
const SUB={muscle:'nerve',approach:'plane',fact:'prompt',space:'contents',ligament:'role',portal:'place',procedure:'landmark',injury:'why',test:'means',imaging:'kind',vessel:'origin',root:'motor',nerve:'motor',bone:'landmarks',joint:'kind'}, sub=e=>arr(e[SUB[e.type]]).join(', ');

const HAND='<path d="M9 11.500V5.300a1.600 1.600 0 0 1 3.200 0v5.200l5 1.100a2.200 2.200 0 0 1 1.700 2.500l-.700 4.200A3.200 3.200 0 0 1 15 21h-2.300a4 4 0 0 1-3-1.300L5.500 15a1.600 1.600 0 0 1 2.300-2.200z"/>';
// The question sits on top, the answer bar below. The bar always says what to do next, and has one main button.
const quiz3View=()=>{ const Q=X.x.q, q=Q.items[Q.i], d=Q.done, find=Q.mode==='find', kind=X.kindOf(q), label={landmark:'Bony landmark',ligament:'Ligament or joint',fascia:'Fascia, bursa or sheath'}[kind]||TYPES[kind].label, last=Q.i+1>=Q.items.length, touch=matchMedia('(any-pointer:coarse)').matches, fact=q.e?arr(q.e.pearl)[0]||sub(q.e):'';
  const bar=(cls,h,p,btn,i)=>`<div class="qbar ${cls}" role="group" aria-label="Your answer"><div class="qsay" role="status">${i?`<span class="mk ${cls}">${ico(i)}</span>`:''}<div><strong>${h}</strong>${p?`<p>${p}</p>`:''}</div></div><div class="row">${btn}</div></div>`;
  const low1=/, /.test(q.n)?low(q.n.split(', ')[0]):low(q.n), next=`<button class="go" data-act="q3next">${last?'See your result':'Next question'}</button>`, giveup='<button data-act="q3give">I don\'t know</button>', hint=Q.hint?'':'<button data-act="q3hint">Hint</button>';
  return `<div class="q3"><div class="host3" data-v3="quiz"></div>
    <div class="ask">${prog(Q.i+(d?1:0),Q.items.length,'Questions answered')}<div><p>Question ${Q.i+1} of ${Q.items.length}. ${label}, ${RN[X.regOf(q)].toLowerCase()}</p><h1>${find?`Find: <b>${esc(q.n)}</b>`:d||Q.shown?esc(q.n):`Name the outlined ${label.toLowerCase()}`}</h1></div><button data-act="newquiz">Stop</button></div>
    <div class="qtools" role="group" aria-label="Turn and zoom the model">${[['front','Anterior'],['back','Posterior'],['side','Lateral'],['inside','Medial']].map(([v,n])=>`<button data-act="q3look" data-v="${v}">${n}</button>`).join('')}<button data-act="q3zoom" data-f=".6" aria-label="Zoom in">${ico('<path d="M12 6v12M6 12h12"/>')}</button><button data-act="q3zoom" data-f="1.6" aria-label="Zoom out">${ico('<path d="M6 12h12"/>')}</button><button data-act="q3view">Reset</button></div>
    ${d?bar(d.ok?'yes':'no',d.ok?Q.hint?'Correct, with a hint':'Correct':find?d.picked?`Not quite. You picked ${/^another/.test(d.picked)?d.picked:'the '+esc(low(d.picked))}`:'Here it is':q.e?'Back in today\'s review':'Missed',(find&&!d.ok?`${esc(q.n)} is marked in green. `:'')+(Q.dots?'All the dots now show their names. ':'')+esc(fact),next,d.ok?'<path d="m5 12.500 4.500 4.500L19 7.500"/>':'<path d="M7 7l10 10M17 7 7 17"/>')
    :!find?Q.shown?bar('','Did you have it right?','Be strict: the grade decides when this card comes back.','<button data-act="q3mark" data-ok="">Missed it</button><button class="go" data-act="q3mark" data-ok="1">Knew it</button>'):bar('','What is it called?','Say the name, then check yourself.','<button class="go" data-act="q3show">Show name</button>')
    :Q.pick?bar('picked',Q.dots?`Is it ${Q.dots[Q.pick.dot].c}?`:'Is this your answer?',`Check it, or ${touch?'tap':'click'} another dot to change it.`,`<button class="go" data-act="q3check">Check answer</button>`,HAND)
    :Q.dots?bar('',`Which dot marks the ${esc(low1).replace(/^the /i,'')}?`,`${Q.hint?'Hint: wrong dots were taken away. ':''}${touch?'Tap':'Click'} its letter. Faded dots are on the far side.`,`${giveup}${Q.dots.length>2?hint:''}`,HAND)
    :bar('','Setting up the question','One moment while the model gets ready.',giveup,HAND)}</div>`; };
// An approach is read in ten steps. A step without a checked source says so.
const chkd=id=>Store.get('chk-'+id)?'Checked by you':'Not yet checked by you', APSEC=['Overview','Indications','Positioning','Surface anatomy','Superficial anatomy','Deep anatomy','Nerves and vessels','Structures at risk','Clinical and surgical relevance','Test yourself'], APJUMP=['Overview','Indications','Position','Surface','Superficial','Deep','Nerves and vessels','At risk','Relevance','Test'];
const approachHtml=e=>{
  const id=e.id, L=arr(e.layers), n=L.length, d=+e.deep>1&&+e.deep<=n?+e.deep-1:0, cols=['#d9ab8c','#e2c9a4','#c9836f','#b25a4c','#a8453b','#b98d7a','#d6c7ab','#e9dcc3'], site=[...SITES,NOSITE].find(s=>s[0]===siteOf(e)), text=f=>e[f]?`<p>${rich(e[f],e.region)}</p>`:'';
  const list=(a,b)=>a<b?`<ol class="layers">${L.slice(a,b).map((x,i)=>`<li style="--c:${cols[Math.round((a+i)/Math.max(1,n-1)*(cols.length-1))]}"><span>${a+i+1}. ${rich(x,e.region)}</span></li>`).join('')}</ol>`:'', see=(...bs)=>bs.some(Boolean)?`<div class="row">${bs.filter(Boolean).map(([at,t])=>`<button data-act="xwalk" data-id="${id}" data-at="${at}">${t}</button>`).join('')}</div>`:'';
  const cards=cardsOf(e).length, body=[
    `<dl class="facts"><dt>Site</dt><dd>${site===NOSITE?site[1]:`<a class="tag2" href="#a-${site[0]}">${site[1]}</a>`}</dd><dt>Steps</dt><dd>${n} from skin to bone${d?`, the deep part starts at step ${d+1}`:''}</dd><dt>Review</dt><dd id="apchk">${chkd(id)}</dd></dl>${facts(e,['formal','aka','cls','parts','src'])}${refs(e)}`,
    text('use'), text('position'), facts(e,['surface','incision']),
    d?list(0,d)+see([0,'See these layers in 3D']):n?'<p class="soft">Not split into superficial and deep. Give the number of the first deep layer under Edit.</p>':'',
    facts(e,['plane','bounds'])+list(d,n)+see(n&&[d,'See these layers in 3D'],CORRIDOR[id]&&['c','Show the way in'])+links(e,/^Muscles and/,0,''),
    links(e,/^Structures at risk/,0,'')+facts(e,['protect','vary']),
    arr(e.danger).length?`<div class="danger">${show(e,'danger')}</div>${see(['r','See them in 3D'])}`:'',
    facts(e,['pearl','compl','extend']),
    `<div class="row"><button class="go" data-act="casequiz" data-id="${id}">Quiz on this approach</button>${cards?`<button data-act="drill" data-id="${id}">Drill ${cards} cards</button>`:''}${n?`<button data-act="xwalk" data-id="${id}" data-at="b">Recite the layers in 3D</button>`:''}</div><p class="soft small" id="casemsg" role="status">The quiz asks for the plane and for the next step. What you miss comes back in today's review.</p>`];
  return `<nav class="jump" aria-label="Sections">${APJUMP.map((t,i)=>`<button data-act="jump" data-n="${i+1}"><b>${i+1}</b>${t}</button>`).join('')}</nav>${APSEC.map((t,i)=>`<section class="apsec" id="ap${i+1}" tabindex="-1"><h2><b>${i+1}</b>${t}</h2>${body[i]||'<p class="soft">Nothing here yet: no checked source.</p>'}</section>`).join('')}`; };
// Groups of the Library list that are folded up, on this device only.
let shut=new Set(); try{ shut=new Set(JSON.parse(localStorage.getItem('osteon-shut')||'[]')); }catch{}
const fold=()=>{ try{ localStorage.setItem('osteon-shut',JSON.stringify([...shut])); }catch{} const b=$('.foldall'), any=!!$('.grp[open]'); if(b){ b.dataset.shut=any?1:''; b.textContent=any?'Collapse all':'Expand all'; } };
const views={
  explore(){ return X.html(); },
  about(){ return `<div class="wrap narrow"><a class="back gear" href="#data">${ico(IC.back)}Settings</a><h1>Sources and licence</h1><h2>3D anatomy</h2><p>BodyParts3D, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/">CC BY-SA 2.1 Japan</a>.</p><p><a href="https://www.z-anatomy.com">Z-Anatomy</a>, the open source atlas of anatomy, licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p><p>Changes made here: musculoskeletal parts only, left side mirrored from the right, meshes simplified and recoloured, some names changed to common surgical usage, some origin and insertion marks corrected. The files in the models folder are shared under CC BY-SA 4.0.</p><p>The model shows one idealised adult male. Nerves and vessels vary between patients, and their drawn course is approximate. Do not plan an incision from it.</p><h2>MRI studies</h2><p>Real, anonymised scans under open licences. Each study names its source and licence under Study in the reading panel.</p><ul>${Mr.studies.map(x=>`<li><b>${esc(x.title)}.</b> ${x.src}</li>`).join('')}</ul><p>The patient numbers are made up. The teaching texts and answers were written for Osteon from the pictures, no radiologist has checked them, and the 8-bit pictures are for learning only. Your own DICOM files are read with dicomParser (MIT, Chris Hafey).</p><h2>Text</h2><p>Written for this app from Netter's Concise Orthopaedic Anatomy, 2nd edition (Thompson, 2010). Page numbers are the printed ones. Sobotta and Yokochi pages come from each atlas's own index. The book predates current treatment guidance, so treatment is left out.</p><p>The normal MRI texts and the list "Normal, but looks like disease" were checked against Musculoskeletal Imaging: The Requisites, 4th edition (Manaster, May and Disler), MRI for Orthopaedic Surgeons (Khanna), Musculoskeletal MRI (Hegazi and Wu) and MRI of the Spine (Morrison, Carrino and Flanders), with printed page numbers. Structure names on the normal knees, shoulders, ankles, feet and spines were compared with Sectional Anatomy by MRI and CT, 5th edition (Anderson, Fox and Nacey), on selected slices of each region, not on every slice. Part of the muscle and vessel outlines on the spine come from TotalSegmentator MRI, an open computer model (Apache 2.0), and were checked by eye. All of it is in new words. No page or picture of these books is in the app.</p><p>Surgical approaches come mainly from Campbell's Operative Orthopaedics, 14th edition, in new words, with Netter second. Measured distances and complication rates come from papers in PubMed, linked on each approach. Where no source was found, the page says so. They teach anatomy. They are not a guide for operating on a patient, and nobody but you has checked them: tick the box on a page once you have.</p><p>Clinical pages (injuries, tests, imaging, and what is lost when a nerve or vessel is hurt) follow Netter, with Campbell and studies from PubMed for how well a test or scan performs. The figures come from the abstracts, linked under Other sources. "Less certain" and "Limitations" mark what studies disagree on, or what has changed since Netter was printed. None of it replaces clinical judgment for a patient.</p><h2>X-rays and scans</h2><p>The pictures on injury and imaging pages come from published open-access papers, through the PubMed Central open-access collection of the US National Library of Medicine, which does not endorse this app and may hold newer versions. Each picture names its authors, paper and licence. Some were cropped, all were made smaller to load fast, and the captions are new words based on the authors' own. No radiologist has checked the choice.</p><p>Anatomical names follow the 3D model, which uses Terminologia Anatomica. Variations come from Netter and from Sobotta, on the pages given. Sarcoma staging is from Enneking, Spanier and Goodman, 1980 (<a href="https://pubmed.ncbi.nlm.nih.gov/7449206/">PubMed</a>).</p><p>Where Netter gives no blood supply for a muscle, it comes from StatPearls, in new words. Those facts were read in search excerpts and not in the full articles, so check them before you rely on them: ${'NBK546633 NBK537216 NBK534856 NBK539810 NBK538193 NBK557509 NBK519497 NBK557420 NBK539705 NBK536941 NBK532881 NBK567762 NBK537074 NBK535407'.split(' ').map(n=>`<a href="https://www.ncbi.nlm.nih.gov/books/${n}/">${n}</a>`).join(', ')}.</p></div>`; },
  home(){
    const p=plan(), n=p.due.length+p.fresh.length, s=settings();
    const bars=REGIONS.map(([r,name])=>{const cs=[...C.values()].filter(c=>c.e.region===r),k=cs.filter(learned).length;return `<a href="#r-${r}"><span>${name}</span>${prog(k,cs.length,name+' learned')}<span>${k}/${cs.length}</span></a>`}).join('');
    const next=[...E.values()].filter(e=>e.type==='approach'&&(!s.focus||e.region===s.focus)); const ap=next.length?next[today()%next.length]:null;
    const known=[...C.values()].filter(learned).length, day=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
    return `<div class="home"><section class="hero"><div class="host3" data-v3="home"></div><p class="hint">${matchMedia('(pointer:coarse)').matches?'Tap':'Click'} a region to open it in 3D</p></section><section class="side">
    <header><div><h1>Today</h1><p>${esc(day)}</p></div><a class="btn ib gear" href="#data" aria-label="Settings">${ico(IC.gear).replace('<svg','<svg width="22" height="22"')}</a></header>
    <section class="due" aria-label="Cards for today"><div class="nums"><div><b>${p.due.length}</b><span>To review</span></div><div><b>${p.fresh.length}</b><span>New</span></div><div><b>${known}</b><span>Cards learned</span></div></div>
    <div class="row">${n?'<button class="go" data-act="review">Start review</button>':'<a class="btn go" href="#quiz">Take a quiz</a>'}<button data-act="quiz3" data-r="${s.focus}">Find it in 3D</button></div>
    <label class="inline">My rotation<select id="focus" style="flex:1">${regionOpts(s.focus,'All regions')}</select></label></section>
    ${Marks.next()}
    ${ap?`<section class="tcase"><p>Approach of the day</p><h2>${esc(ap.name)}</h2><p class="soft">${esc(ap.use)}</p><div class="row"><button data-act="xwalk" data-id="${ap.id}">Walk through in 3D</button><a class="btn ib" style="width:auto;padding:0 12px" href="#e-${ap.id}">Read it</a></div></section>`:''}
    ${recentList(4)}
    <section class="sect"><h2>Cards learned by region</h2><div class="bars">${bars}</div><p class="soft small" style="margin-top:8px">A card counts as learned once its next review is a week or more away.</p><div class="row"><a class="btn" href="#stats">See your progress</a></div></section>
    <footer><p id="status" role="status"></p><p>Written mainly from Netter's Concise Orthopaedic Anatomy, 2nd ed. (2010), and for approaches from Campbell's Operative Orthopaedics, 14th ed., with page numbers. For learning, not for treating patients. 3D anatomy: <a href="#about">sources and licence</a></p></footer></section></div>`},
  hits(){
    const f=ui.filter, q=f.q.toLowerCase().split(/\s+/).filter(Boolean), cases=ui.mode==='cases';
    const at=new Map(), hit=[...E.values()].filter(e=>(!f.region||e.region===f.region)&&(cases?e.type==='approach'&&(!f.site||siteOf(e)===f.site):!f.type||e.type===f.type)&&(!f.sub||subsOf(e).includes(f.sub))&&(!q.length||(at.set(e.id,Relate.score(e,E,q)),at.get(e.id)>=0)));
    if(q.length) hit.sort((a,b)=>at.get(a.id)-at.get(b.id));
    const groups=(cases?[...SITES,NOSITE].map(([k,n])=>[n,hit.filter(e=>siteOf(e)===k),'site-'+k]):Object.entries(TYPES).map(([k,d])=>[d.plural,hit.filter(e=>e.type===k),k])).filter(g=>g[1].length);
    if(q.length) groups.sort((a,b)=>at.get(a[1][0].id)-at.get(b[1][0].id));
    const open=q.length?()=>true:k=>!shut.has(k), any=groups.some(g=>open(g[2]));
    return (groups.length>1&&!q.length?`<button class="foldall" data-act="foldall" data-shut="${any?1:''}">${any?'Collapse all':'Expand all'}</button>`:'')+groups.map(([n,es,k])=>`<details class="grp" data-g="${k}"${open(k)?' open':''}><summary><h2>${cases?'':dot(es[0].type)}${n} <small>${es.length}</small></h2>${ico(IC.down)}</summary><ul class="list">${es.map(e=>`<li><a href="#e-${e.id}"${e.id===arg?' aria-current="true"':''}><strong>${esc(e.name)}</strong><span>${at.get(e.id)>=4?'Related to your search':esc(cases?e.use:sub(e))}</span></a></li>`).join('')}</ul></details>`).join('')||empty('find','Nothing matches','Try a shorter word, clear the filters, or add the entry yourself.','<button data-act="clearf">Clear filters</button><a class="btn" href="#add">Add entry</a>')},
  split(){
    const f=ui.filter, cases=ui.mode==='cases';
    return `<div class="split${arg?' has':''}"><aside class="pane" id="pane">${f.region||f.type||f.sub||f.site?`<button class="back" data-act="clearf">${ico(IC.back)}${cases?'All approaches':'All entries'}</button>`:''}<div class="phead"><h1>Library</h1>${cases?'':'<a class="btn" href="#add">Add entry</a>'}</div><div class="seg wide" role="group" aria-label="Show"><a href="#atlas"${cases?'':' aria-current="true"'}>Everything</a><a href="#cases"${cases?' aria-current="true"':''}>Approaches</a></div>
    <div class="filters"><label class="full"><span class="vh">Search</span><input id="q" type="search" value="${esc(f.q)}" placeholder="${cases?'Search approaches':'Name, abbreviation or topic'}"></label>${cases?`<label class="full"><span class="vh">Site</span><select id="fa">${opt([['','All sites'],...SITES],f.site||'')}</select></label>`:`<label><span class="vh">Region</span><select id="fr">${regionOpts(f.region)}</select></label><label><span class="vh">Type</span><select id="ft">${opt([['','All types'],...Object.entries(TYPES).map(([k,d])=>[k,d.plural])],f.type)}</select></label>`}<label class="full"><span class="vh">Subspecialty</span><select id="fs">${opt([['','All subspecialties'],...Object.entries(SUBS)],f.sub||'')}</select></label></div>
    <div id="hits">${views.hits()}</div></aside><section class="detail" id="detail">${views.detail()}</section></div>`},
  detail(){ return arg?views.entry(arg):`<div class="wrap narrow">${empty('find',ui.mode==='cases'?'Pick an approach':'Pick an entry',ui.mode==='cases'?'Each one can be walked through in 3D, from skin to bone.':'Underlined words in an entry open that structure in 3D.')}${ui.mode==='cases'?`<section class="sect"><h2>Browse by site</h2><div class="regions">${SITES.map(([k,n])=>`<a href="#a-${k}">${n}<span>${[...E.values()].filter(e=>e.type==='approach'&&siteOf(e)===k).length}</span></a>`).join('')}</div></section>${recentList(6)}`:`${recentList(6)}<section class="sect"><h2>Browse by region</h2><div class="regions">${REGIONS.map(([k,n])=>`<a href="#r-${k}">${n}<span>${[...E.values()].filter(e=>e.region===k).length}</span></a>`).join('')}</div></section><section class="sect"><h2>Browse by subspecialty</h2><div class="regions wide">${Object.entries(SUBS).map(([k,n])=>`<a href="#s-${k}">${n}<span>${[...E.values()].filter(e=>subsOf(e).includes(k)).length}</span></a>`).join('')}</div></section>`}</div>` },
  entry(id){
    const e=E.get(id); if(!e) return `<div class="wrap narrow">${empty('lost','Entry not found','It may have been deleted, or renamed on another device.','<a class="btn" href="#atlas">Back to the library</a>')}</div>`;
    const T=TYPES[e.type], ap=e.type==='approach', chk=Store.get('chk-'+id), see=arr(e.see).map(i=>E.get(i)).filter(Boolean);
    const L=arr(e.layers);
    const onPlates=[...P.values()].filter(p=>p.labels.some(l=>(l.t||'').toLowerCase().includes(e.name.toLowerCase())));
    return `<article class="wrap narrow article"><div class="ahead col"><button class="back" data-act="back">${ico(IC.back)}Back</button><div><p class="soft">${T.label}${e.mine?', your version':''}</p><h1>${esc(e.name)}</h1><p class="subs"><a class="tag2" href="#r-${e.region}">${RN[e.region]}</a>${subsOf(e).map(k=>`<a class="tag2" href="#s-${k}">${SUBS[k]}</a>`).join('')}</p></div>
    <div class="row">${ap&&L.length?`<button class="go" data-act="xwalk" data-id="${id}">Walk through in 3D</button>`:`<button class="go" data-act="xentry" data-id="${id}">Show in 3D</button>`}${ap?'<button data-act="jump" data-n="10">Test yourself</button>':`<button data-act="drill" data-id="${id}">Drill these cards</button>`}${Mr.seen(id)?`<a class="btn" href="#${Mr.seen(id)}">See on MRI</a>`:''}</div>${ap?`<p class="note">For learning anatomy, not a guide for operating on a patient. Follow your senior, your department and the current literature.</p>`:''}</div><div class="col">
    ${ap?approachHtml(e):fieldsHtml(e)}
    </div><div class="col"><label>My notes<textarea id="note" data-id="${id}" placeholder="Consultant tips, mnemonics, page references">${esc(Store.get('note-'+id)?.text)}</textarea></label>
    ${links(e,ap?/^(?!Structures at risk|Muscles and)/:null,0,'Connected')}
    ${see.length?`<section><h2>Review with this</h2><ul class="list">${see.map(x=>`<li><a href="#e-${x.id}"><strong>${esc(x.name)}</strong><span>${esc(sub(x))}</span></a></li>`).join('')}</ul></section>`:''}
    ${onPlates.length?`<section><h2>On your plates</h2><ul class="list">${onPlates.map(p=>`<li><a href="#p-${p.id}"><strong>${esc(p.title)}</strong><span>${esc(p.ref)}</span></a></li>`).join('')}</ul></section>`:''}
    <div class="row"><a class="btn" href="#edit-${id}">Edit</a>${e.mine?`<button data-act="revert" data-id="${id}">${BASE.some(b=>b.id===id)?'Restore original':'Delete'}</button>`:''}</div>
    <label class="chk"><input type="checkbox" id="chk" data-id="${id}"${chk?' checked':''}>I have checked this against a textbook</label></div></article>`},
  mri:()=>Mr.html(),
  review(){
    const R=ui.review; if(!R) return '';
    const c=C.get(R.queue[0]);
    if(!c) return `<div class="wrap narrow">${page('Session finished',`${R.done} answers, ${R.again} marked again.`)}<div class="row"><button class="go" data-act="stop">Done</button>${R.undo.length?'<button data-act="undo">Undo last</button>':''}</div></div>`;
    const iv=g=>{const n=grade(srs(c.id),g).due-today();return n?n+(n===1?' day':' days'):'soon'};
    return `<div class="study"><div class="row bar"><span class="count">${R.queue.length} left</span>${prog(R.done,R.done+R.queue.length,'Cards answered')}${R.undo.length?'<button data-act="undo">Undo</button>':''}<button data-act="stop">Stop</button></div>
    <div class="stage${c.plate?' withplate':c.see?' with3':''}"><section class="card" aria-live="polite"${R.open?'':' data-act="open"'}><p>${c.plate?esc(c.e.name):TYPES[c.e.type].label+', '+RN[c.e.region].toLowerCase()}${srs(c.id)&&hard(srs(c.id))?'<span class="tag">Hard for you</span>':''}</p><h1>${esc(c.q)}</h1>${R.open?`<div class="a">${answer(c)}</div>${c.e.pearl?`<p>${esc(c.e.pearl)}</p>`:''}<p><a href="${c.plate?'#p-'+c.plate.id:'#e-'+c.e.id}">${c.plate?'Open plate':'Open full entry'}</a></p><p class="soft small">${past(srs(c.id))}</p>`:''}</section>${c.plate?plateView(c.plate,'card',c.label.id,R.open):c.see?'<div class="host3" data-v3="card"></div>':''}</div>
    <div class="actions">${c.plate?zoomBtns():''}${R.open?`<div class="grades">${['Again','Hard','Good','Easy'].map((t,g)=>`<button data-act="grade" data-g="${g}">${t}<small>${iv(g)}</small></button>`).join('')}</div>`:'<button class="go" data-act="open" style="justify-content:center">Show answer</button>'}<p class="keys soft small">Space shows the answer. Keys 1 to 4 grade it.</p></div></div>`},
  result(id){ return Log.view(id); }, stats(){ return Marks.view(ui.span??30); },
  quiz(){
    if(X.x.q?.items[X.x.q.i]) return quiz3View();
    const Q=ui.quiz, H=ui.hold, sel={r:settings().focus,t:'',n:'10',...ui.qsel};
    const qm=ui.qm||'find', mc=/^mc/.test(qm), pins=[...C.values()].filter(c=>c.plate).length;
    if(!Q) return `<div class="wrap narrow">${page('Quiz',"A wrong answer or a guess puts that card back in today's review.")}${H?`<section class="panel held"><div><h2>Unfinished quiz</h2><p class="soft">${Log.MODE[H.mode]}, ${H.rec.items.length} of ${H.items.length} answered</p></div><div class="row"><button data-act="dropquiz">End it</button><button class="go" data-act="resume">Continue</button></div></section>`:''}<form id="quizf"><fieldset class="modes"><legend class="vh">Kind of quiz</legend>${[['find','Find it in 3D','You get a name, choose the right dot'],['name','Name it in 3D','A structure lights up, say what it is'],...Object.entries(TOPICS).map(([k,[n,d]])=>['mc:'+k,n,d]),['mc','Mixed questions','A bit of every topic']].map(([v,n,d])=>`<label><input type="radio" name="qm" value="${v}"${qm===v?' checked':''}><strong>${n}</strong><span>${d}</span></label>`).join('')}</fieldset><div class="two"><label>Region<select id="qr">${regionOpts(sel.r)}</select></label>${mc?'':`<label>Type<select id="qt">${opt([['','All types'],['muscle','Muscles'],['nerve','Nerves'],['vessel','Vessels'],['ligament','Ligaments and joints'],['bone','Bones'],['fascia','Fascia, bursae, sheaths'],...(qm==='name'?[]:[['landmark','Bony landmarks']])],sel.t)}</select></label>`}<label>Questions<select id="qn">${opt([['10','10'],['20','20'],['40','40']],sel.n)}</select></label></div><button class="go">Start quiz</button><p id="msg" role="alert"></p></form>
    <section class="panel held"><div><h2>Your own images</h2><p class="soft">${pins?`${pins} labels on your plates, covered so you can name them.`:'Add a page from your atlas or a photo, cover its labels, and test yourself on it.'}</p></div><div class="row">${pins?`<button data-act="platequiz">Test ${Math.min(pins,20)} labels</button>`:'<a class="btn" href="#plates">Add a plate</a>'}</div></section>${Log.history(ui.allquiz)}</div>`;
    const q=Q.items[Q.i], e=E.get(q.eid), done=q.pick!=null, ok=q.pick===q.ans, right=Q.rec.items.filter(i=>i.ok).length, top=TOPICS[Ques.topic(q.cid,q.st,C)]?.[0];
    return `<div class="wrap narrow mcq"><div class="row"><span class="soft" style="margin-right:auto">Question ${Q.i+1} of ${Q.items.length}${Q.rec.items.length?`, ${right} right so far`:''}</span><button data-act="newquiz">Stop</button></div>${prog(Q.i+(done?1:0),Q.items.length,'Questions answered')}<section class="card"><p>${[top,e&&RN[e.region].toLowerCase()].filter(Boolean).join(', ')}</p>${q.say?`<blockquote>${esc(q.say)}</blockquote>`:''}<h1>${esc(q.q)}</h1></section>
    <div class="opts">${q.opts.map((o,i)=>`<button data-act="pick" data-i="${i}" class="${!done?'':i===q.ans?'yes':i===q.pick?'no':'rest'}"${done?' aria-disabled="true"':''}><b aria-hidden="true">${'ABCD'[i]}</b><span>${esc(o)}${done&&i===q.ans?'<em>Correct answer</em>':q.pick===i&&i!==q.ans?'<em>Your answer</em>':''}</span></button>`).join('')}</div>
    ${done?`<section class="why ${ok&&!q.guess?'yes':'no'}" role="status"><h2>${ok?q.guess?'Right, but a guess':'Correct':q.pick<0?'Here is the answer':'Not quite'}</h2>${why(q)}${ok&&!q.guess?'':`<p class="soft small">This card is back in today's review.</p>`}<div class="row"><a class="btn" href="#e-${q.eid}">Open entry</a>${e&&Link.scene(e).main.length?`<button data-act="xentry" data-id="${q.eid}">Show in 3D</button>`:''}</div></section>
    <div class="qfoot"><button class="go" data-act="next">${Q.i+1<Q.items.length?'Next question':'See your result'}</button>${ok&&!q.guess?'<button data-act="guess">I guessed</button>':''}</div>`:`<div class="qfoot"><button data-act="pick" data-i="-1">I don't know</button></div>`}</div>`},
  plates(){
    const groups=REGIONS.map(([k,n])=>[n,[...P.values()].filter(p=>p.region===k)]).filter(g=>g[1].length), pg=Plates.pages();
    return `<div class="wrap">${page('Plates','Open your Netter or Sobotta PDF, pick a page, and its printed labels are covered so you can test yourself.')}
    <section class="panel"><div class="two"><label class="file">Open a PDF book<input id="pdf" type="file" accept="application/pdf,.pdf"></label><label class="file">Add photos or screenshots<input id="pics" type="file" accept="image/*" multiple></label><label>File under<select id="preg">${regionOpts(ui.preg||settings().focus||'shoulder','')}</select></label></div>
    <p class="small">The book stays on this device. Only the pages you add are saved, privately, to this app.</p>
    ${pg?`<div class="picker"><div class="row"><button data-act="turn" data-d="-1">Previous</button><label class="inline">Page<input id="pgno" type="number" inputmode="numeric" min="1" max="${pg}" value="${ui.page}"></label><span>of ${pg}</span><button data-act="turn" data-d="1">Next</button><button class="go" data-act="usepage">Add this page</button></div><div id="pv" class="pv"></div></div>`:''}<p id="msg" role="alert"></p></section>
    ${groups.map(([n,ps])=>`<section><h2>${n}</h2><div class="thumbs">${ps.map(p=>`<a href="#p-${p.id}"><img loading="lazy" src="_blob/${encodeURIComponent(p.asset)}" alt=""><strong>${esc(p.title)}</strong><span>${p.labels.length} labels${p.ref?', '+esc(p.ref):''}</span></a>`).join('')}</div></section>`).join('')||empty('plate','No plates yet','Start with the page for your next case.')}</div>`},
  plate(id){
    const p=P.get(id); if(!p) return views.missing();
    return `<div class="study"><div class="row bar"><a class="back" style="margin:0" href="#plates">${ico(IC.back)}Plates</a><h2 style="margin-right:auto">${esc(p.title)}</h2><a class="btn" href="#pe-${id}">Edit labels</a></div><div class="stage">${plateView(p,'study')}</div>
    <div class="actions"><p id="found" role="status">${p.labels.length?'Name it, then tap a cover to check.':'No covers yet. Choose Edit labels and drag over a printed label.'}</p><div class="row">${zoomBtns()}<button data-act="all">Show all</button><button data-act="none">Cover all</button>${p.labels.length?`<button class="go" data-act="plateDrill" data-id="${id}">Drill as cards</button>`:''}</div></div></div>`},
  plateEdit(id){
    const p=P.get(id); if(!p) return views.missing();
    return `<div class="study edit"><div class="row bar"><h2 style="margin-right:auto">Edit labels</h2><div class="seg" role="group" aria-label="Touch mode"><button data-act="tool" data-t="draw" aria-pressed="${ui.tool==='draw'}">Draw</button><button data-act="tool" data-t="move" aria-pressed="${ui.tool==='move'}">Scroll</button></div>${zoomBtns()}<a class="btn go" href="#p-${id}">Done</a></div>
    <div class="edgrid"><div class="stage">${plateView(p,'edit '+ui.tool)}</div><div class="labels"><div class="two"><label>Title<input id="pl-title" value="${esc(p.title)}"></label><label>Region<select id="pl-region">${regionOpts(p.region,'')}</select></label><label>Reference<input id="pl-ref" value="${esc(p.ref)}" placeholder="Netter plate 411"></label></div>
    <p class="soft small">Drag over a printed label to cover it. Tap a structure to drop a pin. Changes save as you go.</p>${p.labels.map((l,i)=>`<div class="lab"><label><span class="vh">Label ${i+1}</span><input id="pl-t-${i}" value="${esc(l.t)}" placeholder="${l.w?'Name (optional)':'Name this pin'}"></label><button data-act="delLabel" data-i="${i}" aria-label="Remove label ${i+1}">Remove</button></div>`).join('')}
    <button data-act="delPlate" data-id="${id}">Delete plate</button></div></div></div>`},
  missing(){ return `<div class="wrap narrow">${empty('lost','Plate not found','It may have been deleted on another device.','<a class="btn" href="#plates">Back to plates</a>')}</div>`},
  form(id){
    if(!ui.form||ui.form.id!==id){ const e=id?E.get(id):null; if(id&&!e) return views.entry(id); ui.form={id,v:e?JSON.parse(JSON.stringify(e)):{type:'muscle',region:settings().focus||'shoulder',name:''}}; }
    const v=ui.form.v;
    return `<div class="wrap narrow">${page(id?'Edit entry':'Add an entry')}<form id="entryf"><div class="two"><label>Type<select id="f-type"${id?' disabled':''}>${opt(Object.entries(TYPES).map(([k,d])=>[k,d.label]),v.type)}</select></label><label>Region<select id="f-region">${regionOpts(v.region,'')}</select></label></div>
    <label>Name<input id="f-name" required maxlength="80" value="${esc(v.name)}"></label>
    ${Object.entries(TYPES[v.type].fields).map(([f,d])=>d.pick?`<label>${d.label}<select id="f-${f}">${opt([['',d.pick],...SITES],v[f]||'')}</select></label>`:`<label>${d.label}${d.list?' (one per line)':''}<textarea id="f-${f}">${esc(d.list?arr(v[f]).join('\n'):v[f])}</textarea></label>`).join('')}
    <p class="soft small">Every filled field that can be asked becomes a flashcard.</p><p id="msg" role="alert"></p><div class="row"><button class="go">Save entry</button><button type="button" data-act="cancel">Cancel</button></div></form></div>`},
  data(){
    const keys=[['/','Search'],['D','Go one layer deeper'],['U','Go back up'],['H','Hide the structure'],['I','Isolate it'],['A','Show all'],['F','Fit to screen'],['0','Whole body'],['L','List of structures'],['Shift + arrows','Move the model'],['Esc','Step back'],['Space','Show the answer'],['1 to 4','Grade, or pick an answer'],['1 to 6','In 3D: front, back, side, inner, top, under']];
    return `<div class="wrap narrow"><a class="back gear" href="#home">${ico(IC.back)}Today</a>${page('Settings')}
    <section class="panel"><h2>Study</h2><label class="setrow"><span>New cards per day</span><input id="perday" type="number" inputmode="numeric" min="0" max="100" value="${settings().perDay}"></label></section>
    ${Web.panel()}
    <section class="panel"><h2>Backup</h2><p class="soft">One file with your progress, notes, entries, plates and plate pictures. Your token and your PDF books are not in it.</p><div class="row"><button data-act="bksave">Save backup file</button><button data-act="copy">Copy as text, without pictures</button></div>
    <form id="restore"><label>Restore from a backup file<input type="file" id="bkfile" accept=".json,.txt,application/json,text/plain"></label><label>Or from copied text<textarea id="paste" placeholder="Paste backup text"></textarea></label><div><button>Check this text</button></div></form><p id="msg" role="alert"></p><div id="bkfound"></div>
    <h3>Copies on this device</h3><p class="soft small">Made once a day, and before anything is replaced. They have no plate pictures, and they are gone if this browser's data is erased.</p><ul id="copies" class="setlist"></ul></section>
    <section class="panel shortcuts-panel"><h2>Keyboard</h2><ul class="shortcuts">${keys.map(([k,t])=>`<li>${t}<kbd>${k}</kbd></li>`).join('')}</ul></section>
    <section class="panel"><h2>Osteon ${RELEASES[0][0]}</h2><div class="row"><button data-ver>What is new, and check for updates</button><a class="btn" href="#about">Sources and licence</a></div></section></div>`}
};

const ui={mode:'atlas',filter:{q:'',region:'',type:''},review:null,quiz:null,form:null,zoom:1,tool:'draw',page:1,preg:''}; let route='', arg='';
const inList=m=>{ if(ui.mode!==m){ ui.filter={q:'',region:'',type:''}; ui.list=''; } ui.mode=m; };
function parse(){
  const h=location.hash.slice(1)||'explore';
  if(h==='explore') return ['explore','']; if(h.startsWith('x-')) return ['explore',h.slice(2)]; if(h.startsWith('w-')) return ['explore',h];
  // Coming back to the same list keeps the search; a tap on its link starts it afresh (see the click handler).
  const k=h.slice(2), reg=h.startsWith('r-')&&RN[k], sub=h.startsWith('s-')&&SUBS[k], site=h.startsWith('a-')&&SITES.some(s=>s[0]===k);
  if(site){ if(ui.list!==h) ui.filter={q:'',region:'',type:'',site:k}; ui.list=h; ui.mode='cases'; return ['split','']; }
  if(reg||sub){ if(ui.list!==h) ui.filter={q:'',region:reg?k:'',type:'',sub:sub?k:''}; ui.list=h; ui.mode='atlas'; return ['split','']; }
  if(h==='atlas'||h==='cases'){ inList(h); return ['split','']; }
  if(h.startsWith('e-')){ if(route!=='split') inList(E.get(h.slice(2))?.type==='approach'?'cases':'atlas'); return ['split',h.slice(2)]; }
  if(h.startsWith('pe-')) return ['plateEdit',h.slice(3)];
  if(h.startsWith('q-')) return ['result',h.slice(2)];
  if(h.startsWith('p-')) return ['plate',h.slice(2)];
  if(h.startsWith('edit-')) return ['form',h.slice(5)];
  if(h==='mri'||h.startsWith('m-')) return ['mri',h.slice(4)&&h.slice(2)];
  if(h==='add') return ['form',''];
  if(h==='review'){ if(!ui.review) startReview(); return ['review','']; }
  return [['home','plates','quiz','stats','data','about'].includes(h)?h:'explore',''];
}
function draw(){
  Viewer.unmount(); const keep=$('#pan'), at=keep&&[keep.scrollLeft,keep.scrollTop], labs=$('.labels')?.scrollTop, inside=main.contains(document.activeElement);
  main.innerHTML=views[route](arg); status();
  const pan=$('#pan'); if(pan){ const g=$('.target'); if(g&&ui.zoom>1){ pan.scrollLeft=g.offsetLeft-pan.clientWidth/2; pan.scrollTop=g.offsetTop-pan.clientHeight/2; } else if(at){ [pan.scrollLeft,pan.scrollTop]=at; } }
  const lab=$('.labels'); if(labs&&lab) lab.scrollTop=labs;
  const v3=$('[data-v3]'); if(route==='explore') X.open(arg); else if(v3){ const c=C.get(ui.review?.queue[0]), k=v3.dataset.v3; X.stage(v3,k,k==='card'?{e:c.e,open:ui.review.open,fly:seenCard!==c.id}:null); if(k==='card') seenCard=c.id; }
  if(route==='plates'&&Plates.pages()) preview(); follow();
  if(route==='mri') Mr.open(arg); if(route==='data') copyList();
  // What had the focus is gone: go on from the start of the page, not of the app.
  if(inside&&document.activeElement===document.body) main.focus({preventScroll:true});
}
let seenCard='', spy;
// The row of sections stays at the top of an approach: it marks the one being read and keeps that button in sight.
const follow=()=>{ spy?.disconnect(); const J=$('.jump'); if(!J) return; spy=new IntersectionObserver(L=>{ const s=L.find(x=>x.isIntersecting)?.target; if(!s) return; for(const b of J.children){ const on='ap'+b.dataset.n===s.id; b.toggleAttribute('aria-current',on); if(on) J.scrollTo({left:b.offsetLeft-(J.clientWidth-b.offsetWidth)/2}); } },{rootMargin:'-100px 0px -75% 0px'}); document.querySelectorAll('.apsec').forEach(s=>spy.observe(s)); };
const dot=t=>['muscle','nerve','vessel','ligament','bone'].includes(t)?`<i class="sw ${t}"></i>`:'';
const badge=()=>{ const b=$('#badge'), t=today(); let n=0; for(const c of C.values()) if(srs(c.id)?.due<=t) n++; b.textContent=n?n>99?'99+':n:''; b.setAttribute('aria-label',n?n+' to review':''); };
// Backups: read and counted first, changed only after a choice.
let bk=null; const when=t=>new Date(t).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}), items=n=>n+(n===1?' item':' items');
async function copyList(){ let L=[]; try{ L=await Store.copies(); }catch{} const u=$('#copies'); if(u) u.innerHTML=L.map(c=>`<li><span>${esc(when(c.at))}<small class="soft">${esc(c.why)}</small></span><button data-act="bkcopy" data-u="${esc(c.url)}">Go back to this</button></li>`).join('')||'<li class="soft">None yet</li>'; }
async function found(text){ bk=null; $('#bkfound').innerHTML=''; say('Checking'); try{ bk=await Store.check(text); }catch(e){ return say(e.message); } say('');
  const n=[[bk.same,'the same as here'],[bk.missing,'not here'],[bk.newer,'newer than here'],[bk.older,'older than here']].filter(x=>x[0]).map(x=>x.join(' ')).join(', ');
  $('#bkfound').innerHTML=`<p>${bk.made?`Made ${esc(when(bk.made))}. `:''}${items(bk.n)}: ${n}.${bk.bad?` ${items(bk.bad)} cannot be read and will be left out.`:''}${bk.nopic?` ${bk.nopic} plate${bk.nopic===1?' has':'s have'} no picture in it.`:''}</p><div class="row"><button class="go" data-act="bkdo" data-how="newest">Add what is missing or newer</button><button data-act="bkdo" data-how="back">Go back to this backup</button></div><p class="soft small">Adding never replaces something newer here, and leaves out what you deleted later. Going back returns every item in the backup to that version, also deleted ones. Items you made since stay. What is here now is copied first.</p>`; }
async function bring(b,how){ try{ const n=await Store.restore(b,how); draw(); say(n?`${items(n)} restored.${Store.saved()?'':' This device has no room to save them.'}`:'Everything was already here.'); }catch{ say('The safety copy could not be made, so nothing was changed. Free some room on this device first.'); } }
const status=()=>{ badge(); const a=Store.alarm(), w=$('#unsaved'); w.hidden=!a; if(a) w.innerHTML=`${esc(a[0])} <a href="#data">${esc(a[1])}</a>`; const s=$('#status'); if(s) s.textContent=Store.status(); };
// Every page gets its place in the history, so Back knows if there is a page of Osteon behind this one.
let place=-1; const trail=[];
function go(){
  const n=history.state?.n; if(n==null) history.replaceState({n:++place},''); else place=n;
  trail[place]=location.hash;
  const was=route, from=arg, mode=ui.mode, fil=JSON.stringify(ui.filter); [route,arg]=parse(); document.body.dataset.route=route; if(route==='split'&&E.has(arg)) seen(arg); document.title=({split:E.get(arg)?.name||'Library',home:'Today',quiz:'Quiz',result:'Quiz result',stats:'Your progress',plates:'Plates',plate:'Plate',plateEdit:'Edit plate',review:'Review',data:'Settings',about:'Sources',form:'Entry',mri:'MRI'}[route]||'Explore')+' | Osteon'; if(route!=='quiz') park();
  if(route==='mri'&&was==='mri'&&$('#pacs')){ Mr.open(arg); return; }
  if(route==='mri'||was==='mri'){ if(route!=='mri') Mr.close(); narrowNav(route==='mri'); }   // the pictures need the width
  if($('#book').open) $('#book').close();
  if(route==='explore'&&was==='explore'&&$('#x')){ X.open(arg); return; }
  if(route!==was) ui.zoom=1;
  if(route==='split'&&was==='split'&&mode===ui.mode&&fil===JSON.stringify(ui.filter)&&$('#pane')){   // keep the list where it was
    if(!from&&arg) ui.at=main.scrollTop;   // on a phone the list and the entry share one scrolling page
    $('.split').classList.toggle('has',!!arg); $('#detail').innerHTML=views.detail(); $('#detail').scrollTop=0; main.scrollTop=arg?0:ui.at||0;
    document.querySelectorAll('#hits a').forEach(a=>a.hash==='#e-'+arg?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  } else { draw(); main.scrollTop=ui.at=0; }
  const tab=route==='split'||route==='form'?'atlas':/^plate/.test(route)?'plates':route==='result'||route==='stats'?'quiz':route==='review'||innerWidth<760&&/^(data|about)$/.test(route)?'home':route==='about'?'data':route;
  document.querySelectorAll('.main-nav a:not(.brand)').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
}
const narrowNav=on=>{ const d=document.documentElement.dataset; let kept=false; try{ kept=localStorage.getItem('osteon-side')==='rail'; }catch{} on||kept?d.side='rail':delete d.side; };
const to=h=>location.hash==='#'+h?go():location.hash=h;
// Leaving a drill or a form gives its place in the history away, so Back does not open it again.
const leave=h=>{ ui.review=ui.form=null; if(place>0&&trail[place-1]===h) return history.back(); history.replaceState(history.state,'',h); go(); };
function startReview(ids,back='#home'){ const p=ids?null:plan(); ui.review={queue:ids||[...p.due,...p.fresh].map(c=>c.id),open:false,done:0,again:0,undo:[],back}; }
const Ques=Quest({shuffle,low});
// ids: only these cards, or card>question. topic: one of TOPICS. Without either, the topics take turns.
function makeQuiz(region,type,n,ids,topic=''){
  const last=Log.asked(true), wait=k=>{ const l=last.get(k); return !l?100:l.ago<40?l.ago/40:l.ok?50:80; }, pool=[], items=[], used=new Set();
  for(const c of C.values()){ if(!c.f||region&&c.e.region!==region||type&&c.e.type!==type) continue;
    if(ids&&c.f==='layers'){ if(ids.some(k=>k===c.id||k.startsWith(c.id+'>'))) pool.push({k:c.id,make:()=>Ques.steps(c).filter(q=>ids.includes(c.id)||ids.includes(c.id+'>'+q.st))}); continue; }
    const t=TYPES[c.e.type].fields[c.f]?.quiz; if(t&&(ids?ids.includes(c.id):!topic||t===topic)) pool.push({k:c.id,t,make:()=>Ques.card(c,E)}); }
  if(ids?ids.some(k=>k.includes('>~')):!type&&/^$|links|clinical|surgical/.test(topic)) for(const p of Ques.pairs(E,C,region)){ const k=p.cid+'>'+p.st, t=Ques.topic(p.cid,p.st,C); if(ids?ids.includes(k):!topic||topic==='links'||t===topic) pool.push({k,t,about:p.e.id,make:()=>Ques.link(p,E)}); }
  const lines=new Map(); for(const p of shuffle(pool).sort((a,b)=>wait(b.k)-wait(a.k))){ const t=ids||topic||type?'':p.t; lines.get(t)?.push(p)??lines.set(t,[p]); }
  // One question per card, and one relationship per entry, so that one question does not answer the next.
  for(const rows=shuffle([...lines.values()]);items.length<n&&rows.some(r=>r.length);) for(const r of rows) while(r.length&&items.length<n){ const p=r.shift(); if(!ids&&(used.has(p.k.split('>')[0])||used.has(p.about))) continue; const q=p.make(); if(!q||!q.eid&&!q.length) continue; items.push(...[].concat(q)); used.add(p.k.split('>')[0]).add(p.about||p.k); break; }
  return items;
}
// Why the answer is right, and where the wrong one belongs, in the entries' own words.
const why=q=>{ const e=E.get(q.eid), c=C.get(q.cid); if(!e||!c) return ''; const w=q.pick>=0&&q.pick!==q.ans?E.get(q.from?.[q.pick]):null, txt=(x,f)=>rich(arr(x[f]).join('; '),x.region), says=(x,f)=>`<p><b>${esc(x.name)}, ${TYPES[x.type].fields[f].label.toLowerCase()}:</b> ${txt(x,f)}</p>`, out=[];
  if(q.st&&!q.src){ const L=arr(e.layers), i=L.indexOf(q.st), j=L.indexOf(q.opts[q.pick]); out.push(`<p>Step ${i+1}: ${rich(L[i],e.region)}. Then step ${i+2}: ${rich(L[i+1],e.region)}.</p>`); if(j>=0&&j!==i+1) out.push(`<p>Your choice is step ${j+1}.</p>`); }
  else if(q.src){ const s=E.get(q.src[0]); out.push(says(s,q.src[1])); if(w&&w.type===s.type) out.push(says(w,q.src[1])); }
  else if(q.by){ if(w) out.push(says(w,c.f)); }
  else if(w) out.push(`<p>Your answer belongs to: <b>${esc(w.name)}</b>.</p>`);
  if(e.pearl) out.push(`<p>${rich(arr(e.pearl).join(' '),e.region)}</p>`);
  return out.join('')+refs(e); };
const say=t=>{const m=$('#book[open] #bmsg')||$('#msg'); if(m) m.textContent=t};

const redrawAsk=()=>{ if(!$('.q3 .ask')) return draw(); const t=document.createElement('div'), had=document.activeElement?.closest?.('.qbar'); t.innerHTML=quiz3View(); for(const k of ['.ask','.qbar']) $('.q3 '+k).replaceWith(t.querySelector(k)); if(had) $('.qbar .go')?.focus({preventScroll:true}); };
// Leaving a 3D quiz half way keeps it, so it can be continued from the Quiz page.
function park(){ const Q=X.x.q; if(!Q) return; if(Q.done){ Q.i++; Q.shown=false; } ui.hold=Q.items[Q.i]&&Q.rec?.items.length?Q:null; X.leave(); }
const finish=rec=>{ ui.quiz=ui.hold=null; X.leave(); rec?.items.length?to('q-'+rec.id):location.hash==='#quiz'?draw():to('quiz'); };
const begin3=(region,type,mode,n,keys)=>{ if(!X.quiz(region,type,mode,n,keys)) return false; ui.quiz=ui.hold=null; const Q=X.x.q; Q.rec=Log.start({mode,region,type,total:Q.items.length,...(keys&&{redo:1})}); route==='quiz'&&location.hash==='#quiz'?draw():to('quiz'); return true; };
const beginMc=(region,type,n,ids,e,topic)=>{ const items=makeQuiz(region,type,n,ids,topic); if(!items.length) return false; X.leave(); ui.hold=null; ui.quiz={i:0,items,t0:Date.now(),rec:Log.start({mode:'mc',region,type,...(topic&&{topic}),total:items.length,...(e?{e}:ids&&{redo:1})})}; route==='quiz'?draw():to('quiz'); main.scrollTop=0; return true; };
const caseQuiz=id=>E.has(id)&&beginMc('','approach',20,cardsOf(E.get(id)).map(c=>c.id),id), gone=b=>{ b.disabled=true; b.textContent='These are no longer in the library'; };
const Log=Results({esc,RN,prog,ico,IC,page,empty,has:id=>E.has(id),asks:()=>{ const k=X.keys(); let rel; return i=>i.mc?C.has(i.k)&&(!i.st||(i.st[0]==='~'?(rel??=new Set(Ques.pairs(E,C).map(p=>p.cid+'>'+p.st))).has(Log.ask(i)):Ques.steps(C.get(i.k)).some(q=>q.st===i.st))):k.has(i.k); },name:id=>E.get(id)?.name,topic:i=>Ques.topic(i.k,i.st,C)}), Marks=Stats({esc,RN,ico,IC,page,empty,has:id=>E.has(id),topic:i=>Ques.topic(i.k,i.st,C),cards:()=>[...C.values()].map(c=>({c,s:srs(c.id)})),days:()=>Store.all('day'),prog},Log);
const X=Explore({$,esc,E:()=>E,RN,rich,fields:e=>fieldsHtml(e),links,isOwn,srs,shuffle,seen,recent,to:h=>to(h),route:()=>route,quiz3:r=>acts.quiz3({dataset:{r}}),redrawQuiz:redrawAsk,asked:mc=>Log.asked(mc),score:(id,g)=>{ const s=srs(id); if(!g||s&&s.due<=today()) Store.put('srs-'+id,grade(s,g)); },answered:i=>Log.add(X.x.q.rec,i)});
const Mr=Mri({$,esc,E:()=>E,to:h=>to(h),get:k=>Store.get(k),put:(k,o)=>Store.put(k,o),drop:k=>Store.drop(k)});
// A wrong answer or a guess brings the card back today, once per quiz.
const unknown=(Q,q)=>{ if(!Q.items.slice(0,Q.i).some(p=>p.cid===q.cid&&(p.pick!==p.ans||p.guess))) Store.put('srs-'+q.cid,grade(srs(q.cid),0)); };
const acts={
  ...X.actions,
  quiz3(b){ begin3(b.dataset.r||'',b.dataset.t||'','find',10); }, span(b){ ui.span=+b.dataset.d; draw(); $(`[data-act=span][data-d="${ui.span}"]`)?.focus({preventScroll:true}); },
  q3next(){ X.next(); const Q=X.x.q; Q.shown=false; if(!Q.items[Q.i]) return finish(Q.rec); X.x.q.done=null; X.x.q.pick=null; X.x.q.hint=false; X.x.q.dots=null; redrawAsk(); X.stage($('.q3 .host3'),'quiz'); },
  q3check(){ X.check(); }, q3hint(){ X.hint(); }, q3look(b){ X.look(b.dataset.v); }, q3zoom(b){ X.zoom(+b.dataset.f); }, q3view(){ X.qview(X.x.q.hint||!!X.x.q.done); },
  resume(){ X.x.q=ui.hold; ui.hold=null; draw(); }, dropquiz(){ finish(ui.hold.rec); }, allquiz(){ ui.allquiz=true; draw(); },
  redo(b){ const r=Log.get(b.dataset.id), k=r.items.filter(i=>!i.ok).map(Log.ask); if(!(r.mode==='mc'?beginMc('','',40,k):begin3('','',r.mode,40,k))) gone(b); },
  again(b){ const r=Log.get(b.dataset.id), n=r.redo?10:r.total; if(r.e) return void(caseQuiz(r.e)||gone(b)); r.mode==='mc'?beginMc(r.region,r.type,n,null,'',r.topic):begin3(r.region,r.type,r.mode,n); },
  practise(b){ const {r,t}=b.dataset; t.startsWith('s:')?begin3(r,t.slice(2),'find',10):beginMc(r,'',10,null,'',t)||begin3(r,'','find',10); }, slips(){ startReview(shuffle([...C.values()].filter(c=>srs(c.id)&&slips(srs(c.id)))).map(c=>c.id),'#'+(route==='stats'?'stats':'home')); to('review'); },
  platequiz(){ startReview(shuffle([...C.values()].filter(c=>c.plate)).slice(0,20).map(c=>c.id),'#quiz'); to('review'); },
  weak3(){ begin3('','','find',20,Log.weak().filter(i=>!i.mc).slice(0,20).map(i=>i.k)); }, weakmc(){ beginMc('','',20,Log.weak().filter(i=>i.mc).slice(0,20).map(Log.ask)); },
  delquiz(b){ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to delete this result'; return; } Store.drop('quiz-'+b.dataset.id); to('quiz'); },
  q3show(){ X.x.q.shown=true; redrawAsk(); }, q3mark(b){ X.settle(!!b.dataset.ok); }, q3give(){ X.x.q.pick=null; X.settle(false); },
  pic(b){ const [f,w,h,text]=PICTURES[b.dataset.id], d=$('#book'); ui.book={}; d.innerHTML=`<header><h1>${esc(E.get(b.dataset.id).name)}</h1><button data-act="bclose">Close</button></header><p id="bmsg">${esc(text)}</p><div id="bpage" data-act="bzoom"><img src="images/${f}" alt="" style="--r:${w/h}"></div>`; d.showModal(); },
  book(b){ openBook(b.dataset.b,+b.dataset.p); }, bturn(b){ openBook(ui.book.k,ui.book.p+ +b.dataset.d); }, bclose(){ $('#book').close(); }, bzoom(){ const p=$('#bpage'); p.classList.toggle('big'); },
  async bplate(b){ await work(b,()=>Plates.fromBook(ui.book.k,ui.book.p,settings().focus||'shoulder')); },
  review(){ startReview(); to('review'); },
  side(){ const d=document.documentElement.dataset, rail=d.side!=='rail'; rail?d.side='rail':delete d.side; try{ rail?localStorage.setItem('osteon-side','rail'):localStorage.removeItem('osteon-side'); }catch{} $('#side span').textContent=rail?'Expand':'Collapse'; },
  clearf(){ ui.filter={q:'',region:'',type:''}; ui.list=''; if(!arg) history.replaceState(history.state,'','#'+ui.mode); draw(); },
  back(){ place>0?history.back():to(ui.mode); },
  foldall(b){ const close=!!b.dataset.shut; document.querySelectorAll('.grp').forEach(d=>{ d.open=!close; close?shut.add(d.dataset.g):shut.delete(d.dataset.g); }); fold(); },
  jump(b){ const s=$('#ap'+b.dataset.n); s?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}); s?.focus({preventScroll:true}); },
  casequiz(b){ if(!caseQuiz(b.dataset.id)) $('#casemsg').textContent='This approach has too few steps for a quiz.'; },
  drill(b){ const e=E.get(b.dataset.id), set=[e,...arr(e.see).map(i=>E.get(i)).filter(Boolean)]; startReview(set.flatMap(cardsOf).map(c=>c.id),'#e-'+e.id); to('review'); },
  open(){ if(ui.review.open) return; ui.review.open=true; ui.review.at=performance.now(); draw(); $('[data-g="2"]')?.focus({preventScroll:true}); },
  // The grades appear where Show answer was: the second tap of a double tap must not grade a card nobody has read.
  grade(b){ const R=ui.review; if(performance.now()-R.at<500) return; const id=R.queue.shift(),g=+b.dataset.g,prev=srs(id); R.undo.push({id,prev,g,day:today()}); tally(today(),1,g?1:0); Store.put('srs-'+id,grade(prev,g)); R.done++; if(!g){R.again++; R.queue.splice(Math.min(6,R.queue.length),0,id);} R.open=false; draw(); main.focus({preventScroll:true}); },
  undo(){ const R=ui.review,u=R.undo.pop(); if(!u) return; tally(u.day,-1,u.g?-1:0); if(!u.g){const i=R.queue.indexOf(u.id); if(i>=0) R.queue.splice(i,1); R.again--;} R.queue.unshift(u.id); R.done--; u.prev?Store.put('srs-'+u.id,u.prev):Store.drop('srs-'+u.id); R.open=true; draw(); },
  pick(b){ const q=ui.quiz.items[ui.quiz.i]; if(q.pick!=null) return; q.pick=+b.dataset.i; const Q=ui.quiz, e=E.get(q.eid), ok=q.pick===q.ans; Log.add(Q.rec,{k:q.cid,...(q.st&&{st:q.st}),n:q.say?`${q.q} ${q.say}`:q.q,ok,s:Math.min(600,Math.round((Date.now()-Q.t0)/1000)),r:e?.region,ty:e?.type,id:q.eid,...(!ok&&{...(q.pick>=0&&{a:q.opts[q.pick]}),c:q.opts[q.ans]})}); if(!ok) unknown(Q,q); draw(); $('[data-act=next]').focus({preventScroll:true}); $('.why')?.scrollIntoView({block:'nearest'}); },
  guess(){ const Q=ui.quiz, q=Q.items[Q.i]; if(q.pick!==q.ans||q.guess) return; unknown(Q,q); q.guess=true; Log.mark(Q.rec,{g:1}); draw(); $('[data-act=next]').focus({preventScroll:true}); },
  next(){ const Q=ui.quiz; Q.i++; Q.t0=Date.now(); if(!Q.items[Q.i]) return finish(Q.rec); draw(); main.scrollTop=0; main.focus({preventScroll:true}); },
  newquiz(){ finish((ui.quiz||X.x.q)?.rec); },
  cancel(){ const id=ui.form?.id; leave(id?'#e-'+id:'#atlas'); }, stop(){ leave(ui.review.back); },
  revert(b){ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to confirm'; return; } const id=b.dataset.id; Store.drop('entry-'+id); rebuild(); E.has(id)?draw():to('atlas'); },
  zoom(b){ ui.zoom=+b.dataset.z; draw(); },
  tool(b){ ui.tool=b.dataset.t; draw(); },
  cover(b){ if(b.closest('.study.edit')||b.closest('.card')||route==='review') return; b.classList.toggle('up'); const l=P.get(arg).labels[b.dataset.i], left=document.querySelectorAll('.cov:not(.up)').length; $('#found').textContent=b.classList.contains('up')?(l.t||'Uncovered')+(left?`. ${left} to go.`:'. That is all of them.'):'Covered again.'; },
  all(){ document.querySelectorAll('.cov').forEach(c=>c.classList.add('up')); },
  none(){ document.querySelectorAll('.cov').forEach(c=>c.classList.remove('up')); },
  plateDrill(b){ const id=b.dataset.id; startReview(shuffle([...C.values()].filter(c=>c.plate?.id===id).map(c=>c.id)),'#p-'+id); to('review'); },
  delLabel(b){ const p=P.get(arg); savePlate({labels:p.labels.filter((_,i)=>i!==+b.dataset.i)}); draw(); },
  async delPlate(b){ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to delete this plate'; return; } const p=P.get(b.dataset.id); Store.drop('plate-'+p.id); rebuild(); to('plates'); try{ await Store.files.delete(p.asset); }catch{} },
  turn(b){ turnTo(ui.page+ +b.dataset.d); },
  async usepage(b){ await work(b,()=>Plates.fromPdf(ui.page,$('#preg').value)); },
  async copy(b){ try{ await navigator.clipboard.writeText(Store.dump()); b.textContent='Copied'; }catch{ $('#paste').value=Store.dump(); $('#paste').select(); say('Copying was blocked. The backup is in the box: copy it from there.'); } },
  async bksave(b){ const t=b.textContent; b.disabled=true; b.textContent='Preparing'; const f=new File([await Store.file()],`osteon-backup-${new Date().toISOString().slice(0,10)}.json`,{type:'application/json'}); b.disabled=false; b.textContent=t;
    // An installed app on iPad or iPhone has no download list, so the share sheet offers Save to Files.
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})) try{ return await navigator.share({files:[f]}); }catch(e){ if(e.name==='AbortError') return; }
    const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),6e4); say('Backup saved as '+f.name); },
  async bkdo(b){ if(b.dataset.how==='back'&&!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to go back'; return; } if(bk){ const x=bk; bk=null; await bring(x,b.dataset.how); } },
  async bkcopy(b){ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Tap again to go back'; return; } let x; try{ x=await Store.check(await (await (await caches.open('osteon-copies')).match(b.dataset.u)).text()); }catch{ return say('That copy could not be read.'); } await bring(x,'exact'); },
  skip(){ main.focus(); }
};
// Folding a group from the middle of its list brings its heading back into view. A search shows every group and remembers nothing.
document.addEventListener('toggle',ev=>{ const d=ev.target; if(!d.matches?.('.grp')||ui.filter.q.trim()) return; if(d.open!==shut.has(d.dataset.g)) return; d.open?shut.delete(d.dataset.g):shut.add(d.dataset.g); fold(); if(!d.open) d.scrollIntoView({block:'nearest'}); },true);
document.addEventListener('click',ev=>{ if(ev.target.closest('a[href^="#r-"],a[href^="#s-"],a[href^="#a-"]')) ui.list=''; const b=ev.target.closest('[data-act]'); if(b) acts[b.dataset.act](b); });
document.addEventListener('keydown',ev=>{
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
  if(ev.key==='/'&&!typing){ ev.preventDefault(); if(route!=='split'&&route!=='explore') to('explore'); setTimeout(()=>($('#xq')||$('#q'))?.focus(),60); return; }
  if(ev.key==='Enter'&&ev.target.id==='xq') return $('#xres button')?.click();
  if(route==='quiz'&&X.x.q&&!typing&&!ev.metaKey&&!ev.ctrlKey){ if(ev.key==='Enter'&&!ev.target.closest('button,a')) return $('.qbar .go')?.click(); if(ev.key==='h') return $('[data-act=q3hint]')?.click(); }
  if(route==='quiz'&&ui.quiz&&!typing&&/^[1-4]$/.test(ev.key)) return document.querySelector(`[data-act=pick][data-i="${ev.key-1}"]`)?.click();
  if(route!=='review'||!ui.review?.queue.length||ev.metaKey||ev.ctrlKey||/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
  if(ev.key===' '&&!ui.review.open){ ev.preventDefault(); acts.open(); }
  else if(ui.review.open&&/^[1-4]$/.test(ev.key)) acts.grade({dataset:{g:ev.key-1}});
});
function savePlate(o){ const {id,key,at,...p}=P.get(arg); Store.put('plate-'+id,{...p,...o}); rebuild(); }
async function work(b,f){ if(b.disabled) return; const t=b.textContent; b.disabled=true; if(t) b.textContent='Adding'; say('');
  try{ const id=await f(); rebuild(); to('pe-'+id); }catch(e){ say(e?.message||'That did not work. Try again.'); } b.disabled=false; if(t) b.textContent=t; }
function turnTo(n){ ui.page=Math.min(Plates.pages(),Math.max(1,parseInt(n)||1)); $('#pgno').value=ui.page; preview(); try{ localStorage.setItem('page:'+Plates.name(),ui.page); }catch{} }
async function preview(){ try{ const c=await Plates.preview(ui.page); if(c&&$('#pv')) $('#pv').replaceChildren(c); }catch{ say('That page could not be drawn.'); } }
// Draw covers with finger, Pencil or mouse. A tap drops a pin.
async function openBook(k,p){
  const d=$('#book'); p=Math.max(1,Math.min(p,Plates.last(k))); ui.book={k,p}; const n=BOOKS[k]; if(!d.open) d.showModal();
  const head=`<header><h1>${n}, page ${p}</h1><div class="row"><button data-act="bturn" data-d="-1">Previous</button><button data-act="bturn" data-d="1">Next</button><button data-act="bplate">Make a plate</button><button data-act="bclose">Close</button></div></header>`;
  d.innerHTML=head+'<p id="bmsg" role="status">Opening</p><div id="bpage" data-act="bzoom"></div>'; let c; try{ c=await Plates.bookPage(k,p); }catch{ c=null; }
  if(ui.book.k!==k||ui.book.p!==p) return; if(c){ $('#bmsg').textContent=''; $('#bpage').replaceChildren(c); }
  else { $('#bmsg').textContent=''; $('#bpage').innerHTML=`<div class="need"><p>Choose your ${n} PDF once on this device. It stays here and is not uploaded.</p><label class="file">Choose PDF<input id="bpdf" type="file" accept="application/pdf,.pdf"></label></div>`; $('#bpage').removeAttribute('data-act'); d.querySelectorAll('header [data-act=bturn],header [data-act=bplate]').forEach(b=>b.disabled=true); }
}
let drag=null;
document.addEventListener('pointerdown',ev=>{ const pl=ev.target.closest('.plate.edit.draw'); if(!pl||drag||ev.button) return; ev.preventDefault(); const b=pl.getBoundingClientRect(), g=document.createElement('i'); g.className='ghost'; pl.append(g); drag={pl,b,g,id:ev.pointerId,x:(ev.clientX-b.left)/b.width,y:(ev.clientY-b.top)/b.height}; });
const box=ev=>{ const c=v=>Math.min(1,Math.max(0,v)), x=c((ev.clientX-drag.b.left)/drag.b.width), y=c((ev.clientY-drag.b.top)/drag.b.height); return {x:Math.min(x,drag.x),y:Math.min(y,drag.y),w:Math.abs(x-drag.x),h:Math.abs(y-drag.y)}; };
document.addEventListener('pointermove',ev=>{ if(drag?.id!==ev.pointerId) return; const o=box(ev); drag.g.style.cssText=`left:${pct(o.x)};top:${pct(o.y)};width:${pct(o.w)};height:${pct(o.h)}`; });
document.addEventListener('pointerup',ev=>{ if(drag?.id!==ev.pointerId) return; const o=box(ev), d=drag; drag=null; d.g.remove(); const tap=o.w*d.b.width<8&&o.h*d.b.height<8; if(!tap&&(o.w*d.b.width<8||o.h*d.b.height<5)) return;
  const labels=[...P.get(arg).labels,{id:'l'+Plates.uid(),t:'',...(tap?{x:d.x,y:d.y,w:0,h:0}:o)}]; savePlate({labels}); draw(); const i=$('#pl-t-'+(labels.length-1)); i?.scrollIntoView({block:'nearest'}); if(tap||matchMedia('(pointer:fine)').matches) i?.focus({preventScroll:true}); });
document.addEventListener('pointercancel',()=>{ drag?.g.remove(); drag=null; });
document.addEventListener('error',ev=>{ if(ev.target.tagName==='IMG'){ ev.target.closest('.plate')?.classList.add('gone'); } },true);
let noteT; const saveNote=t=>{ clearTimeout(noteT); const k='note-'+t.dataset.id; if((Store.get(k)?.text||'')!==t.value) t.value?Store.put(k,{kind:'note',text:t.value}):Store.drop(k); };
document.addEventListener('input',ev=>{ const t=ev.target;
  if(t.id==='q'){ ui.filter.q=t.value; $('#hits').innerHTML=views.hits(); }
  else if(t.id==='note'){ clearTimeout(noteT); noteT=setTimeout(saveNote,800,t); }
  else if(t.id.startsWith('f-')&&ui.form){ const f=t.id.slice(2); ui.form.v[f]=TYPES[ui.form.v.type].fields[f]?.list?t.value.split('\n'):t.value; }
});
document.addEventListener('change',ev=>{ const t=ev.target, set=o=>Store.put('set-main',{kind:'set',...settings(),...o});
  if(['fr','ft','fs','fa'].includes(t.id)){ ui.filter[{fr:'region',ft:'type',fs:'sub',fa:'site'}[t.id]]=t.value; draw(); }
  else if(t.name==='qm'){ ui.qm=t.value; const r=$('#qr').value,n=$('#qn').value; draw(); $('#qr').value=r; $('#qn').value=n; $(`[name=qm][value="${ui.qm}"]`).focus(); }
  else if(t.id==='bpdf'&&t.files[0]){ const f=t.files[0], {k,p}=ui.book; $('#bmsg').textContent='Opening '+f.name; Plates.addBook(k,f).then(()=>openBook(k,p)).catch(()=>{ $('#bmsg').textContent='That PDF could not be opened.'; }); }
  else if(t.id==='focus'){ set({focus:t.value}); draw(); }
  else if(t.id==='perday') set({perDay:Math.min(100,Math.max(0,parseInt(t.value)||0))});
  else if(t.id==='note') saveNote(t);
  else if(t.id==='chk') { t.checked?Store.put('chk-'+t.dataset.id,{kind:'chk'}):Store.drop('chk-'+t.dataset.id); const s=$('#apchk'); if(s) s.textContent=chkd(t.dataset.id); }
  else if(t.id==='f-type') draw();
  else if(t.id.startsWith('pl-t-')){ const i=+t.id.slice(5); savePlate({labels:P.get(arg).labels.map((l,k)=>k===i?{...l,t:t.value.trim()}:l)}); }
  else if(t.id.startsWith('pl-')) savePlate({[t.id.slice(3)]:t.value});
  else if(t.id==='preg') ui.preg=t.value;
  else if(t.id==='pgno') turnTo(t.value);
  else if(t.id==='bkfile'&&t.files[0]) t.files[0].text().then(found);
  else if(t.id==='pdf'&&t.files[0]){ const f=t.files[0]; say('Opening '+f.name); Plates.openPdf(f).then(()=>{ try{ ui.page=+localStorage.getItem('page:'+Plates.name())||1; }catch{ ui.page=1; } if(route==='plates') draw(); }).catch(e=>say(/password/i.test(e?.message)?'This PDF is locked with a password. Use screenshots instead.':e?.message||'That PDF could not be opened.')); }
  else if(t.id==='pics'&&t.files.length){ const fs=[...t.files], r=$('#preg').value; say('Adding pictures'); (async()=>{ let id; try{ for(const f of fs) id=await Plates.fromImage(f,r); rebuild(); to(fs.length>1?'plates':'pe-'+id); }catch(e){ rebuild(); draw(); say(e.message); } })(); }
});
document.addEventListener('submit',ev=>{ ev.preventDefault(); const id=ev.target.id;
  if(id==='quizf'){ const qm=ui.qm||'find', q=[$('#qr').value,$('#qt')?.value||''], n=+$('#qn').value; ui.qsel={r:q[0],t:q[1],n:String(n)}; if(!(/^mc/.test(qm)?beginMc(q[0],'',n,null,'',qm.slice(3)):begin3(...q,qm,n))) say('Nothing to ask for that choice. Try all regions or another kind.'); }
  if(id==='restore') found($('#paste').value);
  if(id==='entryf'){ const v=ui.form.v, T=TYPES[v.type], e={id:ui.form.id||slug(v.type+'-'+v.name),type:v.type,region:v.region,name:v.name.trim()};
    if(!e.name) return say('Give the entry a name.');
    if(!ui.form.id&&E.has(e.id)) return say('An entry with this name exists. Edit that one, or change the name.');
    for(const [f,d] of Object.entries(T.fields)){ const x=d.list?arr(v[f]).map(s=>s.trim()).filter(Boolean):String(v[f]||'').trim(); if(x.length) e[f]=x; }
    if(v.see) e.see=v.see; e.v=7;
    Store.put('entry-'+e.id,{kind:'entry',entry:e}); rebuild(); leave('#e-'+e.id); }
});
addEventListener('hashchange',()=>{ if(!/^#(review|e-)/.test(location.hash)) ui.review=null; if(!/^#(add|edit-)/.test(location.hash)) ui.form=null; go(); });
Store.onChange(k=>{ if(k==='data'){ rebuild(); if(route==='home'||route==='plate') draw(); else if(route==='split'&&!/^(note|q)$/.test(document.activeElement?.id)){ $('#hits').innerHTML=views.hits(); $('#detail').innerHTML=views.detail(); } } status(); });

rebuild(); if(document.documentElement.dataset.side==='rail') $('#side span').textContent='Expand'; go();
Store.connect((k,v)=>{ const [,t,id]=k.match(/^(note|entry|plate|set-mri)-(.+)$/)||[]; return t==='plate'?'Plate: '+(v.title||'without a title'):t==='set-mri'?'MRI notes: '+(MRI.studies.find(s=>s.id===id)?.title||id):t?(E.get(id)?.name||v.entry?.name||id)+(t==='note'?', your note':', your entry'):k; });
}
