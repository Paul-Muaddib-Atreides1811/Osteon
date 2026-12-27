"""Builds the standalone web app into dist/web. Run: python3 tools/build-web.py"""
import base64, hashlib, json, re, shutil
from pathlib import Path
R=Path(__file__).resolve().parent.parent; O=R/'dist/web'
shutil.rmtree(O,ignore_errors=True); O.mkdir(parents=True)
for d in ('css','js','data','images','models','mri'): shutil.copytree(R/d,O/d)
for d in ('vendor','fonts','icons'): shutil.copytree(R/'web'/d,O/d)
shutil.copy(R/'index.html',O/'index.html'); shutil.copy(R/'web/README.md',O/'README.md')
def sub(f,*pairs):
    p=O/f; s=p.read_text()
    for a,b in pairs:
        assert a in s,(f,a); s=s.replace(a,b)
    p.write_text(s)
three='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js'
sub('js/viewer.js',(three,'../vendor/three.module.min.js'))
sub('js/plates.js',('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/','vendor/'))
head='''<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="description" content="3D orthopaedic anatomy atlas and trainer.">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Osteon">
<meta name="theme-color" content="#f5f5f3" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#121417" media="(prefers-color-scheme: dark)">
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml"><link rel="alternate icon" href="icons/icon192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">'''
sub('index.html',('<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">',head),(three,'vendor/three.module.min.js'),
  ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap">\n',''))
css=O/'css/tokens.css'; css.write_text('''@font-face{font-family:Geist;src:url(../fonts/geist-latin-ext-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+0100-02BA,U+1E00-1E9F}
@font-face{font-family:Geist;src:url(../fonts/geist-latin-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap}
'''+css.read_text()+'''
body{padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}
@media(max-width:759px){dialog:not(#news){padding-top:env(safe-area-inset-top)}}
@media(min-width:760px){body{padding-bottom:env(safe-area-inset-bottom)}}
''')
(O/'manifest.webmanifest').write_text(json.dumps({'name':'Osteon','short_name':'Osteon','start_url':'./index.html','scope':'./','display':'standalone','background_color':'#121417','theme_color':'#121417',
 'icons':[{'src':'icons/icon192.png','sizes':'192x192','type':'image/png'},{'src':'icons/icon512.png','sizes':'512x512','type':'image/png'},{'src':'icons/maskable512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},indent=1))
files=sorted(str(f.relative_to(O)) for f in O.rglob('*') if f.is_file() and f.name!='README.md' and f.relative_to(O).parts[0]!='mri')   # MRI slices are fetched when a study is opened
h=hashlib.sha256(); [h.update(f.encode()+(O/f).read_bytes()) for f in files]; sha=lambda f:hashlib.sha256((O/f).read_bytes()).hexdigest()[:16]
# Only this app's own files may run, and it may talk to nothing but itself and GitHub: injected code cannot reach the sync token. sw.js sends this with the page. As a tag in the page it kept Chrome from switching to a new version.
own=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(t.encode()).digest()).decode()+"'" for t in re.findall(r'<script>(.*?)</script>',(O/'index.html').read_text(),re.S))
policy=f"default-src 'none'; script-src 'self' {own}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data: blob:; connect-src 'self' data: blob: https://api.github.com; worker-src 'self' blob:; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
(O/'sw.js').write_text((R/'web/sw.template.js').read_text().replace('__VERSION__',h.hexdigest()[:10]).replace('__POLICY__',json.dumps(policy)).replace('__FILES__',json.dumps({'./':sha('index.html'),**{f:sha(f) for f in files}})))
(O/'.nojekyll').touch()
live=R.parent/'osteon'; same=[str(k) for d in ('images','mri') for f in (O/d).rglob('*') if f.is_file() for k in [f.relative_to(O)] if (live/k).exists() and (live/k).read_bytes()!=f.read_bytes()]; assert not same,('changed pictures need a new file name',same); v=lambda p:re.search(r"\['([\d.]+)'",p.read_text())[1] if p.exists() else ''
if live.exists() and v(live/'js/about.js')==v(O/'js/about.js') and (live/'sw.js').read_text()!=(O/'sw.js').read_text(): print('NOTE: files changed but the version did not. Add a release to js/about.js.')
left=[(f,m) for f in files if f.endswith(('.js','.html','.css')) and not f.startswith('vendor') for m in re.findall(r'https://(?:cdn|fonts)[^\s"\']*',(O/f).read_text(),re.I)]
print(len(files),'files',sum((O/f).stat().st_size for f in files)>>10,'KB; CDN links left:',left)
