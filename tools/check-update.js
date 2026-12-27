// node tools/check-update.js  An update of the built app downloads only what changed, and works offline afterwards (needs Playwright, and tools/build-web.py run first).
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{chromium}=require('playwright');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'osteon-')), web=path.join(__dirname,'../dist/web'), file=f=>path.join(root,f), sha=f=>crypto.createHash('sha256').update(fs.readFileSync(file(f))).digest('hex').slice(0,16);
let bad=0; const ok=(t,v,x='')=>{ if(!v) bad++; console.log(v?'ok  ':'FAIL',t,v?'':JSON.stringify(x)); };
fs.cpSync(web,root,{recursive:true,filter:f=>path.relative(web,f)!=='mri'});
(async()=>{ const got=[], server=require('./serve')(root); server.on('request',q=>got.push(q.url.split('?')[0])); await new Promise(r=>server.listen(0,r));
  const b=await chromium.launch(), c=await b.newContext(), p=await c.newPage(); await p.goto(`http://localhost:${server.address().port}/`); await p.evaluate(()=>navigator.serviceWorker.ready); await p.reload(); await p.waitForFunction(()=>navigator.serviceWorker.controller);
  const was=sha('js/about.js'), sw=fs.readFileSync(file('sw.js'),'utf8'); fs.appendFileSync(file('js/about.js'),'\nwindow.fresh=1;'); fs.writeFileSync(file('sw.js'),sw.replace(was,sha('js/about.js')).replace(/orthoanatomy-\w{10}/,'orthoanatomy-newversion')); got.length=0;
  await p.evaluate(async()=>{ const r=await navigator.serviceWorker.getRegistration(); await r.update(); const w=r.installing||r.waiting; if(w.state!=='installed') await new Promise(d=>w.addEventListener('statechange',()=>w.state==='installed'&&d())); });
  const list=[...new Set(got)].filter(u=>u!=='/sw.js'); ok('an update downloads only the changed file',list.join()==='/js/about.js',list.slice(0,9));
  await p.reload(); await p.waitForFunction(()=>window.fresh===1,null,{timeout:15000}).catch(()=>{}); ok('the new version is used from the next open',await p.evaluate(()=>window.fresh===1)); const keys=await p.evaluate(async()=>{ const k=(await caches.keys()).filter(n=>/^orthoanatomy-(?!plates)/.test(n)); return [k.join(),(await (await caches.open(k[0])).keys()).length]; });
  ok('one complete copy is left',keys[0]==='orthoanatomy-newversion'&&keys[1]===Object.keys(JSON.parse(sw.match(/FILES=(\{.*?\})/)[1])).length,keys);
  await c.setOffline(true); server.closeAllConnections(); await p.reload(); ok('and opens without a connection',await p.evaluate(()=>window.fresh===1));
  await b.close(); server.close(); fs.rmSync(root,{recursive:true}); console.log(bad?bad+' failed':'all ok'); process.exit(bad?1:0); })();
