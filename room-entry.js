/* Start the camera journey when its canvas enters view, never start the audio. */
(() => {
  const room=document.querySelector('#visual');
  const replay=document.querySelector('#replay-entry');
  const play=document.querySelector('#play');
  if(!room||!replay||!play||!('IntersectionObserver' in window))return;
  let used=false;
  const release=()=>{used=true;observer.disconnect();};
  const observer=new IntersectionObserver(entries=>{
    if(used||!entries.some(entry=>entry.intersectionRatio>=.25))return;
    release();
    if(replay.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    if(room.dataset.shot!=='intro'&&room.dataset.listeningMode!=='mono')replay.click();
  },{threshold:.25});
  for(const id of ['replay-entry','skip-entry','play','stereo','mono','preset']){
    document.getElementById(id)?.addEventListener('click',release,{once:true});
  }
  observer.observe(room);
})();
