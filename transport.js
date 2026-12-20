/* Pause both the moving camera and the admission typography on one timeline. */
window.OpeningClock = (() => {
  let frozen = null, delay = 0;
  const listeners=new Set();
  function changed(){for(const f of listeners)f();}
  function elapsed(ms) { return frozen === null ? ms - delay : frozen; }
  function mount(overlay, finish) {
    frozen = null;
    delay = 0;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'admission-toggle';
    const actions = overlay.querySelector('.admission__actions');
    actions.prepend(button);
    let timer, remaining = 4080, since = performance.now();
    function icon() {
      button.dataset.playing = String(frozen === null);
      button.title = frozen === null ? 'Pause opening' : 'Resume opening';
      button.setAttribute('aria-label', button.title);
    }
    button.onclick = () => {
      const now = performance.now();
      const animations = overlay.getAnimations({subtree:true});
      if (frozen === null) {
        remaining -= now - since;
        frozen = elapsed(now);
        clearTimeout(timer);
        for (const a of animations) if(a.playState==='running') a.pause();
      } else {
        delay = now - frozen;
        frozen = null;
        since = now;
        for (const a of animations) if(a.playState==='paused') a.play();
        timer = setTimeout(finish, Math.max(0,remaining));
      }
      icon();changed();
    };
    icon();
    timer = setTimeout(finish,remaining);
    return {button, dispose(){ clearTimeout(timer); frozen=null; delay=0;changed(); }};
  }
  return {elapsed,mount,isPaused:()=>frozen!==null,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
})();
