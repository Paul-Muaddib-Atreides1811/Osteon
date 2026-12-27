// Plates: your own page images with covers over the printed labels. One record per plate:
// {title, region, ref, asset, w, h, labels:[{id,x,y,w,h,t}]}  positions are fractions of the image; w=0 is a pin.
const Plates = (() => {
  const LIB='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/'; let doc=null, name='', task=0;
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('The PDF reader could not load. Check your connection.'));document.head.append(s)});
  async function openPdf(file){
    if(!self.pdfjsLib) await script(LIB+'pdf.min.js');
    pdfjsLib.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.js';
    // Reads slices on demand, so a very large book never has to fit in memory.
    if(doc) doc.destroy(); doc=await open(file);
    name=file.name.replace(/\.pdf$/i,''); return doc.numPages;
  }
  async function open(file){
    if(!self.pdfjsLib) await script(LIB+'pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.js';
    const range=new pdfjsLib.PDFDataRangeTransport(file.size,null); range.requestDataRange=async(a,b)=>range.onDataRange(a,new Uint8Array(await file.slice(a,b).arrayBuffer()));
    return pdfjsLib.getDocument({range,length:file.size,rangeChunkSize:1<<18,disableAutoFetch:true,disableStream:true}).promise;
  }
  // The three atlases: chosen once per device, kept in this browser's own storage. Printed page + offset = PDF page.
  const OFFSET={netter:11,sobotta:14,yokochi:14}, books={};
  // Campbell leaves many pages unnumbered, so the distance grows: from this printed page on, add this much (14th edition).
  const CAMP=[[4,25],[142,29],[179,32],[335,48],[349,50],[357,52],[404,59],[486,71],[494,73],[564,74],[601,76],[657,84],[700,88],[721,90],[734,91],[743,92],[760,93],[793,92],[818,96],[843,102],[869,104],[891,105],[956,114],[985,117],[1008,120],[1048,127],[1078,130],[1185,141],[1230,146],[1245,149],[1317,161],[1370,171],[1460,181],[1493,185],[1643,206],[1683,208],[1718,213],[1801,222],[1831,223],[1956,230],[1997,235],[2199,262],[2375,280],[2428,288],[2480,296],[2541,302],[2553,304],[2577,306],[2664,314],[2759,322],[2813,330],[2908,347],[2957,358],[3032,364],[3126,373],[3193,379],[3227,388],[3247,392],[3273,393],[3325,397],[3390,402],[3416,405],[3443,407],[3498,415],[3561,417],[3578,419],[3669,430],[3689,434],[3730,437],[3820,443],[3833,445],[3851,446],[3858,447],[3886,451],[3921,453],[3942,457],[4028,462],[4042,463],[4153,470],[4228,480],[4283,483],[4315,486],[4346,490],[4381,493],[4408,495]], off=(k,p)=>k==='campbell'?CAMP.findLast(c=>c[0]<=p)?.[1]??25:OFFSET[k];
  const idb=(mode,f)=>new Promise((ok,no)=>{ const r=indexedDB.open('ortho-books',1); r.onupgradeneeded=()=>r.result.createObjectStore('f'); r.onerror=()=>no(r.error); r.onsuccess=()=>{ const t=r.result.transaction('f',mode), q=f(t.objectStore('f')); t.oncomplete=()=>{ r.result.close(); ok(q.result); }; t.onerror=t.onabort=()=>no(t.error); }; });
  async function book(k){ if(books[k]) return books[k]; let f; try{ f=await idb('readonly',s=>s.get(k)); }catch{} return f?books[k]=await open(f):null; }
  async function addBook(k,file){ books[k]=await open(file); try{ await idb('readwrite',s=>s.put(file,k)); }catch{} }
  async function bookPage(k,p){ const d=await book(k); if(!d) return null; const t=++task, r=await draw(Math.max(1,Math.min(d.numPages,p+off(k,p))),2000,d); return t===task?r.c:null; }
  async function fromBook(k,p,region){ const d=await book(k), n=p+off(k,p), {c,page,vp}=await draw(n,2200,d), g=group((await page.getTextContent()).items,vp), B=k[0].toUpperCase()+k.slice(1); return save(c,{title:g.title?`${g.title}, ${B} page ${p}`:`${B}, page ${p}`,region,ref:`${B} page ${p}`,labels:g.labels}); }
  async function draw(n,side,from=doc){
    const page=await from.getPage(n), one=page.getViewport({scale:1}), vp=page.getViewport({scale:side/Math.max(one.width,one.height)});
    const c=document.createElement('canvas'); c.width=Math.round(vp.width); c.height=Math.round(vp.height);
    await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise; return {c,page,vp};
  }
  async function preview(n){ const t=++task, r=await draw(n,1000); return t===task?r.c:null; }
  // Printed labels are real text in most e-books: group the pieces into labels and cover each one.
  function group(items,vp){
    const W=vp.width,H=vp.height, L=[];
    for(const it of items){ const t=it.str.trim(); if(!t) continue; const m=pdfjsLib.Util.transform(vp.transform,it.transform); if(Math.abs(m[1])>.1) continue;
      const h=Math.hypot(m[2],m[3]); L.push({x:m[4],y:m[5]-h*.85,w:it.width*vp.scale,h:h*1.12,f:h,t}); }
    if(!L.length) return {labels:[],title:''};
    const med=L.map(b=>b.f).sort((a,b)=>a-b)[L.length>>1], big=L.reduce((a,b)=>b.f>a.f?b:a), join=(a,b,sep)=>{const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);a.w=Math.max(a.x+a.w,b.x+b.w)-x;a.h=Math.max(a.y+a.h,b.y+b.h)-y;a.x=x;a.y=y;a.t+=sep+b.t};
    const lines=[]; for(const b of L.filter(b=>b.f<=med*1.35).sort((a,b)=>a.y-b.y||a.x-b.x)){ const p=lines.find(q=>Math.abs(q.y-b.y)<b.f*.35&&b.x-(q.x+q.w)<b.f*.7&&q.x-(b.x+b.w)<b.f*.7); if(!p) lines.push({...b}); else if(b.x<p.x){const t=p.t;join(p,b,'');p.t=b.t+' '+t} else join(p,b,' '); }
    const out=[]; for(const b of lines.sort((a,b)=>a.y-b.y)){ const p=out.find(q=>{const gap=b.y-(q.y+q.h);return gap<b.f*.35&&gap>-b.f*.6&&(Math.abs(q.x-b.x)<b.f*.6||Math.abs(q.x+q.w-b.x-b.w)<b.f*.6||Math.abs(q.x+q.w/2-b.x-b.w/2)<b.f*.5)}); p?join(p,b,' '):out.push({...b}); }
    const head=L.filter(b=>/[a-z]{4}/i.test(b.t)&&b.y<H*.15), top=out.find(b=>b.y<H*.12&&/^[A-Z][A-Z\s:,\/&()-]{6,}$/.test(b.t)), title=(top?top.t:big.f>med*1.3?head.filter(b=>Math.abs(b.f-big.f)<.5).map(b=>b.t).join(' '):'').slice(0,80);
    // Below a table's header row the text is the lesson, so leave it uncovered. Poor scans give broken words: then cover nothing.
    const caps=out.filter(b=>/^[A-Z][A-Z \/&-]{4,}$/.test(b.t)), row=caps.find(b=>caps.some(q=>q!==b&&Math.abs(q.y-b.y)<b.f)), end=row?row.y:H, junk=out.filter(b=>/[^\w\s.,;:()'’\/&-]|\b[a-z]\b [a-z]\b/i.test(b.t)).length>out.length*.3;
    return {title:/[a-z]/.test(title)?title:title&&title[0]+title.slice(1).toLowerCase(),labels:junk?[]:out.filter(b=>b.y<end&&!caps.includes(b)&&!/^[A-Z][A-Z\s:,\/&()-]{4,}$/.test(b.t)&&!/^(Anterior|Posterior|Lateral|Medial|Superior|Inferior|Palmar|Dorsal|Plantar|Volar) view\b/i.test(b.t)&&/[a-z]{3}/i.test(b.t)&&b.t.length<=120&&b.y>H*.04&&b.y+b.h<H*.96).slice(0,80).map((b,i)=>({id:'l'+i+uid().slice(-3),x:(b.x-2)/W,y:(b.y-1)/H,w:(b.w+4)/W,h:(b.h+2)/H,t:b.t}))};
  }
  const blob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('That picture could not be read.')),'image/jpeg',.88));
  async function save(c,rec){
    const up=await Store.files.upload(await blob(c)), id=uid();
    Store.put('plate-'+id,{kind:'plate',asset:up.id,w:c.width,h:c.height,ref:'',labels:[],...rec}); return id;
  }
  async function fromPdf(n,region){
    const {c,page,vp}=await draw(n,2200), g=group((await page.getTextContent()).items,vp);
    return save(c,{title:g.title||`${name.slice(0,50)}, page ${n}`,region,ref:'PDF page '+n,labels:g.labels});
  }
  async function fromImage(file,region){
    const url=URL.createObjectURL(file), im=new Image(); im.src=url;
    try{ await im.decode(); }catch{ throw Error('That picture could not be read. Try a JPEG, PNG or screenshot.'); }
    const k=Math.min(1,2200/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=im.naturalWidth*k; c.height=im.naturalHeight*k;
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(url);
    return save(c,{title:file.name.replace(/\.\w+$/,'').slice(0,80),region});
  }
  return {addBook,bookPage,last:k=>books[k]?books[k].numPages-off(k,1e9):1e9,fromBook,openPdf,preview,fromPdf,fromImage,uid,pages:()=>doc?.numPages||0,name:()=>name};
})();
