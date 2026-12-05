/* ==========================================================================
   Enhancement layer — loaded after app.js. Purely additive: it never edits
   app.js state, only decorates the DOM that app.js renders into #app.
   Edit the CONFIG block below to change copy/links.
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    statusText: 'Open to internships & collaborations',
    timeZone: 'Asia/Kolkata',
    placeLabel: 'Vadodara',
    marquee: ['Python', 'Java', 'React', 'JavaScript', 'AWS', 'Linux', 'SQL', 'Machine Learning', 'Geospatial Intelligence', 'Full-stack', 'Figma', 'Product Thinking'],
    links: {
      github: 'https://github.com/Dishti-ec',
      linkedin: 'https://www.linkedin.com/in/dishti-patel',
      email: 'mailto:dishti.271@gmail.com',
      resume: './assets/DISHTI%20PATEL%20-%20CV.pdf'
    }
  };

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const app = document.getElementById('app');
  if (!app) return;

  /* ---------- One-time global chrome (lives outside #app so re-renders keep it) ---------- */
  const progress = Object.assign(document.createElement('div'), { className: 'scroll-progress', 'aria-hidden': 'true' });
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  let glow = null;
  if (finePointer && !reduceMotion) {
    glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      document.documentElement.toggleAttribute('data-scrolled', scrollY > 12);
      document.documentElement.toggleAttribute('data-scrolled-far', scrollY > 240);
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  if (glow) {
    addEventListener('pointermove', e => {
      glow.style.setProperty('--cx', e.clientX + 'px');
      glow.style.setProperty('--cy', e.clientY + 'px');
      glow.classList.add('is-on');
    }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
  }

  /* ---------- Per-render decorations ---------- */
  let clockTimer = null;
  const cleanups = [];

  function runCleanups() {
    clearInterval(clockTimer);
    while (cleanups.length) { try { cleanups.pop()(); } catch (_) { /* noop */ } }
  }

  function formatTime() {
    try {
      return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: CONFIG.timeZone }).format(new Date());
    } catch (_) { return ''; }
  }

  function addStatusChip() {
    const eyebrow = app.querySelector('.hero .hero-copy .eyebrow');
    if (!eyebrow || app.querySelector('.status-chip')) return;
    const chip = document.createElement('p');
    chip.className = 'status-chip';
    chip.innerHTML = `<span class="pulse" aria-hidden="true"></span><span>${CONFIG.placeLabel} · <time></time> IST</span><span class="sep" aria-hidden="true">/</span><span>${CONFIG.statusText}</span>`;
    eyebrow.insertAdjacentElement('afterend', chip);
    const time = chip.querySelector('time');
    const tick = () => { time.textContent = formatTime(); };
    tick();
    clockTimer = setInterval(tick, 30000);
  }

  function addMarquee() {
    const hero = app.querySelector('.hero');
    if (!hero || app.querySelector('.skills-marquee')) return;
    const list = aria => `<ul${aria ? ' aria-hidden="true"' : ''}>${CONFIG.marquee.map(t => `<li>${t}</li>`).join('')}</ul>`;
    const sec = document.createElement('section');
    sec.className = 'skills-marquee';
    sec.setAttribute('aria-label', 'Skills and tools');
    sec.innerHTML = `<div class="marquee-track">${list(false)}${list(true)}</div>`;
    hero.insertAdjacentElement('afterend', sec);
  }

  function countUp() {
    const el = app.querySelector('.academic-snapshot-gpa strong');
    if (!el || reduceMotion || el.dataset.counted) return;
    const target = parseFloat(el.textContent);
    if (!isFinite(target)) return;
    el.dataset.counted = '1';
    const decimals = (el.textContent.split('.')[1] || '').length;
    el.textContent = (0).toFixed(decimals);
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      const start = performance.now(), dur = 1400;
      const step = now => {
        const t = Math.min(1, (now - start) / dur);
        el.textContent = (target * (1 - Math.pow(1 - t, 3))).toFixed(decimals);
        if (t < 1) requestAnimationFrame(step); else el.textContent = target.toFixed(decimals);
      };
      requestAnimationFrame(step);
    }, { threshold: .6 });
    io.observe(el);
    cleanups.push(() => io.disconnect());
  }

  function bindTilt() {
    if (!finePointer || reduceMotion) return;
    app.querySelectorAll('.role-card, .path-card, .preview-card').forEach(card => {
      card.classList.add('tilt');
      const move = e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.classList.add('is-tilting');
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
      };
      const leave = () => { card.classList.remove('is-tilting'); card.style.transform = ''; };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', leave);
    });
  }

  function bindMagnetic() {
    if (!finePointer || reduceMotion) return;
    app.querySelectorAll('.hero .button, .header-resume-button, .form-submit, .project-desktop-enter').forEach(btn => {
      btn.classList.add('magnetic');
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px');
        btn.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .32).toFixed(1) + 'px');
      });
      btn.addEventListener('pointerleave', () => { btn.style.removeProperty('--mx'); btn.style.removeProperty('--my'); });
    });
  }

  function addPaletteTrigger() {
    const actions = app.querySelector('.header-actions');
    if (!actions || actions.querySelector('.cmdk-trigger')) return;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmdk-trigger';
    btn.setAttribute('aria-label', 'Open quick navigation');
    btn.innerHTML = `Jump to <kbd>${mac ? '⌘' : 'Ctrl'} K</kbd>`;
    btn.addEventListener('click', openPalette);
    actions.insertBefore(btn, actions.firstChild);
  }

  function decorate() {
    runCleanups();
    // retrigger the soft page-enter fade
    app.classList.remove('app-enter');
    void app.offsetWidth;
    app.classList.add('app-enter');
    addStatusChip();
    addMarquee();
    countUp();
    bindTilt();
    bindMagnetic();
    addPaletteTrigger();
    onScroll();
  }

  /* ---------- Command palette ---------- */
  let overlay, input, listEl, items = [], visible = [], active = 0, lastFocus = null;

  function goAnchor(id) {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    const onArchive = !location.hash || location.hash === '#/' || location.hash === '#';
    if (onArchive && document.getElementById(id)) return scroll();
    location.hash = '#/';
    let tries = 0;
    const wait = () => { if (document.getElementById(id) || ++tries > 20) scroll(); else requestAnimationFrame(wait); };
    requestAnimationFrame(wait);
  }

  function buildItems() {
    const nav = (label, hash, group, hint) => ({ label, group, hint, run: () => { location.hash = hash; } });
    const out = [
      nav('Archive — home', '#/', 'Worlds', 'Profile & overview'),
      nav('Workshop — all projects', '#/workshop', 'Worlds', 'Case studies'),
      nav('Observatory — notes', '#/observatory', 'Worlds', 'Thoughts & moments'),
      { label: 'Selected work', group: 'Jump to', hint: 'Home › Projects', run: () => goAnchor('projects') },
      nav('Field notes', '#/field-notes', 'Jump to', 'Hackathons & events'),
      nav('Contact', '#/contact', 'Jump to', 'Say hello')
    ];
    try {
      if (typeof projects !== 'undefined' && Array.isArray(projects)) {
        projects.forEach(p => out.push(nav(p.name, `#/workshop/${p.slug}`, 'Projects', p.domain || 'Case study')));
      }
    } catch (_) { /* projects not available — skip */ }
    out.push(
      { label: 'Open résumé', group: 'Links', hint: 'PDF ↗', run: () => window.open(CONFIG.links.resume, '_blank', 'noopener') },
      { label: 'GitHub', group: 'Links', hint: '↗', run: () => window.open(CONFIG.links.github, '_blank', 'noopener') },
      { label: 'LinkedIn', group: 'Links', hint: '↗', run: () => window.open(CONFIG.links.linkedin, '_blank', 'noopener') },
      { label: 'Email Dishti', group: 'Links', hint: 'mail', run: () => { location.href = CONFIG.links.email; } },
      { label: 'Toggle light / dark theme', group: 'Actions', hint: 'Theme', run: () => document.querySelector('.theme-button')?.click() }
    );
    return out;
  }

  function ensurePalette() {
    if (overlay) return;
    items = buildItems();
    overlay = document.createElement('div');
    overlay.className = 'cmdk-overlay';
    overlay.innerHTML = `
      <div class="cmdk" role="dialog" aria-modal="true" aria-label="Quick navigation">
        <div class="cmdk-input-row"><span aria-hidden="true">✳</span>
          <input class="cmdk-input" type="text" placeholder="Where to? Try “cloud”, “notes”, “resume”…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdk-list">
        </div>
        <ul class="cmdk-list" id="cmdk-list" role="listbox"></ul>
        <div class="cmdk-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
      </div>`;
    document.body.appendChild(overlay);
    input = overlay.querySelector('.cmdk-input');
    listEl = overlay.querySelector('.cmdk-list');
    overlay.addEventListener('mousedown', e => { if (e.target === overlay) closePalette(); });
    input.addEventListener('input', () => { active = 0; renderList(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
      else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
    });
    listEl.addEventListener('click', e => {
      const li = e.target.closest('[data-i]');
      if (li) choose(Number(li.dataset.i));
    });
  }

  function renderList() {
    const q = input.value.trim().toLowerCase();
    visible = items.filter(it => !q || `${it.label} ${it.group} ${it.hint}`.toLowerCase().includes(q));
    if (!visible.length) { listEl.innerHTML = '<li class="cmdk-empty">Nothing here yet — try another word.</li>'; return; }
    let html = '', lastGroup = '';
    visible.forEach((it, i) => {
      if (it.group !== lastGroup) { html += `<li class="cmdk-group" role="presentation">${it.group}</li>`; lastGroup = it.group; }
      html += `<li class="cmdk-item" role="option" id="cmdk-opt-${i}" data-i="${i}" aria-selected="${i === active}"><span>${it.label}</span><small>${it.hint || ''}</small></li>`;
    });
    listEl.innerHTML = html;
    input.setAttribute('aria-activedescendant', `cmdk-opt-${active}`);
  }

  function move(d) {
    if (!visible.length) return;
    active = (active + d + visible.length) % visible.length;
    renderList();
    listEl.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  function choose(i) {
    const it = visible[i];
    if (!it) return;
    closePalette(true);
    it.run();
  }

  function openPalette() {
    ensurePalette();
    items = buildItems(); // refresh in case projects changed
    lastFocus = document.activeElement;
    input.value = ''; active = 0;
    overlay.classList.add('is-open');
    renderList();
    input.focus();
  }

  function closePalette(skipRestore) {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    if (!skipRestore && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      overlay?.classList.contains('is-open') ? closePalette() : openPalette();
    } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      openPalette();
    }
  });

  /* ---------- Re-decorate whenever app.js re-renders ---------- */
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; decorate(); });
  }).observe(app, { childList: true });

  decorate();
})();
