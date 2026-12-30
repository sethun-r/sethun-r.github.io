// Keep the runtime identity in sync with the profile embedded in index.html.
// The document also contains the same title and metadata for link preview bots.
(() => {
  'use strict';
  const profile = window.gitskinsProfile;
  if (!profile?.name) return;
  const role = profile.gitskins?.content?.role;
  document.title = role ? `${profile.name} | ${role}` : profile.name;
  const set = (selector, value) => {
    if (value) document.querySelectorAll(selector).forEach(tag => { tag.content = value; });
  };
  set('meta[name="author"], meta[property="og:site_name"]', profile.name);
  set('meta[property="og:title"], meta[name="twitter:title"]', document.title);
  set('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', profile.bio);
})();
