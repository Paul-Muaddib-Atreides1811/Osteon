// Converts Z-Anatomy FBX files (CC BY-SA 4.0) into the compact files in models/.
//   node tools/build-models.mjs <folder with the .fbx files> <system>      then     node tools/build-models.mjs --index
// Run from a folder that has three@0.160 and meshoptimizer installed. Only right-sided and midline
// meshes are kept: the app mirrors the right side. Vertex = u16 x,y,z (within the mesh box), u16 tissue, i8 normal xyz0.
import fs from 'fs'; import path from 'path'; import {pathToFileURL} from 'url';
const mod=f=>import(pathToFileURL(path.resolve('node_modules',f))), out=path.join(path.dirname(new URL(import.meta.url).pathname),'../models');
const [,,dir,sys]=process.argv;
if(dir==='--index'){
  const parts=['bone','joint','muscle','nerve','vessel','skin'].flatMap(s=>JSON.parse(fs.readFileSync(`part-${s}.json`)));
  const meshes=parts.flatMap(p=>p.meshes), marks=parts.flatMap(p=>p.marks||[]);
  // Depth under the skin in cm (lower quartile over each structure), used by the peel slider.
  const bin=l=>fs.readFileSync(`${out}/${l}.bin`), pts=(m,B,step)=>{ const r=[]; for(let i=0;i<m.v;i+=step) r.push([0,1,2].map(a=>m.b[a]+B.readUInt16LE(m.o+i*12+a*2)/65535*(m.b[a+3]-m.b[a]))); return r; };
  const skin=meshes.filter(m=>m.l==='skin').flatMap(m=>pts(m,bin('skin'),2));
  for(const l of ['muscle','fascia']){ const B=bin(l); for(const m of meshes.filter(m=>m.l===l)){ const d=pts(m,B,Math.max(1,m.v/90|0)).map(p=>{ let k=1e9; for(const q of skin){ const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2],e=x*x+y*y+z*z; if(e<k) k=e; } return Math.sqrt(k); }).sort((a,b)=>a-b); m.d=+d[d.length>>2].toFixed(2); } }
  const sizes=Object.fromEntries(parts.flatMap(p=>p.meshes.map(m=>m.l)).map(l=>[l,fs.statSync(`${out}/${l}.bin`).size]));
  fs.writeFileSync(`${out}/index.js`,`// Made by tools/build-models.mjs from Z-Anatomy (CC BY-SA 4.0), derived from BodyParts3D (DBCLS, CC BY-SA 2.1 JP).\n// l layer, n name, s 1 = right side stored and left mirrored, o byte offset, v vertices, i indices, b box in cm, on = footprint's bone, k = O or I\nconst MODEL_SIZES=${JSON.stringify(sizes)};\nconst MODELS=[\n${meshes.map(m=>JSON.stringify(m)).join(',\n')}\n];\n// Landmarks: [name, bone, side flag, x, y, z]\nconst MARKS=[\n${marks.map(m=>JSON.stringify(m)).join(',\n')}\n];\n`);
  console.log(meshes.length,'meshes',marks.length,'landmarks',sizes); process.exit();
}
const THREE=await mod('three/build/three.module.js');
const {FBXLoader}=await mod('three/examples/jsm/loaders/FBXLoader.js');
const {MeshoptSimplifier:S}=await mod(fs.existsSync('node_modules/meshoptimizer/meshopt_simplifier.module.js')?'meshoptimizer/meshopt_simplifier.module.js':'meshoptimizer/meshopt_simplifier.js');
await S.ready; globalThis.window=globalThis; globalThis.document={createElementNS:()=>({}),createElement:()=>({})}; THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const FILE={bone:'SkeletalSystem100',joint:'Joints100',muscle:'MuscularSystem100',nerve:'NervousSystem100',vessel:'CardioVascular41',skin:'Regions of human body100'}[sys];
const raw=fs.readFileSync(`${dir}/${FILE}.fbx`), root=new FBXLoader().parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),''); root.updateMatrixWorld(true);
const all=new Map(), sticks=[]; root.traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.position?.count) return; if(/[ij]$/.test(o.name)&&o.parent?.name.slice(0,-1)===o.name.slice(0,-1)) sticks.push(o); else all.set(o.name,o); });
const human=s=>s.replace(/_/g,' ').replace(/^\((.*)\)$/,'$1').replace(/\s+/g,' ').trim();
// Structures an orthopaedic trainee does not need, or that come from other sources with narrower licences.
const SKIP={
 bone:/Cells_of|cells_of|Stapes|Malleus|Incus|alar_cartilage|nasal_sept|Nasal_|Arytenoid|Corniculate|Cuneiform_cart|Epiglot|Cross_Section|Lacrimal|Vomer|concha|Inferior_nasal/i,
 joint:/Cross|Cricopharyn|Quadrangular|thyrohyoid|cricothyroid|temporomandib|Sphenomandib|Stylomandib|Stylohyoid|Conus|Vocal/i,
 muscle:/orbicularis|oculi|Levator_(anguli|labii|naso|palp|veli)|Depressor|Bucc?inator|Corrugator|Mentalis|Nasalis|Procerus|Risorius|Zygomaticus|(Inferior|Medial|Lateral|Superior)_rectus|(Superior|Inferior)_oblique|pterygoid|masseter|Temporalis|Temporopar|temporal_fascia|tarsus|tendinous_ring|arytenoid|cricothyroid|pharyn|palat|Uvul|glossus|lingual|muscle_of_tongue|Epicranial|Frontalis|Occipitalis|auricul|Masseteric|Diaphragmatic|sphincter|perine|bulbo|ischiocav|Pubo-analis|cremaster|Tensor_(veli|tymp)|Stapedius|Superior_oblique|Inferior_oblique|Trochlea|tongue|Vocal|Eyel|check|lacrim|orbital|penis|Pterygomand|raphe|conju|Bulb/i,
 nerve:/tract|fasciculus|horn|substance|nucleus|funic|Central_cana|proprius|reticular_process|gyrus|sulcus|lobe|cortex|Glosso|Hypoglossal|Facial|Trigem|Ocul|Optic|Olfac|Trochlear|Abducens|Vestib|Cochlea|Vagus|Cranial|mandib|maxill|ophthalm|sympathetic|penis|scrot|labia|perineal|clitor|rectal/i,
 vessel:/lung|heart|atrium|ventric|valve|leaflet|cardiac|coronar|kidney|renal|colic|ileo|jejun|gastr|pancrea|hepat|splen|mesent|append|cystic|duoden|lobar|segment|pulmon|penis|testic|ovari|uter|prostat|vesic|rectal|interventric|suprarenal|phrenic|omental|papillary|cusp|chord|portal|\?|cerebr|cerebell|pontine|basilar|choroid|callos|meninge|facial|lingual|maxill|occipital|auricul|ophthal|temporal|ethmoid|orbital|sinus|labial|nasal|pharyn|laryng|thyroid|angular|alveol|palatin|pudendal|pericall|frontal|parietal|central|commun|insul|striat|thalam|spleni|Marginal|Septum|Coeliac|esoph|oesoph|bronch|medullary|pericard|thymic|mediast|scrotal|tricus|mitral|semilunar|septal|Circumflex_artery|Diagonal|Conus|Sigmoid|circ_heart|vein_of_left|vein_of_right|of_left_ven/i,
 skin:/Hairs|Eminentia|incisure|Triangular_fossa|Mentolab|Labial_com|Angle_of_mouth|Nail|Perionyx|fold$|auric|helix|tragus|conch|scaph|antihel|lobule|_ear|nasal|oral_reg|lip|philt|eye|orbital|palpeb|umbilicus$|Cross|arch_of_foot|mamma|areol|nipple|pubic|urogen|anal|genit|penis|scrot|glans|Hallucial/i }[sys];
