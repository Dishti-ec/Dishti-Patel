window.Sky = (() => {
  let teardownFns=[], lastStar=0, starTimer=0;
  const mountStarfield = canvas => {
    if(!canvas||!canvas.getContext) return ()=>{};
    const ctx=canvas.getContext('2d');let w,h,stars=[],raf=0,visible=!document.hidden,last=0;
    const resize=()=>{const dpr=Math.min(2,devicePixelRatio||1);w=canvas.width=innerWidth*dpr;h=canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';const n=DP.clamp(Math.round(innerWidth*innerHeight/9000),60,220);stars=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:(Math.random()*1.2+.3)*dpr,p:Math.random()*6.28,s:.4+Math.random()*1.2}))};
    const draw=t=>{raf=requestAnimationFrame(draw);if(!visible||t-last<33)return;last=t;ctx.clearRect(0,0,w,h);for(const s of stars){const a=DP.reduceMotion()?0.7:(0.45+0.45*Math.sin(t/1000*s.s+s.p));ctx.fillStyle=`rgba(255,244,222,${a})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.28);ctx.fill()}};
    const vis=()=>{visible=!document.hidden};resize();raf=requestAnimationFrame(draw);addEventListener('resize',resize);document.addEventListener('visibilitychange',vis);
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);document.removeEventListener('visibilitychange',vis)};
  };
  const spawn=()=>{
    if(document.hidden||document.querySelector('.cmdk-overlay.is-open')||Date.now()-lastStar<20000||DP.reduceMotion())return;
    const el=document.createElement('div');el.className='shooting-star';el.setAttribute('aria-hidden','true');
    el.style.cssText=`--sx:${DP.rand(8,70)}vw;--sy:${DP.rand(4,32)}vh;--ang:${DP.rand(16,30)}deg;--len:${DP.rand(130,220)}px;--dur:${DP.rand(900,1400)}ms`;
    document.body.appendChild(el);lastStar=Date.now();el.addEventListener('animationend',()=>el.remove());
  };
  const shootNow=spawn;
  const schedule=()=>{
    clearTimeout(starTimer);teardownFns.forEach(fn=>fn());teardownFns=[];
    const route=window.location.hash||'#/';
    const theme=Theme.resolved();
    if(DP.reduceMotion()||theme==='light'&&!route.startsWith('#/observatory'))return;
    let min,max,repeat;
    if(route.startsWith('#/observatory')){min=6000;max=12000;repeat=[25000,70000]}
    else if(route.startsWith('#/')&&!route.startsWith('#/workshop')){if(theme==='dark'){min=20000;max=40000;repeat=[45000,120000]}else if(theme==='dusk'){min=40000;max=80000;repeat=[90000,180000]}else return}
    else return;
    const first=DP.rand(min,max);starTimer=setTimeout(()=>{spawn();starTimer=setTimeout(function loop(){spawn();starTimer=setTimeout(loop,DP.rand(repeat[0],repeat[1]))},DP.rand(repeat[0],repeat[1]))},first);
  };
  document.addEventListener('portfolio:rendered',schedule);
  document.addEventListener('portfolio:themechange',schedule);
  return {mountStarfield,shootNow};
})();
