// Packs the output of build-models.mjs into the format js/mesh.js reads, plus a light copy of each large layer.
//   node tools/pack-models.mjs <folder with the unpacked .bin files and index.js>     (run where meshoptimizer is installed)
import fs from 'fs'; import path from 'path'; import {pathToFileURL} from 'url'; import {createHash} from 'crypto';
const dir=process.argv[2], root=path.join(path.dirname(new URL(import.meta.url).pathname),'..'), out=root+'/models';
const f=['meshopt_simplifier.module.js','meshopt_simplifier.js'].map(x=>path.resolve('node_modules/meshoptimizer',x)).find(x=>fs.existsSync(x)), {MeshoptSimplifier:S}=await import(pathToFileURL(f)); await S.ready;
const src=fs.readFileSync(dir+'/index.js','utf8'), {MODELS,MARKS}=new Function(src+';return {MODELS,MARKS}')(), unpackMesh=new Function(fs.readFileSync(root+'/js/mesh.js','utf8')+';return unpackMesh')();
const STEP={bone:.006,joint:.006,nerve:.006,vessel:.008,muscle:.01,fascia:.012,print:.005,skin:.03}, LITE={bone:.13,joint:.12,muscle:.22,nerve:.09,vessel:.09};
function pack(I,P,N,T,b,step){
  const bytes=[], codes=[], res=[], order=[], at=new Map(), q=[], vi=(a,n)=>{ while(n>127){ a.push(n&127|128); n=Math.floor(n/128); } a.push(n); }, zz=n=>vi(res,n<0?-n*2-1:n*2);
  const nt=I.length/3, used=new Uint8Array(nt), adj=new Map(), ek=(a,c)=>a*70000+c; for(let t=0;t<nt;t++) for(let k=0;k<3;k++){ const e=ek(I[t*3+k],I[t*3+(k+1)%3]); (adj.get(e)||adj.set(e,[]).get(e)).push([t,I[t*3+(k+2)%3]]); }
  const E=[], V=[], Q=i=>[0,1,2].map(a=>Math.round((P[i*3+a]-b[a])/step)), fresh=(i,g)=>{ const r=Q(i); at.set(i,order.length); order.push(i); q.push(r); r.forEach((x,a)=>zz(x-g[a])); };
  const edge=(a,c,d)=>{ E.unshift([a,c,d]); if(E.length>15) E.pop(); }, vert=i=>{ V.unshift(i); if(V.length>14) V.pop(); }, loose=i=>{ if(at.has(i)) vi(res,order.length-at.get(i)); else { res.push(0); fresh(i,q.length?q[q.length-1]:[0,0,0]); } };
  const O=[]; let scan=0, left=nt;
  while(left--){ let hit=null; for(let e=0;e<E.length&&!hit;e++){ const c=adj.get(ek(E[e][0],E[e][1]))?.find(x=>!used[x[0]]); if(c) hit=[e,...c]; }
    if(hit){ const [e,t,C]=hit, [A,B,D]=E[e]; used[t]=1; const k=V.indexOf(C); if(!at.has(C)){ codes.push(e<<4); const a=q[at.get(A)],d=q[at.get(B)],o=q[at.get(D)]; fresh(C,a.map((x,i)=>x+d[i]-o[i])); vert(C); } else if(k>=0&&k<14) codes.push(e<<4|k+1); else { codes.push(e<<4|15); vi(res,order.length-at.get(C)); vert(C); } edge(A,C,B); edge(C,B,A); O.push(A,B,C); }
    else { while(used[scan]) scan++; used[scan]=1; const [A,B,C]=[0,1,2].map(k=>I[scan*3+k]); codes.push(240); loose(A); loose(B); loose(C); vert(A); vert(B); vert(C); edge(B,A,C); edge(C,B,A); edge(A,C,B); O.push(A,B,C); } }
  for(const c of codes) bytes.push(c); for(const c of res) bytes.push(c);
  for(const i of order){ let [x,y,z]=[N[i*3],N[i*3+1],N[i*3+2]]; const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1; x/=s; y/=s; if(z<0){ const X=x; x=(1-Math.abs(y))*(X<0?-1:1); y=(1-Math.abs(X))*(y<0?-1:1); } bytes.push(Math.round(x*127)+127,Math.round(y*127)+127); }
  let cur=0,run=0; for(const i of order){ if(T[i]===cur) run++; else { vi(bytes,run); cur=T[i]; run=1; } } vi(bytes,run);
  const B=Buffer.from(bytes), r=unpackMesh(B.buffer.slice(B.byteOffset,B.byteOffset+B.length),0,order.length,O.length,b,step); if(r.end!==B.length) throw Error('length'); O.forEach((g,k)=>{ if(r.idx[k]!==at.get(g)) throw Error('index'); for(let a=0;a<3;a++) if(Math.abs(r.pos[r.idx[k]*3+a]-P[g*3+a])>step*.51) throw Error('position'); if(r.tis[r.idx[k]]!==T[g]) throw Error('tissue'); });
  return {B,v:order.length,i:O.length};
}
const files={}, push=(n,B)=>{ const g=files[n]??={n:0,a:[]}, o=g.n; g.a.push(B); g.n+=B.length; return o; };
const raw=Object.fromEntries([...new Set(MODELS.map(m=>m.l))].map(l=>[l,fs.readFileSync(`${dir}/${l}.bin`)]));
for(const m of MODELS){ const B=raw[m.l], P=new Float32Array(m.v*3),N=new Float32Array(m.v*3),T=new Uint8Array(m.v),I=new Uint32Array(m.i);
  for(let r=0;r<m.v;r++){ const s=m.o+r*12; for(let a=0;a<3;a++){ P[r*3+a]=m.b[a]+B.readUInt16LE(s+a*2)/65535*(m.b[a+3]-m.b[a]); N[r*3+a]=B.readInt8(s+8+a); } T[r]=B.readUInt16LE(s+6)?1:0; } for(let r=0;r<m.i;r++) I[r]=B.readUInt16LE(m.o+m.v*12+r*2);
  const lite=LITE[m.l]; if(lite){ let [x]=S.simplify(I,P,3,Math.min(m.i,36),lite,['ErrorAbsolute']); if(x.length<12) x=I; const c=pack(x,P,N,T,m.b,.02); m.q=[push(m.l+'-lite',c.B),c.v,c.i]; }
  const c=pack(I,P,N,T,m.b,STEP[m.l]); m.o=push(m.l,c.B); m.v=c.v; m.i=c.i; }
