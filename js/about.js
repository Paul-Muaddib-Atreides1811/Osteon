// The version shown at the bottom left. Add a line on top of this list with every release.
const RELEASES=[
  ['2.5','26 Dec 2026',['Find it in 3D is now a line-up: up to five lettered dots on real structures, choose the right one','Only the bones and those structures are drawn, solid, and turned so the answer is in view','Every dot shows its name when you check, and a hint takes wrong dots away','New quizzes no longer repeat what you were just asked']],
  ['2.4','25 Dec 2026',['A Reset button appears as soon as something is hidden or see-through, and puts it all back','Turning no longer drops the view to the feet, and the page can no longer get stuck zoomed in','Smoother dragging on iPad, with a longer glide','Quiz stats: your score and questions over time, by region, type and kind of quiz','Mixed up: pairs of structures you have taken for each other, and what you miss most','Practise a weak region or type straight from the stats']],
  ['2.3','25 Dec 2026',['The Depth slider follows your finger: much less work per step, and layers are made ready ahead of time']],
  ['2.2','25 Dec 2026',['Tapping is made for a fingertip: thin nerves and vessels are much easier to pick. Rest a finger to see a name','A list of all structures by region, compartment and muscle. Each has an eye to show or hide it','Whole groups at once: the rotator cuff, a compartment, a carpal row','Opacity sliders for what you picked and for everything around it','Related structures: nerve supply, attachments, branches and neighbours','Fit to screen, Show all, Undo and Reset visibility','The 3D view uses less memory, and comes back by itself if the device interrupts it']],
  ['2.1','25 Dec 2026',['Find it in 3D: choose, change your mind, then check. The bar below always says what to do','Buttons to turn and zoom the model during a quiz, a hint, and a way to look under a muscle','Every quiz is kept, with what you missed, your time and how each region is going','Weak spots: practise whatever you got wrong last time','A quiz you leave half way can be continued']],
  ['2.0','25 Dec 2026',['New design on every screen, for iPhone, iPad and Mac','3D: one Layers panel, one set of view controls, one details panel','iPhone: all layers and view angles, and a details panel you can pull up','Today starts with your cards, and shows what you opened last','Settings has its own place in the menu']],
  ['1.5','25 Dec 2026',['The opening now plays every time Osteon opens']],
  ['1.4','25 Dec 2026',['Opening animation: an osteon under the microscope becomes the logo','Version number at the bottom left, with this list','Update button when a new version is ready']],
  ['1.3','25 Dec 2026',['Clean, even outline around the selected structure','Dashed line where it runs behind something','Preview outline under the pointer']],
  ['1.2','25 Dec 2026',['Go deeper, one layer at a time down to bone','List of every layer at the spot you tapped','Muscle fibres, softer tendons and natural shadow']],
  ['1.1','25 Dec 2026',['Osteon name and logo']],
  ['1.0','25 Dec 2026',['First version as a web app that works offline']]];
{ const b=document.getElementById('ver'), d=document.getElementById('news'), V=RELEASES[0][0], up=self.Web?.update;
  const words=()=>({ready:'A new version is ready.',loading:'Downloading a new version.',checking:'Checking for a new version.',latest:'You have the latest version.',offline:'Could not check. You seem to be offline.'})[up?.state]||'';
  const draw=()=>{ const r=up?.state==='ready'; b.classList.toggle('due',r); b.innerHTML=r?'Update':`<span>Version</span><span>${V}</span>`; b.setAttribute('aria-label',r?'Update ready, see what is new':`Version ${V}, see what is new`);
    if(!d.open) return; d.querySelector('[role=status]').textContent=words(); d.querySelector('.go').hidden=!r; };
  document.addEventListener('click',e=>{ if(!e.target.closest('#ver,[data-ver]')) return;
    d.innerHTML=`<header><h2>Version ${V}</h2><button data-x aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><div class="now"><p role="status"></p><button class="go" data-up hidden>Update now</button></div>${RELEASES.map(([v,t,l],i)=>`<section><h3>${i?v:'New in '+v} <small>${t}</small></h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></section>`).join('')}<button data-intro>Play the opening</button>`;
    d.showModal(); draw(); up?.check(); });
  d.addEventListener('click',e=>{ if(e.target===d||e.target.closest('[data-x]')) d.close(); else if(e.target.closest('[data-intro]')){ d.close(); Opening.play(); } else if(e.target.closest('[data-up]')){ e.target.textContent='Updating'; up.apply(); } });
  d.addEventListener('keydown',e=>e.stopPropagation());
  if(up) up.changed=draw; draw(); }
