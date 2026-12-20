const fs=require('node:fs');
fs.mkdirSync('dist',{recursive:true});
for(const f of ["index.html","studio.js","core.js","press.bundle.js","transport.js","bench.css","admission.css","release.css","assets/studio-documentary.jpg","assets/control-room-wide.webp","assets/control-room-portrait.webp","THIRD_PARTY_THREE_LICENSE.txt"]){
 fs.mkdirSync(require('node:path').dirname('dist/'+f),{recursive:true});
 fs.copyFileSync(f,'dist/'+f);
}
