// The database, dictionary and relationships of the app for the checks in Node, in the order index.html loads them. names: what to hand back.
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=names=>{ const files=[...rd('index.html').matchAll(/src="((?:data|models)\/[^"]+|js\/(?:schema|link|relate|srs|questions)\.js)"/g)].map(m=>m[1]);
  return new Function('const Viewer={RGN:'+rd('js/viewer.js').match(/const RGN=(\{[\s\S]*?\});/)[1]+'};'+files.map(rd).join('\n')+`;return {${names}}`)(); };
