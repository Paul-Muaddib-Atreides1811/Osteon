// node tools/check.js [report.md]  Validates the database, and writes the full report when given a file name.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const {BASE,TYPES,REGIONS,SITES,siteOf,CORRIDOR,HEAD,TAIL,SUBS,subsOf,SCENES,SAME,Link,Groups,Relate,grade,slips,hard,today,Quest,TOPICS,PICTURES}=require('./load')('BASE,TYPES,REGIONS,SITES,siteOf,CORRIDOR,HEAD,TAIL,SUBS,subsOf,SCENES,SAME,Link,Groups,Relate,grade,slips,hard,today,Quest,TOPICS,PICTURES');
const bad={'Missing required fields':[],'Duplicate records':[],'Invalid records':[],'Invalid relationships':[],'Broken model references':[],'Invalid classifications':[],'Changed identifiers':[]}, say=(k,t)=>bad[k].push(t);
const has=v=>Array.isArray(v)?v.length:v, E=new Map(), names=new Map(), R=new Set(REGIONS.map(r=>r[0]));
for(const e of BASE){ const F=TYPES[e.type].fields;
  if(E.has(e.id)) say('Duplicate records',e.id); E.set(e.id,e);
  const nk=e.type+e.region+[...new Set(e.name.toLowerCase().match(/[a-z0-9]+/g))].sort().join(' '); if(names.has(nk)) say('Duplicate records',`${e.id} and ${names.get(nk)} share a name`); names.set(nk,e.id);
  if(!R.has(e.region)) say('Invalid records',`${e.id} region ${e.region}`);
  for(const [f,d] of Object.entries(F)){ if(d.card&&!d.opt&&!has(e[f])) say('Missing required fields',`${e.id} lacks ${f}`); if(e[f]&&!!d.list!==Array.isArray(e[f])) say('Invalid records',`${e.id} ${f} is ${d.list?'not ':''}a list`); }
  for(const k of Object.keys(e)) if(!['id','type','region','name','see'].includes(k)&&!F[k]) say('Invalid records',`${e.id} unknown field ${k}`);
  for(const f of ['netter','sobotta','yokochi','campbell']) if(e[f]&&!/^\d+( to \d+|(, \d+)*)$/.test(e[f])) say('Invalid records',`${e.id} ${f} page ${e[f]}`);
  if(!subsOf(e).length||subsOf(e).some(k=>!SUBS[k])) say('Invalid classifications',e.id+' subspecialty'); }
