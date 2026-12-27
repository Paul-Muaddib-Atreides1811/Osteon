// The local web server of the browser checks. add: code put at the end of js/app.js, to reach what the app keeps to itself. first: code run before the app's own.
const crypto=require('crypto'),fs=require('fs'),http=require('http'),path=require('path'),TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
module.exports=(root,add='',first='')=>{ const sum=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,16);
  const read=n=>{ const b=fs.readFileSync(path.join(root,n)); if(add&&n==='js/app.js'){ const t=b.toString(), i=t.lastIndexOf('}'); return t.slice(0,i)+add+t.slice(i); } return first&&n==='js/logo.js'?first+b:b; };
  return http.createServer((q,r)=>{ const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')), n=path.relative(root,f); if(!f.startsWith(root)||!fs.existsSync(f)) return r.writeHead(404).end();
    // The service worker refuses files that are not the ones it was built for, so it is told about the changed ones.
    let b=read(n); if((add||first)&&n==='sw.js') for(const c of ['js/app.js','js/logo.js']) b=b.toString().replace(sum(fs.readFileSync(path.join(root,c))),sum(read(c)));
    r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'}).end(b); }); };
