(() => {
  'use strict';

  // Preserve bookmarks that used a prefixed section name, without adding a history entry.
  function normalizeBookmark() {
    const match = location.hash.match(/^#[a-z]{2}-motion-(work|about|contact|hero)$/i);
    if (!match) return;
    const section = match[1].toLowerCase();
    const id = section === 'hero' ? 'home' : section;
    const destination = document.getElementById(id);
    if (!destination) return;
    history.replaceState(history.state, '', '#' + id);
    destination.scrollIntoView();
  }

  const toggle = document.querySelector('.motion-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preference = 'portfolio-motion-enabled';
  const effects = document.querySelector('.filters');
  const projects = document.querySelectorAll('.project');
  const progress = document.querySelector('.progress i');
  const links = [...document.querySelectorAll('.nav-links a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const avatar = document.querySelector('.ambient img');

  document.getElementById('year').textContent = new Date().getFullYear();
  const localAvatar = () => { avatar.src = './static/avatar.jpg'; };
  if (avatar.complete && !avatar.naturalWidth) localAvatar();
  else avatar.addEventListener('error', localAvatar, { once: true });

  toggle.hidden = false;
  normalizeBookmark();
  window.addEventListener('hashchange', normalizeBookmark);

  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'false'; } catch {}
  function setMotion(on) {
    enabled = on;
    document.body.classList.toggle('no-motion', !on);
    toggle.setAttribute('aria-pressed', String(on));
    if (on) effects.unpauseAnimations?.();
    else {
      effects.pauseAnimations?.();
      projects.forEach(card => card.classList.remove('awaiting-reveal'));
    }
  }
  setMotion(enabled && !reduced.matches);
  toggle.addEventListener('click', () => {
    setMotion(!enabled);
    try { localStorage.setItem(preference, String(enabled)); } catch {}
  });
  reduced.addEventListener?.('change', event => {
    if (event.matches) setMotion(false);
  });

  if (enabled && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('awaiting-reveal');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.18 });
    projects.forEach(card => {
      if (card.getBoundingClientRect().top >= innerHeight) {
        card.classList.add('awaiting-reveal');
        observer.observe(card);
      }
    });
  }

  function updatePosition() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.width = Math.min(100, Math.max(0, scrollY / max * 100)) + '%';
    let current = -1;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= innerHeight * 0.38) current = index;
    });
    if (scrollY >= max - 1) current = links.length - 1;
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updatePosition, { passive: true });
  window.addEventListener('resize', updatePosition);
  window.addEventListener('pageshow', updatePosition);
  updatePosition();
})();
