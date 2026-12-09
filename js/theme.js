window.Theme = (() => {
  const ORDER = ['light', 'dusk', 'dark', 'auto'];
  const NAME = { light: 'Day', dusk: 'Dusk', dark: 'Night', auto: 'Auto' };
  const META = { light: '#f5f2ea', dusk: '#2a2438', dark: '#151b24' };
  const ICON = {
    light: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>',
    dusk: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 18a7 7 0 0 1 14 0M2 18h20M12 6v3M5.6 9.6l1.7 1.7M18.4 9.6l-1.7 1.7"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg>'
  };
  const pref = () => {
    let v = DP.store.get('theme');
    if (!v) {
      try { v = localStorage.getItem('portfolio-theme'); } catch {}
    }
    return ORDER.includes(v) ? v : 'light';
  };
  const resolved = () => {
    const p = pref();
    if (p !== 'auto') return p;
    const h = new Date().getHours();
    return h >= 6 && h < 17 ? 'light' : h < 20 ? 'dusk' : 'dark';
  };
  const apply = (fade = false) => {
    const root = document.documentElement;
    if (fade) {
      root.classList.add('theme-fading');
      setTimeout(() => root.classList.remove('theme-fading'), 700);
    }
    root.dataset.theme = resolved();
    root.dataset.themePref = pref();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[resolved()]);
    document.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { pref: pref(), theme: resolved() } }));
  };
  const buttonHTML = () => {
    const p = pref();
    const n = ORDER[(ORDER.indexOf(p) + 1) % ORDER.length];
    return `<button class="icon-button theme-button" type="button" aria-label="Theme: ${NAME[p]}. Switch to ${NAME[n]}" title="Theme: ${NAME[p]}">${ICON[p]}</button>`;
  };
  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(pref()) + 1) % ORDER.length];
    DP.store.set('theme', next);
    apply(true);
    document.querySelectorAll('.theme-button').forEach(b => { b.outerHTML = buttonHTML(); });
    DP.live(`Theme: ${NAME[next]}`);
  };
  document.addEventListener('click', e => { if (e.target.closest?.('.theme-button')) cycle(); });
  setInterval(() => { if (pref() === 'auto') apply(true); }, 600000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && pref() === 'auto') apply(); });
  apply();
  return { pref, resolved, apply, cycle, buttonHTML, NAME };
})();
