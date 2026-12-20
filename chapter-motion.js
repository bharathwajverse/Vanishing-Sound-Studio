/* Optional, presentation-only chapter states. No scroll interception or audio. */
(() => {
  'use strict';
  const track = document.querySelector('[data-chapter-track]');
  const hero = track?.querySelector('[data-chapter-hero]');
  const chapters = track ? [...track.querySelectorAll('[data-chapter]')] : [];
  if (!hero || chapters.length === 0) return;
  const meter = document.querySelector('[data-chapter-progress]');
  const links = [...document.querySelectorAll('[data-chapter-nav] a[href^="#"]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealSelector = '[data-chapter-reveal]';
  const interactive = 'a[href],button,input,select,textarea,summary,[contenteditable]:not([contenteditable="false"]),[tabindex]';
  const reveals = chapters.flatMap(section => [...section.querySelectorAll(revealSelector)])
    .filter(el => !el.matches(interactive) && !el.querySelector(interactive));
  const root = track;
  const clamp = value => Math.min(1, Math.max(0, value));
  let previousY = window.scrollY, chapterNow, startedNow, frame = 0, io;

  function setupReveal() {
    io?.disconnect();
    io = null;
    for (const el of reveals) el.classList.remove('is-pending', 'is-in-view');
    if (reduce.matches || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (isIntersecting) {
          target.classList.add('is-in-view');
          target.classList.remove('is-pending');
        } else if (boundingClientRect.bottom <= 0 || boundingClientRect.top >= window.innerHeight) {
          // Reset only once fully off screen, so reverse entry never flashes in view.
          target.classList.add('is-pending');
          target.classList.remove('is-in-view');
        }
      }
    }, { threshold: 0.02, rootMargin: '6% 0px 6% 0px' });
    for (const el of reveals) io.observe(el);
  }

  function update() {
    frame = 0;
    const y = window.scrollY, vh = window.innerHeight;
    const start = hero.getBoundingClientRect().bottom;
    const end = chapters.at(-1).getBoundingClientRect().bottom - vh;
    const started = start <= 0;
    let active = '';
    if (Math.abs(y - previousY) > 0.5) {
      root.dataset.chapterDirection = y < previousY ? 'up' : 'down';
      previousY = y;
    }
    if (started) {
      active = chapters[0].dataset.chapter;
      for (const section of chapters) {
        if (section.getBoundingClientRect().top <= vh * 0.43) active = section.dataset.chapter;
      }
    }
    if (active !== chapterNow) {
      root.dataset.activeChapter = active;
      for (const link of links) {
        if (active && link.getAttribute('href') === '#' + active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
      chapterNow = active;
    }
    if (started !== startedNow) {
      root.toggleAttribute('data-chapter-started', started);
      meter?.toggleAttribute('data-chapter-started', started);
      startedNow = started;
    }
    if (meter) meter.style.setProperty('--chapter-progress', started ? clamp(-start / Math.max(1, end - start)).toFixed(4) : '0');
  }

  function requestUpdate() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }
  root.classList.add('chapter-motion-ready');
  setupReveal();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('pageshow', requestUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(requestUpdate).observe(track);
  if (reduce.addEventListener) reduce.addEventListener('change', setupReveal);
  else reduce.addListener?.(setupReveal);
  requestUpdate();
})();
