// Finds the 3D structures behind an entry, and the entries behind a 3D structure.
const Link = (() => {
  const L={b:['bone'],m:['muscle'],f:['fascia'],n:['nerve'],v:['vessel'],j:['joint']};
  const marks=MARKS.map(m=>({mark:1,l:'mark',n:m[0],on:m[1],s:m[2],p:m.slice(3,6)}));
  const lines=LEX.map(l=>({...l,re:new RegExp('(?<![A-Za-z])(?:'+l.words+')(?![A-Za-z])','gi'),mre:new RegExp(l.model,'i')}));
  const cache=new Map();
  const models=l=>{ const k=l.layer+l.model; if(!cache.has(k)){ const re=l.mre||new RegExp(l.model,'i'); cache.set(k,l.layer==='k'?marks.filter(m=>re.test(m.n)):MODELS.filter(m=>L[l.layer].includes(m.l)&&re.test(m.n)&&m.l!=='print')); } return cache.get(k); };
  // Every phrase in a text that names a structure: [{at, len, text, models}]. Longer phrases win.
  function spans(text,region){ const same=SAME[/hip|thigh|knee|leg|foot/.test(region)?'leg':/shoulder|arm|elbow|hand/.test(region)?'arm':'']||{};
    const hit=[]; for(const l of lines){ l.re.lastIndex=0; for(let m;m=l.re.exec(text);){ if(m[0]) hit.push({at:m.index,len:m[0].length,text:m[0],layer:l.layer,models:models(l)}); else l.re.lastIndex++; } }
    hit.sort((a,b)=>b.len-a.len||a.at-b.at); const out=[];
    for(const h of hit){ const o=out.find(o=>h.at<o.at+o.len&&o.at<h.at+h.len); if(!o) out.push({...h,models:[...h.models]}); else if(o.at===h.at&&o.len===h.len) o.models.push(...h.models.filter(m=>!o.models.includes(m))); }
    for(const h of out){ const say=same[h.text.toLowerCase()]; if(say!==undefined){ h.say=say; h.models=find(say); } }
    return out.filter(h=>h.models.length).sort((a,b)=>a.at-b.at);
  }
  const uniq=a=>[...new Set(a)], find=(text,region)=>uniq(spans(String(text),region).flatMap(s=>s.models));
  const flat=v=>Array.isArray(v)?v.join('; '):String(v||'');
  const memo=new Map();
  function scene(e){
    const old=memo.get(e.id); if(old&&old.e===e) return old;
    const S=SCENES[e.id]; let main, context=[], view=S?.view||'front';
    if(S) main=find(S.s);
    else {
      main=e.type==='imaging'?[]:find(e.name.replace(/, /g,' ; '),e.region).filter(m=>!['muscle','ligament','nerve','vessel','bone'].includes(e.type)||m.l==={muscle:'muscle',ligament:'joint',nerve:'nerve',vessel:'vessel',bone:'bone'}[e.type]||e.type==='ligament'&&m.l==='fascia');
      const f=e.type==='muscle'?[e.origin,e.insertion,e.nerve]:e.type==='ligament'?[e.attach]:e.type==='nerve'?[e.motor]:e.type==='vessel'?[e.origin,e.course]:e.type==='injury'?[e.why,e.risk]:e.type==='portal'?[e.place,e.risk]:e.type==='test'?[e.means,e.how]:e.type==='procedure'?[e.landmark]:e.type==='fact'?[e.prompt,e.answer]:e.type==='bone'?[]:e.type==='imaging'?[e.shows]:Object.keys(TYPES[e.type].fields).map(k=>e[k]);
      context=find(f.map(flat).join(' ; '),e.region).filter(m=>!main.includes(m)); if(!main.length&&!['muscle','ligament'].includes(e.type)){ main=context; context=[]; }
    }
    const r={e,main,context,view}; memo.set(e.id,r); return r;
  }
  let back=null;
  // Entries about a structure, the most specific first.
  function entries(model,E){
    if(!back||back.E!==E){ back={E,m:new Map()}; for(const e of E.values()){ const s=scene(e), own=['muscle','nerve','vessel','ligament','bone'].includes(e.type)&&!SCENES[e.id]; s.main.forEach(m=>{ if(!back.m.has(m)) back.m.set(m,[]); back.m.get(m).push([own?0:1+s.main.length/100,e]); }); } }
    return (back.m.get(model)||[]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  }
  return {models,marks,spans,find,scene,entries};
})();