// Relationships: links that name a missing entry, and a nerve and a muscle that contradict each other.
for(const e of BASE) for(const s of e.see||[]) if(!E.has(s)||s===e.id) say('Invalid relationships',`${e.id} links to ${s}`);
const G=Relate.graph(E); let links=0; const heads={};
for(const [id,m] of G) for(const [h,to] of m) for(const [t,why] of to){ links++; heads[h]=(heads[h]||0)+1; if(!E.has(t)||t===id) say('Invalid relationships',`${id} ${h} ${t}`); }
for(const e of BASE) if(e.type==='nerve') for(const [m,why] of G.get(e.id)?.get('Supplies')||[]) if(!why.some(w=>w[0]===m)) say('Invalid relationships',`${e.id} claims ${m}, whose own text names another nerve: ${E.get(m).nerve}`);
// Words that once led to the wrong structure, an own entry with gaps, and searches that must work.
const joined=(a,b)=>[...(G.get(a)||new Map()).values()].some(x=>x.has(b));
for(const [a,b,yes] of [['injury-pes-cavus','muscle-sartorius'],['space-popliteal-fossa','muscle-triceps-brachii'],['joint-ankle-joint','muscle-deltoid'],['ligament-coracoclavicular-ligaments','bone-carpal-bones'],['ligament-superficial-medial-collateral-ligament','bone-tibia',1],['muscle-sartorius','muscle-gracilis',1],['joint-ankle-joint','ligament-superficial-deltoid-ligament',1]]) if(joined(a,b)!==!!yes) say('Invalid relationships',`${a} ${yes?'should reach':'must not reach'} ${b}`);
const own=new Map([...E,['muscle-x',{id:'muscle-x',type:'muscle',region:'arm',name:'X'}]]); try{ Relate.of(own.get('muscle-x'),own); }catch(e){ say('Invalid records','an own muscle without a nerve stops the links: '+e.message); }
for(const [q,name] of [['acl','Anterior cruciate ligament'],['pin','Posterior interosseous nerve'],['tendinosus','Semitendinosus'],['clavicular','Acromioclavicular joint'],['ddh','Developmental dysplasia of the hip']]){ const k=Relate.score(BASE.find(e=>e.name===name),E,[q]); if(k<0||k>=2) say('Invalid records',`a search for ${q} misses ${name}`); }
// Approaches: a page behind each, a site of its own, a first deep layer that exists, and corridor sides that the model has and the text names.
for(const e of BASE) if(e.type==='approach'){ const n=e.layers.length, text=[e.plane,...e.layers,...e.bounds||[]].join('; ');
  if(!e.netter&&!e.campbell) say('Missing required fields',e.id+' lacks a page'); if(!SITES.some(s=>s[0]===siteOf(e))) say('Invalid classifications',`${e.id} site ${e.site}`);
  if(!(+e.deep>1&&+e.deep<=n)) say('Invalid records',`${e.id} deep ${e.deep} of ${n} layers`); for(const f of ['surface','incision','bounds','protect']) if(!has(e[f])) say('Missing required fields',`${e.id} lacks ${f}`); if(!SCENES[e.id]) say('Broken model references',e.id+' has no scene');
  for(const c of CORRIDOR[e.id]||[]) for(const w of c.sides.join('; ').split('; ')){ const m=Link.find(w,e.region); if(!m.length||m.some(q=>q.mark)) say('Broken model references',`${e.id} corridor ${w}`); else if(!Link.find(text).some(q=>m.includes(q))) say('Invalid relationships',`${e.id} corridor ${w} is not in its text`); } }
