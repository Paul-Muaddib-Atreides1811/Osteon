// node tools/check.js [report.md]  Validates the database, and writes the full report when given a file name.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const src=['js/schema.js','data/upper.js','data/lower.js','data/spine.js','data/more.js','data/netter.js','data/clinical.js','data/refs.js','data/db.js','data/approach.js','models/index.js','data/links.js','js/link.js','data/groups.js','js/relate.js','js/srs.js'].map(rd).join('\n');
const {BASE,TYPES,REGIONS,SITES,siteOf,CORRIDOR,HEAD,TAIL,SUBS,subsOf,SCENES,Link,Groups,Relate,grade}=new Function('const Viewer={RGN:'+rd('js/viewer.js').match(/const RGN=(\{[\s\S]*?\});/)[1]+'};'+src+';return {BASE,TYPES,REGIONS,SITES,siteOf,CORRIDOR,HEAD,TAIL,SUBS,subsOf,SCENES,Link,Groups,Relate,grade}')();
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
  for(const c of CORRIDOR[e.id]||[]) for(const w of c.sides.join('; ').split('; ')){ const m=Link.find(w); if(!m.length||m.some(q=>q.mark)) say('Broken model references',`${e.id} corridor ${w}`); else if(!Link.find(text).some(q=>m.includes(q))) say('Invalid relationships',`${e.id} corridor ${w} is not in its text`); } }
for(const id in CORRIDOR) if(!E.has(id)) say('Invalid relationships','corridor for '+id);
// Model references: scene words, and anatomical names that the 3D model must know.
for(const [id,s] of Object.entries(SCENES)){ if(!E.has(id)) say('Broken model references','scene for '+id); for(const w of s.s.split(';')) if(!Link.find(w).length) say('Broken model references',`${id}: ${w.trim()}`); }
const flat3=BASE.filter(e=>!Link.scene(e).main.length);
// Compartments in db.js against the ones the 3D model is grouped by, which were written separately.
const word=s=>[...new Set(s.toLowerCase().match(/anterior|posterior|medial|lateral|superficial|deep|intermediate|mobile|cuff|thenar|hypothenar/g)||[])].filter(w=>!(w==='superficial'&&/mobile/i.test(s))).sort().join(' ');
let compared=0; for(const e of BASE) if(e.type==='muscle'){ if(!e.cls){ say('Invalid classifications',e.id+' has none'); continue; } if(!/^(arm|forearm|thigh|leg)$/.test(e.region)) continue; const g=Link.scene(e).main.filter(m=>m.l==='muscle').map(m=>Groups.of(m)).filter(g=>g&&g.r===e.region).map(g=>g.n); if(!g.length) continue; compared++; if(!g.some(n=>!word(n)||word(n)===word(e.cls))) say('Invalid classifications',`${e.id}: ${e.cls} but the model says ${[...new Set(g)].join(', ')}`); }
// Ids and flashcards of 2.8, which review history hangs on.
const cards=new Set(BASE.flatMap(e=>Object.entries(TYPES[e.type].fields).filter(([f,d])=>d.card&&!d.own&&has(e[f])).map(([f])=>e.id+'-'+f)));
for(const l of rd('tools/ids.txt').trim().split('\n')){ const [id,...f]=l.split(' '); if(!E.has(id)) say('Changed identifiers',id); for(const k of f) if(!cards.has(id+'-'+k)) say('Changed identifiers',id+'-'+k); }
let s; const seq=[2,2,2,0,2].map(g=>(s=grade(s,g,100)).ivl); if(seq.join()!=='1,3,8,0,1') say('Invalid records','scheduler '+seq);

const n={}; BASE.forEach(e=>n[e.type]=(n[e.type]||0)+1); const all=Object.values(bad).flat().length;
console.log(`${BASE.length} entries, ${cards.size} cards, ${links} relationships, ${compared} compartments compared`,n);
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
