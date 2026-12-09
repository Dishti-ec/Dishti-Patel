window.DP = (() => {
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k, d = null) { try { const v = localStorage.getItem('dp:' + k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('dp:' + k, v); } catch {} },
    getJSON(k, d) { try { return JSON.parse(this.get(k, null)) ?? d; } catch { return d; } },
    setJSON(k, v) { this.set(k, JSON.stringify(v)); }
  };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let liveEl;
  const live = msg => {
    if (!liveEl) {
      liveEl = document.createElement('div');
      liveEl.className = 'sr-only';
      liveEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(liveEl);
    }
    liveEl.textContent = '';
    requestAnimationFrame(() => { liveEl.textContent = msg; });
  };
  const onRender = fn => {
    const run = e => fn(e?.detail?.route ?? null);
    document.addEventListener('portfolio:rendered', run);
    run();
  };
  const toast = (msg, ms = 2600) => {
    const t = document.createElement('div');
    t.className = 'dp-toast';
    t.textContent = msg;
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('is-in'));
    setTimeout(() => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 400); }, ms);
  };
  return { reduceMotion, finePointer, store, clamp, lerp, rand, seeded, live, onRender, toast };
})();
