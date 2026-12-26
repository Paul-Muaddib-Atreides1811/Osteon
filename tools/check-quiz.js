// node tools/check-quiz.js [kind ...]  Plays every "Find it in 3D" question of the built app in a browser (needs Playwright, and tools/build-web.py run first).
// Fails if a question has no single right dot, offers a structure together with a part of it, or offers the same name twice.
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright'),root=path.join(__dirname,'../dist/web');
const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css'}, KINDS=['muscle','nerve','vessel','ligament','bone','fascia','landmark'];
const server=http.createServer((q,r)=>{ const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')); if(!f.startsWith(root)||!fs.existsSync(f)) return r.writeHead(404).end();
  let b=fs.readFileSync(f); if(f.endsWith('js/app.js')){ const t=b.toString(), i=t.lastIndexOf('}'); b=t.slice(0,i)+';window.X=X;'+t.slice(i); } r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'}).end(b); });
// Whole and part under names that do not say so. Kept apart from the app's own list on purpose.
const PAIRS=[['Head of femur','Fovea for ligament of head of femur'],['Deep branch of radial nerve','Posterior interosseous nerve'],['Iliac crest','Iliac tubercle'],['Trochlear notch','Coronoid process of ulna'],['Greater trochanter','Trochanteric fossa']];
(async()=>{ await new Promise(r=>server.listen(0,r)); const url=`http://localhost:${server.address().port}/`, bad=[]; let total=0;
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  await Promise.all((process.argv.length>2?process.argv.slice(2):KINDS).map(async kind=>{ const c=await browser.newContext({viewport:{width:820,height:1106},serviceWorkers:'block'}), p=await c.newPage(); p.setDefaultTimeout(60000);
    // A missed question that no longer exists must not stay a weak spot.
    await p.addInitScript(()=>localStorage.setItem('ortho-anatomy-v1',JSON.stringify({'quiz-old':{kind:'quiz',mode:'find',region:'',type:'',total:1,t0:1,items:[{k:'mk:No such landmark|Femur',n:'No such landmark',ok:false,r:'hip',ty:'landmark'}]}})));
    await p.goto(url+'#quiz'); await p.waitForFunction(()=>window.X); const weak=await p.locator('.weak').innerText(); if(!/None\./.test(weak)) bad.push('weak spots: '+weak);
    await p.selectOption('#qt',kind); await p.click('#quizf .go'); await p.waitForFunction(()=>X.x.q?.dots);
    const list=await p.evaluate(async k=>{ X.quiz('',k,'find',9999); const Q=X.x.q, host=document.querySelector('.q3 .host3'), out=[]; for(Q.i=0;Q.i<Q.items.length;Q.i++){ Q.dots=null; await X.stage(host,'quiz'); for(let j=0;j<300&&!Q.dots;j++) await new Promise(r=>setTimeout(r,10)); out.push({n:Q.items[Q.i].n,dots:(Q.dots||[]).map(d=>[d.n,!!d.right])}); } return out; },kind);
    total+=list.length; for(const {n,dots} of list){ const yes=dots.filter(d=>d[1]).map(d=>d[0]), no=dots.filter(d=>!d[1]).map(d=>d[0]); if(yes.length!==1){ bad.push(`${n}: ${yes.length} right dots`); continue; } if(new Set(dots.map(d=>d[0])).size<dots.length) bad.push(n+': same name twice');
      const a=yes[0].toLowerCase(); for(const o of no){ const b=o.toLowerCase(), part=(x,y)=>x.includes(' of '+y)||x.includes(' of the '+y); if(part(a,b)||part(b,a)||PAIRS.some(q=>q.includes(yes[0])&&q.includes(o))) bad.push(`${n}: also offers ${o}`); } } await c.close(); }));
  await browser.close(); server.close(); console.log(total+' questions'); if(bad.length){ console.error(bad.join('\n')); process.exit(1); } console.log('All checks passed'); })().catch(e=>{ console.error(e); process.exit(1); });
