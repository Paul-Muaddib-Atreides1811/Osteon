// node tools/check.js  Validates content: unique ids, known regions, filled fields, live links, and the scheduler.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const src=['js/schema.js','data/upper.js','data/lower.js','data/spine.js','data/more.js','data/netter.js','data/clinical.js','js/srs.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const {BASE,TYPES,REGIONS,grade}=new Function(src+';return {BASE,TYPES,REGIONS,grade}')();
const bad=[],ids=new Set(),R=new Set(REGIONS.map(r=>r[0])); let cards=0;
for(const e of BASE){ if(ids.has(e.id)) bad.push('duplicate '+e.id); ids.add(e.id); if(!R.has(e.region)) bad.push('region '+e.id);
  for(const [f,d] of Object.entries(TYPES[e.type].fields)){ if(d.card){ if(!e[f]||!e[f].length){ if(!d.opt) bad.push(`${e.id} lacks ${f}`); } else cards++; } if(d.list&&e[f]&&!Array.isArray(e[f])) bad.push(`${e.id} ${f} not a list`); }
  for(const k of Object.keys(e)) if(!['id','type','region','name','see'].includes(k)&&!TYPES[e.type].fields[k]) bad.push(`${e.id} unknown field ${k}`); }
for(const e of BASE) for(const s of e.see||[]) if(!ids.has(s)) bad.push(`${e.id} links to missing ${s}`);
let s; const seq=[2,2,2,0,2].map(g=>(s=grade(s,g,100)).ivl); if(seq.join()!=='1,3,8,0,1') bad.push('scheduler '+seq);
const noref=BASE.filter(e=>!e.netter).map(e=>e.name); console.log('No Netter page: '+noref.join('; '));
const n={}; BASE.forEach(e=>n[e.type]=(n[e.type]||0)+1); console.log(BASE.length+' entries,',cards+' cards',n);
if(bad.length){ console.error(bad.join('\n')); process.exit(1); } console.log('All checks passed');
