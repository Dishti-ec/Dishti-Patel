(() => {
  const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  // Context-aware cursor label
  if(DP.finePointer()){
    const pill=document.createElement('div');pill.className='cursor-label';pill.setAttribute('aria-hidden','true');document.body.appendChild(pill);
    let tx=0,ty=0,x=0,y=0,raf=0,label='';
    const show=l=>{if(l===label)return;label=l;pill.textContent=l;pill.classList.toggle('is-on',!!l);document.querySelector('.cursor-glow')?.classList.toggle('is-focus',!!l)};
    document.addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;show(e.target.closest?.('[data-cursor]')?.dataset.cursor||'');if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
    function tick(){x=DP.reduceMotion()?tx:DP.lerp(x,tx,.22);y=DP.reduceMotion()?ty:DP.lerp(y,ty,.22);pill.style.transform=`translate3d(${x+16}px,${y+16}px,0)`;raf=(label||Math.hypot(tx-x,ty-y)>.5)?requestAnimationFrame(tick):0}
  }

  // Shortcut help dialog
  let dialog=document.querySelector('#dp-shortcuts');
  if(!dialog){
    dialog=document.createElement('dialog');dialog.id='dp-shortcuts';dialog.className='dp-dialog';
    dialog.innerHTML=`<form method="dialog"><div class="dp-dialog-head"><h2>Keyboard shortcuts</h2><button value="close" aria-label="Close help">×</button></div><dl><dt>⌘/Ctrl + K or /</dt><dd>Quick-jump palette</dd><dt>?</dt><dd>Open this help</dd><dt>T</dt><dd>Cycle theme</dd><dt>B</dt><dd>Toggle blueprint</dd><dt>G then A / W / O</dt><dd>Archive / Workshop / Observatory</dd></dl><label class="dp-switch"><input type="checkbox" data-shortcuts-toggle> Turn single-key shortcuts off</label><label class="dp-switch"><input type="checkbox" data-sound-toggle> Sound effects</label></form>`;
    document.body.appendChild(dialog);
  }
  const openHelp=()=>{if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')};
  let gPending=false,gTimer=0;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&dialog.open)dialog.close();
    if(e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable],dialog')){e.preventDefault();openHelp();return}
    if(DP.store.get('shortcuts')==='off'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable],dialog'))return;
    if(e.key.toLowerCase()==='t'){e.preventDefault();Theme.cycle()}
    if(e.key.toLowerCase()==='g'){gPending=true;clearTimeout(gTimer);gTimer=setTimeout(()=>gPending=false,900)}
    else if(gPending){gPending=false;clearTimeout(gTimer);const key=e.key.toLowerCase();if(key==='a')location.hash='#/';if(key==='w')location.hash='#/workshop/home';if(key==='o')location.hash='#/observatory'}
  });
  dialog.querySelector('[data-shortcuts-toggle]')?.addEventListener('change',e=>DP.store.set('shortcuts',e.target.checked?'off':'on'));

  // Persona
  const PERSONAS={
    hiring:{label:'Hiring',cta:'View résumé',href:'./assets/DISHTI%20PATEL%20-%20CV.pdf',target:'_blank',links:[['Résumé','./assets/DISHTI%20PATEL%20-%20CV.pdf'],['Selected work','#projects'],['Field notes','#/field-notes'],['Contact','#/contact']]},
    building:{label:'Building',cta:'Explore projects',href:'#/workshop/home',links:[['Workshop','#/workshop/home'],['Featured project','#/workshop/cloudforge'],['GitHub','https://github.com/Dishti-ec'],['Contact','#/contact']]},
    curious:{label:'Curious',cta:'Read my notes',href:'#/observatory',links:[['Observatory','#/observatory'],['The polaroids','#/'],['Now','#/']]}
  };
  const personaInit=()=>{
    const slot=document.querySelector('[data-persona-slot]');if(!slot)return;
    let persona=DP.store.get('persona');
    if(!persona)persona=document.documentElement.dataset.persona||null;
    if(persona&&PERSONAS[persona])renderPersona(persona);else slot.innerHTML=`<div class="persona-picker" role="radiogroup" aria-label="Who's visiting?"><span>Who's visiting?</span><label><input type="radio" name="persona" value="hiring"> I'm hiring</label><label><input type="radio" name="persona" value="building"> I'm building</label><label><input type="radio" name="persona" value="curious"> I'm curious</label><button type="button" data-persona-skip>skip</button></div>`;
    slot.querySelectorAll('input[name="persona"]').forEach(r=>r.addEventListener('change',()=>choose(r.value)));
    slot.querySelector('[data-persona-skip]')?.addEventListener('click',()=>slot.innerHTML='');
  };
  const choose=p=>{DP.store.set('persona',p);renderPersona(p)};
  const renderPersona=p=>{
    const slot=document.querySelector('[data-persona-slot]');const config=PERSONAS[p];if(!slot||!config)return;
    document.documentElement.dataset.persona=p;
    slot.innerHTML=`<div class="persona-chip">Viewing as: ${config.label}<button type="button" aria-label="Clear persona">✕</button></div><div class="persona-start"><strong>Start here</strong>${config.links.map(([l,h])=>`<a href="${escapeHtml(h)}">${escapeHtml(l)} →</a>`).join('')}</div>`;
    slot.querySelector('button')?.addEventListener('click',()=>{DP.store.set('persona','');delete document.documentElement.dataset.persona;personaInit()});
    const cta=[...document.querySelectorAll('.hero-copy .actions .button')];if(cta.length){const target=cta.find(a=>a.textContent.includes(config.cta)||a===cta[0]);target?.classList.add('is-primary');target&&(target.textContent=config.cta+' →',target.href=config.href)}
  };
  DP.onRender(personaInit);

  // Konami
  const seq=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let typed='',keys=[];
  const found=()=>{DP.store.set('konami','1');if(DP.reduceMotion()){DP.toast('You found the secret drawer ✧')}else{let i=0;while(i<24){const el=document.createElement('div');el.className='confetti-polaroid';el.style.cssText=`--dx:${DP.rand(-280,280)}px;--rot:${DP.rand(-80,80)}deg;--dur:${DP.rand(2800,4200)}ms;left:${DP.rand(5,95)}vw`;el.innerHTML='<span></span>';el.addEventListener('animationend',()=>el.remove());document.body.appendChild(el);i++}DP.toast('You found the secret drawer ✧')}}
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,textarea,select,[contenteditable]'))return;
    keys.push(e.key);keys=keys.slice(-seq.length);if(seq.every((k,i)=>keys[i]===k||keys[i]?.toLowerCase()===k))found();
    typed=(typed+e.key.toLowerCase()).slice(-6);if(typed==='konami')found();
  });

  // Sound
  const Sound=(()=>{let ctx,on=DP.store.get('sound')==='on',timer=0;const ensure=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext));const burst=(dur,freq,q,gain)=>{if(!on||document.hidden)return;const c=ensure(),n=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=gain;s.connect(f).connect(g).connect(c.destination);s.start()};
    const sfx={flip:()=>burst(.09,2600,.8,.08),toss:()=>burst(.18,1400,.6,.06),shutter:()=>{burst(.03,3200,1,.09);setTimeout(()=>burst(.04,2200,1,.07),70)},tick:()=>burst(.02,1800,2,.04)};
    document.addEventListener('dp:sfx',e=>{clearTimeout(timer);timer=setTimeout(()=>on&&sfx[e.detail]?.(),60)});
    return{get on(){return on},set(v){on=!!v;DP.store.set('sound',on?'on':'off');if(on){ensure().resume?.();sfx.tick()}}}})();
  dialog.querySelector('[data-sound-toggle]')?.addEventListener('change',e=>Sound.set(e.target.checked));
  window.Sound=Sound;

  // Footer secret/speaker controls
  DP.onRender(()=>{
    if(DP.store.get('konami')==='1'&&!document.querySelector('.cosy-secret')){
      const link=document.createElement('a');link.className='cosy-secret';link.href='#/cosy-desk';link.textContent='✧';link.setAttribute('aria-label','Open the cosy desk');document.querySelector('footer')?.appendChild(link);
    }
  });
})();
