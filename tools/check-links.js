// node tools/check-links.js  Lists dictionary lines that match no 3D structure, and entries with nothing to show.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const src=['js/schema.js','data/upper.js','data/lower.js','data/spine.js','data/more.js','data/netter.js','data/clinical.js','data/refs.js','data/db.js','data/approach.js','data/practice.js','models/index.js','data/links.js','js/link.js'].map(rd).join('\n');
const {BASE,MODELS,MARKS,LEX,SCENES,Link}=new Function(src+';return {BASE,MODELS,MARKS,LEX,SCENES,Link}')();
console.log('Dictionary lines without a model:',LEX.filter(l=>!Link.models(l).length).map(l=>l.words).join('; ')||'none');
const ids=new Set(BASE.map(e=>e.id)); console.log('Scenes for unknown entries:',Object.keys(SCENES).filter(i=>!ids.has(i)).join('; ')||'none');
for(const [id,s] of Object.entries(SCENES)) for(const w of s.s.split(';')) if(!Link.find(w).length) console.log('  scene word not found:',id,w);
const none=BASE.filter(e=>!Link.scene(e).main.length); console.log(BASE.length-none.length,'of',BASE.length,'entries open in 3D. Without:',none.map(e=>e.id).join('; '));
const d=MODELS.filter(m=>m.l==='muscle').sort((a,b)=>a.d-b.d); console.log('Shallow:',d.slice(0,14).map(m=>m.n+' '+m.d).join(', '),'\nDeep:',d.slice(-14).map(m=>m.n+' '+m.d).join(', '));
if(process.argv[2]) for(const id of process.argv.slice(2)) { const s=Link.scene(BASE.find(e=>e.id===id)); console.log(id,s.view,'\n main:',s.main.map(m=>m.n).join(', '),'\n context:',s.context.map(m=>m.n).join(', ')); }
