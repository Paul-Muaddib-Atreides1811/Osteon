// The local web server of the browser checks. add: code put at the end of js/app.js, to reach what the app keeps to itself.
const fs=require('fs'),http=require('http'),path=require('path'),TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
module.exports=(root,add='')=>http.createServer((q,r)=>{ const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')); if(!f.startsWith(root)||!fs.existsSync(f)) return r.writeHead(404).end();
  let b=fs.readFileSync(f); if(add&&f.endsWith('js/app.js')){ const t=b.toString(), i=t.lastIndexOf('}'); b=t.slice(0,i)+add+t.slice(i); } r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'}).end(b); });
