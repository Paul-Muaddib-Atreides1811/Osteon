// Multiple-choice questions, built from the entries' own text and the relationships in js/relate.js. Nothing here is written by hand,
// so an entry you add or edit is asked the same way. A field joins in through quiz (its topic) and who in js/schema.js.
// An item: cid (the study card behind it), st (which question of that card), q, say (a text to judge), opts, ans, from (the entry of each option), src (where the answer stands)
const TOPICS={attach:['Attachments','Origins, insertions and ligament ends'],function:['Function','What a muscle or ligament does'],nerve:['Nerve supply','Nerves, roots and skin areas'],clinical:['Clinical anatomy','Injuries, tests and nerves at risk'],surgical:['Surgical anatomy','Planes, portals, what is at risk'],links:['Relationships','What is inside, supplied or at risk']};
const Quest=({shuffle,low})=>{
  const arr=v=>Array.isArray(v)?v:v?[String(v)]:[], text=(e,f)=>arr(e[f]).join('; ');
  const LIMB=r=>({spine:0,shoulder:1,arm:1,elbow:1,forearm:1,hand:1})[r]??2;
  const COMMON=/^(with|from|into|when|that|than|then|most|main|only|weak|part|also|both|joint|resis|restr|stabi|suppo|stron|prima|secon|helps|helpi|limit|preve|again|holds|nerve|ligam|muscl|fract|injur|disea|syndr|porta|anter|poste|later|media|super|infer|proxi|dista|volar|dorsa|media|deep|upper|lower|left|right|branc|cutan|fibre|short|long)$/;
  const stems=s=>new Set((s.toLowerCase().match(/[a-z]{4,}/g)||[]).map(w=>w.slice(0,5)).filter(w=>!COMMON.test(w))), shared=(a,b)=>{ const B=stems(b); return [...stems(a)].filter(w=>B.has(w)).length; };
  // Two actions clash when they share a movement at the same joint, or at a joint one of them leaves out.
  const MOVES=/plantarflex|dorsiflex|flex|exten|abduct|adduct|supinat|pronat|inver|ever|elevat|depress|retract|protract|rotat|compress|deviation|clos/gi, JOINT=/shoulder|scapul|humer|elbow|forearm|wrist|thumb|finger|hip|knee|ankle|foot|toe|neck|head|spine|trunk|jaw/gi, set=(re,s)=>new Set((s.match(re)||[]).map(w=>w.toLowerCase()));
  const moves=(a,b)=>{ const A=set(MOVES,a), B=set(MOVES,b), J=set(JOINT,a), K=set(JOINT,b); return [...A].some(m=>B.has(m))&&(!J.size||!K.size||[...J].some(j=>K.has(j))); };
  const NONE=/^none\b/i, clash=(e,f,a,b)=>related(a,b)||NONE.test(a)&&NONE.test(b)||(e.type==='muscle'&&f==='action'?moves(a,b):e.type==='ligament'?shared(a,b)>(f==='role'?0:1):false);
  // A nerve and its own branch are never offered together.
  const KIN=[/^(Median|Anterior interosseous) n/,/^(Radial|Posterior interosseous|Superficial radial) n/,/^(Musculocutaneous nerve|Lateral cutaneous nerve of the forearm)/,/^(Femoral|Saphenous) n/,/^(Sciatic|Tibial|Common peroneal|Sural) n/], kin=(a,b)=>related(a,b)||KIN.some(r=>r.test(a)&&r.test(b));
  // Three wrong answers, the nearest region first, none of which could be argued right.
  const pickThree=(right,list,name,bad)=>{ const o=[{t:right,e:null}]; for(const x of list){ if(o.length===4) break; const t=name(x); if(!o.some(y=>bad(y.t,t))) o.push({t,e:x}); } return o.length===4?o:null; };
  const near=(E,e,ok)=>shuffle([...E.values()].filter(x=>x.type===e.type&&x.id!==e.id&&ok(x))).sort((a,b)=>(b.region===e.region)-(a.region===e.region)||(LIMB(b.region)===LIMB(e.region))-(LIMB(a.region)===LIMB(e.region)));
  const item=(o,e,more)=>{ const mix=shuffle(o); return {eid:e.id,opts:mix.map(x=>x.t),from:mix.map(x=>x.e?.id||''),ans:mix.indexOf(o[0]),pick:null,...more}; };
  // One card as a question: its text among other texts, or, where the schema says who, the name behind a text.
  function card(c,E){
    const {e,f}=c, d=TYPES[e.type].fields[f]; if(!d?.quiz) return null; const val=text(e,f);
    if(d.who){ if(shared(e.name,val)) return null; const o=pickThree(e.name,near(E,e,x=>x[f]&&text(x,f)!==val),x=>x.name,kin); if(!o) return null; o[0].e=e; return item(o,e,{cid:c.id,q:d.who,say:val,by:1}); }
    if(/^(none|no useful function)$/i.test(val)&&f!=='sensory'&&f!=='plane') return null;
    const own=f==='motor'?x=>!kin(x.name,e.name):()=>true, o=pickThree(val,near(E,e,x=>x[f]&&own(x)),x=>text(x,f),(a,b)=>clash(e,f,a,b)); if(!o) return null; o[0].e=e;
    return item(o,e,{cid:c.id,q:d.ask?d.ask.replace('{n}',low(e.name)):c.q});
  }
  // "What comes next?" within one approach. Windows and alternatives have no fixed order, so they are left out.
  const steps=c=>{ const L=arr(c.e.layers), free=x=>/^(or|add|proximal|distal|(lateral|middle|medial) window)\b/i.test(x); return L.slice(0,-1).flatMap((x,i)=>{ if(free(x)||free(L[i+1])) return []; const mix=shuffle([L[i+1],...shuffle(L.filter((y,j)=>j!==i&&j!==i+1&&!free(y))).slice(0,3)]); return mix.length<3?[]:[{cid:c.id,st:x,eid:c.e.id,q:`${c.e.name}: what comes straight after "${x}"?`,opts:mix,ans:mix.indexOf(L[i+1]),pick:null}]; }); };
  // Relationships: [type asked about, heading in Relate, field the link must come from, question]
  const LINKS=[
    ['space','Borders and contents','contents','Which of these is inside the {n}?'],
    ['nerve','Supplies','nerve','Which of these muscles does the {n} supply?'],
    ['root','Muscles it reaches','roots','Which of these muscles gets fibres from {n}?'],
    ['approach','Structures at risk','danger','Which of these is most at risk in the {n} approach?'],
    ['portal','Structures at risk','risk','Which of these is most at risk at the {n}?'],
    ['injury','Structures involved','risk','Which of these is most at risk with {n}?']];
  // Spinal levels as numbers, "C5 to T1" with every one between.
  const LEVELS=['C8','T12','L5','S5'].flatMap(x=>Array.from({length:+x.slice(1)},(_,i)=>x[0]+(i+1))), levels=s=>[...String(s).matchAll(/([CTLS]\d+)(?: to ([CTLS]\d+))?/g)].flatMap(([,a,b])=>{ const i=LEVELS.indexOf(a), j=b?LEVELS.indexOf(b):i; return i<0?[]:Array.from({length:Math.max(1,j-i+1)},(_,k)=>i+k); });
  // Lists of places rather than one place, or a text that names its contents by half a name.
  const LISTS=/compartments|layers|spaces|sites|zones|foramen/i, UNFAIR=/^(Popliteal fossa.Sural|Femoral triangle.Saphenous)/;
  // Every pair that can be asked. A miss goes to the card that holds the fact: the muscle's own nerve card, or the asked entry's.
  function pairs(E,C,region=''){ const G=Relate.graph(E), out=[];
    for(const [t,h,f,q] of LINKS) for(const e of E.values()) if(e.type===t&&(!region||e.region===region)&&!(t==='space'&&LISTS.test(e.name))) for(const [id,why] of G.get(e.id)?.get(h)||[]){ const w=why.find(w=>w[1]===f), r=E.get(id); if(!w||!['muscle','nerve','vessel','ligament'].includes(r.type)||t==='injury'&&!['nerve','vessel'].includes(r.type)) continue;
      // A branch leads to its parent artery in the links, and a nerve to a muscle leads to the muscle: neither is the thing itself.
      const said=text(e,f).toLowerCase(), n=r.name.toLowerCase(); if(r.type==='vessel'&&!said.includes(n)||said.includes('nerve to '+n)) continue;
      const cid=(f==='nerve'||f==='roots'?id+'-nerve':e.id+'-'+f); if(C.has(cid)) out.push({cid,st:`~${e.id}~${id}`,e,r,f,q:q.replace('{n}',e.type==='root'?e.name:low(e.name)),src:w}); }
    return out; }
  function link(p,E){ const {e,r,f}=p, G=Relate.graph(E), own=f==='nerve'||f==='roots', home=own?r:e, at=f==='roots'?levels(e.name):[], tied=new Set([...G.get(e.id)||[]].flatMap(([,m])=>[...m.keys()])), names=[...tied].map(i=>E.get(i)?.name||''), all=Object.keys(TYPES[e.type].fields).map(k=>text(e,k)).join(' ');
    // Conventions on roots differ by a level, so a wrong muscle is two or more away.
    // Beside an approach, portal or injury, a neighbour the text leaves out may still be at risk, so wrong answers come from another region of the same limb.
    const far=f==='danger'||f==='risk', fair=x=>!tied.has(x.id)&&!UNFAIR.test(e.name+' '+x.name)&&LIMB(x.region)===LIMB(home.region)&&(!far||x.region!==e.region&&!shared(x.name,all))&&(far||f==='contents'?!names.some(n=>kin(n,x.name)):f==='nerve'?x.nerve&&!related(text(x,'nerve'),e.name)&&!shared(text(x,'nerve'),e.name):(l=>l.length&&l.every(n=>at.every(m=>Math.abs(n-m)>1)))(levels(x.roots)));
    const o=pickThree(r.name,near(E,{...r,region:f==='contents'?e.region:r.region},fair),x=>x.name,kin); if(!o) return null; o[0].e=r; return item(o,e,{cid:p.cid,st:p.st,q:p.q,src:p.src}); }
  // The topic of a saved answer, from its card and question.
  const topic=(k,st,C)=>{ if(st) return st[0]==='~'?{injury:'clinical',approach:'surgical',portal:'surgical'}[st.slice(1).split('-')[0]]||'links':'surgical'; const c=C.get(k); return c&&TYPES[c.e.type]?.fields[c.f]?.quiz||''; };
  return {card,steps,pairs,link,topic};
};
