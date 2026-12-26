"""Builds the standalone web app into dist/web from the same files the Claude artifact uses. Run: python3 tools/build-web.py"""
import hashlib, json, re, shutil
from pathlib import Path
R=Path(__file__).resolve().parent.parent; O=R/'dist/web'
shutil.rmtree(O,ignore_errors=True); O.mkdir(parents=True)
for d in ('css','js','data','models'): shutil.copytree(R/d,O/d)
for d in ('vendor','fonts','icons'): shutil.copytree(R/'web'/d,O/d)
shutil.copy(R/'index.html',O/'index.html'); shutil.copy(R/'web/web.js',O/'js/web.js'); shutil.copy(R/'web/README.md',O/'README.md')
def sub(f,*pairs):
    p=O/f; s=p.read_text()
    for a,b in pairs:
        assert a in s,(f,a); s=s.replace(a,b)
    p.write_text(s)
three='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js'
sub('js/viewer.js',(three,'../vendor/three.module.min.js'))
sub('js/plates.js',('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/','vendor/'),('when the app is open on claude.ai and you are signed in','once the app has finished opening'))
sub('js/app.js',('/_blob/','_blob/'),(' Saving pictures needs the claude.ai page while signed in.',' One moment while the app finishes opening.'))
head='''<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="description" content="3D orthopaedic anatomy atlas and trainer.">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Osteon">
<meta name="theme-color" content="#f5f5f3" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#121417" media="(prefers-color-scheme: dark)">
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml"><link rel="alternate icon" href="icons/icon192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">'''
sub('index.html',('<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">',head),(three,'vendor/three.module.min.js'),
  ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap">\n',''),
  ('<script src="js/store.js">','<script src="js/web.js"></script><script src="js/store.js">'))
p=O/'index.html'; p.write_text(re.sub(r'<meta name="claude:search"[^>]*>\n','',p.read_text()))
css=O/'css/tokens.css'; css.write_text('''@font-face{font-family:Geist;src:url(../fonts/geist-latin-ext-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+0100-02BA,U+1E00-1E9F}
@font-face{font-family:Geist;src:url(../fonts/geist-latin-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap}
'''+css.read_text()+'''
body{padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}
@media(max-width:759px){dialog:not(#news){padding-top:env(safe-area-inset-top)}}
@media(min-width:760px){body{padding-bottom:env(safe-area-inset-bottom)}}
''')
(O/'manifest.webmanifest').write_text(json.dumps({'name':'Osteon','short_name':'Osteon','start_url':'./index.html','scope':'./','display':'standalone','background_color':'#121417','theme_color':'#121417',
 'icons':[{'src':'icons/icon192.png','sizes':'192x192','type':'image/png'},{'src':'icons/icon512.png','sizes':'512x512','type':'image/png'},{'src':'icons/maskable512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},indent=1))
files=sorted(str(f.relative_to(O)) for f in O.rglob('*') if f.is_file() and f.name!='README.md')
h=hashlib.sha256(); [h.update(f.encode()+(O/f).read_bytes()) for f in files]
(O/'sw.js').write_text((R/'web/sw.template.js').read_text().replace('__VERSION__',h.hexdigest()[:10]).replace('__FILES__',json.dumps(['./']+files)))
(O/'.nojekyll').touch()
live=R.parent/'osteon'; v=lambda p:re.search(r"\['([\d.]+)'",p.read_text())[1] if p.exists() else ''
if live.exists() and v(live/'js/about.js')==v(O/'js/about.js') and (live/'sw.js').read_text()!=(O/'sw.js').read_text(): print('NOTE: files changed but the version did not. Add a release to js/about.js.')
left=[(f,m) for f in files if f.endswith(('.js','.html','.css')) and not f.startswith('vendor') for m in re.findall(r'claude[^\s"\'<]{0,30}|https://(?:cdn|fonts)[^\s"\']*',(O/f).read_text(),re.I)]
print(len(files),'files',sum((O/f).stat().st_size for f in files)>>10,'KB; Claude or CDN mentions left:',left)
