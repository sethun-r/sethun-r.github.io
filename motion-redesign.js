(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const toggle = $('.gs-motion-motion-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'sethun-r:motion';
  const doc = document.documentElement;
  const progress = $('.gs-motion-progress i');
  const links = Array.from(document.querySelectorAll('.gs-motion-nav-links a'));
  const sections = links.map(a => $(a.hash));
  let enabled = !preference.matches;
  try { enabled = enabled && localStorage.getItem(storageKey) !== 'off'; } catch {}
  function setMotion(value) {
    enabled = value;
    doc.classList.toggle('still', !enabled);
    doc.classList.toggle('allow', enabled);
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Turn motion off' : 'Turn motion on';
    if (!enabled) document.querySelectorAll('.waiting').forEach(item => item.classList.remove('waiting'));
  }
  setMotion(enabled);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    setMotion(!enabled);
    try { localStorage.setItem(storageKey, enabled ? 'on' : 'off'); } catch {}
  });
  preference.addEventListener?.('change', e => { if (e.matches) setMotion(false); });
  if (enabled && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('waiting');
          observer.unobserve(entry.target);
        }
      }
    }, {rootMargin:'40px'});
    document.querySelectorAll('.gs-motion-project').forEach(item => {
      if (item.getBoundingClientRect().top > innerHeight) item.classList.add('waiting');
      observer.observe(item);
    });
  }
  let scheduled = false;
  function update() {
    scheduled = false;
    const maximum = Math.max(1,doc.scrollHeight - innerHeight);
    progress.style.width = Math.min(100,Math.max(0,scrollY/maximum*100)) + '%';
    let index = -1;
    sections.forEach((node,i) => {
      if (node.getBoundingClientRect().top < innerHeight*.38) index = i;
    });
    if (scrollY + 2 >= maximum) index = sections.length - 1;
    links.forEach((link,i) => {
      if (index === i) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(update);
    scheduled = true;
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  update();
  $('#year').textContent = new Date().getFullYear();

  // Load public GitHub counts only when the visitor approaches About.
  // A saved snapshot remains visible offline and when GitHub is rate limited.
  async function refreshStats() {
    if (location.protocol === 'file:' || !navigator.onLine) return;
    const aborter = new AbortController();
    const timeout = setTimeout(() => aborter.abort(), 6500);
    async function read(path) {
      const response = await fetch('https://api.github.com/users/sethun-r' + path, {
        credentials:'omit', referrerPolicy:'no-referrer', signal:aborter.signal
      });
      if (!response.ok) throw new Error('GitHub unavailable');
      return response.json();
    }
    try {
      const [profile,repositories] = await Promise.all([read(''), read('/repos?type=owner&per_page=100')]);
      if (!Array.isArray(repositories) || repositories.length !== profile.public_repos ||
          !Number.isInteger(profile.followers) || !repositories.every(r => Number.isInteger(r.stargazers_count))) return;
      $('#repos').textContent = profile.public_repos.toLocaleString();
      $('#stars').textContent = repositories.reduce((n, repo) => n+repo.stargazers_count, 0).toLocaleString();
      $('#followers').textContent = profile.followers.toLocaleString();
      $('#stats-note').textContent = 'Updated from GitHub';
    } catch { /* Keep the saved profile counts. */ }
    finally { clearTimeout(timeout); }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        refreshStats();
      }
    }, { rootMargin:'360px' });
    observer.observe($('#gs-motion-about'));
  } else refreshStats();
})();
