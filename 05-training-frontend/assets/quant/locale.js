'use strict';
(() => {
  const storageKey = 'portfolio-discovery-is-english';
  const pageLanguage = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const get = () => { try { return localStorage.getItem(storageKey); } catch { return null; } };
  const set = (language) => { try { localStorage.setItem(storageKey, String(language === 'en')); } catch {} };
  const url = (language) => {
    const target = new URL(language === 'en' ? 'index-en.html' : 'index.html', window.location.href);
    target.search = window.location.search;
    target.hash = window.location.hash;
    return target;
  };
  document.querySelectorAll('[data-report-language]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const language = link.dataset.reportLanguage;
      set(language);
      event.preventDefault();
      if (language !== pageLanguage) window.location.assign(url(language));
    });
  });
  const alignPage = () => {
    const stored = get();
    // With no usable preference, the requested URL identifies the language.
    if (stored !== 'true' && stored !== 'false') return;
    const language = stored === 'true' ? 'en' : 'ru';
    if (language !== pageLanguage) window.location.replace(url(language));
  };
  alignPage();
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) alignPage();
  });
})();
