// Quiz results: every answer is saved as it is given, then read back as a result page, a history and a list of weak spots.
// One record per quiz, "quiz-<id>": {mode,region,type,total,t0,items:[{k,n,ok,hint,s,r,ty,a,c,id}]}
//   mode mc can carry topic (js/questions.js), and an answer g: right, but a guess
//   k: what was asked (entry, landmark or card)   s: seconds   a: what was answered   c: the right answer, when it is not the name
const Results=(app)=>{ const {esc,RN,prog,ico,page}=app, KEEP=200, DAY=864e5;
  const MODE={find:'Find it in 3D',name:'Name it in 3D',mc:'Multiple choice'}, KIND={muscle:'Muscles',nerve:'Nerves',vessel:'Vessels',ligament:'Ligaments and joints',bone:'Bones',fascia:'Fascia, bursae, sheaths',landmark:'Bony landmarks'};
  const kind=t=>KIND[t]||TYPES[t]?.plural||'Other', pc=(a,b)=>b?Math.round(a/b*100):0, right=r=>r.items.filter(i=>i.ok).length;
  // A record can come from a pasted backup: keep only what can go on the page as it is.
  const clean=r=>({...r,items:r.items.map(i=>({...i,s:+i.s||0,r:RN[i.r]?i.r:''}))});
  const all=()=>Store.all('quiz').filter(r=>Array.isArray(r.items)&&r.items.length).map(clean).sort((a,b)=>b.t0-a.t0);
  const get=id=>{ const r=Store.get('quiz-'+id); return r&&Array.isArray(r.items)?{...clean(r),key:'quiz-'+id}:null; };
  const start=o=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),kind:'quiz',t0:Date.now(),items:[],...o});
  function add(rec,item){ rec.items.push(item); const {id,...r}=rec; Store.put('quiz-'+id,{...r,items:[...r.items]}); if(rec.items.length===1) all().slice(KEEP).forEach(o=>Store.drop(o.key)); }
  const mark=(rec,o)=>{ Object.assign(rec.items.at(-1),o); const {id,...r}=rec; Store.put('quiz-'+id,{...r,items:[...r.items]}); };
  // Weak spots: whatever was wrong, or a guess, the last time it was asked, as long as it can still be asked.
  // A question about one step of an approach has its own key, card>step.
  const ask=i=>i.st?i.k+'>'+i.st:i.k, key=(r,i)=>(r.mode==='mc'?'c ':'s ')+ask(i);
  function weak(){ const last=new Map(), asks=app.asks(); for(const r of all().reverse()) for(const i of r.items){ const k=key(r,i), o=last.get(k); if(i.st&&i.st[0]!=='~') last.delete('c '+i.k); last.set(k,{...i,mc:r.mode==='mc',miss:(o?.miss||0)+(i.ok?0:1)}); } return [...last.values()].filter(i=>(!i.ok||i.g)&&asks(i)).sort((a,b)=>b.miss-a.miss); }
  // When each thing was last asked, counted in questions, and whether it was right.
  function asked(mc){ const m=new Map(); let n=0; for(const r of all()) if((r.mode==='mc')===mc) for(const i of [...r.items].reverse()){ const k=ask(i); if(!m.has(k)) m.set(k,{ago:n,ok:i.ok}); n++; } return m; }
  const when=t=>{ const d=new Date(t), n=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/DAY); return (n===0?'Today':n===1?'Yesterday':d.toLocaleDateString(undefined,{day:'numeric',month:'short',...(d.getFullYear()!==new Date().getFullYear()&&{year:'numeric'})}))+', '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}); };
  const what=r=>[r.e?app.name(r.e)||'One approach':r.redo?'Missed ones':r.region?RN[r.region]:'All regions',r.type?kind(r.type).toLowerCase():'',TOPICS[r.topic]?.[0].toLowerCase()].filter(Boolean).join(', ');
  const group=(items,f)=>{ const m=new Map(); for(const i of items){ const k=f(i); if(!k) continue; const g=m.get(k)||m.set(k,{k,ok:0,n:0}).get(k); g.n++; if(i.ok) g.ok++; } return [...m.values()].sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n); };
  const rows=(g,name,act)=>`<div class="bars score">${g.map(x=>{ const t=`<span>${esc(name(x.k))}</span>${prog(x.ok,x.n,name(x.k)+' correct')}<span>${x.ok} of ${x.n}</span>`; return act&&(act!=='t'||KIND[x.k])?`<button data-act="quiz3" data-${act}="${x.k}">${t}<em>Practise</em></button>`:`<div>${t}</div>`; }).join('')}</div>`;
  const YES='<path d="m5 12.500 4.500 4.500L19 7.500"/>', NO='<path d="M7 7l10 10M17 7 7 17"/>';
  function line(i,mc){ const how=i.ok?`Right${i.hint?', with a hint':i.g?', but a guess':''}`:mc&&i.a?`You chose: ${i.a}`:i.a?`You picked: ${i.a}`:'You did not know this one', t=`<span class="mk ${i.ok?'yes':'no'}">${ico(i.ok?YES:NO)}<span class="vh">${i.ok?'Right':'Missed'}</span></span><strong>${esc(i.n)}</strong><small>${esc(how)}${!i.ok&&i.c?`<br>Answer: ${esc(i.c)}`:''}</small><i>${i.s?i.s+' s':''}</i>`;
    return `<li>${i.id&&app.has(i.id)?mc?`<a href="#e-${i.id}">${t}</a>`:`<button data-act="xentry" data-id="${i.id}">${t}</button>`:`<span class="plain">${t}</span>`}</li>`; }

  function view(id){ const r=get(id); if(!r) return `<div class="wrap narrow">${app.empty('lost','Result not found','It may have been deleted on another device.','<a class="btn" href="#quiz">Back to quiz</a>')}</div>`;
    const n=r.items.length, ok=right(r), miss=r.items.filter(i=>!i.ok), hints=r.items.filter(i=>i.ok&&i.hint).length, secs=Math.round(r.items.reduce((s,i)=>s+(i.s||0),0)/n), mc=r.mode==='mc';
    const prev=all().find(o=>o.t0<r.t0&&o.mode===r.mode&&o.region===r.region&&o.type===r.type&&o.e===r.e&&o.topic===r.topic&&!o.redo&&!r.redo&&o.items.length>=5), diff=prev&&n>=5?pc(ok,n)-pc(right(prev),prev.items.length):null;
    const byR=group(r.items,i=>i.r), byT=group(r.items,i=>i.ty), byQ=mc?group(r.items,app.topic):[];
    return `<div class="wrap narrow"><a class="back show" href="#quiz">${ico(app.IC.back)}Quiz</a>
    <header class="result"><div class="big"><b>${ok}</b><span>of ${n} correct</span></div><div><h1>${MODE[r.mode]}</h1><p class="soft">${esc(what(r))}. ${when(r.t0)}</p>${n<r.total?`<p class="soft">Stopped early: ${n} of ${r.total} answered.</p>`:''}</div></header>
    <dl class="stats"><div><dt>Score</dt><dd>${pc(ok,n)}%</dd></div><div><dt>Since last time</dt><dd>${diff==null?'First one':diff?`${diff>0?'Up':'Down'} ${Math.abs(diff)} points`:'The same'}</dd></div><div><dt>Per question</dt><dd>${secs?secs+' s':'Under 1 s'}</dd></div>${mc?'':`<div><dt>${r.mode==='name'?'Graded by':'Hints used'}</dt><dd>${r.mode==='name'?'You':hints}</dd></div>`}</dl>
    <div class="row">${miss.length?`<button class="go" data-act="redo" data-id="${id}">Try the ${miss.length} missed again</button>`:''}<button${miss.length?'':' class="go"'} data-act="again" data-id="${id}">${r.e?'Same quiz again':'Same quiz, new questions'}</button><a class="btn" href="#quiz">Choose another</a></div>
    ${miss.length?`<section class="sect"><h2>Missed <small>${miss.length}</small></h2><ul class="list marks">${miss.map(i=>line(i,mc)).join('')}</ul>${miss.some(i=>i.id)?`<p class="soft small">${miss.some(i=>!i.id)?'The ones that have a study card are back in today\'s review.':'These are back in today\'s review.'}</p>`:''}</section>`:'<p class="note">Nothing missed.</p>'}
    ${n>ok||!miss.length?`${ok?`<section class="sect"><h2>Correct <small>${ok}</small></h2><ul class="list marks">${r.items.filter(i=>i.ok).map(i=>line(i,mc)).join('')}</ul></section>`:''}`:''}
    ${byQ.length>1?`<section class="sect"><h2>By topic</h2>${rows(byQ,k=>TOPICS[k][0])}</section>`:''}${byR.length>1?`<section class="sect"><h2>By region</h2>${rows(byR,k=>RN[k]||k)}</section>`:''}${byT.length>1?`<section class="sect"><h2>By type</h2>${rows(byT,kind)}</section>`:''}
    <div class="row"><button data-act="delquiz" data-id="${id}">Delete this result</button></div></div>`; }

  // Below the quiz form: what is weak, how each region stands, and every quiz taken.
  function history(open){ const l=all(); if(!l.length) return `<section class="sect"><h2>Your results</h2><p class="soft">Finish a quiz and it is kept here, with what you missed.</p></section>`;
    const month=l.filter(r=>Date.now()-r.t0<30*DAY), it=month.flatMap(r=>r.items), ok=it.filter(i=>i.ok).length, w=weak(), w3=w.filter(i=>!i.mc), wm=w.filter(i=>i.mc), reg=group(it,i=>i.r).filter(g=>g.n>=8), show=open?l:l.slice(0,6);
    return `<section class="panel weak"><h2>Weak spots</h2>${w.length?`<p class="soft">Wrong, or a guess, the last time you were asked: ${w.slice(0,4).map(i=>esc(i.mc?i.n.replace(/\?$/,''):i.n)).join('; ')}${w.length>4?`, and ${w.length-4} more`:''}.</p><div class="row">${w3.length?`<button class="go" data-act="weak3">Practise ${Math.min(w3.length,20)} in 3D</button>`:''}${wm.length?`<button${w3.length?'':' class="go"'} data-act="weakmc">Practise ${Math.min(wm.length,20)} as multiple choice</button>`:''}</div>`:'<p class="soft">None. Everything you were asked was right the last time.</p>'}</section>
    ${it.length?`<section class="sect"><h2>Last 30 days</h2><p class="soft">${month.length} ${month.length===1?'quiz':'quizzes'}, ${it.length} ${it.length===1?'question':'questions'}, ${pc(ok,it.length)}% correct.${reg.length>1?` Weakest region: ${(RN[reg[0].k]||reg[0].k).toLowerCase()}, ${reg[0].ok} of ${reg[0].n}.`:''}</p></section>`:''}
    <div class="row"><a class="btn" href="#stats">See your progress</a></div>
    <section class="sect"><h2>All quizzes <small>${l.length}</small></h2><ul class="list past">${show.map(r=>`<li><a href="#q-${r.key.slice(5)}"><strong>${MODE[r.mode]||'Quiz'}</strong><span>${esc(what(r))}</span><small>${when(r.t0)}</small><b>${right(r)} of ${r.items.length}</b>${prog(right(r),r.items.length,'Score')}</a></li>`).join('')}</ul>${l.length>show.length?`<button data-act="allquiz">Show all ${l.length}</button>`:''}</section>`; }
  return {asked,group,rows,kind,pc,KEEP,start,add,mark,get,all,weak,ask,key,view,history,MODE};
};
