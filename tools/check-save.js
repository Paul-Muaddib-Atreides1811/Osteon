// node tools/check-save.js [folder]  Saving, backup and sync of the built app, against a stand-in for GitHub (needs Playwright, and tools/build-web.py run first).
const path=require('path'),{chromium}=require('playwright'),root=path.resolve(process.argv[2]||path.join(__dirname,'../dist/web'));
let bad=0; const ok=(name,v)=>{ if(!v) bad++; console.log(v?'ok  ':'FAIL',name); };
const server=require('./serve')(root);
// The stand-in: one repository shared by both devices.
const repo={}, FILE='ortho-anatomy-sync.json', pics=()=>Object.keys(repo).filter(k=>k.endsWith('.jpg')); let n=0, isPrivate=true, conflicts=0;
const github=c=>c.route('https://api.github.com/**',r=>{ const q=r.request(), headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}, j=(status,o)=>r.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(o)});
  if(q.method()==='OPTIONS') return r.fulfill({status:204,headers}); if(q.headers().authorization!=='Bearer good') return j(401,{}); const k=new URL(q.url()).pathname.match(/contents\/(.+)/)?.[1]; if(!k) return j(200,{private:isPrivate});
  if(q.method()==='PUT'){ const b=JSON.parse(q.postData()); if(k===FILE&&conflicts-->0||repo[k]&&b.sha!==repo[k].sha) return j(409,{}); repo[k]={sha:'s'+ ++n,b:Buffer.from(b.content,'base64')}; return j(200,{}); }
  if(q.method()==='DELETE'){ if(JSON.parse(q.postData()).sha!==repo[k]?.sha) return j(409,{}); delete repo[k]; return j(200,{}); }
  if(!repo[k]) return j(404,{}); return /raw/.test(q.headers().accept)?r.fulfill({status:200,headers,body:repo[k].b}):j(200,{sha:repo[k].sha}); });
