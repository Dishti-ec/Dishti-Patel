(() => {
  let stampId=0;
  function createStamp({ring,centre,tone='terracotta'}={}){
    stampId++;
    const ringText=ring||'ARCHIVE · 001 · VADODARA · CSE ·';
    const el=document.createElement('svg');
    el.className='stamp';el.setAttribute('viewBox','0 0 120 120');el.setAttribute('aria-hidden','true');
    el.innerHTML=`<defs><path id="stamp-ring-${stampId}" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/><filter id="stamp-ink-${stampId}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></defs><g filter="url(#stamp-ink-${stampId})" fill="none" stroke="currentColor"><circle cx="60" cy="60" r="55" stroke-width="3"/><circle cx="60" cy="60" r="35" stroke-width="1.5"/><text font-size="11" letter-spacing="3.2" fill="currentColor" stroke="none" font-family="var(--mono)"><textPath href="#stamp-ring-${stampId}">${ringText}</textPath></text><text x="60" y="68" text-anchor="middle" font-size="22" fill="currentColor" stroke="none">${centre||'✳'}</text></g>`;
    el.style.color=`var(--${tone})`;
    return el;
  }
  function tornPath(seed,w=1200,h=18,step=14){
    const r=DP.seeded(seed);let d=`M0 0 L0 ${h*.5}`;
    for(let x=0;x<=w;x+=step)d+=` L${x} ${(h*.35+r()*h*.6).toFixed(1)}`;
    return d+` L${w} 0 Z`;
  }
  function addDividers(){
    const skills=document.querySelector('.skills-marquee');
    const roles=[...document.querySelectorAll('.role-card')][0]?.closest('section');
    const contact=document.querySelector('#contact');
    [skills,roles,contact].filter(Boolean).forEach((anchor,i)=>{
      if(anchor.previousElementSibling?.classList.contains('torn-divider'))return;
      const wrap=document.createElement('div');wrap.className='torn-divider';wrap.setAttribute('aria-hidden','true');
      wrap.innerHTML=`<svg viewBox="0 0 1200 18" preserveAspectRatio="none"><path d="${tornPath(i+11)}" fill="var(--paper-raised)"/></svg>`;
      if(anchor===skills)anchor.after(wrap);else anchor.parentNode?.insertBefore(wrap,anchor);
    });
  }
  function enhancePolaroids(){
    const stack=document.querySelector('[data-polaroid-stack]');
    if(!stack)return;
    const stage=stack.querySelector('.polaroid-stage');
    const cards=[...stage.querySelectorAll('.polaroid-card')];
    cards.forEach((card,index)=>{
      if(card.classList.contains('is-enhanced'))return;
      const photo=card.querySelector('img'),caption=card.querySelector('figcaption');
      const captionText=caption?.textContent||'',note=card.dataset.note||captionText;
      card.classList.add('is-enhanced');
      card.innerHTML=`<div class="pc-inner"><div class="pc-face pc-front"><img src="${photo?.getAttribute('src')||''}" width="${photo?.getAttribute('width')||''}" height="${photo?.getAttribute('height')||''}" alt="${photo?.getAttribute('alt')||''}" ${index===0?'fetchpriority="high"':'loading="lazy"'}><figcaption>${escapeHtml(captionText)}</figcaption></div><div class="pc-face pc-back" aria-hidden="true"><p class="pc-back-date">A moment from the archive</p><p class="pc-back-story">${escapeHtml(note)}</p><p class="pc-back-sign">— Dishti</p><span class="stamp-mini" aria-hidden="true"></span></div></div><button type="button" class="pc-flip-btn" aria-pressed="false" aria-label="Flip photo to read its note">↻</button>`;
      card.tabIndex=index===0?0:-1;card.setAttribute('role','group');card.setAttribute('aria-roledescription','photo, can be moved');
      card.setAttribute('aria-describedby','polaroid-keyboard-hint');
      card.dataset.originalIndex=String(index);
    });
    let hint=document.getElementById('polaroid-keyboard-hint');
    if(!hint){hint=document.createElement('span');hint.id='polaroid-keyboard-hint';hint.className='sr-only';hint.textContent='Press Enter or Space to move this photo to the back, F to flip';document.body.appendChild(hint)}
    const top=()=>stage.querySelector('.polaroid-card[data-position="0"]');
    const updateTabs=()=>cards.forEach(c=>c.tabIndex=c.dataset.position==='0'?0:-1);
    const flip=c=>{
      if(c.dataset.position==='0'){}else return;
      const flipped=stack.querySelector('.polaroid-card.is-flipped');
      if(flipped&&flipped!==c){flipped.classList.remove('is-flipped');flipped.querySelector('.pc-flip-btn')?.setAttribute('aria-pressed','false');flipped.querySelector('.pc-front')?.setAttribute('aria-hidden','false');flipped.querySelector('.pc-back')?.setAttribute('aria-hidden','true')}
      c.classList.toggle('is-flipped');
      const on=c.classList.contains('is-flipped');
      c.querySelector('.pc-flip-btn')?.setAttribute('aria-pressed',String(on));c.querySelector('.pc-front')?.setAttribute('aria-hidden',String(on));c.querySelector('.pc-back')?.setAttribute('aria-hidden',String(!on));DP.live(on?'Photo flipped, showing the note':'Photo flipped, showing the photograph');DP.store.setJSON('developed',DP.store.getJSON('developed',[]));document.dispatchEvent(new CustomEvent('dp:sfx',{detail:'flip'}));
    };
    const reorder=(card,direction)=>{
      card.classList.remove('is-flipped');card.querySelector('.pc-back')?.setAttribute('aria-hidden','true');card.querySelector('.pc-front')?.setAttribute('aria-hidden','false');
      card.classList.add('is-tossed','is-resetting');
      const cardsNow=[...stage.querySelectorAll('.polaroid-card')];
      cardsNow.forEach(c=>{const p=Number(c.dataset.position);c.dataset.position=String(p===0?cardsNow.length-1:p-1)});
      card.style.setProperty('--drag-x','0px');card.style.setProperty('--drag-y','0px');card.style.setProperty('--drag-rot','0deg');
      requestAnimationFrame(()=>{card.classList.remove('is-tossed','is-resetting');updateTabs();develop(card)});
      document.dispatchEvent(new CustomEvent('dp:sfx',{detail:'toss'}));
    };
    const develop=card=>{const img=card.querySelector('.pc-front img');if(DP.reduceMotion())return;let ids=[];try{ids=DP.store.getJSON('developed',[])||[]}catch{};if(!ids.includes(card.dataset.originalIndex)){ids.push(card.dataset.originalIndex);DP.store.setJSON('developed',ids);img?.classList.add('is-developing');document.dispatchEvent(new CustomEvent('dp:sfx',{detail:'shutter'}));setTimeout(()=>img?.classList.remove('is-developing'),2600)}};
    develop(top());
    cards.forEach(card=>{
      card.addEventListener('keydown',e=>{
        if(card!==top())return;
        if(e.key==='Enter'||e.key===' '){e.preventDefault();reorder(card,1)}
        else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();reorder(card,e.key==='ArrowLeft'?-1:1)}
        else if(e.key.toLowerCase()==='f'){e.preventDefault();flip(card)}
      });
      card.querySelector('.pc-flip-btn')?.addEventListener('click',e=>{e.stopPropagation();if(card===top())flip(card)});
    });
    let d=null,idle=0;
    stage.addEventListener('pointerdown',e=>{
      const card=e.target.closest('.polaroid-card');if(!card||e.button>0||e.target.closest('.pc-flip-btn'))return;
      if(card!==top()){reorder(card,1);return}d={card,id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:0,dy:0,vx:0,vy:0,lx:e.clientX,ly:e.clientY,lt:e.timeStamp,moved:false};card.setPointerCapture?.(e.pointerId);stack.dataset.userActive='true';clearTimeout(idle);
    });
    stage.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;d.dx=e.clientX-d.x0;d.dy=e.clientY-d.y0;if(!d.moved&&Math.hypot(d.dx,d.dy)<4)return;d.moved=true;d.card.classList.add('is-dragging');const dt=Math.max(1,e.timeStamp-d.lt);d.vx=(e.clientX-d.lx)/dt;d.vy=(e.clientY-d.ly)/dt;d.lx=e.clientX;d.ly=e.clientY;d.lt=e.timeStamp;d.card.style.setProperty('--drag-x',d.dx+'px');d.card.style.setProperty('--drag-y',d.dy+'px');d.card.style.setProperty('--drag-rot',DP.clamp(d.vx*6,-14,14)+'deg')});
    const end=e=>{if(!d||e.pointerId!==d.id)return;const x=d;d=null;x.card.classList.remove('is-dragging');if(!x.moved){flip(x.card);return}const far=Math.hypot(x.dx,x.dy)>90||Math.hypot(x.vx,x.vy)>.8;if(far){x.card.classList.add('is-tossed');x.card.style.setProperty('--drag-x',(x.dx+x.vx*480)+'px');x.card.style.setProperty('--drag-y',(x.dy+x.vy*480)+'px');setTimeout(()=>reorder(x.card,x.vx>=0?1:-1),520)}else{x.card.style.setProperty('--drag-x','0px');x.card.style.setProperty('--drag-y','0px');x.card.style.setProperty('--drag-rot','0deg')}idle=setTimeout(()=>{delete stack.dataset.userActive},4000)};
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  }
  function addTapeAndStamps(){
    ['.academic-snapshot','.role-card','.field-memory-card','.currently-exploring'].forEach((sel,i)=>{
      document.querySelectorAll(sel).forEach((el,j)=>{
        if(sel==='.field-memory-card'&&j>=3)return;
        if(sel==='.role-card'&&j>0)return;
        if(sel==='.currently-exploring')return;
        el.classList.add('has-tape');        if(!el.querySelector('.washi')){const r=DP.seeded(i*17+j*5);const t=document.createElement('span');t.className='washi '+(['washi--plain','washi--dots','washi--check','washi--stripe'][j%4]);t.setAttribute('aria-hidden','true');t.style.setProperty('--tape-rot',(r()*14-7)+'deg');el.appendChild(t)}
      });
    });
    document.querySelectorAll('.stamp').forEach(stamp=>stamp.remove());
  }
  async function nowNote(){
    let data={updated:'2026-12-09',learning:'',reading:'',building:'Exploring the world of Backend Implementation',listening:''};
    try{const r=await fetch('./data/now.json?v=2',{cache:'no-cache'});if(r.ok)data={...data,...await r.json()}}catch{}
    const host=document.querySelector('.hero-copy .currently-exploring');if(!host)return;
    if(document.querySelector('.now-note'))return;
    const rows=[['learning','learning'],['reading','reading'],['building','building'],['listening','listening']].filter(([,k])=>data[k]&&data[k]!=='—').map(([label,k])=>`<div><span>${label}</span><strong>${escapeHtml(data[k])}</strong></div>`).join('');
    const age=Date.now()-new Date(data.updated+'T12:00:00').getTime();const stale=Number.isFinite(age)&&age>45*86400000;
    const note=document.createElement('aside');note.className='now-note';note.innerHTML=`<span class="now-pin" aria-hidden="true"></span><h2>What am I up to?</h2>${rows}<p class="${stale?'is-stale':''}">${stale?'last updated':'updated'} ${escapeHtml(data.updated||'date not supplied')}</p>`;host.after(note);
  }
  const init=()=>{enhancePolaroids();addTapeAndStamps();addDividers();nowNote()};
  DP.onRender(init);
})();
