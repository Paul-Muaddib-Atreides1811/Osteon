// Relationships between entries, read from the entries' own fields: each link can be traced to the sentence it comes from.
const Relate=(()=>{
  const LIMB={spine:0,shoulder:1,arm:1,elbow:1,forearm:1,hand:1,hip:2,thigh:2,knee:2,leg:2,foot:2}, BODY=['muscle','nerve','vessel','ligament','bone','joint'], arr=v=>Array.isArray(v)?v:v?[String(v)]:[];
  // from type | fields read | types it may point to | heading on that entry | heading on the other one
  const RULES=[
    ['muscle',['nerve'],['nerve'],'Nerve supply','Supplies'],
    ['nerve',['motor'],['muscle'],'Supplies','Nerve supply'],
    ['muscle',['origin','insertion'],['bone','ligament'],'Attaches to','Muscles attached'],
    ['bone',['attach'],['muscle'],'Muscles attached','Attaches to'],
    ['bone',['attach'],['ligament'],'Ligaments attached','Attaches to'],
    ['ligament',['attach'],['bone'],'Attaches to','Ligaments attached'],
    ['joint',['ligaments'],['ligament','muscle'],'Stabilised by','Stabilises'],
    ['approach',['danger'],['nerve','vessel','ligament'],'Structures at risk','At risk in'],
    ['approach',['plane','layers'],['muscle'],'Muscles and tendons','Surgical approaches'],
    ['approach',['use','pearl'],['injury','test'],'Conditions and tests','Surgical approaches'],
    ['portal',['risk'],['nerve','vessel','muscle'],'Structures at risk','At risk in'],
    ['injury',['name','why','classes','risk','mech','neuro'],BODY,'Structures involved','Injuries and conditions'],
    ['injury',['pearl','exam'],['test'],'Examination','Injuries and conditions'],
    ['injury',['imaging'],['imaging'],'Imaging','Injuries and conditions'],
    ['imaging',['used'],['injury'],'Injuries and conditions','Imaging'],
    ['imaging',['shows'],BODY,'Landmarks','Imaging'],
    ['test',['name','purpose','means'],BODY,'Structures tested','Examination'],
    ['test',['means','read'],['injury'],'Injuries and conditions','Examination'],
    ['muscle',['pearl'],['injury','test'],'Injuries and conditions','Structures involved'],
    ['nerve',['risk','test','lost'],['injury','test'],'Injuries and conditions','Structures involved'],
    ['vessel',['risk','lost'],['injury','test'],'Injuries and conditions','Structures involved'],
    ['ligament',['pearl'],['injury'],'Injuries and conditions','Structures involved'],
    ['space',['bounds','contents'],BODY,'Borders and contents','Spaces and compartments'],
    ['nerve',['course'],BODY,'Neighbours','Neighbours'],
    ['vessel',['origin','course'],BODY,'Neighbours','Neighbours'],
    ['procedure',['landmark'],BODY,'Landmarks','Injections'],
    ['muscle',['roots'],['root'],'Spinal roots','Muscles it reaches'],
    ['nerve',['roots'],['root'],'Spinal roots','Nerves it feeds'],
    ['test',['roots'],['root'],'Spinal roots','Examination'],
    ['fact',['name','prompt','answer'],BODY,'About','Key facts']];
  const low=s=>s.toLowerCase(), abbr=s=>/^[A-Z][A-Z0-9]{1,5}$/.test(s);
  // "C5 to T1" names every level between.
  const LEVELS=['C8','T12','L5','S5'].flatMap(x=>Array.from({length:+x.slice(1)},(_,i)=>x[0]+(i+1))), levels=s=>String(s).replace(/\b([CTLS]\d+) to ([CTLS]\d+)\b/g,(_,a,b)=>LEVELS.slice(LEVELS.indexOf(a),LEVELS.indexOf(b)+1).join(', '));
  let from=null, G=null, hay=null;
  function build(E){
    // Structures and conditions are looked up apart, or "Clavicle fracture" would hide the clavicle.
    const words=new Map(), signs=new Map(), put=(w,id)=>{ const k=abbr(w)?w:low(w), m=BODY.includes(E.get(id).type)?words:signs; if(!m.has(k)) m.set(k,new Set()); m.get(k).add(id); };
    for(const e of E.values()) if([...BODY,'injury','test','imaging'].includes(e.type)) for(const w of [e.name,...arr(e.formal),...arr(e.aka),...arr(e.parts)]) if(w.length>1) put(w,e.id);
    for(const e of E.values()) if(e.type==='root') for(const w of levels(e.name).split(', ')) put(w,e.id);
    const ids=ns=>ns.map(n=>slug('muscle-'+n)).filter(i=>E.has(i));
    for(const [,ws,ns] of TENDONS) for(const w of ws) ids(ns).forEach(i=>put(w,i));
    for(const [ws,ns] of TEAMS) for(const w of ws.split('|')) ids(ns).forEach(i=>put(w,i));
    const any=m=>new RegExp('(?<![A-Za-z])(?:'+[...m.keys()].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?=s?(?![A-Za-z]))','gi'), reB=any(words), reS=any(signs);
    // The entries a text names. A word shared by two entries (the MCL of elbow and knee) goes to the one in the same limb, then the same region.
    const named=(text,e,body)=>{ const out=new Set(), dict=body?words:signs; for(const [m] of String(text).matchAll(body?reB:reS)){ let c=dict.get(m)||(abbr(m)?null:dict.get(low(m))); if(!c||c.has(e.id)) continue; c=[...c].filter(i=>E.get(i).type!=='ligament'||LIMB[E.get(i).region]===LIMB[e.region]||low(E.get(i).name)===low(m)); if(c.length>1){ const a=c.filter(i=>LIMB[E.get(i).region]===LIMB[e.region]); c=a.length?a:[]; const b=c.filter(i=>E.get(i).region===e.region); if(b.length&&c.some(i=>E.get(i).name.startsWith(E.get(b[0]).name)||low(E.get(i).name)===low(m)||arr(E.get(i).aka).some(x=>low(x)===low(m)))) c=b; } c.forEach(i=>out.add(i)); } return out; };
    const g=new Map(), link=(a,h,b,why)=>{ if(!g.has(a)) g.set(a,new Map()); const m=g.get(a); if(!m.has(h)) m.set(h,new Map()); if(!m.get(h).has(b)) m.get(h).set(b,[]); m.get(h).get(b).push(why); };
    for(const e of E.values()) for(const [t,fs,to,here,there] of RULES) if(e.type===t) for(const f of fs) for(const i of named(t==='muscle'&&f==='nerve'?String(e[f]||'').replace(/\b(median|ulnar|radial|medial plantar|lateral plantar|common peroneal)\b(?! nerve)/gi,'$& nerve'):f==='roots'?levels(e[f]):arr(e[f]).join('; '),e,BODY.includes(to[0]))) if(to.includes(E.get(i).type)){ const h=here==='Injuries and conditions'&&E.get(i).type==='test'?'Examination':here; link(e.id,h,i,[e.id,f]); link(i,there==='Structures involved'&&E.get(i).type==='test'?'Structures tested':there,e.id,[e.id,f]); }
    for(const [n,,ns,p] of TENDONS){ const m=ids(ns); for(const a of m) for(const b of m) if(a!==b) link(a,n,b,['Netter',p]); }
    return g;
  }
  const at=E=>{ if(from!==E){ from=E; G=build(E); hay=null; } return G; };
  // [[heading, [entries]]], with the headings asked for.
  const of=(e,E,only)=>[...(at(E).get(e.id)||[])].filter(([h])=>!only||only.test(h)).map(([h,m])=>[h,[...m.keys()].map(i=>E.get(i))]);
  // How well an entry answers a search: 0 by name, 1 by another name, 2 by region, type or subspecialty, 3 in its text, 4 through a related entry, else no match.
  const flat=e=>Object.entries(e).filter(([k])=>!['id','type','region','name','formal','aka','parts','see','mine','v'].includes(k)).map(([,v])=>arr(v).join(' ')).join(' ');
  function score(e,E,q){
    at(E); hay??=new Map();
    let h=hay.get(e.id); if(!h) hay.set(e.id,h=[e.name,[e.formal,...arr(e.aka),...arr(e.parts),...[...TENDONS.map(t=>[t[1].join(' ; '),t[2]]),...TEAMS].filter(t=>e.type==='muscle'&&t[1].includes(e.name)).map(t=>t[0])].join(' ; '),[REGIONS.find(r=>r[0]===e.region)?.[1],TYPES[e.type].label,TYPES[e.type].plural,...subsOf(e).map(k=>SUBS[k])].join(' ; '),flat(e),of(e,E).flatMap(([h,es])=>[h,...es.map(x=>x.name)]).join(' ; ')].map(low));
    let worst=0; for(const w of q){ const t=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'), start='(?<![a-z0-9])';
      // A whole word beats the start of a word, and that beats the middle of one.
      const k=Math.min(...[[start+t+(w.length<4?'(?![a-z0-9])':''),0],[start+t,.5],...(w.length>3?[[t,.7]]:[])].map(([r,extra])=>{ const re=new RegExp(r), i=h.findIndex(x=>re.test(x)); return i<0?9:i+extra; })); if(k===9) return -1; worst=Math.max(worst,k); } return worst;
  }
  return {of,score,graph:at};
})();
