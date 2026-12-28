// The 3D body. One WebGL canvas that moves between screens. Units are centimetres, y up, the body faces +z,
// and its right side is at -x. Only the right half is stored; the left is the same geometry mirrored.
const Viewer = (() => {
  const LIB='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
  const LAYERS=['skin','fascia','muscle','vessel','nerve','joint','bone','print'];
  const COLOR={bone:[0xe9dcc3,0xbfd3d8],joint:[0xe4e2d4,0x9fc0cb],muscle:[0x9c3a33,0xe3d6bd],fascia:[0xc9d3d6,0xc9d3d6],nerve:[0xf0c419,0xf0c419],artery:[0xc22b2b,0xc22b2b],vein:[0x41669e,0x41669e],skin:[0xd9ab8c,0xd9ab8c],O:[0xd6413a,0xd6413a],I:[0x3773c4,0x3773c4]};
  const RGN={spine:[0,118,-3,62,'back'],shoulder:[-15,137,-1,34,'front'],arm:[-20.5,124,-3,40,'front'],elbow:[-22,110,-3,24,'front'],forearm:[-23.5,98,-1,38,'front'],hand:[-25.5,80,4,27,'front'],
    hip:[-6,92,0,42,'front'],thigh:[-9,70,0,56,'front'],knee:[-9,46.5,0,28,'front'],leg:[-9.5,28,-2,48,'front'],foot:[-10.5,5,4,32,'side']};
  // Where each region's label is tied on the whole body, and which way it points (-1 left of screen).
  const TIE={shoulder:[-18.5,141,-1],arm:[21.5,126,1],elbow:[-25,110,-1],forearm:[27,96,1],hand:[-30,79,-1],spine:[4,150,1],hip:[14,99,1],thigh:[13,60,1],knee:[13,46,1],leg:[-12.5,28,-1],foot:[14,4,1]};
  const VIEW={front:[0,.06],back:[Math.PI,.06],side:[-Math.PI/2,.05],inside:[Math.PI/2,.05],top:[0,1.45],under:[0,-1.35]};
  let T,ren,scene,cam,el,labels,host,ready=null,ro,objs=[],loaded={},loading={},onPick=()=>{},onChange=()=>{},onStill=()=>{},onLoad=()=>{};
  // Camera state: look-at point, distance, turn, tilt. Everything the eye sees follows from these.
  const c={x:0,y:88,z:0,d:360,a:0,e:.06}; let W=1,H=1,fly=null,spin=[0,0],pend=0,pendAt=null,raf=0,last=0,dirtyLabels=true,lastLab=0;
  const FOV=26, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const st={show:new Set(),alpha:new Map(),rest:1,plain:false,on:{bone:true,joint:true,muscle:false,fascia:false,vessel:false,nerve:false,skin:false,print:false},peel:0,both:true,sel:null,hide:new Set(),only:null,ghost:null,hot:new Set(),labels:true,quiz:false};

  const tint=(hex,k)=>{ const f=i=>clamp(((hex>>i)&255)*k,0,255)|0; return [f(16),f(8),f(0)]; };
  const hash=s=>{ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return ((h>>>0)%1000)/1000; };
  const mats={};
  // A look is a state, and optionally its transparency: 'hot~35' is 35 percent, '~r' follows the "everything else" slider.
  function mat(kind,look){
    const k=kind+look; if(mats[k]) return mats[k]; const [state,lvl]=look.split('~');
    const thin=kind==='skin'||kind==='fascia', m=new T.MeshStandardMaterial({vertexColors:true,roughness:kind==='bone'?.6:kind==='muscle'?.46:.42,metalness:0,side:thin||kind==='joint'||kind==='muscle'?T.DoubleSide:T.FrontSide});
    if(kind==='fascia'){ m.transparent=true; m.opacity=.45; m.depthWrite=false; }
    if(kind==='print'){ m.polygonOffset=true; m.polygonOffsetFactor=-3; m.polygonOffsetUnits=-6; m.side=T.DoubleSide; }
    if(state==='ghost'){ m.transparent=true; m.opacity=kind==='bone'?.13:.07; m.depthWrite=false; }
    if(state==='hot'){ m.transparent=false; m.opacity=1; m.depthWrite=true; }
    if(lvl){ m.transparent=true; m.depthWrite=false; m.opacity=lvl==='r'?st.rest:lvl/100; }
    // Fine grain and edge shading that appear as you come closer, so a surface never goes flat under zoom.
    m.onBeforeCompile=s=>{ s.uniforms.uNear=near; s.uniforms.uFat=fatU; s.uniforms.uMid=midU; s.uniforms.uDim=state===''?dimU:zero; const M=kind==='muscle'; const F=fat(kind)&&state==='hot'; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP; uniform float uFat;'+(M?'attribute vec3 ax; varying vec3 vAx;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;'+(M?'vAx=ax;':'')+(F?'transformed+=normal*uFat;':''));
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP; uniform float uNear,uMid,uDim; ${M?'varying vec3 vAx;':''}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
float g=.36; if(uNear>.01) g=mix(.36,n3(vP*2.)*.5+n3(vP*7.)*.3+n3(vP*23.)*.2,uNear); diffuseColor.rgb*=1.+(g-.36)*${kind==='bone'?'.22':M?'.12':'.1'};
${M?'vec3 A=normalize(vAx+1e-4); float al=dot(vP,A); vec3 cr=vP-A*al; float fb=n3(cr*3.6+A*al*.22)*.6+n3(cr*9.+A*al*.5)*.4*uMid; if(uNear>.01) fb+=(n3(cr*26.+A*al*1.1)-.36)*.45*uNear; diffuseColor.rgb*=1.+(fb-.33)*.62*uMid;':''}
${state==='hot'?'diffuseColor.rgb=min(diffuseColor.rgb*1.04+.012,vec3(1.));':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15)))*.62,uDim*.62);'}`)
      .replace('#include <opaque_fragment>','float rim=1.-abs(dot(normalize(normal),normalize(vViewPosition))); outgoingLight*=1.-.42*rim*rim;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey=()=>kind+state+(fat(kind)&&state==='hot'); return mats[k]=m;
  }
  // Thin highlighted structures are thickened with distance so they can be seen from far away.
  const near={value:0}, fatU={value:0}, midU={value:0}, dimU={value:0}, zero={value:0}; let dimTo=0; const allU={value:0};
  const fat=k=>k==='nerve'||k==='vessel';
  // The part of a highlighted structure that lies behind something else, drawn faintly through it.
  const xm={}; const xray=o=>{ const thin=true, u=o.userData.m, kd=u.l==='nerve'?'nerve':u.t==='v'?'vein':'artery', k=kd; if(!xm[k]){ xm[k]=new T.MeshBasicMaterial({color:COLOR[kd][0],transparent:true,opacity:.5,depthWrite:false,depthFunc:T.GreaterDepth}); if(thin) xm[k].onBeforeCompile=s=>{ s.uniforms.uFat=fatU; s.vertexShader='uniform float uFat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*uFat;'); }; } let g=o.userData.x; if(!g){ g=o.userData.x=new T.Mesh(o.geometry,xm[k]); g.matrixAutoUpdate=false; g.matrix.copy(o.matrix); g.matrixWorld.copy(o.matrix); g.matrixWorldAutoUpdate=false; g.renderOrder=5; g.raycast=()=>{}; scene.add(g); } g.geometry=o.geometry; return g; };
  // A selected structure keeps its own colour and gets a fine outline; everything else steps back a little.
  // The line is drawn from a mask of the structure in the last pass, so it stays even and unbroken at any zoom.
  // Mask channels: whole shape, part in view, part in view of the structure under the pointer.
  const lm={}, marker=(thin,hov)=>lm[thin+'|'+hov]||=new T.ShaderMaterial({uniforms:{tD:{value:post.a.depthTexture},px:post.U.px,sc:post.U.sc,P:post.U.P,uFat:fatU,all:allU},side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    vertexShader:`uniform float uFat; varying float z; void main(){ vec4 q=modelViewMatrix*vec4(position${thin?'+normal*uFat':''},1.); z=-q.z; gl_Position=projectionMatrix*q; }`,
    fragmentShader:`uniform highp sampler2D tD; uniform vec2 px,sc; uniform vec4 P; uniform float all; varying float z; void main(){ float d=texture2D(tD,gl_FragCoord.xy*px*2.*sc).x, s=P.z*P.w/(P.w-d*(P.w-P.z)), v=all>.5||z<s+.05+z*.0012?1.:0.; gl_FragColor=${hov?'vec4(0.,0.,v,1.)':'vec4(1.,v,0.,1.)'}; }`});
  const outline=(o,hov)=>{ if(!post) setup(); let g=o.userData.ln; if(!g){ g=o.userData.ln=new T.Mesh(o.geometry); g.matrixAutoUpdate=false; g.matrix.copy(o.matrix); g.matrixWorld.copy(o.matrix); g.matrixWorldAutoUpdate=false; g.raycast=()=>{}; g.layers.set(1); g.frustumCulled=false; scene.add(g); } g.geometry=o.geometry; g.material=marker(fat(o.userData.layer),!!hov); return g; };
  let hov=null, marked=false; const point=o=>{ if(o===hov) return; if(hov&&!hov.userData.hot&&hov.userData.ln) hov.userData.ln.visible=false; hov=o; if(o&&!o.userData.hot) outline(o,true).visible=true; poke(); };
  // With a limb in view, move the other side and the trunk or arm beside it out of the way.
  const ASIDE={arm:1,elbow:2,forearm:2,hand:2,hip:3,thigh:4,knee:4,leg:4,foot:4};
  const away=(x,y,l)=>{ const k=ASIDE[st.aside]; return !!k&&(l&&k!==3||k===2&&y<108&&x>-17||k>2&&y>55&&x<-19.5); };

  async function init(){
    T=await lib.catch(()=>lib=import(LIB+'?retry='+Date.now())); el=document.createElement('div'); el.className='v3'; el.innerHTML='<canvas tabindex="0" role="application" aria-label="3D anatomy. Drag to turn, pinch or scroll to zoom, tap a structure to select it. Arrow keys turn, plus and minus zoom."></canvas><div class="labs"></div>';
    labels=el.lastChild;
    scene=new T.Scene(); cam=new T.PerspectiveCamera(FOV,1,1,900); scene.add(cam);
    engine(el.firstChild); scene.add(new T.HemisphereLight(0xffffff,0x6d625c,.7)); const key=new T.DirectionalLight(0xfff1e0,2.5), fill=new T.DirectionalLight(0xcfe0ff,.55); key.position.set(-60,70,90); fill.position.set(80,-10,40); key.target.position.set(0,0,-60); fill.target.position.set(0,0,-60); cam.add(key,fill,key.target,fill.target);
    ro=new ResizeObserver(size);
  }
  function engine(cv){
    ren=new T.WebGLRenderer({canvas:cv,antialias:false,stencil:false,alpha:true,powerPreference:'high-performance'}); ren.setClearAlpha(0); ren.outputColorSpace=T.SRGBColorSpace; studio(); input(cv);
    cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); if(cv===ren.domElement) down(); }); cv.addEventListener('webglcontextrestored',()=>{ if(cv===ren.domElement) back(); });
  }
  // The device can take the graphics memory away, most often after the app was in the background. The view waits, says so,
  // and comes back by itself with the same structure, camera and settings. If the browser never hands it back, a new one is made.
  let lost=false, lostT=0, tries=0;
  function down(){ if(lost) return; lost=true; halt(); if(!document.hidden) light=true; note('Restoring the 3D view'); clearTimeout(lostT); lostT=setTimeout(renew,2500); }
  function back(){ clearTimeout(lostT); lost=false; tries=0; studio(); fresh(); note(''); size(); }
  function renew(){ if(document.hidden||!host) return; if(++tries>3){ note('The 3D view stopped. Close other tabs or apps, then reopen Osteon.'); return; } const old=ren, cv=old.domElement.cloneNode(false); try{ old.domElement.replaceWith(cv); old.dispose(); engine(cv); post=null; for(const k in lm) delete lm[k]; back(); apply(); }catch{ lostT=setTimeout(renew,4000); } }
  const note=t=>{ let n=el.querySelector('.lost'); if(!t) return n?.remove(); n??=el.appendChild(Object.assign(document.createElement('p'),{className:'lost'})); n.setAttribute('role','status'); n.textContent=t; };
  const gone=()=>lost||ren.getContext().isContextLost();
  // Nothing runs, and the large picture buffers are handed back, while the model is out of sight.
  function halt(){ cancelAnimationFrame(raf); raf=0; last=0; spin=[0,0]; pend=0; if(fly){ Object.assign(c,fly.to); fly=null; } drag.clear(); pinch=null; for(const t of [restT,refT,single]) clearTimeout(t); }
  function fresh(){ if(post) for(const t of [post.a,post.b,post.m1,post.m2]) t.dispose(); if(post){ post.w=0; post.a.samples=light?2:4; } }
  document.addEventListener('visibilitychange',()=>{ if(!ren) return; if(document.hidden){ halt(); fresh(); } else if(gone()){ lost=false; down(); clearTimeout(lostT); lostT=setTimeout(renew,600); } else { dirtyLabels=true; poke(); } });
  // A soft studio around the body: a large light above and to the left, a cool one behind, dark floor.
  let env=null; function studio(){ const s=new T.Scene(), box=(c,i,x,y,z,w,h)=>{ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); }; s.background=new T.Color(0x1d1c1c); box(0xfff3e4,7,-6,7,6,7,5); box(0xdbe7ff,4,8,2,-3,4,8); box(0xffffff,2.2,0,9,-2,9,6); box(0xdbe7ff,1.4,4,-1,9,5,3); const p=new T.PMREMGenerator(ren); env?.dispose(); env=p.fromScene(s,.05); scene.environment=env.texture; p.dispose(); s.traverse(o=>{ o.geometry?.dispose(); o.material?.dispose?.(); }); }
  // The picture goes through two passes: contact shade between neighbouring structures, then tone.
  let post=null, shade=true; const quadV='varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  function setup(){ const cam2=new T.OrthographicCamera(-1,1,1,-1,0,1), geo=new T.PlaneGeometry(2,2), depth=new T.DepthTexture(1,1), a=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:light?2:4,depthTexture:depth}), b=new T.WebGLRenderTarget(1,1,{depthBuffer:false}), m1=new T.WebGLRenderTarget(1,1,{depthBuffer:false}), m2=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
    const U={tD:{value:depth},tC:{value:a.texture},tA:{value:b.texture},px:{value:new T.Vector2()},P:{value:new T.Vector4()},R:{value:1},on:{value:1},tM:{value:m1.texture},st:{value:new T.Vector2()},ln:{value:new T.Vector4()},hc:{value:new T.Vector3()},mk:{value:0},dp:{value:1},sc:{value:new T.Vector2(1,1)}}, head='precision highp float; varying vec2 u; uniform vec2 sc; uniform highp sampler2D tD; uniform sampler2D tC,tA,tM; uniform vec2 st; uniform vec4 ln; uniform vec3 hc; uniform float mk,dp; uniform vec2 px; uniform vec4 P; uniform float R,on; vec2 q(vec2 t){ return clamp(t,px,1.-px)*sc; } float Z(vec2 t){ float d=texture2D(tD,q(t)).x; return P.z*P.w/(P.w-d*(P.w-P.z)); } vec3 V(vec2 t){ float z=Z(t); return vec3((t*2.-1.)*P.xy*z,-z); }\n', q=f=>{ const s=new T.Scene(); s.add(new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,vertexShader:quadV,fragmentShader:head+f,depthTest:false,depthWrite:false,blending:T.NoBlending}))); return s; };
    const ao=q(`void main(){ if(texture2D(tD,q(u)).x>=.99999){ gl_FragColor=vec4(1.); return; } vec3 p=V(u), l=V(u-vec2(px.x,0.)),r=V(u+vec2(px.x,0.)),d=V(u-vec2(0.,px.y)),t=V(u+vec2(0.,px.y)); vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(d.z-p.z)<abs(t.z-p.z)?p-d:t-p, n=normalize(cross(dx,dy));
      float rot=6.2832*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584)))), s=0., rs=R/(-p.z)/P.y*.5, asp=P.x/P.y; for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., a=rot+float(i)*2.39996; vec2 o=vec2(cos(a)/asp,sin(a))*rs*sqrt(k); vec3 v=V(u+o)-p; float g=dot(v,v), f=max(R*R-g,0.)/(R*R); s+=f*f*max(dot(v,n)-.012*R,0.)/(sqrt(g)+.05*R); }
      gl_FragColor=vec4(vec3(clamp(1.-s/14.*2.6,0.,1.)),1.); }`), out=q(`void main(){ vec4 c=texture2D(tC,q(u)); vec3 x=vec3(0.); if(c.a>.002){ float z=Z(u), s=0., w=0.; if(on>.5){ for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec2 t=u+(vec2(float(i),float(j))-1.5)*px*2.; float k=max(.001,1.-abs(Z(t)-z)/(R*.5)); s+=texture2D(tA,q(t)).x*k; w+=k; } s/=w; } else s=1.;
      x=c.rgb/c.a*mix(vec3(.16,.09,.08),vec3(1.),s)*.6; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=clamp(x,0.,1.); x=mix(x*12.92,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,x)); }
      vec4 o=vec4(x*c.a,c.a); if(mk>.5){ vec3 f=texture2D(tM,q(u)).rgb; vec2 g=gl_FragCoord.xy/dp;
        #define LINE(v,t,w) (smoothstep(t-w,t-w*.35,v)*(1.-smoothstep(t+w*.35,t+w,v)))
        float vis=LINE(f.g,.42,.21), dash=smoothstep(.42,.5,abs(fract((g.x-g.y)/9.)-.5)*2.), hid=LINE(f.r,.42,.15)*(1.-smoothstep(.02,.2,f.g))*dash*.95, glow=smoothstep(.0,.42,f.g)*(1.-smoothstep(.36,.46,f.g))*.32, h=LINE(f.b,.42,.13)*.85*(1.-vis);
        float a=max(max(vis,hid),glow)*ln.a; o=mix(o,vec4(ln.rgb,1.),a); o=mix(o,vec4(hc,1.),h); }
      gl_FragColor=o; }`), blur=q(`void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)/14.); s+=texture2D(tM,q(u+st*float(i))).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`);
    post={a,b,m1,m2,blur,U,ao,out,cam:cam2,w:0,h:0}; }
  // A softer moving frame is drawn into a corner of the same buffers, so nothing is reallocated when a movement starts or stops.
  function draw(){ if(!post) setup(); const k=ren.getPixelRatio(), even=x=>Math.max(4,Math.floor(x/2)*2), fw=even(W*k), fh=even(H*k), {a,b,U,m1,m2}=post; if(fw!==post.w||fh!==post.h){ post.w=fw; post.h=fh; post.k=0; a.setSize(fw,fh); for(const t of [b,m1,m2]) t.setSize(fw>>1,fh>>1); }
    const w=even(fw*drawn), h=even(fh*drawn); if(post.k!==drawn){ post.k=drawn; for(const t of [a,b,m1,m2]){ const n=t===a?0:1; t.viewport.set(0,0,w>>n,h>>n); t.scissor.set(0,0,w>>n,h>>n); t.scissorTest=true; } U.px.value.set(1/w,1/h); U.sc.value.set(w/fw,h/fh); }
    const t=Math.tan(FOV*Math.PI/360); U.P.value.set(t*cam.aspect,t,cam.near,cam.far); U.R.value=clamp(c.d*.016,.25,2.6); U.on.value=shade?1:0;
    ren.setRenderTarget(a); ren.clear(); ren.render(scene,cam); if(shade){ ren.setRenderTarget(b); ren.render(post.ao,post.cam); } marks(k,w,h); ren.setRenderTarget(null); ren.render(post.out,post.cam); }
  function marks(k,w,h){ const {U,m1,m2,blur}=post; U.mk.value=0; if(!hov&&!objs.some(o=>o.userData.ln?.visible)) return; U.mk.value=1; U.dp.value=k;
    const dark=getComputedStyle(el).colorScheme==='dark'||!/light/.test(document.documentElement.dataset.theme||'')&&(document.documentElement.dataset.theme==='dark'||matchMedia('(prefers-color-scheme:dark)').matches); U.ln.value.set(...(dark?[.36,.95,.86]:[.0,.74,.67]),1); U.hc.value.set(...(dark?[1,.98,.94]:[.12,.12,.13]));
    cam.layers.set(1); ren.setRenderTarget(m1); ren.setClearAlpha(1); ren.clear(); const ac=ren.autoClear; ren.autoClear=false; ren.render(scene,cam); ren.autoClear=ac; ren.setClearAlpha(0); cam.layers.set(0);
    const s=k*drawn*.42; for(const [from,to,x,y] of [[m1,m2,s*2/w,0],[m2,m1,0,s*2/h]]){ U.tM.value=from.texture; U.st.value.set(x,y); ren.setRenderTarget(to); ren.render(blur,post.cam); } U.tM.value=m1.texture; }
  const start=()=>ready||=Opening.quiet.then(init).catch(e=>{ ready=null; throw e; });
  function size(){ if(!host||!host.isConnected) return; W=host.clientWidth||1; H=host.clientHeight||1; drawn=1; ren.setPixelRatio(full()); ren.setSize(W,H,false); cam.aspect=W/H; dirtyLabels=true; poke(); }

  // Files are kept in this browser after the first visit, under the model version.
  const DB=(f,mode)=>new Promise((ok,no)=>{ const r=indexedDB.open('ortho-models',1); r.onupgradeneeded=()=>r.result.createObjectStore('f'); r.onerror=r.onblocked=()=>no(r.error); r.onsuccess=()=>{ const t=r.result.transaction('f',mode||'readonly'), q=f(t.objectStore('f')); t.oncomplete=()=>{ r.result.close(); ok(q.result); }; t.onerror=t.onabort=()=>{ r.result.close(); no(t.error); }; }; });
  const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
  const files={}, id=n=>MODEL_REV+'/'+n;
  function file(n){ return files[n]||=(async()=>{
    const total=MODEL_SIZES[n]; let old; try{ old=await wait(DB(s=>s.get(id(n))),400); }catch{} if(old?.byteLength===total) return old;
    const r=await fetch(`models/${n}.bin`); if(!r.ok) throw Error('missing'); const buf=new Uint8Array(total); let at=0;
    if(r.body?.getReader){ const rd=r.body.getReader(); for(;;){ const {done,value}=await rd.read(); if(done) break; if(at+value.length>total) throw Error('size'); buf.set(value,at); at+=value.length; progress(n,at/total); } } else { const w=new Uint8Array(await r.arrayBuffer()); at=w.length; if(at===total) buf.set(w); }
    if(at!==total) throw Error('size'); DB(s=>s.put(buf.buffer,id(n)),'readwrite').catch(()=>{}); return buf.buffer;
  })().catch(e=>{ delete files[n]; throw e; }); }
  const progress=(n,f)=>{ const l=n.replace('-lite',''); if(loading[l]&&!loaded[l]) onLoad(l,f); };
  // Start the first picture before anything asks for it, drop files from older versions, and later fetch the rest quietly.
  let lib=import(LIB); lib.catch(()=>{}); file('bone-lite').then(()=>file('bone')).catch(()=>{});
  DB(s=>s.getAllKeys()).then(k=>{ const old=k.filter(x=>!String(x).startsWith(MODEL_REV)); if(old.length) return DB(s=>{ let q; old.forEach(x=>q=s.delete(x)); return q; },'readwrite'); }).catch(()=>{});
  const sharp={}; let warm=0; async function rest(){ if(warm++||navigator.connection?.saveData) return; for(const n of ['muscle-lite','joint-lite','nerve-lite','vessel-lite','muscle','joint','nerve','vessel','print','skin','fascia']) { const l=n.replace('-lite',''); if(sharp[l]||n!==l&&loaded[l]) continue; try{ await file(n); }catch{} } prepare(); }
  // Once everything is on the device, the common layers are unpacked and their materials readied while nothing moves, so the
  // first pull on the depth slider or tap on a layer has nothing left to wait for.
  async function prepare(){ if(light) return; for(const l of ['muscle','joint','nerve','vessel','fascia','skin']){ if(loaded[l]||loading[l]) continue; ahead=true; try{ await load(l); }catch{} ahead=false; }
    try{ const s=new T.Scene(); for(const l of LAYERS) if(packs[l]) s.add(new T.Mesh(byKey.get(MODELS.find(m=>m.l===l))[0].geometry,mat(l,''))); if(!post) setup(); const old=ren.getRenderTarget(); ren.setRenderTarget(post.a); ren.compile(s,cam,scene); ren.setRenderTarget(old); }catch{} }

  // A layer first shows its light copy, then swaps to full detail when that arrives.
  async function load(layer){
    if(loaded[layer]) return; if(loading[layer]) return loading[layer];
    const lite=MODEL_SIZES[layer+'-lite'];
    return loading[layer]=(async()=>{
      const full=file(layer); full.catch(()=>{}); await start(); let got=await wait(full.catch(()=>null),0);
      if(!got&&lite){ await build(layer,await file(layer+'-lite'),true); done(layer); sharpen(layer,full); } else { await build(layer,got||await full); done(layer); }
    })().catch(e=>{ delete loading[layer]; onLoad(layer,-1); throw e; });
  }
  const done=l=>{ loaded[l]=true; delete files[l+'-lite']; if(sharp[l]) delete files[l]; onLoad(l,1); apply(); if(l==='bone') setTimeout(rest,1500); };
  function sharpen(layer,full,n=0){ full.then(async b=>{ await build(layer,b); delete files[layer]; for(const m of [...mids.keys()]) if(m.l===layer) mids.delete(m); apply(); }).catch(()=>{ if(n<4) setTimeout(()=>sharpen(layer,file(layer),n+1),3000*(n+1)); }); }
  // All parts of a layer share one set of buffers, so a frame needs a handful of draws instead of hundreds.
  const byKey=new Map(), packs={}, breathe=async()=>{ do await new Promise(r=>setTimeout(r,ahead?8:0)); while(ahead&&(drag.size||fly||raf||document.hidden)); }; let ahead=false;
  async function build(layer,buf,lite){
    let t0=performance.now(), V=0, at=0; const list=MODELS.filter(m=>m.l===layer), size=m=>lite?m.q:[m.o,m.v,m.i]; for(const m of list) V+=size(m)[1];
    const P=new Float32Array(V*3), N=new Int8Array(V*4), C4=new Uint8Array(V*4), AX=layer==='muscle'?new Int8Array(V*4):null, made=[];
    for(const m of list){
      if(performance.now()-t0>(ahead?5:12)){ await breathe(); t0=performance.now(); }
      const [o,v,i]=size(m), b=m.b, r=unpackMesh(buf,o,v,i,b,lite?.02:MODEL_STEP[layer]), col=C4.subarray(at*4,(at+v)*4), pos=P.subarray(at*3,(at+v)*3), nor=N.subarray(at*4,(at+v)*4); pos.set(r.pos); nor.set(r.nor);
      const kind=layer==='vessel'?(m.t==='v'?'vein':'artery'):layer==='print'?m.k:layer, k=layer==='muscle'?.86+hash(m.n)*.3:1, C=COLOR[kind].map(h=>tint(h,k));
      const w=soften(r,v,layer==='muscle'?lite?2:5:layer==='bone'?1:0); for(let j=0;j<v;j++) for(let q=0;q<3;q++) col[j*4+q]=C[0][q]+(C[1][q]-C[0][q])*w[j]; for(let j=3;j<v*4;j+=4) col[j]=255; srgb(col);
      const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('normal',new T.BufferAttribute(nor,4,true)); g.setAttribute('color',new T.BufferAttribute(col,4,true)); if(AX){ const d=axis(r.pos,v), A=AX.subarray(at*4,(at+v)*4); for(let j=0;j<v;j++) for(let q=0;q<3;q++) A[j*4+q]=d[q]*127; g.setAttribute('ax',new T.BufferAttribute(A,4,true)); } g.setIndex(new T.BufferAttribute(r.idx,1)); g.userData.at=at;
      g.boundingBox=new T.Box3(new T.Vector3(b[0],b[1],b[2]),new T.Vector3(b[3],b[4],b[5])); g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere()); made.push([m,g]); at+=v;
    }
    for(const [m,g] of made){ const had=byKey.get(m);
      if(had){ refined.get(m)?.from.dispose(); had[0].geometry.dispose(); refined.delete(m); for(const q of had){ q.geometry=g; if(q.userData.x) q.userData.x.geometry=g; if(q.userData.ln) q.userData.ln.geometry=g; } continue; }
      const os=[]; for(const side of m.s?['r','l']:['']){ const q=new T.Mesh(g,mat(layer,'')); q.matrixAutoUpdate=false; if(side==='l') q.matrix.makeScale(-1,1,1); q.matrixWorld.copy(q.matrix); q.matrixWorldAutoUpdate=false; q.userData={m,side,layer}; q.visible=q.on=false; os.push(q); scene.add(q); objs.push(q); } byKey.set(m,os); }
    for(const [k,q] of [...buckets]) if(q.layer===layer){ q.mesh.geometry.dispose(); drop(k,q); }
    packs[layer]={position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(N,4,true),color:new T.BufferAttribute(C4,4,true),...(AX&&{ax:new T.BufferAttribute(AX,4,true)})};
    if(!lite) sharp[layer]=true;
  }
  // Tissue changes (belly to tendon, bone to cartilage) are spread over neighbouring points instead of stepping at a triangle edge.
  function soften(r,v,n){
    const w=Float32Array.from({length:v},(_,j)=>r.tis[j]?1:0); if(!n) return w; let sum=0; for(const t of w) sum+=t; if(!sum||sum===v) return w;
    const at=new Map(), id=new Uint32Array(v); let k=0; for(let j=0;j<v;j++){ const q=((r.pos[j*3]*200|0)*73856093^(r.pos[j*3+1]*200|0)*19349663^(r.pos[j*3+2]*200|0)*83492791); let i=at.get(q); if(i===undefined) at.set(q,i=k++); id[j]=i; }
    let a=new Float32Array(k), c=new Float32Array(k); for(let j=0;j<v;j++){ a[id[j]]+=w[j]; c[id[j]]++; } for(let i=0;i<k;i++) a[i]/=c[i];
    const I=r.idx; while(n--){ const b=Float32Array.from(a), m=new Float32Array(k).fill(1); for(let i=0;i<I.length;i+=3){ const x=id[I[i]],y=id[I[i+1]],z=id[I[i+2]], s=a[x]+a[y]+a[z]; b[x]+=s-a[x]; b[y]+=s-a[y]; b[z]+=s-a[z]; m[x]+=2; m[y]+=2; m[z]+=2; } for(let i=0;i<k;i++) a[i]=b[i]/m[i]; }
    for(let j=0;j<v;j++) w[j]=a[id[j]]; return w; }
  // The long direction of a muscle, for its fibre grain.
  function axis(P,v){ const m=[0,0,0]; for(let j=0;j<v*3;j++) m[j%3]+=P[j]/v; const c=[0,0,0,0,0,0]; for(let j=0;j<v;j++){ const x=P[j*3]-m[0],y=P[j*3+1]-m[1],z=P[j*3+2]-m[2]; c[0]+=x*x;c[1]+=x*y;c[2]+=x*z;c[3]+=y*y;c[4]+=y*z;c[5]+=z*z; }
    let d=[.3,.9,.3]; for(let i=0;i<24;i++){ const [x,y,z]=d, q=[c[0]*x+c[1]*y+c[2]*z,c[1]*x+c[3]*y+c[4]*z,c[2]*x+c[4]*y+c[5]*z], l=Math.hypot(...q)||1; d=q.map(t=>t/l); } return d; }
  const buckets=new Map();
  // See-through parts are drawn layer by layer from the inside out. Each layer first marks its front surface, then colours only
  // that, so a faded muscle looks like one clean sheet instead of showing its own back walls.
  const DEEP={bone:3,joint:3.2,print:3.3,vessel:3.4,nerve:3.6,muscle:3.8,fascia:4,skin:4.2}, pm={}, front=l=>pm[l]||=new T.MeshBasicMaterial({colorWrite:false,transparent:true,side:mat(l,'').side,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});
  // Drops a merged part from memory. The point data is shared by the whole layer, so only the index goes.
  const drop=(k,b)=>{ const g=b.mesh.geometry; scene.remove(b.mesh); if(b.pre) scene.remove(b.pre); for(const n of Object.keys(g.attributes)) g.deleteAttribute(n); g.dispose(); buckets.delete(k); };
  const plainGeo=o=>refined.get(o.userData.m)?.from||o.geometry;
  let round=0;
  function sync(){ round++;
    const want=new Map(); for(const o of objs){ const solo=o.on&&refined.has(o.userData.m)&&!o.userData.look.includes('~'); o.visible=solo; if(!o.on&&!o.peeled||solo) continue; const k=o.userData.layer+'|'+o.userData.look+'|'+(o.userData.side==='l'?'l':''); (want.get(k)||want.set(k,[]).get(k)).push(o); }
    for(const [k,b] of [...buckets]) if(!want.has(k)){ b.mesh.visible=false; if(b.pre) b.pre.visible=false; if(round-b.used>12&&!k.includes('||')) drop(k,b); }
    for(const [k,os] of want){ const [layer,look,side]=k.split('|'); let b=buckets.get(k); const thru=look.includes('~'); if(layer==='muscle'||layer==='fascia') os.sort((a,b)=>(a.userData.m.d||0)-(b.userData.m.d||0));
      let n=0; for(const o of os) n+=plainGeo(o).index.count;
      if(b&&b.mesh.geometry.index.count<n){ drop(k,b); b=null; }
      if(!b){ const g=new T.BufferGeometry(); for(const [n,a] of Object.entries(packs[layer])) g.setAttribute(n,a); g.setIndex(new T.BufferAttribute(new Uint32Array(Math.ceil(n*1.1)),1));
        const make=(mt,order)=>{ const q=new T.Mesh(g,mt); q.matrixAutoUpdate=false; if(side) q.matrix.makeScale(-1,1,1); q.matrixWorldNeedsUpdate=true; q.frustumCulled=false; q.renderOrder=order; scene.add(q); return q; };
        b={layer,mesh:make(os[0].material,thru?DEEP[layer]+.1:look==='ghost'?2:layer==='fascia'?1:0),pre:thru?make(front(layer),DEEP[layer]):null,sig:''}; buckets.set(k,b); }
      let from=0; for(const o of os){ if(o.on) break; from+=plainGeo(o).index.count; }
      b.used=round; b.mesh.visible=from<n; if(b.pre) b.pre.visible=from<n; b.mesh.geometry.setDrawRange(from,n-from); const sig=os.map(o=>o.userData.m.o).join(); if(sig===b.sig) continue; b.sig=sig; const ix=b.mesh.geometry.index;
      let p=0; for(const o of os){ const g=plainGeo(o), A=g.index.array, d=g.userData.at; for(let i=0;i<A.length;i++) ix.array[p++]=A[i]+d; } ix.needsUpdate=true; }
  }
  const lut=Uint8Array.from({length:256},(_,i)=>{ const x=i/255; return Math.round(255*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)); });
  const srgb=a=>{ for(let i=0;i<a.length;i++) a[i]=i%4===3?255:lut[a[i]]; return a; };

  // Which structures are drawn, and how.
  const keys=new Map(), key=(m,side)=>{ let k=keys.get(m); if(!k){ const s=m.l+'|'+m.n+'|'+(m.on||'')+(m.k||'')+m.o+'|'; keys.set(m,k={r:s+'r',l:s+'l','':s}); } return k[side]??k['']+side; };
  // Small vessels of the trunk stay out of the way unless a text, a search or a selection asks for them.
  const MINOR=/intercostal|subcostal|internal thoracic|lateral thoracic vein|azygos|ascending lumbar|^Lumbar (arter|vein)|iliolumbar|anterior jugular|lateral sacral|median sacral|^Perforating veins|pectoral branches|costocervical|thoracic part/i;
  // Focus: close to a limb, the rest of the body fades. Judged from the point being looked at, once the view is still.
  let focus='', focusL=false;
  const far=(m,side)=>{ if(!focus) return false; const x=(m.b[0]+m.b[3])/2, y=(m.b[1]+m.b[4])/2, same=side===''||(side==='l')===focusL;
    if(focus==='armlike') return /\brib\b|costal|lateral thoracic/i.test(m.n)||!(same&&side!==''&&(x<-13||y>126&&x<-5));
    if(focus==='leglike') return !(side===''?y<112&&y>80:same?x>-19.5&&y<109:y>88&&y<109&&m.l==='bone');
    return x<-16&&y<135; };
  function refocus(){ let f='', l=focusL;
    if(st.focus!==false&&c.d<105&&!st.aside&&!st.only&&!st.quiz&&!st.sel){ const x=(W-inset[0]+(inset[3]||0))/2, y=(H-inset[1]+(inset[2]||0))/2; kind=h=>{ const X=Math.abs(h.point.x), Y=h.point.y; return X>15&&Y<133&&Y>62&&!/scapula|rib|costal|hip bone/i.test(h.object.userData.m.n)?'armlike':Y<84?'leglike':X>7&&Y>124?'':'trunk'; };
      // A limb near the middle wins over the trunk behind it. Faded parts count, so the choice does not depend on what is faded now.
      let first=null, limb=null; place(); for(const a of [0,-.07,.07,-.14,.14]){ ray??=new T.Raycaster(); ray.setFromCamera(new T.Vector2((x+a*W)/W*2-1,1-y/H*2),cam); const h=cast(ray.ray.origin,ray.ray.direction,1e4,null,false,true); if(!h) continue; first??=h; if(/like/.test(kind(h))){ limb=h; break; } }
      const h=limb||first; if(!h) return; l=h.point.x>0; f=kind(h); }
    if(f===focus&&(l===focusL||f==='trunk'||!f)) return; focus=f; focusL=l; apply(); }
  const showing=(m,side,unpeeled)=>{
    if(!st.both&&side==='l') return false; if(st.hide.has(key(m,side))&&(!st.plain||st.quiz)) return false;
    if(st.only) return st.only.has(m)&&(side!=='l'||!st.oneSide);
    if(!st.plain&&st.show.has(m)) return true;
    if(st.extra?.has(m)) return side!=='l'||!st.oneSide;
    if(!st.on[m.l]) return false; if(away((m.b[0]+m.b[3])/2,(m.b[1]+m.b[4])/2,side==='l')) return false;
    if(m.l==='vessel'&&MINOR.test(m.n)) return false; if(m.l!=='bone'&&m.l!=='skin'&&far(m,side)) return false;
    if(!unpeeled&&(m.l==='muscle'||m.l==='fascia')&&st.peel>0&&m.d<st.peel) return false;
    if(m.l==='skin'&&st.peel>0) return false; return true; };
  function apply(){
    if(!T) return; let lit=false; const soft=!st.plain&&!st.quiz, picked=new Set(st.hot); if(st.sel) picked.add(st.sel.m); const veil=soft&&st.rest<1&&picked.size>0;
    for(const o of objs){ const {m,side}=o.userData, sel=st.sel&&st.sel.m===m&&(!side||st.sel.side===side); let on=showing(m,side), s='', lvl='';
      if(st.ghost?.has(m)&&!(side==='l'&&st.oneSide)){ on=!st.hide.has(key(m,side)); s='ghost'; if(away((m.b[0]+m.b[3])/2,(m.b[1]+m.b[4])/2,side==='l')) on=false; }
      if(st.hot.has(m)&&!(side==='l'&&st.oneSide)){ on=true; s='hot'; } else if(st.risk?.has(m)&&on) s='risk';
      if(sel&&!st.quiz){ on=true; s='hot'; } else if(on&&!s&&m.l==='bone'&&!st.extra?.has(m)&&far(m,side)) s='ghost';
      if(on&&soft&&s!=='ghost'){ if(st.alpha.has(m)) lvl='~'+st.alpha.get(m); else if(veil&&s!=='hot') lvl='~r'; }
      // Peeled away by the depth slider only: it stays in the merged layer, which is sorted by depth, and is skipped when drawing.
      o.peeled=!on&&(m.l==='muscle'||m.l==='fascia')&&!(soft&&st.alpha.has(m))&&showing(m,side,true); if(o.peeled&&veil) lvl='~r';
      const hot=s==='hot'&&on; o.userData.hot=hot;
      if(hot&&fat(m.l)) xray(o).visible=true; else if(o.userData.x) o.userData.x.visible=false;
      if(hot) outline(o).visible=true; else if(o.userData.ln) o.userData.ln.visible=false; if(o===hov) hov=null; lit||=hot;
      o.on=on; o.userData.look=s+lvl; o.material=mat(m.l,s+lvl); }
    for(const l of LAYERS) for(const s of ['~r','risk~r']) if(mats[l+s]) mats[l+s].opacity=st.rest; allU.value=veil&&st.rest<.6?1:0;
    sync(); dimTo=lit?1:0; const tip=el.querySelector('.tip'); if(tip) tip.style.display='none';
    dirtyLabels=true; poke(); onChange();
  }
  // Moving the "everything else" slider only changes one number per layer, so it stays smooth.
  function fade(v){ const had=st.rest<1; st.rest=v; if(had&&v<1){ for(const l of LAYERS) for(const s of ['~r','risk~r']) if(mats[l+s]) mats[l+s].opacity=v; allU.value=v<.6?1:0; poke(); } else apply(); }
  async function set(o){ Object.assign(st,o); if(o.on) st.on={...o.on}; const need=LAYERS.filter(l=>st.on[l]||[st.only,st.extra,st.risk,st.show,st.sel&&[st.sel.m]].some(q=>q&&[...q].some(m=>m.l===l))||[...st.hot].some(m=>m.l===l)||(st.ghost&&[...st.ghost].some(m=>m.l===l))); apply(); const miss=need.filter(l=>!loaded[l]); if(!miss.length) return; await Promise.all(miss.map(load)); apply(); }

  // Rendering only happens when something moved.
  function poke(){ if(!raf&&host&&!lost&&!document.hidden) raf=requestAnimationFrame(tick); }
  const dir=(a=c.a,e=c.e)=>[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
  // The look-at point stays in and around the body, so the model cannot be lost off screen.
  // From far away it stays around the trunk, so the floor can never fill the picture; up close it reaches the soles and the crown.
  const reach=()=>{ const f=clamp((c.d-130)/300,0,1), u=2*c.d*Math.tan(FOV*Math.PI/360)/H, y=room().y*u; return [2+f*38-Math.max(0,y),174-f*40-Math.min(0,y)]; };
  const keep=()=>{ const s=c.d*.12, [lo,hi]=reach(); c.x=clamp(c.x,-42-s,42+s); c.y=clamp(c.y,lo,hi); c.z=clamp(c.z,-24-s,24+s); };
  function place(){ if(!fly) keep(); const v=dir(), d=c.d; cam.position.set(c.x+v[0]*d,c.y+v[1]*d,c.z+v[2]*d); cam.up.set(0,1,0); cam.lookAt(c.x,c.y,c.z); cam.near=Math.max(.05,d*.04); cam.far=d+420; near.value=clamp((70-d)/55,0,1); fatU.value=clamp((d-25)*.0014,0,.28); midU.value=clamp((330-d)/220,.25,1); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  function zoomAbout(p,f){ const d=clamp(c.d*f,1.6,620); f=d/c.d; if(p&&f!==1){ c.x=p.x+(c.x-p.x)*f; c.y=p.y+(c.y-p.y)*f; c.z=p.z+(c.z-p.z)*f; } c.d=d; /* far out, the body drifts back to the middle of the free space */ if(d>330&&f>1){ const k=clamp((d-330)/190,0,1)*.12, q=room(), u=q.t*d/H; c.x+=(Math.cos(c.a)*q.x*u-c.x)*k; c.y+=(87-q.y*u-c.y)*k; c.z+=(-Math.sin(c.a)*q.x*u-c.z)*k; } }
  const ease=t=>1-(1-t)**3.4;
  // The sharpness follows the device: it steps down when frames are late, and back up once they are on time again.
  // If this device cannot keep up, draw moving frames a little softer; the still picture is always full resolution.
  const TOP=matchMedia('(pointer:coarse)').matches&&devicePixelRatio>=2?.8:1; let q=TOP, pace=14, drawn=1, restT=0; let light=(navigator.deviceMemory||8)<4, good=0, top=TOP, fell=0; const full=()=>Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt((light?2.2e6:3.4e6)/(W*H)))), scale=k=>{ drawn=k; };
  let liveTo=0; const live=()=>{ liveTo=performance.now()+160; clearTimeout(restT); poke(); };
  function rested(){ if(!host?.isConnected||fly||drag.size||lost||document.hidden) return; refocus(); scale(1); place(); shade=true; draw(); dirtyLabels=true; layout(performance.now(),false); dirtyLabels=false; settle(); onStill(facing()); }
  function tick(now){
    raf=0; if(!host?.isConnected||lost) return; const dt=Math.min(50,now-(last||now)); last=now; let go=false;
    if(fly){ const t=clamp((now-fly.t0)/fly.ms,0,1), k=ease(t), A=fly.from, B=fly.to, hump=fly.hump*Math.sin(Math.PI*k); const d=Math.exp(Math.log(A.d)+(Math.log(B.d)-Math.log(A.d))*k+hump), r=Math.abs(A.d-B.d)<1e-3||fly.hump?k:clamp((A.d-d)/(A.d-B.d),0,1);
      c.x=A.x+(B.x-A.x)*r; c.y=A.y+(B.y-A.y)*r; c.z=A.z+(B.z-A.z)*r; c.a=A.a+(B.a-A.a)*k; c.e=A.e+(B.e-A.e)*k; c.d=d; if(t<1) go=true; else { const f=fly; fly=null; f.done?.(); } }
    if(Math.abs(pend)>.0008){ const s=pend*(1-Math.exp(-dt/65)); zoomAbout(pendAt,Math.exp(s)); pend-=s; go=true; } else pend=0;
    if(!drag.size&&(Math.abs(spin[0])+Math.abs(spin[1]))>.00002){ turn(spin[0]*dt,spin[1]*dt); const k=Math.exp(-dt/300); spin[0]*=k; spin[1]*=k; go=true; }
    if(now<liveTo) go=true; const busy=go||drag.size>0; if(busy&&dt>0){ pace=pace*.88+dt*.12; if(pace>21&&q>.5){ if(now-fell<4000) top=q*.8; fell=now; q=Math.max(.5,q*.8); pace=16; good=0; } else if(pace<17.5&&q<top){ if(++good>90){ q=Math.min(top,q*1.25); good=0; fell=now; } } else good=0; } if(busy) scale(q);
    if(Math.abs(dimU.value-dimTo)>.01){ dimU.value+=(dimTo-dimU.value)*(calm()?1:1-Math.exp(-(dt||16)/90)); go=true; } else dimU.value=dimTo;
    if(q<.62) shade=!busy; place(); draw(); clearTimeout(restT); if(busy) layout(now,true); if(go) poke(); else { last=0; if(!drag.size) restT=setTimeout(rested,110); }
  }
  const turn=(x,y)=>{ c.a-=x; c.e=clamp(c.e+y,-1.5,1.5); };
  const pan=(dx,dy)=>{ const k=2*c.d*Math.tan(FOV*Math.PI/360)/H, r=[Math.cos(c.a),0,-Math.sin(c.a)], v=dir(), u=[v[1]*r[2]-v[2]*r[1],v[2]*r[0]-v[0]*r[2],v[0]*r[1]-v[1]*r[0]]; c.x-=(r[0]*dx-u[0]*dy)*k; c.y-=(r[1]*dx-u[1]*dy)*k; c.z-=(r[2]*dx-u[2]*dy)*k; };
  let ray;
  // Straight-line test against the parts on show: boxes first, nearest box first, then triangles.
  function cast(O,D,limit,skip,any,ghosts,off,among){
    const c2=[]; for(const o of among||objs){ if(!off&&!o.on||!ghosts&&o.material.opacity<.4||o.userData.layer==='fascia'&&!st.on.fascia||skip?.(o)) continue; const f=o.userData.side==='l'?-1:1, b=o.userData.m.b, p=[O.x*f,O.y,O.z], d=[D.x*f,D.y,D.z]; let lo=0,hi=limit; for(let i=0;i<3&&lo<=hi;i++){ const k=1/d[i]; let t1=(b[i]-p[i])*k,t2=(b[i+3]-p[i])*k; if(t1>t2) [t1,t2]=[t2,t1]; if(t1>lo) lo=t1; if(t2<hi) hi=t2; } if(lo<=hi) c2.push([lo,o,p,d]); }
    c2.sort((a,b)=>a[0]-b[0]); let best=limit, hit=null;
    for(const [lo,o,p,d] of c2){ if(lo>=best) break; const P=o.geometry.attributes.position.array, I=o.geometry.index.array, [px,py,pz]=p,[dx,dy,dz]=d;
      for(let i=0;i<I.length;i+=3){ const a=I[i]*3,b=I[i+1]*3,e=I[i+2]*3, ax=P[a],ay=P[a+1],az=P[a+2], ux=P[b]-ax,uy=P[b+1]-ay,uz=P[b+2]-az, vx=P[e]-ax,vy=P[e+1]-ay,vz=P[e+2]-az, hx=dy*vz-dz*vy,hy=dz*vx-dx*vz,hz=dx*vy-dy*vx, det=ux*hx+uy*hy+uz*hz; if(det<1e-9&&det>-1e-9) continue; const k=1/det, sx=px-ax,sy=py-ay,sz=pz-az, u=(sx*hx+sy*hy+sz*hz)*k; if(u<0||u>1) continue; const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux, v=(dx*qx+dy*qy+dz*qz)*k; if(v<0||u+v>1) continue; const t=(vx*qx+vy*qy+vz*qz)*k; if(t>.05&&t<best){ best=t; hit=o; if(any) return {object:o,distance:t}; } } }
    return hit&&{object:hit,distance:best,point:O.clone().addScaledVector(D,best)}; }
  // Everything under a point, front to back, down to the first bone. Nerves and vessels count when they pass within a centimetre.
  function through(p,from){ place(); const D=from?v3().set(...from).normalize():v3().set(p.x,p.y,p.z).sub(cam.position).normalize(), O=v3().set(p.x,p.y,p.z).addScaledVector(D,-3), a=v3().crossVectors(D,Math.abs(D.y)<.9?v3().set(0,1,0):v3().set(1,0,0)).normalize(), b=v3().crossVectors(D,a), seen=new Map();
    const run=(o,only,limit)=>{ const got=new Set(); for(let i=0;i<14;i++){ const h=cast(o,D,limit,q=>got.has(q)||!only.includes(q.userData.layer)||q.userData.layer==='vessel'&&MINOR.test(q.userData.m.n)||st.hide.has(key(q.userData.m,q.userData.side)),false,true,true); if(!h) break; got.add(h.object); if(!seen.has(h.object)||seen.get(h.object)>h.distance) seen.set(h.object,h.distance); if(h.object.userData.layer==='bone') return h.distance; } return limit; };
    // The bone is often thin and a little to the side: look around the line for it, then list what lies in front.
    let end=45; for(const r of [0,1.2,2.4,3.6]){ for(let i=0;i<(r?8:1);i++){ const t=i*.785, h=cast(O.clone().addScaledVector(a,Math.cos(t)*r).addScaledVector(b,Math.sin(t)*r),D,end,q=>q.userData.layer!=='bone'||st.hide.has(key(q.userData.m,q.userData.side)),false,true,true); if(h){ end=h.distance; seen.clear(); seen.set(h.object,end); } } if(seen.size) break; }
    run(O,['muscle','joint','bone'],end+.3); for(let i=0;i<13;i++){ const r=i?i<7?.45:.95:0, t=i*1.047; run(O.clone().addScaledVector(a,Math.cos(t)*r).addScaledVector(b,Math.sin(t)*r),['nerve','vessel'],end); }
    return [...seen].sort((x,y)=>x[1]-y[1]).map(([o,t])=>({m:o.userData.m,side:o.userData.side,t})); }
  function hitAt(px,py){ ray??=new T.Raycaster(); place(); ray.setFromCamera(new T.Vector2(px/W*2-1,1-py/H*2),cam); return cast(ray.ray.origin,ray.ray.direction,1e4); }
  // What a tap or the pointer means. A fingertip covers far more than one pixel, so a nerve or vessel close to it wins over the
  // broad surface behind it, and a tap just beside the body finds the nearest part. Only what is really in view counts.
  function pickAt(px,py,r){ const h=hitAt(px,py); if(h&&fat(h.object.userData.layer)) return h;
    const O=ray.ray.origin.clone(), D=ray.ray.direction.clone(), per=2*Math.tan(FOV*Math.PI/360)/H*r*1.6, near=[], c1=v3(), e1=v3();
    for(const o of objs){ if(!o.on||o.material.opacity<.4) continue; const b=o.userData.m.b, f=o.userData.side==='l'?-1:1; c1.set((b[0]+b[3])/2*f,(b[1]+b[4])/2,(b[2]+b[5])/2).sub(O); const far=c1.length()+e1.set(b[3]-b[0],b[4]-b[1],b[5]-b[2]).length()/2, g=per*far; let lo=0,hi=1e4; for(let i=0;i<3&&lo<=hi;i++){ const k=1/D.getComponent(i), a=(i?b[i]:f<0?-b[3]:b[0])-g, z=(i?b[i+3]:f<0?-b[0]:b[3])+g; let t1=(a-O.getComponent(i))*k,t2=(z-O.getComponent(i))*k; if(t1>t2) [t1,t2]=[t2,t1]; if(t1>lo) lo=t1; if(t2<hi) hi=t2; } if(lo<=hi) near.push(o); }
    if(near.length&&(!h||near.some(o=>fat(o.userData.layer)))) for(const k of [.35,.7,1]) { let best=null; for(let i=0;i<8;i++){ const t=i*.785+k; ray.setFromCamera(new T.Vector2((px+Math.cos(t)*r*k)/W*2-1,1-(py+Math.sin(t)*r*k)/H*2),cam); const q=cast(ray.ray.origin,ray.ray.direction,1e4,null,false,false,false,near); if(q&&(!h||fat(q.object.userData.layer))&&(!best||q.distance<best.distance)) best=q; } if(best) return best; }
    if(h||st.quiz) return h; ray.setFromCamera(new T.Vector2(px/W*2-1,1-py/H*2),cam); return cast(ray.ray.origin,ray.ray.direction,1e4,null,false,true); }
  // The point under the finger, on a surface if there is one, otherwise on the plane through the look-at point.
  function pointAt(px,py){ const h=hitAt(px,py); if(h) return h.point.clone(); const r=ray.ray, v=dir(), n=new T.Vector3(...v), den=r.direction.dot(n); return r.origin.clone().addScaledVector(r.direction,new T.Vector3(c.x,c.y,c.z).sub(r.origin).dot(n)/den); }
  // Re-seat the look-at point on the surface in view, without moving the eye, so turning always pivots on what you look at.
  function anchor(){ const v=dir(), h=hitAt(W/2,H/2), E=cam.position; let d=h?E.distanceTo(h.point):c.d;
    // Looking steeply down or up from far away, the surface in the middle may be a foot or the floor beside it: turn about the trunk instead.
    const steep=clamp((Math.abs(c.e)-.5)/.6,0,1)*clamp((c.d-60)/140,0,1); if(steep){ const mid=E.x*v[0]+(E.y-87)*v[1]+E.z*v[2]; d+=(mid-d)*steep; } else if(!h) return;
    if(Math.abs(v[1])>.2){ const [lo,hi]=reach(), y=E.y-v[1]*d; if(y<lo) d=(E.y-lo)/v[1]; else if(y>hi) d=(E.y-hi)/v[1]; }
    if(!(d>=1.6&&d<=520)) return; c.x=cam.position.x-v[0]*d; c.y=cam.position.y-v[1]*d; c.z=cam.position.z-v[2]*d; c.d=d; }

  const drag=new Map(); let pinch=null, moved=0, tapT=0, tapXY=[0,0], single=0, pan1=false, tv=0;
  function input(cv){
    const at=e=>{ const b=cv.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top]; };
    // A finger never lands perfectly still, so it may drift a little and still be a tap. Resting it shows the name.
    let from=[0,0], hold=0, held=false; const slop=e=>e.pointerType==='touch'?10:4, unhold=()=>{ point(null); const t=el.querySelector('.tip'); if(t) t.style.display='none'; };
    const stop=()=>{ if(fly){ const f=fly; fly=null; f.done?.(); } spin=[0,0]; pend=0; };
    cv.addEventListener('pointerdown',e=>{ stop(); point(null); cv.setPointerCapture(e.pointerId); const p=at(e); drag.set(e.pointerId,p); if(drag.size===1){ moved=0; from=p; pan1=e.button===2||e.button===1||e.shiftKey; anchor(); clearTimeout(hold); held=false; if(e.pointerType==='touch'&&!st.quiz) hold=setTimeout(()=>{ if(drag.size===1&&moved<slop(e)){ held=true; hover(p,true); } },420); } else { clearTimeout(hold); moved=99; pinch=two(); pinch.p=pointAt(pinch.x,pinch.y); } tv=e.timeStamp; poke(); });
    const two=()=>{ const [a,b]=[...drag.values()]; return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])||1}; };
    cv.addEventListener('pointermove',e=>{ if(!drag.has(e.pointerId)){ if(e.pointerType!=='touch') hover(at(e)); return; }
      const p=at(e), q=drag.get(e.pointerId), dx=p[0]-q[0], dy=p[1]-q[1]; drag.set(e.pointerId,p);
      if(drag.size===1){ moved=Math.max(moved,Math.hypot(p[0]-from[0],p[1]-from[1])); if(moved<slop(e)/2) return; if(held){ held=false; unhold(); } clearTimeout(hold); if(pan1) pan(dx,dy); else { const k=4.2/Math.min(W,H,900); turn(dx*k,dy*k); const dt=Math.max(4,e.timeStamp-tv); spin=[spin[0]*.5+dx*k/dt*.5,spin[1]*.5+dy*k/dt*.5]; } }
      else if(drag.size===2&&pinch){ const n=two(); zoomAbout(pinch.p,pinch.d/n.d); const mx=n.x-pinch.x,my=n.y-pinch.y; pan(mx,my); Object.assign(pinch,n); place(); pinch.p=reseat(pinch.p,n); }
      tv=e.timeStamp; poke(); });
    const reseat=(p,n)=>{ ray??=new T.Raycaster(); ray.setFromCamera(new T.Vector2(n.x/W*2-1,1-n.y/H*2),cam); const v=new T.Vector3(...dir()); return ray.ray.origin.clone().addScaledVector(ray.ray.direction,p.clone().sub(ray.ray.origin).dot(v)/ray.ray.direction.dot(v)); };
    const up=e=>{ if(!drag.delete(e.pointerId)) return; clearTimeout(hold); if(held){ held=false; moved=99; setTimeout(unhold,500); } if(drag.size){ pinch=null; spin=[0,0]; if(drag.size===1) anchor(); return; } pinch=null; if(e.timeStamp-tv>60||calm()||pan1) spin=[0,0];
      if(e.type==='pointerup'&&moved<slop(e)){ const p=at(e), dbl=e.timeStamp-tapT<320&&Math.hypot(p[0]-tapXY[0],p[1]-tapXY[1])<28; clearTimeout(single);
        if(dbl){ tapT=0; const w=pointAt(p[0],p[1]); go({x:w.x,y:w.y,z:w.z,d:Math.max(4,c.d*.42)},480); } else { tapT=e.timeStamp; tapXY=p; const h=pickAt(p[0],p[1],e.pointerType==='touch'?13:5); single=setTimeout(()=>onPick(h?{m:h.object.userData.m,side:h.object.userData.side,point:h.point}:null),st.quiz?0:240); } } poke(); };
    cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up); cv.addEventListener('pointerleave',()=>{ if(!drag.size){ point(null); const t=el.querySelector('.tip'); if(t) t.style.display='none'; } }); cv.addEventListener('contextmenu',e=>e.preventDefault());
    let wheelT=0; cv.addEventListener('wheel',e=>{ e.preventDefault(); if(fly) stop(); const p=at(e); if(e.timeStamp-wheelT>220||!pendAt||Math.hypot(p[0]-pendAt.px,p[1]-pendAt.py)>14){ pendAt=pointAt(p[0],p[1]); pendAt.px=p[0]; pendAt.py=p[1]; } wheelT=e.timeStamp; const unit=e.deltaMode===1?16:e.deltaMode===2?200:1; pend=clamp(pend+clamp(e.deltaY*unit,-160,160)*(e.ctrlKey?.011:.0032),-1.6,1.6); poke(); },{passive:false});
    // Trackpad pinch in Safari arrives as gesture events.
    let gs=1; cv.addEventListener('gesturestart',e=>{ e.preventDefault(); if(drag.size) return; stop(); gs=1; const p=at(e); pendAt=pointAt(p[0],p[1]); }); cv.addEventListener('gesturechange',e=>{ e.preventDefault(); if(drag.size) return; zoomAbout(pendAt,gs/e.scale); gs=e.scale; poke(); });
    cv.addEventListener('keydown',e=>{ const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key]; if(k&&e.shiftKey){ e.preventDefault(); pan(k[0]*-400,k[1]*400); poke(); } else if(k){ e.preventDefault(); turn(...k); poke(); } else if(e.key==='+'||e.key==='='){ zoom(.7); } else if(e.key==='-'){ zoom(1.4); } });
  }
  let hovT=0, slow=0; function hover(p,held){ const n=performance.now(); if(!held&&n-hovT<Math.max(90,slow*5)||fly||pend) return; hovT=n; const h=pickAt(p[0],p[1],5); point(h&&(!st.quiz||st.find)?h.object:null); el.style.cursor=h?'pointer':'grab'; const t=h&&!st.quiz?name(h.object.userData.m,h.object.userData.side):''; const tip=el.querySelector('.tip')||el.appendChild(Object.assign(document.createElement('span'),{className:'tip'})); tip.textContent=t; const right=p[0]>W*.6; tip.style.cssText=t?`transform:translate(${p[0]+(right?-14:14)}px,${p[1]+(held?-58:16)}px)${right?' translateX(-100%)':''}`:'display:none'; slow=performance.now()-n; }
  const zoom=f=>{ pendAt=pointAt(W/2,H/2); if(calm()){ zoomAbout(pendAt,f); } else pend=Math.log(f); poke(); };
  function go(to,ms=850,done){ const a=c.a; let ta=to.a??a; ta=a+((ta-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; const B={x:to.x??c.x,y:to.y??c.y,z:to.z??c.z,d:clamp(to.d??c.d,1.6,620),a:ta,e:to.e??c.e}, far=Math.hypot(B.x-c.x,B.y-c.y,B.z-c.z);
    spin=[0,0]; pend=0; if(calm()||!host){ Object.assign(c,B); dirtyLabels=true; poke(); done?.(); return; }
    fly={from:{...c},to:B,t0:performance.now(),ms,hump:clamp(Math.log(far/Math.max(c.d,B.d)/.55+1e-6),0,1.1)*.8,done}; last=0; poke(); }

  const boxOf=(list,side='r')=>{ const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; for(const m of list){ const q=m.mark?[...m.p,...m.p]:m.b, f=m.s&&side==='l'?[-q[3],q[1],q[2],-q[0],q[4],q[5]]:q; for(let i=0;i<3;i++){ b[i]=Math.min(b[i],f[i]); b[i+3]=Math.max(b[i+3],f[i+3]); } } return b; };
  // Leaves room for panels that sit over the canvas: inset = [right, bottom, top, left] in pixels.
  let inset=[0,0,0,0], blocks=[];
  const room=()=>{ const [r,b,t=0,l=0]=inset; return {w:Math.max(80,W-r-l),h:Math.max(80,H-b-t),x:(r-l)/2,y:(b-t)/2,t:2*Math.tan(FOV*Math.PI/360)}; };
  function aim(list,view,o={}){ const b=boxOf(list,o.side), w=b[3]-b[0], h=b[4]-b[1], z=b[5]-b[2], V=view&&VIEW[view], a=V?((view==='side'||view==='inside')&&o.side==='l'?-V[0]:V[0]):c.a, e=V?V[1]:o.keep||Math.abs(c.e)<1?c.e:Math.sign(c.e)*.3;
    const q=room(), across=Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*z, up=Math.abs(Math.cos(e))*h+Math.abs(Math.sin(e))*z; let d=Math.max(up/(q.h/H),across/(q.w/H),o.min||4)/q.t*(o.pad||1.28)+Math.min(z,w)/2;
    d=clamp(d,5,480); const k=q.t*d/H, ox=q.x*k; return {x:(b[0]+b[3])/2+Math.cos(a)*ox,y:(b[1]+b[4])/2-q.y*k,z:(b[2]+b[5])/2-Math.sin(a)*ox,d,a,e}; }
  const frame=(list,view,o={})=>{ if(list.length) go(aim(list,view,o),o.ms||900,o.done); };
  // Whether a point shows from the exact place the camera will take.
  const sees=(p,t,ms,slack=.8)=>{ const D=dir(t.a,t.e), O=v3().set(t.x+D[0]*t.d,t.y+D[1]*t.d,t.z+D[2]*t.d), P=v3().set(...p), far=P.distanceTo(O); return !cast(O,P.sub(O).normalize(),far-slack,o=>o.userData.layer==='print',true,true,true,ms.list??=inWay(ms)); };
  // Slides the view just enough to keep a point clear of the panels.
  function reveal(p){ const to=fly?.to; const save={...c}; if(to) Object.assign(c,to); const k0=fly; fly=null; place(); const v=v3().set(...p).project(cam), x=(v.x+1)/2*W, y=(1-v.y)/2*H, [r,b,t=0,l=0]=inset, m=Math.min(70,room().w/4), dx=clamp(x,l+m,W-r-m)-x, dy=clamp(y,t+m,H-b-m)-y; let goal=null; if(Math.abs(dx)>4||Math.abs(dy)>4){ pan(dx,dy); goal={...c}; } Object.assign(c,save); fly=k0; place(); if(goal) go(goal,420); }
  function region(r,view){ const g=RGN[r]; if(!g) return; const V=VIEW[view||g[4]], q=room(), d=g[3]/q.t/Math.min(q.h/H,q.w/H*1.1)*1.12, k=q.t*d/H; go({x:g[0]+Math.cos(V[0])*q.x*k,y:g[1]-q.y*k,z:g[2]-Math.sin(V[0])*q.x*k,d,a:V[0],e:V[1]}); }
  function home(ms){ const q=room(), d=clamp(178/q.t/Math.min(q.h/H,q.w/H*1.8)*1.05,300,620), k=q.t*d/H; go({x:q.x*k,y:87-q.y*k,z:0,d,a:0,e:.04},ms); }

  // Labels change with distance: regions, then bones and structures, then landmarks.
  let pool=[], shown=[];
  const nm=s=>s.replace(/(?<!^Hip) (muscle|bone)s?$/,'').replace(/^Vertebra /,'').replace(/\bof (handwrist)\b/,'$1');
  function name(m,side){ const s=side==='l'?'Left ':side==='r'?'Right ':''; if(m.l==='print') return `${m.k==='O'?'Origin':'Insertion'} of ${lower(PLAIN(m.n))}`; const n=PLAIN(m.n); return s?s+lower(n):n; }
  const lower=n=>/^[A-Z][A-Z\d]/.test(n)||/^(Atlas|Axis) \(/.test(n)?n:n[0].toLowerCase()+n.slice(1);
  const PLAIN=n=>nm(n).replace(/\bFibularis/g,'Peroneus').replace(/\bcommon fibular nerve/i,'Common peroneal nerve').replace(/\b(Deep|Superficial) fibular nerve/i,'$1 peroneal nerve').replace(/^Fibular (artery|veins)/,'Peroneal $1').replace(/^Greater tubercle/,'Greater tuberosity').replace(/^Lesser tubercle/,'Lesser tuberosity').replace(/^Dorsal radial tubercle/,'Lister tubercle').replace(/^Tubercle of iliotibial tract/,'Gerdy tubercle').replace(/^Deep femoral artery/,'Profunda femoris artery').replace(/first finger of foot/,'great toe').replace(/first finger of hand/,'thumb').replace(/second finger of hand/,'index finger').replace(/third finger of hand/,'middle finger').replace(/fourth finger of hand/,'ring finger').replace(/fifth finger of hand/,'little finger').replace(/(second|third|fourth|fifth) finger of foot/,'$1 toe').replace(/apera/,'aspera').replace(/^Ulnar collateral ligament$/,'Medial (ulnar) collateral ligament of elbow').replace(/^Radial collateral ligament$/,'Lateral (radial) collateral ligament of elbow').replace(/^Fibular collateral/,'Lateral collateral').replace(/tibial collateral ligament/,'medial collateral ligament').replace(/^Calcaneal tendon/,'Achilles tendon').replace(/^Plantar calcaneonavicular ligament/,'Spring ligament').replace(/ribr$/,'rib').replace(/ colli$/,' cervicis').replace(/^Longus cervicis/,'Longus colli').replace(/^Flexor retinaculum of wrist/,'Transverse carpal ligament').replace(/^Extensor digitorum$/,'Extensor digitorum communis');
  const v3=()=>new T.Vector3();
  function wanted(){
    const L=[], push=(n,x,y,z,pri,kind,o)=>L.push({n,p:[x,y,z],pri,kind,o});
    for(const q of st.pins||[]) push(q.n,...q.p,q.soft?10:12,q.dot!=null?'dot':'hot',q);   // marks set by a quiz: your pick, the answer
    if(st.quiz||!st.labels||st.pins?.some(q=>q.soft)) return L;
    if(st.sel?.m.b){ const q=mid(st.sel.m); push(name(st.sel.m,st.sel.side),st.sel.side==='l'?-q[0]:q[0],q[1],q[2],11,'hot',{m:st.sel.m,side:st.sel.side}); }
    if(c.d>205&&!st.only&&!st.hot.size&&!st.sel) for(const [r,g] of Object.entries(RGN)) { const t=TIE[r], f=Math.cos(c.a)<0?-1:1; push(room().w<520&&{hand:'Hand',hip:'Hip',foot:'Foot'}[r]||REGIONS.find(x=>x[0]===r)[1],t[0]*f,t[1],g[2],9,'region',r); }
    const act=[...st.hot]; for(const m of act) if(m.b&&m.l!=='bone'&&!st.pins?.length){ const q=mid(m); push(PLAIN(m.n),...q,8,'hot',{m,side:m.s?'r':''}); }
    const reach=c.d*.24, near3=(x,y,z)=>Math.hypot(x-c.x,y-c.y,(z-c.z)*.7)<reach, own=st.sel?.m; if(c.d<95&&!own) for(const o of objs){ const {m,side,layer}=o.userData; if(!o.on||o.material.opacity<.4||st.hot.has(m)||!['bone','nerve','vessel','joint'].includes(layer)&&!(layer==='muscle')) continue; const size=Math.max(m.b[3]-m.b[0],m.b[4]-m.b[1],m.b[5]-m.b[2]); if(size>c.d*.95||size<c.d*(layer==='bone'?.045:.06)) continue; if(QUIET.test(m.n)) continue; const q=mid(m); if(!near3(side==='l'?-q[0]:q[0],q[1],q[2])) continue; push(PLAIN(m.n),side==='l'?-q[0]:q[0],q[1],q[2],layer==='bone'?3+size/60:2+size/90,layer,{m,side}); }
    if(c.d<100&&st.on.bone&&!st.only) for(const k of Link.marks){ const big=c.d<42?1:MAJOR.test(k.n)?1:0; if(!big||SKIPM.test(k.n)||(own?own.l!=='bone'||k.on!==own.n:QUIET.test(k.n+' '+k.on))) continue; for(const s of k.s?(st.both?['r','l']:['r']):['']) if(!away(k.p[0],k.p[1],s==='l')&&!faded(k,s)&&(own?!st.sel.side||s===st.sel.side||!s:near3(s==='l'?-k.p[0]:k.p[0],k.p[1],k.p[2]))) push(PLAIN(k.n).replace(/(?<!^(Spine|Head|Neck)) of (humerus|femur|tibia|fibula|radius|ulna|scapula|clavicle|talus|ilium|sacrum|calcaneus|(first|third) metacarpal|.* bone)$/,''),s==='l'?-k.p[0]:k.p[0],k.p[1],k.p[2],MAJOR.test(k.n)?6:4,'mark',{mark:k,side:s}); }
    return L;
  }
  // Never labelled on their own; hovering or tapping still names them.
  const boneOf=new Map(MODELS.filter(m=>m.l==='bone').map(m=>[m.n,m])), faded=(k,s)=>st.ghost?.has(boneOf.get(k.on))||focus&&boneOf.has(k.on)&&far(boneOf.get(k.on),s);
  const QUIET=/\brib\b|costal|sternum|xiphoid|articular (facet|circumference|capsule)|facet of|perforating|cutaneous branch|digital (vein|arter|branch)|metacarpal (vein|arter)|metatarsal (vein|arter)|venous|anastomosis/i;
  const MAJOR=/tubercle$|trochanter|epicondyle|tuberosity|malleolus|coracoid|acromion|olecranon$|spine|styloid|head of|sustent|hook|linea aspera|spinous|dens|pars|pedicle|radial groove|surgical/i, SKIPM=/^(Body|Shaft)|surface|border|^(Femur|Tibia|Fibula|Humerus|Radius|Ulna|Scapula|Hip bone|Vertebra|Rib|Sacrum|Coccyx|Clavicle|Atlas|Pubis|Ilium|Ischium|Cervical vertebra|Thoracic vertebra|Vertebral|Axis.*|Manubrium.*|Xiphoid.*|F\w+ metatarsal bone)$|epiphysis|Laryng|thyroid|arytenoid/i;
  const mids=new Map(), mid=m=>{ let q=mids.get(m); if(q) return q; const o=byKey.get(m)?.[0], b=m.b, ctr=[0,1,2].map(i=>(b[i]+b[i+3])/2); if(!o) return ctr; const P=o.geometry.attributes.position; let d=1e9; q=ctr; for(let i=0;i<P.count;i+=2){ const e=(P.getX(i)-ctr[0])**2+(P.getY(i)-ctr[1])**2+(P.getZ(i)-ctr[2])**2*.6-P.getZ(i)*.02; if(e<d){ d=e; q=[P.getX(i),P.getY(i),P.getZ(i)]; } } mids.set(m,q); return q; };
  function layout(now,moving){
    const v=v3();
    const wide=c.d>205&&!st.hot.size||!!st.pins?.some(q=>q.dot!=null); el.classList.toggle('moving',moving&&!wide); if(moving&&!wide) return;
    if((dirtyLabels||moving)&&now-lastLab>(moving?140:0)){ lastLab=now; dirtyLabels=false; const cand=[];
      for(const w of wanted()){ v.set(...w.p).project(cam); if(v.z>1||Math.abs(v.x)>.97||Math.abs(v.y)>.95) continue; const x=(v.x+1)/2*W, y=(1-v.y)/2*H; if(x>W-inset[0]-20||x<(inset[3]||0)||y>H-inset[1]-10||y<(inset[2]||0)) continue; cand.push({...w,x,y,depth:v.z,rank:w.pri*60-Math.hypot(x-(W-inset[0]+(inset[3]||0))/2,y-(H-inset[1])/2)/3}); }
      cand.sort((a,b)=>b.rank-a.rank); const max=c.d>205?12:W<600?5:9, used=[...blocks]; shown=[]; const seen=new Set(); let tries=0;
      for(const w of cand){ if(shown.length>=max||tries>26) break; const wd=w.n.length*6.6+22, edge=W-inset[0]-6, left=x=>w.kind==='region'?TIE[w.o][2]<0:x+wd>edge&&x>edge-x, clash=r=>used.some(u=>r[0]<u[0]+u[2]&&u[0]<r[0]+r[2]&&r[1]<u[1]+u[3]&&u[1]<r[1]+r[3]), box=f=>[f?w.x-Math.min(wd,w.x-4):w.x,w.y-22,f?Math.min(wd,w.x-4):Math.min(wd,edge-w.x),44]; let fl=left(w.x), r=box(fl); if(w.kind!=='region'&&(clash(r)||w.o?.bad)&&(fl?edge-w.x:w.x)>wd){ fl=!fl; r=box(fl); } if(w.kind==='dot'){ shown.push({...w,flip:false,room:60,far:hidden(w)}); continue; } if(seen.has(w.n+w.kind)&&w.kind!=='mark') continue; if(w.o?.soft!=null&&clash(r)){ let put=null; for(const dy of [0,-26,26,-52,52,-78,78]){ for(const f of [fl,!fl]){ if((f?w.x:edge-w.x)<wd+8) continue; const q=box(f); q[1]+=dy+8; q[3]=28; if(!clash(q)&&q[1]>(inset[2]||0)&&q[1]+28<H-inset[1]){ put={q,f,dy}; break; } } if(put) break; } if(put) used.push(put.q); shown.push({...w,flip:put?put.f:fl,room:put||!w.o.soft?wd+30:60,bare:!put&&w.o.soft,dy:put?.dy}); continue; } if(w.kind==='region'?blocks.some(u=>r[0]<u[0]+u[2]&&u[0]<r[0]+r[2]&&r[1]+10<u[1]+u[3]&&u[1]<r[1]+34)||used.slice(blocks.length).some(u=>Math.abs(u[1]-r[1])<30&&u[0]<r[0]+r[2]&&r[0]<u[0]+u[2]):clash(r)&&!w.o?.p) continue;
        if(w.kind!=='region'&&w.kind!=='hot'){ tries++; if(hidden(w)) continue; } used.push(r); seen.add(w.n+w.kind); shown.push({...w,flip:fl,room:Math.max(60,(fl?w.x:edge-w.x)-14)}); }
      while(pool.length<shown.length){ const b=document.createElement('button'); b.type='button'; b.className='lb'; b.innerHTML='<i></i><span></span>'; labels.append(b); pool.push(b); b.addEventListener('click',()=>tapLabel(b.w)); }
      pool.forEach((b,i)=>{ const w=shown[i]; b.w=w; if(!w){ b.className='lb off'; b.tabIndex=-1; b.lastChild.textContent=''; return; } b.lastChild.style.marginTop=w.dy?w.dy+'px':''; b.lastChild.style.maxWidth=w.kind==='region'?'':w.room+'px'; b.className='lb '+w.kind+(w.o?.bad?' bad':'')+(w.o?.soft?' soft':'')+(w.o?.on?' on':'')+(w.far?' far':'')+(w.bare?' bare':'')+(w.flip?' flip':''); b.tabIndex=0; if(b.lastChild.textContent!==w.n) b.lastChild.textContent=w.n; });
    }
    for(let i=0;i<shown.length;i++){ v.set(...shown[i].p).project(cam); pool[i].style.transform=`translate(${((v.x+1)/2*W).toFixed(1)}px,${((1-v.y)/2*H).toFixed(1)}px)`; }
  }
  function hidden(w){ const p=v3().set(...w.p), O=cam.position, d=p.distanceTo(O); return !!cast(O,p.sub(O).normalize(),d-(w.kind==='mark'?.55:w.kind==='dot'?w.o.slack||.8:.4),o=>o.userData.layer==='print'||o.userData.m===w.o?.m||!!w.o?.ms?.includes(o.userData.m),true); }
  function tapLabel(w){ if(!w) return; if(w.kind==='dot') return onPick({dot:w.o.dot}); if(w.o?.soft) return; if(w.kind==='region') onPick({region:w.o}); else if(w.kind==='mark') onPick({mark:w.o.mark,side:w.o.side}); else onPick({m:w.o.m,side:w.o.side}); }

  // Up close, a bone's triangles are split and rounded using its own normals, so edges stay smooth at any zoom.
  const refined=new Map(); let refT=0;
  const reshape=(m,g)=>{ for(const o of byKey.get(m)){ o.geometry=g; if(o.userData.x) o.userData.x.geometry=g; if(o.userData.ln) o.userData.ln.geometry=g; } };
  const coarse=m=>{ const r=refined.get(m); if(!r) return; const g=byKey.get(m)[0].geometry; reshape(m,r.from); g.dispose(); refined.delete(m); };
  function settle(){ if(!host) return; clearTimeout(refT); refT=setTimeout(()=>{ if(c.d>34) return; const h=hitAt(W/2,H/2); for(const m of new Set([h?.object.userData.m,st.sel?.m])) if(m&&['bone','joint'].includes(m.l)&&sharp[m.l]){ const want=c.d<13?2:1, has=refined.get(m)?.n||0; if(has<want&&m.i/3*4**(want-has)<150000){ const old=byKey.get(m)[0].geometry, base=refined.get(m)?.from||old; reshape(m,smooth(old)); if(old!==base) old.dispose(); refined.delete(m); refined.set(m,{n:has+1,from:base}); for(const k of [...refined.keys()].slice(0,Math.max(0,refined.size-5))) coarse(k); sync(); poke(); } } },160); }
  function smooth(g){
    const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,I=g.index.array, n=P.count, pos=Array.from(P.array), nor=[], col=[]; for(let i=0;i<n;i++){ const x=N.getX(i),y=N.getY(i),z=N.getZ(i),l=Math.hypot(x,y,z)||1; nor.push(x/l,y/l,z/l); col.push(C.array[i*4],C.array[i*4+1],C.array[i*4+2],255); }
    const mids=new Map(), out=new Uint32Array(I.length*4); const mk=(a,b)=>{ const k=a<b?a*1048576+b:b*1048576+a; let m=mids.get(k); if(m!==undefined) return m; m=pos.length/3; mids.set(k,m); const A=a*3,B=b*3, mx=[0,0,0]; for(let i=0;i<3;i++) mx[i]=(pos[A+i]+pos[B+i])/2; const da=(mx[0]-pos[A])*nor[A]+(mx[1]-pos[A+1])*nor[A+1]+(mx[2]-pos[A+2])*nor[A+2], db=(mx[0]-pos[B])*nor[B]+(mx[1]-pos[B+1])*nor[B+1]+(mx[2]-pos[B+2])*nor[B+2]; const q=[0,1,2].map(i=>mx[i]-.375*(da*nor[A+i]+db*nor[B+i])*1), nn=[0,1,2].map(i=>nor[A+i]+nor[B+i]), l=Math.hypot(...nn)||1; pos.push(...q); nor.push(nn[0]/l,nn[1]/l,nn[2]/l); for(let i=0;i<3;i++) col.push((col[a*4+i]+col[b*4+i])>>1); col.push(255); return m; };
    for(let i=0,o=0;i<I.length;i+=3){ const a=I[i],b=I[i+1],d=I[i+2],x=mk(a,b),y=mk(b,d),z=mk(d,a); out.set([a,x,z,x,b,y,z,y,d,x,y,z],o); o+=12; }
    const r=new T.BufferGeometry(); r.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3)); r.setAttribute('normal',new T.BufferAttribute(new Float32Array(nor),3)); r.setAttribute('color',new T.BufferAttribute(new Uint8Array(col),4,true)); r.setIndex(new T.BufferAttribute(out,1)); r.boundingBox=g.boundingBox; r.boundingSphere=g.boundingSphere; return r;
  }

  async function mount(h,o={}){ await start(); if(host!==h){ host=h; h.prepend(el); ro.disconnect(); ro.observe(h); } size(); if(o.inset) inset=o.inset; }
  // Whether a point on the skeleton can be seen from a standard view, and where it falls in that picture (right, up).
  // With a set of parts, only those can stand in the way; without one, whatever is on show.
  const inWay=ms=>ms&&objs.filter(o=>ms.has(o.userData.m)&&(o.userData.side!=='l'||o.userData.m.l==='bone'));
  const block=(p,v,slack=.8,ms)=>{ const D=v3().set(...dir(...VIEW[v])), O=v3().set(...p).addScaledVector(D,150); return cast(O,D.negate(),150-slack,o=>o.userData.layer==='print',!ms||!ms.first,true,!!ms,ms&&(ms.list??=inWay(ms))); };
  const open=(p,v,ms,slack)=>!block(p,v,slack,ms);
  // Points spread over a structure on the right side, and the ones of them that can be seen from a standard view.
  const spread=ms=>{ const out=[]; for(const m of ms){ const o=byKey.get(m)?.[0]; if(!o) continue; const P=o.geometry.attributes.position, N=o.geometry.attributes.normal, k=Math.max(8,Math.round(44/ms.length)); for(let i=0;i<k;i++){ const j=Math.floor((i+.5)/k*P.count); out.push({p:[P.getX(j),P.getY(j),P.getZ(j)],n:N?[N.getX(j),N.getY(j),N.getZ(j)]:null}); } } return out; };
  const spots=(pts,v,ms)=>{ const D=dir(...VIEW[v]); return pts.filter(q=>(!q.n||q.n[0]*D[0]+q.n[1]*D[1]+q.n[2]*D[2]>-.05)&&open(q.p,v,ms,.15)).map(q=>q.p); };
  const flat=(p,v)=>{ const [a,e]=VIEW[v], d=dir(a,e), r=[Math.cos(a),0,-Math.sin(a)], u=[d[1]*r[2]-d[2]*r[1],d[2]*r[0]-d[0]*r[2],d[0]*r[1]-d[1]*r[0]], t=q=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]; return [t(r),t(u)]; };
  let idle=0; const unmount=()=>{ if(host){ ro?.disconnect(); el.remove(); host=null; halt(); clearTimeout(idle); idle=setTimeout(()=>{ if(!host){ fresh(); [...refined.keys()].forEach(coarse); } },20000); } };
  // Standard views. For a structure on the left, "side" is its own outer side.
  const seen=(v,left)=>(v==='side'||v==='inside')&&left?-VIEW[v][0]:VIEW[v][0], lefty=()=>st.sel?.side==='l'||!st.sel&&c.x>4&&c.d<150;
  function facing(){ const near=(a,b)=>Math.abs(((a-b+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)<.12; for(const v of Object.keys(VIEW)) if(Math.abs(c.e-VIEW[v][1])<.12&&(Math.abs(c.e)>1.2||near(c.a,seen(v,lefty())))) return v; return ''; }
  // What is drawn now, for lists and for the memory check.
  const visible=m=>!!byKey.get(m)?.some(o=>o.on&&!o.userData.look.startsWith('ghost'));
  const stats=()=>({...ren.info.memory,refined:refined.size,buckets:buckets.size,quality:q,light,lost,pixels:[post?.w,post?.h]});
  return {code:lib.catch(()=>{}),aim,sees,open,flat,spread,spots,block,space:()=>room(),through,mid,mount,unmount,set,apply,load,frame,region,home,zoom,go,name,plain:PLAIN,key,st,VIEW,RGN,
    look:v=>go({a:seen(v,lefty()),e:VIEW[v][1]},600), live,reveal,fade:v=>{ live(); fade(v); },visible,stats,pickAt,shown:showing,renew:()=>{ lost=false; down(); clearTimeout(lostT); renew(); }, inset:(i,b=[])=>{ inset=i; blocks=b; dirtyLabels=true; poke(); }, cam:()=>({...c}), check:()=>{ let drawn=0, want=0; for(const b of buckets.values()) if(b.mesh.visible) drawn+=b.mesh.geometry.drawRange.count; for(const o of objs) if(o.on) o.visible?0:want+=plainGeo(o).index.count; return {drawn,want}; }, project:p=>{ const v=v3().set(...p).project(cam); return [(v.x+1)/2*W,(1-v.y)/2*H]; }, where:m=>{ const q=mid(m); const v=v3().set(...q).project(cam); return [(v.x+1)/2*W,(1-v.y)/2*H]; }, loaded:l=>!!loaded[l], sharp:l=>!!sharp[l], mounted:()=>host,
    on:f=>{ onPick=f.pick||onPick; onLoad=f.load||onLoad; onChange=f.change||onChange; onStill=f.still||onStill; } };
})();