for(const id in CORRIDOR) if(!E.has(id)) say('Invalid relationships','corridor for '+id);
// Clinical pages: the parts each kind must have, and links that reach a structure, a test or a view.
const headsOf=e=>Object.keys(Object.fromEntries(G.get(e.id)||[]));
for(const [t,fs,hs] of [['injury',['mech','exam','imaging'],['Imaging']],['test',['purpose','read','limits'],['Structures tested']],['nerve',['lost'],[]],['vessel',['lost'],[]],['imaging',['netter'],['Landmarks','Injuries and conditions']]]) for(const e of BASE) if(e.type===t){ for(const f of fs) if(!has(e[f])) say('Missing required fields',`${e.id} lacks ${f}`); for(const h of hs) if(!headsOf(e).includes(h)) say('Invalid relationships',`${e.id} has no link under ${h}`); if(t==='injury'&&!headsOf(e).includes('Structures involved')&&!Link.scene(e).main.length) say('Invalid relationships',e.id+' reaches no structure'); if(t==='imaging') for(const x of e.used.split('; ')) if(!BASE.some(b=>b.type==='injury'&&b.name===x)) say('Invalid relationships',`${e.id} names no injury ${x}`); }
// Model references: scene words, and anatomical names that the 3D model must know.
// A word shared by arm and leg must open the structure of the limb the entry is about.
for(const [limb,words] of Object.entries(SAME)) for(const [w,say_] of Object.entries(words)) if(say_&&!Link.find(say_).length) say('Broken model references',limb+' word '+w);
// Compartment syndrome is filed under the forearm and speaks of the leg too.
const ARM=/humer|radius|ulna|carp|palm|pollicis|biceps brachii|deltoid muscle|scapul|clavic|of (hand|wrist|arm|forearm)/i, LEG=/femor|femur|tibia|fibul|tars|plantar|hallucis|patell|talus|calcan|gluteal|crural|malleol|sesamoid|of (foot|leg)/i;
for(const e of BASE){ const wrong=/hip|thigh|knee|leg|foot/.test(e.region)?ARM:/shoulder|arm|elbow|hand/.test(e.region)&&e.id!=='injury-compartment-syndrome'?LEG:null; if(wrong) for(const f of ['name',...Object.keys(TYPES[e.type].fields)]) if(!['src','aka'].includes(f)) for(const s of Link.spans([].concat(e[f]||[]).join('; '),e.region)){ const m=s.models.find(m=>wrong.test(m.n)); if(m) say('Broken model references',`${e.id} ${f}: "${s.text}" opens ${m.n}`); } }
for(const [id,s] of Object.entries(SCENES)){ if(!E.has(id)) say('Broken model references','scene for '+id); for(const w of s.s.split(';')) if(!Link.find(w).length) say('Broken model references',`${id}: ${w.trim()}`); }
const flat3=BASE.filter(e=>!Link.scene(e).main.length);
// Compartments in db.js against the ones the 3D model is grouped by, which were written separately.
const word=s=>[...new Set(s.toLowerCase().match(/anterior|posterior|medial|lateral|superficial|deep|intermediate|mobile|cuff|thenar|hypothenar/g)||[])].filter(w=>!(w==='superficial'&&/mobile/i.test(s))).sort().join(' ');
let compared=0; for(const e of BASE) if(e.type==='muscle'){ if(!e.cls){ say('Invalid classifications',e.id+' has none'); continue; } if(!/^(arm|forearm|thigh|leg)$/.test(e.region)) continue; const g=Link.scene(e).main.filter(m=>m.l==='muscle').map(m=>Groups.of(m)).filter(g=>g&&g.r===e.region).map(g=>g.n); if(!g.length) continue; compared++; if(!g.some(n=>!word(n)||word(n)===word(e.cls))) say('Invalid classifications',`${e.id}: ${e.cls} but the model says ${[...new Set(g)].join(', ')}`); }
// Ids and flashcards of 2.8, which review history hangs on.
const cards=new Set(BASE.flatMap(e=>Object.entries(TYPES[e.type].fields).filter(([f,d])=>d.card&&!d.own&&has(e[f])).map(([f])=>e.id+'-'+f)));
for(const l of rd('tools/ids.txt').trim().split('\n')){ const [id,...f]=l.split(' '); if(!E.has(id)) say('Changed identifiers',id); for(const k of f) if(!cards.has(id+'-'+k)) say('Changed identifiers',id+'-'+k); }
// The scheduler. A record as 4.x saved it: 10 days, due on day 100, so last answered on day 90.
const old=o=>({kind:'srs',ease:2.5,ivl:10,lapses:0,first:1,due:100,...o}), run=(gs,s,d=100)=>gs.map(g=>{ s=grade(s,g,d); d=s.due; return s.ivl; }).join(), is=(name,got,want)=>{ if(JSON.stringify(got)!==JSON.stringify(want)) say('Invalid records',`scheduler, ${name}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); }, pick=(s,...k)=>k.map(x=>s[x]);
is('on time',run([2,2,2,0,2]),'1,3,8,0,1'); is('easy',run([3,3]),'4,14'); is('on its day an old card moves as before',pick(grade(old(),2,100),'ivl','due','ease'),[25,125,2.5]);
let s=grade(null,2,100); for(let i=0;i<5;i++) s=grade(s,2,100); is('the same card six times in a day',pick(s,'ivl','due','n','bad'),[1,101,6,0]);
is('early, nothing is lost',pick(grade(old(),2,91),'ivl','due','ease'),[10,100,2.5]); is('early, later days count',pick(grade(old(),2,98),'ivl','due'),[20,118]); is('late counts for more',grade(old(),2,110).ivl,38); is('hard and late does not',grade(old(),1,130).ivl,12); is('a year at most',grade(old({ivl:300,due:400}),3,400).due,765);
s=grade(old(),0,100); is('a lapse is due today',pick(s,'ivl','due','lapses','ease','bad'),[0,100,1,2.3,1]); s=grade(grade(s,0,100),0,100); is('again and again is one lapse',pick(s,'lapses','ease','bad','n'),[1,2.3,3,3]); is('and then starts at a day, even late',grade(s,2,130).ivl,1); is('an old card says since when it is counted',pick(s,'since','last'),[100,100]); is('a new one does not',grade(null,2,100).since,undefined);
is('kept missing',[slips(s),slips(old({ivl:0,lapses:3})),slips(old({ivl:1,lapses:3,due:today()+1})),slips(old({lapses:5})),slips(old())],[false,true,false,false,false]); is('hard or not',[hard(old({lapses:3})),hard({...old(),n:4,bad:0}),hard({...old(),n:4,bad:2}),hard(old())],[true,false,true,false]);
// Every question that can be asked: four different answers, one right by the entry's own text, none that is tied to it as well.
const mix=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }, Q=Quest({shuffle:mix,low:x=>x}), CC=new Map(), made={}, val=(e,f)=>[].concat(e[f]||[]).join('; ');
for(const e of BASE) for(const [f,d] of Object.entries(TYPES[e.type].fields)){ if(d.card&&has(e[f])) CC.set(e.id+'-'+f,{id:e.id+'-'+f,e,f,q:d.card.replace('{n}',e.name)}); if(d.quiz&&(!TOPICS[d.quiz]||!d.card)) say('Invalid records',`${e.type} ${f}: topic ${d.quiz}`); }
const fair=(q,why)=>{ if(q.opts.length!==4||new Set(q.opts.map(o=>o.toLowerCase())).size!==4||q.ans<0||!q.from.every(i=>E.has(i))||!CC.has(q.cid)||!TOPICS[Q.topic(q.cid,q.st,CC)]) say('Invalid records',`question ${q.cid} ${q.st||''}: ${why}`); };
for(const c of CC.values()){ const d=TYPES[c.e.type].fields[c.f]; if(!d.quiz) continue; const q=Q.card(c,E); if(!q){ if(/^(origin|insertion|nerve|roots|sensory|action|means)$/.test(c.f)) say('Missing required fields',`${c.id} finds no four answers`); continue; } made[d.quiz]=(made[d.quiz]||0)+1; fair(q,'answers'); if(q.opts[q.ans]!==(d.who?c.e.name:val(c.e,c.f))) say('Invalid records',c.id+' marks a wrong answer'); if(q.opts.filter(o=>/^none\b/i.test(o)).length>1) say('Invalid records',c.id+' offers "None" twice'); }
const pairs=Q.pairs(E,CC); for(const p of pairs){ const q=Q.link(p,E); if(!q) continue; made.links=(made.links||0)+1; fair(q,'answers'); const tied=new Set([...G.get(p.e.id).values()].flatMap(m=>[...m.keys()])); if(q.opts[q.ans]!==p.r.name||q.from.some((i,k)=>k!==q.ans&&tied.has(i))) say('Invalid relationships',`question ${p.st} offers a second right answer`); }
for(const [a,b] of [['space-greater-sciatic-foramen','nerve-pudendal-nerve'],['space-leg-compartments','muscle-flexor-digitorum-longus'],['space-quadrangular-space','vessel-axillary-artery']]) if(pairs.some(p=>p.e.id===a&&p.r.id===b)) say('Invalid relationships',`${a} must not ask for ${b}`);
for(const k in TOPICS) if(!(made[k]>=40)) say('Missing required fields',`topic ${k} has ${made[k]||0} questions`);

// Pictures: a real page, a file that is there and used, a named paper, and a licence that allows sharing changed copies.
const used=new Set(); for(const [id,p] of Object.entries(PICTURES)){ used.add(p[0]); if(!/^(injury|imaging)-/.test(id)||!E.has(id)||!fs.existsSync(path.join(root,'images',p[0]))||!p[3]||!p[4]||!(p[5]>1950)||!/^10\.\d+\/[^\s"<>]+$/.test(p[6])||!/^CC(0| BY| BY-NC| BY-SA| BY-NC-SA) \d\.\d$/.test(p[7])) say('Invalid records','picture of '+id); }
for(const f of fs.readdirSync(path.join(root,'images'))) if(!used.has(f)) say('Invalid records',`images/${f} is on no page`);

const n={}; BASE.forEach(e=>n[e.type]=(n[e.type]||0)+1); const all=Object.values(bad).flat().length;
console.log(`${BASE.length} entries, ${cards.size} cards, ${links} relationships, ${compared} compartments compared`,n,'questions',made);
for(const [k,v] of Object.entries(bad)) if(v.length) console.error(k+'\n  '+v.join('\n  '));
if(process.argv[2]){
  const pc=(a,b)=>`${a} of ${b} (${Math.round(a/b*100)}%)`, type=t=>BASE.filter(e=>e.type===t), old=new Set(rd('tools/ids.txt').trim().split('\n').map(l=>l.split(' ')[0])), added=BASE.filter(e=>!old.has(e.id));
  const cover=Object.entries(TYPES).filter(([t])=>n[t]).map(([t,d])=>`| ${d.plural||d.label} | ${n[t]} | ${type(t).filter(e=>!old.has(e.id)).length||''} | ${Object.entries(d.fields).filter(([f])=>!HEAD[f]&&!TAIL[f]&&!['netter','sobotta','yokochi','campbell'].includes(f)).map(([f,x])=>{ const k=type(t).filter(e=>has(e[f])).length; return `${x.label.toLowerCase()} ${k===n[t]?'all':k}`; }).join(', ')} |`);
  const gaps=[['muscle','blood','Muscles without a blood supply'],['muscle','relations','Muscles without a written relations text'],['bone','blood','Bones without a blood supply'],['nerve','cls','Nerves without a class']].map(([t,f,l])=>{ const m=type(t).filter(e=>!has(e[f])); return `- ${l}: ${m.length?m.length===n[t]?`all ${n[t]}`:m.map(e=>e.name).join('; '):'none'}`; });
  fs.writeFileSync(process.argv[2],`# Osteon database report

${BASE.length} entries, ${added.length} of them new. ${cards.size} flashcards. ${links/2} relationships, each readable from both sides.

## Coverage

| Type | Entries | New | Fields filled |
|---|---|---|---|
${cover.join('\n')}

Shared fields: ${[...Object.entries(HEAD),...Object.entries(TAIL)].map(([f,d])=>`${d.label.toLowerCase()} ${BASE.filter(e=>has(e[f])).length}`).join(', ')}. Netter page: ${pc(BASE.filter(e=>e.netter).length,BASE.length)}. Sobotta page: ${pc(BASE.filter(e=>e.sobotta).length,BASE.length)}. Yokochi page: ${pc(BASE.filter(e=>e.yokochi).length,BASE.length)}.

| Subspecialty | Entries |
|---|---|
${Object.entries(SUBS).map(([k,l])=>`| ${l} | ${BASE.filter(e=>subsOf(e).includes(k)).length} |`).join('\n')}

| Relationship | Links |
|---|---|
${Object.entries(heads).sort((a,b)=>b[1]-a[1]).map(([h,c])=>`| ${h} | ${c} |`).join('\n')}

No link to any other entry: ${BASE.filter(e=>!G.has(e.id)&&!e.see).map(e=>e.name).join('; ')||'none'}.

## Missing fields

Required fields: ${bad['Missing required fields'].length||'none missing'}.

Optional gaps, left empty rather than guessed:

${gaps.join('\n')}
- No source page (older entries that Netter does not cover): ${BASE.filter(e=>!e.netter&&!e.campbell&&!e.src).map(e=>e.name).join('; ')||'none'}
- Not in the 3D model: ${flat3.map(e=>e.name).join('; ')}

## Checks

| Check | Problems |
|---|---|
${Object.entries(bad).map(([k,v])=>`| ${k} | ${v.length?v.join('; '):'none'} |`).join('\n')}

${compared} muscle compartments were compared with the grouping of the 3D model, which was written separately.

## Migration

${bad['Changed identifiers'].length?'NEEDED: see Changed identifiers.':`None needed. All ${old.size} entries and their flashcards from version 2.8 keep their ids, so review dates, notes and marks stay in place. The saved format is the same. An entry you edited in an older version shows the newer fields next to your text without being rewritten.`}

## New entries

${added.map(e=>`- ${e.name} (${TYPES[e.type].label.toLowerCase()}${e.netter?', Netter '+e.netter:''}${e.campbell?', Campbell '+e.campbell:''}${e.src?', '+e.src:''})`).join('\n')}
`); }
if(all) process.exit(1); console.log('All checks passed');