// The source labels these the wrong way round (or lists an origin as an insertion).
const SWAP=(n,host)=>/part_of_trapezius|Pectoralis_minor|Serratus_anterior|Scalenus|Transverse_head_of_adductor_hallucis|Short_head_of_biceps_femoris|Sternocostal_head|Rectus_(posterior|anterior)|Rectus_lateralis|Obliquus_superior|Longus_capitis/.test(n)||(/Adductor_pollicis/.test(n)&&/Capitate/.test(host))||(/Latissimus/.test(n)&&/Scapula/.test(host));
const SKULL=/Ethmoid|Frontal_b|Occipital_b|Parietal|Temporal_b|Sphenoid|Maxilla|Mandible|Zygomatic_b|Palatine|incisor|canin|molar|tooth|teeth/i;
const FASCIA=/fascia|bursa|sheath|septum|retinaculum|aponeurosis|Iliopectineal_arch|linea_alba/i, KEEPM=/Iliotibial|Tensor_fasciae/;
const layerOf=n=>sys==='bone'?'bone':sys==='muscle'?(FASCIA.test(n)&&!KEEPM.test(n)?'fascia':'muscle'):sys==='vessel'?'vessel':sys;
const ERR=n=>sys==='bone'?(SKULL.test(n)?.07:/rib|Costal/.test(n)?.03:.008):sys==='joint'?(/intercostal|Radiate|Intertrans|thyr/i.test(n)?.05:.012):sys==='muscle'?(/ntercostal|Diaphragm|abdominis|Serratus|abdominal|Latissimus|costarum|fascia|Iliotibial|Levator_ani/i.test(n)?.07:.03):sys==='nerve'?.012:sys==='vessel'?.012:.05;
const bufs={}, meshes=[]; let before=0, after=0;
const push=(l,b)=>{ const f=bufs[l]??={n:0,a:[]}, at=f.n; f.a.push(b); f.n+=b.length; const pad=(4-f.n%4)%4; if(pad){ f.a.push(Buffer.alloc(pad)); f.n+=pad; } return at; };
const v=new THREE.Vector3(), nm=new THREE.Matrix3();
for(const [name,o] of all){
  if(SKIP.test(name)||sys==='bone'&&/[ij]$/.test(name)) continue;
  let paired=/r$/.test(name)&&all.has(name.slice(0,-1)+'l'); if(/l$/.test(name)&&(all.has(name.slice(0,-1)+'r')||all.has(name.slice(0,-1)))) continue;
  const bare=!paired&&all.has(name+'l'); if(name==='Iliocostalis_colli_muscle') continue;
  // a footprint modelled on the left bone only is mirrored to the right
  const lone=sys==='bone'&&o.parent?.isMesh&&/[oe]\d*l$/.test(name); let n=paired||lone?name.slice(0,-1):name, mirror=false; if(lone||(sys==='bone'&&o.parent?.isMesh&&/[oe]\d*r$/.test(name))){ o.geometry.computeBoundingBox(); mirror=o.geometry.boundingBox.getCenter(v).applyMatrix4(o.matrixWorld).x>0; } paired||=lone||bare; if(name==='Iliocostalis_colli_muscler') n=name.slice(0,-1), paired=true;
  let layer=layerOf(name), extra={};
  if(sys==='bone'){ const m=n.match(/^(.*?)(o|e)(\d*)$/), host=o.parent?.isMesh?o.parent.name:''; if(m&&host){ const on=/r$/.test(host)&&all.has(host.slice(0,-1)+'l')||/l$/.test(host)&&all.has(host.slice(0,-1)+'r')?host.slice(0,-1):host; n=m[1]; layer='print'; extra={on:human(on),k:(m[2]==='o')!==SWAP(m[1],host)?'O':'I'}; if(SKULL.test(host)&&!/Sternocl|Trapez|Splen|capitis|Longus/i.test(n)) continue; } }
  if((sys==='nerve'||sys==='vessel')){ o.geometry.computeBoundingBox(); const y=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if(y.min.y>(sys==='nerve'?147:142)&&!/brachial|spinal_n|dura|cord|cervic|vertebral|carotid|jugular|scapul/i.test(name)) continue; if(/carotid|jugular/i.test(name)&&/ext|ant_|internal_carotid/i.test(name)) continue; }
  // weld on position and tissue, averaging normals across every face that meets there
  const g=o.geometry, P=g.attributes.position, N=g.attributes.normal, mats=[].concat(o.material), idx=g.index, cnt=idx?idx.count:P.count; nm.getNormalMatrix(o.matrixWorld); const flip=o.matrixWorld.determinant()<0;
  const tissue=mats.map(x=>/Tendon|Cartilage/.test(x.name)?1:0), slot=new Uint8Array(cnt); if(mats.length>1) for(const q of g.groups) slot.fill(tissue[q.materialIndex]||0,q.start,q.start+q.count); else slot.fill(sys==='bone'&&/Cartilage/.test(mats[0].name)&&layer==='bone'?1:sys==='joint'?tissue[0]:0);
  if(sys==='bone'&&layer==='bone'&&!/Costal|cartilage/i.test(name)&&slot.every(x=>x===1)) slot.fill(0);
  if(sys==='joint') for(let i=0;i<cnt;i++) if(/disc|menisc|labrum|pulposus|cartilage|Symph|symph/i.test(name)) slot[i]=1;
  const key=new Map(), pn=new Map(), pos=[], tis=[], pk=[], I=[];
  for(let i=0;i<cnt;i++){ const j=idx?idx.getX(i):i; v.fromBufferAttribute(P,j).applyMatrix4(o.matrixWorld); const k=`${Math.round(v.x*2000)},${Math.round(v.y*2000)},${Math.round(v.z*2000)}`, kk=k+'|'+slot[i]; let q=key.get(kk); if(q===undefined){ q=pos.length/3; key.set(kk,q); pos.push(mirror?-v.x:v.x,v.y,v.z); tis.push(slot[i]); pk.push(k); } I.push(q); if(N){ v.fromBufferAttribute(N,j).applyMatrix3(nm).normalize(); const s=pn.get(k)||[0,0,0]; s[0]+=mirror?-v.x:v.x; s[1]+=v.y; s[2]+=v.z; pn.set(k,s); } }
  if(flip!==mirror) for(let i=0;i<I.length;i+=3) [I[i],I[i+1]]=[I[i+1],I[i]];
  const T=[]; for(let i=0;i<I.length;i+=3) if(I[i]!==I[i+1]&&I[i+1]!==I[i+2]&&I[i]!==I[i+2]) T.push(I[i],I[i+1],I[i+2]); if(!T.length) continue;
  const PF=new Float32Array(pos); before+=T.length/3;
  let [ix]=S.simplify(new Uint32Array(T),PF,3,layer==='print'?0:Math.max(36,Math.floor(T.length*.04/3)*3),layer==='print'?.03:ERR(name),['ErrorAbsolute']); if(ix.length<12) ix=new Uint32Array(T); after+=ix.length/3;
  const remap=new Map(), V=[]; const J=Array.from(ix,q=>{ let r=remap.get(q); if(r===undefined){ r=V.length; remap.set(q,r); V.push(q); } return r; }); if(V.length>65535) throw Error('too many vertices '+name);
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]; for(const q of V) for(let a=0;a<3;a++){ lo[a]=Math.min(lo[a],pos[q*3+a]); hi[a]=Math.max(hi[a],pos[q*3+a]); }
  const vb=Buffer.alloc(V.length*12); V.forEach((q,r)=>{ for(let a=0;a<3;a++) vb.writeUInt16LE(Math.round((pos[q*3+a]-lo[a])/((hi[a]-lo[a])||1)*65535),r*12+a*2); vb.writeUInt16LE(tis[q],r*12+6); const s=pn.get(pk[q])||[0,1,0], L=Math.hypot(...s)||1; for(let a=0;a<3;a++) vb.writeInt8(Math.round(s[a]/L*127),r*12+8+a); });
  const ib=Buffer.alloc(J.length*2); J.forEach((q,r)=>ib.writeUInt16LE(q,r*2));
  const at=push(layer,Buffer.concat([vb,ib])), r=x=>+x.toFixed(3);
  const m={l:layer,n:human(n)}; if(paired) m.s=1; Object.assign(m,extra,{o:at,v:V.length,i:J.length,b:[...lo.map(r),...hi.map(r)]}); if(sys==='vessel'&&/Vein/.test(mats[0].name)) m.t='v'; if(SKULL.test(name)&&sys==='bone'&&layer==='bone') m.t='skull'; meshes.push(m);
}
// Label sticks run from a landmark out to its text: keep the end that touches the bone.
const marks=[]; if(sys==='bone') for(const o of sticks){ if(/i$/.test(o.name)) continue; const holder=o.parent, bone=holder?.parent; if(!bone?.isMesh||SKULL.test(bone.name)||SKIP.test(bone.name)) continue;
  const P=o.geometry.attributes.position, pts=[]; for(let i=0;i<P.count;i++) pts.push(new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld)); let A=pts[0],B=pts[0]; for(const p of pts) if(p.distanceTo(A)>B.distanceTo(A)) B=p; const mean=q=>{ const c=pts.filter(p=>p.distanceTo(q)<A.distanceTo(B)/3); return c.reduce((s,p)=>s.add(p),new THREE.Vector3()).divideScalar(c.length); };
  const Q=bone.geometry.attributes.position, near=p=>{ let d=1e9,at=null; for(let i=0;i<Q.count;i++){ v.fromBufferAttribute(Q,i).applyMatrix4(bone.matrixWorld); const e=v.distanceTo(p); if(e<d){ d=e; at=v.clone(); } } return [d,at]; };
  const a=near(mean(A)), b=near(mean(B)), hit=a[0]<b[0]?a:b, bn=bone.name; if(hit[0]>1.5) continue; const paired=/r$/.test(bn)&&all.has(bn.slice(0,-1)+'l');
  marks.push([human(o.name.slice(0,-1)),human(paired?bn.slice(0,-1):bn),paired?1:0,...hit[1].toArray().map(x=>+x.toFixed(2)),+hit[0].toFixed(2)]); }
for(const [l,f] of Object.entries(bufs)) fs.writeFileSync(`${out}/${l}.bin`,Buffer.concat(f.a,f.n));
fs.writeFileSync(`part-${sys}.json`,JSON.stringify([{meshes,marks}])); console.log(sys,meshes.length,'meshes',before|0,'->',after|0,'triangles',Object.fromEntries(Object.entries(bufs).map(([l,f])=>[l,(f.n/1e6).toFixed(2)+' MB'])),marks.length,'marks');