(async()=>{ await new Promise(r=>server.listen(0,r)); const url=`http://localhost:${server.address().port}/`, browser=await chromium.launch(), errors=[];
  const device=async()=>{ const c=await browser.newContext({viewport:{width:820,height:1106}}); await github(c); return c; };
  const open=async(c,hash='#home')=>{ const p=await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror',e=>errors.push(e.message)); await p.goto(url+hash); await p.waitForFunction(()=>typeof Store!=='undefined'); return p; };
  const note=(p,id)=>p.evaluate(id=>Store.get('note-'+id)?.text,id), write=(p,id,text)=>p.evaluate(([id,text])=>Store.put('note-'+id,{kind:'note',text}),[id,text]), go=(p,h)=>p.evaluate(h=>{ location.hash=h; },h);

  const sync=async()=>{ const a=await device(), b=await device(), A=await open(a,'#data'), B=await open(b,'#data');
    ok('Settings opens as the first page',/Backup/.test(await A.innerText('#main'))); await A.waitForFunction(()=>navigator.serviceWorker.controller);
    const connect=async(p,token,want)=>{ await p.fill('#cloudrepo','https://github.com/me/data/'); await p.fill('#cloudtoken',token); await p.click('#cloudform button'); return p.waitForFunction(w=>new RegExp(w).test(document.querySelector('#cloudmsg')?.textContent),want).then(()=>true,()=>false); };
    ok('wrong token refused',await connect(A,'bad','wrong')); isPrivate=false; ok('public repository refused',await connect(A,'good','public')&&!repo[FILE]); isPrivate=true;
    await write(A,'femur','from A'); await A.evaluate(async()=>{ const c=document.createElement('canvas'); c.width=c.height=40; const f=new File([await new Promise(r=>c.toBlob(r))],'x.png'); await Plates.fromImage(f,'knee'); });
    conflicts=1; ok('first sync, after a conflict',await connect(A,'good','Synced')&&repo[FILE]&&pics().length===1); ok('token stays out of the synced file',!repo[FILE]?.b.toString().includes('good'));
    await connect(B,'good','Synced'); ok('second device gets the note',await note(B,'femur')==='from A'); ok('second device gets the picture',await B.evaluate(async()=>(await (await caches.open('orthoanatomy-plates')).keys()).length)===1);
    await write(B,'femur','from B'); await B.evaluate(()=>Web.sync()); await A.evaluate(()=>Web.sync()); ok('a change comes back',await note(A,'femur')==='from B');
    // A plate deleted offline.
    await A.evaluate(()=>{ location.hash='#pe-'+Store.all('plate')[0].key.slice(6); }); await A.waitForSelector('[data-act=delPlate]'); await a.setOffline(true); await A.click('[data-act=delPlate]'); await A.click('[data-act=delPlate]'); await A.waitForTimeout(500); await a.setOffline(false); await A.waitForTimeout(300); await A.evaluate(()=>Web.sync()); await A.evaluate(()=>Web.sync());
    ok('a picture deleted offline leaves GitHub',!pics().length); await B.evaluate(()=>Web.sync()); await B.evaluate(()=>Web.sync()); ok('and does not come back',!pics().length&&!await B.evaluate(()=>Store.all('plate').length)); };

  const device1=async()=>{ const c=await device(), A=await open(c), B=await open(c); await write(A,'one','A'); await write(B,'two','B'); await write(A,'three','A');
    // Saved in the same instant, many times over: nothing may be missing once both have settled.
    await Promise.all([A,B].map((p,w)=>p.evaluate(async w=>{ for(let i=0;i<40;i++){ Store.put(`note-w${w}-${i}`,{kind:'note',text:'x'}); await new Promise(r=>setTimeout(r,Math.random()*8)); } },w)));
    ok('two windows keep each other\'s work',await A.waitForFunction(()=>{ const d=JSON.parse(localStorage.getItem('ortho-anatomy-v1')); return ['note-one','note-two','note-three'].every(k=>d[k])&&Object.keys(d).filter(k=>/^note-w/.test(k)).length===80; },null,{timeout:5000}).then(()=>true,()=>false)); ok('and see it',await B.waitForFunction(()=>Store.get('note-three')?.text==='A',null,{timeout:5000}).then(()=>true,()=>false)); await A.close();
    const evil='"><img src=x onerror="window.hacked=1">', at=Date.now(); await B.evaluate(o=>Store.load(JSON.stringify(o)),{'entry-z':{kind:'entry',at,entry:{id:'z'+evil,type:'muscle',region:'arm',name:'Zed'}},'entry-muscle-zed':{kind:'entry',at,entry:{id:'muscle-zed',type:'muscle',region:'arm',name:'Zed'}},'entry-fact-own':{kind:'entry',at,entry:{id:'fact-own',type:'fact',region:'knee',name:'Own fact',prompt:'a',answer:'b'}},'quiz-z':{kind:'quiz',at,mode:'find',region:'',type:'',total:2,t0:at,items:[{k:'x',n:'X',ok:false,s:evil,r:evil,ty:'bone'},{k:'y',n:'Y',ok:true,s:3,r:'arm',ty:'bone'}]},'set-main':{kind:'set',at,focus:evil,perDay:evil}});
    await B.reload(); await B.waitForSelector('#main > *');
    for(const h of ['#home','#atlas','#quiz','#q-z','#stats','#data']){ await go(B,h); await B.waitForTimeout(250); } ok('a pasted backup cannot run code',!await B.evaluate(()=>window.hacked));
    await go(B,'#e-muscle-deltoid'); await B.waitForTimeout(250); ok('a muscle without a nerve leaves other entries open',await B.locator('.article h1').textContent()==='Deltoid');
    const first=async q=>{ await B.fill('#q',q); await B.waitForTimeout(250); return B.locator('#hits strong').first().textContent(); };
    await go(B,'#atlas'); ok('an own entry is not called trauma',!await B.evaluate(()=>subsOf({id:'fact-own',type:'fact',region:'knee',name:'Own fact'}).length)); ok('search puts the best match on top',await first('acl')==='Anterior cruciate ligament'); await go(B,'#s-onc'); await first('henry'); await B.locator('#hits a').first().click(); await B.waitForSelector('.article'); await B.goBack(); await B.waitForTimeout(250); ok('going back keeps the search',await B.inputValue('#q')==='henry'&&await B.inputValue('#fs')==='onc'); await c.close(); };

  const study=async()=>{ const c=await device(), p=await open(c), r=await p.evaluate(async()=>{ const wait=t=>new Promise(r=>setTimeout(r,t)), id=[...BASE].find(e=>e.type==='muscle').id, key='srs-'+id+'-see', out={}, day=today();
      const quiz=async()=>{ location.hash='#home'; await wait(100); document.querySelector('[data-act=quiz3]').click(); await wait(100); }; await quiz(); out.started=location.hash==='#quiz';
      // Same family of answers, different answers.
      out.one=related('S1, S2','S1, S2 (from the tibial nerve)')&&related('Obturator nerve and tibial part of the sciatic nerve','Obturator nerve'); out.two=!related('Coracoid process','Ischial tuberosity')&&!related('L2, L3','L4, L5');
      const quizzed=BASE.flatMap(e=>Object.entries(TYPES[e.type].fields).filter(([f,d])=>d.quiz&&e[f]).map(([f])=>[e,f])); out.few=quizzed.filter(([e,f])=>{ const o=[String(e[f])]; for(const q of BASE) if(q.type===e.type&&q[f]&&!o.some(x=>related(x,String(q[f])))) o.push(String(q[f])); return o.length<4; }).map(([e,f])=>e.id+' '+f); return out; });
    ok('answers that only add words are kept apart',r.one&&r.two); ok('every multiple-choice question still finds four answers '+r.few.join(', '),!r.few.length);
    // "Name it" is graded by you, so it runs without 3D.
    const name=async right=>{ await go(p,'#quiz'); await p.waitForSelector('#quizf'); await p.check('[name=qm][value=name]'); await p.selectOption('#qt','muscle'); await p.click('#quizf .go'); await p.click('[data-act=q3show]'); await p.locator('[data-act=q3mark]').nth(right?await p.locator('[data-act=q3mark]').evaluateAll(b=>b.findIndex(x=>x.dataset.ok)):await p.locator('[data-act=q3mark]').evaluateAll(b=>b.findIndex(x=>!x.dataset.ok))).click(); const s=await p.evaluate(()=>{ const q=Store.all('quiz').sort((a,b)=>b.t0-a.t0)[0].items[0]; return {k:q.k,s:Store.get('srs-'+q.k+'-see')}; }); await go(p,'#home'); return s; };
    await go(p,'#home'); ok('a right quiz answer leaves an unread card alone',!(await name(true)).s); const miss=await name(false); ok('a wrong one brings it into today',miss.s?.due===await p.evaluate(()=>today()));
    // A card that is due moves on, one that is not stays.
    const all=d=>p.evaluate(d=>{ for(const e of BASE) if(e.type==='muscle') Store.put('srs-'+e.id+'-see',{kind:'srs',ease:2.5,ivl:10,lapses:0,first:1,due:today()+d}); },d); await all(5); ok('a card that is not due stays where it is',(await name(true)).s.ivl===10); await all(0); ok('a card that is due moves on',(await name(true)).s.ivl===25);
    // Atlas window.
    await p.evaluate(()=>{ Plates.bookPage=async()=>document.createElement('canvas'); Plates.fromBook=async()=>{ throw Error('That page could not be drawn'); }; const b=document.createElement('button'); b.dataset.act='book'; b.dataset.b='netter'; b.dataset.p='1'; document.body.append(b); b.click(); }); await p.click('#book [data-d="-1"]'); ok('the book stops at page 1',await p.textContent('#book h1')==='Netter, page 1'); await p.click('#book [data-act=bplate]'); await p.waitForTimeout(200); ok('a failed plate says so',/could not/.test(await p.innerText('#book'))); await p.click('#book [data-act=bclose]');
    // No room left.
    await p.evaluate(()=>{ window.real=Storage.prototype.setItem; Storage.prototype.setItem=()=>{ throw Error('full'); }; }); await go(p,'#stats'); await write(p,'full','x'); const seen=()=>p.locator('#unsaved').isVisible(); ok('a failed save shows on any screen',await seen()); await p.evaluate(()=>{ Storage.prototype.setItem=real; }); await write(p,'full','y'); ok('and clears once saving works',!await seen()); await c.close(); };

  for(const r of await Promise.allSettled([sync(),device1(),study()])) if(r.status==='rejected') ok(r.reason.message.split('\n')[0],false);
  ok('no page errors '+[...new Set(errors)].join('; '),!errors.length); await browser.close(); server.close(); if(bad){ console.error(bad+' failed'); process.exit(1); } console.log('All checks passed'); })().catch(e=>{ console.error(e); process.exit(1); });