for(const x of Object.values(raw)); const h=createHash('sha1'); for(const [n,g] of Object.entries(files)){ const B=Buffer.concat(g.a,g.n); h.update(B); fs.writeFileSync(`${out}/${n}.bin`,B); }
fs.writeFileSync(out+'/index.js',`// Made by tools/build-models.mjs and tools/pack-models.mjs from Z-Anatomy (CC BY-SA 4.0), derived from BodyParts3D (DBCLS, CC BY-SA 2.1 JP).\n// l layer, n name, s 1 = right side stored and left mirrored, o byte offset, v vertices, i indices, q the same three for the light copy, b box in cm, on = footprint's bone, k = O or I\nconst MODEL_REV='${h.digest('hex').slice(0,10)}', MODEL_STEP=${JSON.stringify(STEP)}, MODEL_SIZES=${JSON.stringify(Object.fromEntries(Object.entries(files).map(([n,g])=>[n,g.n])))};\nconst MODELS=[\n${MODELS.map(m=>JSON.stringify(m)).join(',\n')}\n];\n// Landmarks: [name, bone, side flag, x, y, z]\nconst MARKS=[\n${MARKS.map(m=>JSON.stringify(m)).join(',\n')}\n];\n`);
console.log(Object.fromEntries(Object.entries(files).map(([n,g])=>[n,(g.n/1e3|0)+' KB'])));
