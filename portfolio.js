(() => {
  'use strict';

  function showSection(section) {
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView();
  }

  // Accept existing bookmarks and shared section links, then clean the address.
  function openBookmark() {
    const url = new URL(location.href);
    const bookmark = url.hash.match(/^#(?:[a-z]{2}-motion-)?(work|about|contact|hero|home)$/i);
    const name = bookmark ? bookmark[1].toLowerCase() : url.searchParams.get('section');
    if (!name) return;
    const section = document.getElementById(name === 'hero' ? 'home' : name);
    if (!section?.classList.contains('section')) return;
    url.hash = '';
    url.searchParams.delete('section');
    history.replaceState({ section: section.id }, '', url);
    showSection(section);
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
  openBookmark();
  window.addEventListener('hashchange', openBookmark);

  // Native anchors work without scripts. Keep copied links and new tabs usable too.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    link.href = section.id === 'home' ? './' : '?section=' + section.id;
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (history.state?.section !== section.id || location.hash) {
        history.pushState({ section: section.id }, '', location.pathname + location.search);
      }
      showSection(section);
    });
  });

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
