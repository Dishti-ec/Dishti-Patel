window.Observatory = (() => {
  let cleanups = [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const fmtDate = d => new Date(d+'T12:00:00').toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
  const cover = p => p.cover
    ? `<img src="${esc(p.cover.src)}" width="${esc(p.cover.width)}" height="${esc(p.cover.height)}" alt="${esc(p.cover.alt)}" loading="lazy">`
    : OBSERVATORY.coverArt(p.slug,p.motif);

  function home() {
    const posts = OBSERVATORY.published();
    const latest = [...posts].sort((a,b)=>b.date.localeCompare(a.date))[0];
    const featured = posts.find(p=>p.featured) || posts.find(p=>!OBSERVATORY.isStub(p)) || latest;
    let read=[]; try { read=JSON.parse(DP.store.get('read','[]'))||[] } catch {}
    const categoryTools = ['Everything',...OBSERVATORY.categories.map(c=>c.label)];
    const cards = posts.map(p => `<a class="obs-card" href="#/observatory/${esc(p.slug)}" data-category="${esc(p.category)}" data-title="${esc(p.title)}" data-excerpt="${esc(p.excerpt)}" data-tags="${esc(p.tags.join(' '))}" data-date="${esc(p.date)}" data-readtime="${OBSERVATORY.readingTime(p)}" data-cursor="read">
      <div class="obs-card-cover">${cover(p)}</div><div class="obs-card-meta"><span>${esc(OBSERVATORY.categories.find(c=>c.id===p.category)?.glyph||'✧')} ${esc(p.category)}</span>${OBSERVATORY.isStub(p)?'<span class="obs-stub-pill">stub</span>':''}</div>
      <h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="obs-card-foot">${fmtDate(p.date)} · ${OBSERVATORY.readingTime(p)} min</span></a>`).join('');
    return `${header('observatory')}<main id="main" class="obs">
      <canvas class="sky-canvas" aria-hidden="true"></canvas>
      <section class="obs-hero"><p class="eyebrow">DISHTI PATEL · THOUGHT ARCHIVE</p><h1>Thoughts, moments,<br> and quiet experiments.</h1><p class="obs-lede">Notes on building, becoming, and the things worth noticing along the way.</p><p class="obs-stat">${posts.length} NOTES · ${OBSERVATORY.categories.length} CONSTELLATIONS · ${read.length} STARS LIT</p><div class="obs-actions"><a class="button" href="#/observatory/${esc(latest?.slug||'')}">Read the latest</a><button type="button" class="button secondary" data-surprise>Surprise me</button></div></section>
      ${featured?`<section class="obs-featured"><div class="obs-featured-cover">${cover(featured)}</div><div><p class="eyebrow">FEATURED NOTE</p><h2>${esc(featured.title)}</h2><p>${esc(featured.excerpt)}</p><p class="obs-card-foot">${fmtDate(featured.date)} · ${esc(featured.category)} · ${OBSERVATORY.readingTime(featured)} min read</p><a class="obs-read-link" href="#/observatory/${esc(featured.slug)}" data-cursor="read">Read the note →</a></div></section>`:''}
      ${constellation(posts,read)}
      <section class="obs-notes"><header><p class="eyebrow">THE NOTE SHELF</p><h2>All stars</h2></header><div class="obs-toolbar"><nav class="obs-filters" aria-label="Filter notes">${categoryTools.map((label,i)=>{const id=i?'': 'Everything';const cat=i?OBSERVATORY.categories[i-1].id:null;const count=i?posts.filter(p=>p.category===cat).length:posts.length;return `<button type="button" data-obscat="${esc(i?cat:'Everything')}" aria-pressed="${i===0}">${esc(label)} <span>${count}</span></button>`}).join('')}</nav><input type="search" class="obs-search" placeholder="Search notes" aria-label="Search notes"><label>Sort <select class="obs-sort"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="shortest">Shortest read</option></select></label></div><ol class="obs-grid">${cards}</ol><div class="obs-empty" hidden><p>No stars match that filter</p><button type="button" class="button secondary" data-reset-filter>Reset filters</button></div></section>
      ${shelves()}
      <section class="obs-end"><h2>Wander on</h2><nav><a href="#/">Archive →</a><a href="#/workshop/home">Workshop →</a><a href="#/contact">Contact →</a></nav></section>
    </main>${footer('observatory')}`;
  }

  function constellation(posts,read) {
    const anchors={moments:[170,150],milestones:[500,90],reflections:[820,170],journeys:[260,390],thoughts:[700,400]};
    let nodes=[];
    OBSERVATORY.categories.forEach((cat,ci)=>{
      posts.filter(p=>p.category===cat.id).forEach((p,i)=>{
        const a=anchors[cat.id]; const r=38+22*i; const ang=i*2.399;
        nodes.push({p,x:a[0]+Math.cos(ang)*r,y:a[1]+Math.sin(ang)*r});
      });
    });
    for(let pass=0;pass<20;pass++) for(let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
      if(d<46){const push=(46-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;}
    }
    const lines=OBSERVATORY.categories.map(cat=>{
      const ns=nodes.filter(n=>n.p.category===cat.id).sort((a,b)=>a.p.date.localeCompare(b.p.date));
      return ns.map((n,i)=>i?`<line class="obs-map-line" data-cluster="${cat.id}" x1="${ns[i-1].x}" y1="${ns[i-1].y}" x2="${n.x}" y2="${n.y}"/>`:'').join('');
    }).join('');
    const stars=nodes.map(n=>{
      const isRead=read.includes(n.p.slug), stub=OBSERVATORY.isStub(n.p), r=3+OBSERVATORY.readingTime(n.p);
      return `<a href="#/observatory/${esc(n.p.slug)}" class="obs-map-star${isRead?' is-read':''}${stub?' is-stub':''}" data-map-title="${esc(n.p.title)}" data-map-date="${fmtDate(n.p.date)}" data-map-read="${OBSERVATORY.readingTime(n.p)}" aria-label="${esc(n.p.title)}, ${esc(n.p.category)}, ${isRead?'read':'not read yet'}"><circle cx="${n.x}" cy="${n.y}" r="${Math.min(r,8)}"/><title>${esc(n.p.title)}</title></a>`;
    }).join('');
    const labels=OBSERVATORY.categories.map(c=>`<text class="obs-map-label" x="${anchors[c.id][0]}" y="${anchors[c.id][1]-58}">${esc(c.label.toUpperCase())}</text>`).join('');
    return `<section class="obs-map"><header><p class="eyebrow">CONSTELLATION MAP</p><span>${read.length} of ${posts.length} stars lit</span></header><div class="obs-map-scroll"><span class="obs-map-hint">swipe the sky →</span><svg viewBox="0 0 1000 520" role="group" aria-label="Constellation map of notes">${lines}${labels}${stars}</svg></div><div class="obs-map-legend"><span>● read</span><span>○ unread</span><span>◌ still being written</span></div></section>`;
  }

  function shelves() {
    const s=OBSERVATORY.shelves;
    if(!s.books.length&&!s.songs.length&&!s.margins.length&&!s.questions.length&&!s.journeys.length) return '';
    let html='<section class="obs-shelves">';
    if(s.margins.length) html+=`<div class="obs-margins"><h2>Margins</h2>${s.margins.map(m=>`<p>${esc(m.text)} <small>${esc(m.date)}</small></p>`).join('')}</div>`;
    if(s.questions.length) html+=`<div class="obs-questions"><h2>Questions I'm sitting with</h2><ol>${s.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol></div>`;
    html+='</section>'; return html;
  }

  function blockHtml(p) {
    return p.body.map(b=>{
      if(b.type==='h2') return `<h2><span aria-hidden="true">✦</span>${esc(b.text)}</h2>`;
      if(b.type==='h3') return `<h3>${esc(b.text)}</h3>`;
      if(b.type==='quote') return `<blockquote>${OBSERVATORY.inlineMd(b.text)}${b.cite?`<cite>${esc(b.cite)}</cite>`:''}</blockquote>`;
      if(b.type==='aside') return `<aside class="obs-aside"><strong>${esc(b.title)}</strong><p>${OBSERVATORY.inlineMd(b.text)}</p></aside>`;
      if(b.type==='list') return `<${b.ordered?'ol':'ul'}>${b.items.map(i=>`<li>${OBSERVATORY.inlineMd(i)}</li>`).join('')}</${b.ordered?'ol':'ul'}>`;
      if(b.type==='divider') return '<hr>';
      if(b.type==='image') return `<figure><img src="${esc(b.src)}" alt="${esc(b.alt)}" width="${esc(b.width||800)}" height="${esc(b.height||500)}" loading="lazy">${b.caption?`<figcaption>${esc(b.caption)}</figcaption>`:''}</figure>`;
      if(b.type==='book') return `<div class="obs-book-block"><strong>${esc(b.title)}</strong><span>${esc(b.author)}</span>${b.note?`<p>${esc(b.note)}</p>`:''}</div>`;
      if(b.type==='song') return `<div class="obs-song-block"><strong>${esc(b.title)}</strong><span>${esc(b.artist)}</span>${b.note?`<p>${esc(b.note)}</p>`:''}</div>`;
      return `<p>${OBSERVATORY.inlineMd(b.text)}</p>`;
    }).join('');
  }

  function note(slug) {
    const p=OBSERVATORY.bySlug(slug);
    if(!p) return `${header('observatory')}<main id="main" class="obs obs-empty-state"><h1>That star isn't on the map yet</h1><p>It may appear here in a future revision.</p><a class="button" href="#/observatory">Back to the sky</a></main>${footer('observatory')}`;
    const nb=OBSERVATORY.neighbours(slug), related=OBSERVATORY.related(p);
    return `${header('observatory')}<main id="main" class="obs obs-note"><aside class="obs-progress-rail" aria-label="Reading progress"><svg viewBox="0 0 64 220" aria-hidden="true"><path class="obs-progress-path" d="M32 12 C18 62 46 112 32 208"/></svg></aside><article><header class="obs-note-header"><a class="eyebrow" href="#/observatory">${esc(p.category)}</a><h1>${esc(p.title)}</h1><p class="obs-note-excerpt">${esc(p.excerpt)}</p><p class="obs-card-foot">${fmtDate(p.date)} · ${OBSERVATORY.readingTime(p)} min read</p></header><div class="obs-note-cover">${cover(p)}</div>${OBSERVATORY.isStub(p)?'<p class="obs-stub-banner">The full note is still being written.</p>':''}<div class="obs-note-body">${blockHtml(p)}</div><footer class="obs-note-end"><p>End of note</p><button type="button" class="button secondary" data-copy-link>Copy link</button><nav><a href="#/observatory/${esc(nb.previous?.slug||slug)}">← Previous</a><a href="#/observatory/${esc(nb.next?.slug||slug)}">Next →</a></nav><div class="obs-related">${related.map(r=>`<a href="#/observatory/${esc(r.slug)}"><strong>${esc(r.title)}</strong><span>${esc(r.category)} · ${OBSERVATORY.readingTime(r)} min</span></a>`).join('')}</div><a href="#/observatory" data-back-sky>Back to the sky</a></footer></article></main>${footer('observatory')}`;
  }

  function render(route) {
    try { return route.note?note(route.note):home(); } catch(e) { return `${header('observatory')}<main id="main" class="obs obs-empty-state"><h1>Something went quiet</h1><a class="button" href="#/observatory">Return to the Observatory</a></main>${footer('observatory')}`; }
  }

  function teardown(){ cleanups.forEach(fn=>fn()); cleanups=[]; }
  function setup(route){
    teardown();
    const canvas=document.querySelector('.sky-canvas');
    if(canvas&&window.Sky) cleanups.push(window.Sky.mountStarfield(canvas));
    if(route.note){
      const article=document.querySelector('.obs-note article'), rail=document.querySelector('.obs-progress-path');
      if(article&&rail){
        // Progress is intentionally lightweight and native-scroll compatible.
        const update=()=>{const rect=article.getBoundingClientRect();const h=Math.max(1,article.offsetHeight-innerHeight*.6);const p=window.DP?.clamp?window.DP.clamp((-rect.top)/(h),0,1):Math.max(0,Math.min(1,(-rect.top)/h));rail.style.strokeDashoffset=String((1-p)*rail.getTotalLength());rail.style.strokeDasharray=String(rail.getTotalLength()); if(p>=.98){let read=[];try{read=JSON.parse(DP.store.get('read','[]'))||[]}catch{};if(!read.includes(route.note)){read.push(route.note);DP.store.setJSON('read',read);DP.toast('✧ A star was added to your sky');DP.live('Note finished. A star was added to your constellation map.');}}};
        rail.style.strokeDasharray=String(rail.getTotalLength());rail.style.strokeDashoffset=String(rail.getTotalLength());
        addEventListener('scroll',update,{passive:true});cleanups.push(()=>removeEventListener('scroll',update));update();
      }
      document.querySelector('[data-copy-link]')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);DP.toast('Link copied')}catch{DP.toast('Copy unavailable')}});
    } else {
      const grid=document.querySelector('.obs-grid'), search=document.querySelector('.obs-search');
      const cards=[...document.querySelectorAll('.obs-card')];
      const apply=()=>{
        const cat=document.querySelector('.obs-filters [aria-pressed="true"]')?.dataset.obscat||'Everything';
        const q=(search?.value||'').trim().toLowerCase();
        cards.forEach(c=>{const text=(c.dataset.title+' '+c.dataset.excerpt+' '+c.dataset.tags).toLowerCase();c.hidden=(cat!=='Everything'&&c.dataset.category!==cat)||!text.includes(q)});
        const visible=cards.filter(c=>!c.hidden);
        const empty=document.querySelector('.obs-empty');if(empty)empty.hidden=visible.length>0;
        if(document.querySelector('.obs-sort')?.value==='oldest') visible.sort((a,b)=>a.dataset.date.localeCompare(b.dataset.date)); else if(document.querySelector('.obs-sort')?.value==='shortest')visible.sort((a,b)=>Number(a.dataset.readtime)-Number(b.dataset.readtime)); else visible.sort((a,b)=>b.dataset.date.localeCompare(a.dataset.date));
        visible.forEach(c=>grid.appendChild(c));
        try{sessionStorage.setItem('dp:obs-state',JSON.stringify({cat,q,sort:document.querySelector('.obs-sort')?.value}))}catch{}
      };
      document.querySelectorAll('[data-obscat]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-obscat]').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');apply()}));
      let timer;search?.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(apply,120)});
      document.querySelector('.obs-sort')?.addEventListener('change',apply);
      document.querySelector('[data-reset-filter]')?.addEventListener('click',()=>{search.value='';document.querySelectorAll('[data-obscat]').forEach((b,i)=>b.setAttribute('aria-pressed',i===0?'true':'false'));apply()});
      document.querySelector('[data-surprise]')?.addEventListener('click',()=>{let read=[];try{read=JSON.parse(DP.store.get('read','[]'))||[]}catch{}const unread=cards.map(c=>c.getAttribute('href')).filter(h=>!read.includes(h.split('/').pop()));const target=(unread.length?unread:cards.map(c=>c.getAttribute('href')))[Math.floor(Math.random()*((unread.length||cards.length)))];if(target)location.hash=target.slice(1)});
      try{const st=JSON.parse(sessionStorage.getItem('dp:obs-state'));if(st){search.value=st.q||'';document.querySelectorAll('[data-obscat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.obscat===st.cat?'true':'false'));if(document.querySelector('.obs-sort'))document.querySelector('.obs-sort').value=st.sort||'newest';apply()}}catch{}
    }
  }
  return {render,setup,teardown};
})();
