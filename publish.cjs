const fs=require('node:fs');
fs.mkdirSync('dist',{recursive:true});
for(const f of ["tracks/01-perfect.mp3","tracks/02-night-changes.mp3","tracks/03-starboy.mp3","tracks/04-heat-waves.mp3","tracks/05-believer.mp3","tracks/06-shape-of-you.mp3","index.html","studio.js","math-pair.js","core.js","press.bundle.js","transport.js","bench.css","admission.css","release.css","theme.css","editorial.css","scene-motion.css","entry-refinement.css","cinematic-webgl.css","cinematic-worker.js","hero-plate.css","experience-interaction.css","experience-polish.css","proof-bridge.css","real-model.bundle.js","real-model.css","assets/approved-background-study.jpg","assets/cloth-albedo.jpg","assets/cloth-normal.jpg","assets/flax-woven.jpg","assets/wood-albedo.jpg","assets/wood-normal.jpg","assets/wood-roughness.jpg","assets/approved-studio-hero.png","assets/fonts/barlow-condensed-bold.ttf","assets/fonts/space-grotesk-regular.ttf","assets/fonts/space-grotesk-bold.ttf","assets/fonts/OFL-Barlow.txt","assets/fonts/OFL-Space-Grotesk.txt","THIRD_PARTY_THREE_LICENSE.txt"]){
 fs.mkdirSync(require('node:path').dirname('dist/'+f),{recursive:true});
 fs.copyFileSync(f,'dist/'+f);
}
