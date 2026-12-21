const fs=require('node:fs');
fs.mkdirSync('dist',{recursive:true});
for(const f of ["index.html","studio.js","core.js","press.bundle.js","transport.js","bench.css","admission.css","release.css","theme.css","editorial.css","scene-motion.css","hero-plate.css","assets/approved-studio-hero.png","assets/fonts/barlow-condensed-bold.ttf","assets/fonts/space-grotesk-regular.ttf","assets/fonts/space-grotesk-bold.ttf","assets/fonts/OFL-Barlow.txt","assets/fonts/OFL-Space-Grotesk.txt","assets/studio-documentary.jpg","assets/control-room-wide.webp","assets/control-room-portrait.webp","THIRD_PARTY_THREE_LICENSE.txt"]){
 fs.mkdirSync(require('node:path').dirname('dist/'+f),{recursive:true});
 fs.copyFileSync(f,'dist/'+f);
}
