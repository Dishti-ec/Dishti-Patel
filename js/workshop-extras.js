(() => {
  const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const applyTakeover=route=>{
    const root=document.documentElement,t=route?.mode==='workshop'&&route.project!=='home'?projectThemes[route.project]:null;
    if(!t){['--tk-accent','--tk-deep','--tk-soft'].forEach(k=>root.style.removeProperty(k));delete root.dataset.takeover;return}
    root.dataset.takeover=route.project;root.style.setProperty('--tk-accent',t.accent);root.style.setProperty('--tk-deep',t.deep);root.style.setProperty('--tk-soft',t.soft);document.querySelector('meta[name="theme-color"]')?.setAttribute('content',t.deep);
  };
  const buildSvg=(project,blueprint)=>{
    const esc=escapeHtml,w=900,h=520,scale=blueprint?.scale||'NTS';
    let nodes=[],edges=[];
    if(blueprint?.nodes?.length){nodes=blueprint.nodes;edges=blueprint.edges||[]}
    else {
      nodes=[{id:'core',label:project.name,layer:1},...project.technologies.map((label,i)=>({id:'tech-'+i,label,layer:0})),...project.concepts.map((label,i)=>({id:'concept-'+i,label,layer:2})),...project.demoFeatures.slice(0,4).map((label,i)=>({id:'feature-'+i,label,layer:3}))];
    }
    const layers=[...new Set(nodes.map(n=>n.layer))].sort((a,b)=>a-b);const colW=180,gap=50,baseX=45;
    const positions=new Map();
    layers.forEach((layer,li)=>{const col=nodes.filter(n=>n.layer===layer);col.forEach((n,ni)=>positions.set(n.id,{x:baseX+li*(colW+gap),y:70+ni*110}))});
    const nodeSvg=nodes.map(n=>{const p=positions.get(n.id)||{x:45,y:70};return `<g class="node" transform="translate(${p.x} ${p.y})"><rect width="${colW}" height="70" rx="4"/><text x="90" y="40" text-anchor="middle">${esc(n.label)}</text></g>`}).join('');
    const edgeSvg=edges.map(e=>{const a=positions.get(e[0]),b=positions.get(e[1]);if(!a||!b)return '';const mid=(a.x+colW+b.x)/2;return `<path d="M ${a.x+colW} ${a.y+35} H ${mid} V ${b.y+35} H ${b.x}" fill="none" stroke="currentColor" marker-end="url(#bp-arrow)"/><text x="${mid}" y="${(a.y+b.y)/2+25}" class="edge-label">${esc(e[2]||'')}</text>`}).join('');
    const order=String(project.order||1).padStart(2,'0');
    const titleText=esc(project.name),disclosure=esc(project.demoDisclosure||'');
    return `<svg class="bp-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${titleText} engineering stack diagram"><defs><marker id="bp-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="currentColor"/></marker></defs><rect width="${w}" height="${h}" fill="#0f2a4a"/><g transform="translate(10 10)">${nodeSvg}${edgeSvg}</g><g class="title-block" transform="translate(575 408)"><rect width="300" height="92" fill="none" stroke="#cfe4ff"/><text x="10" y="20">PROJECT  ${titleText}</text><text x="10" y="42">DRWG NO. DP-${order}</text><text x="10" y="64">STATUS  ${esc(project.status)}</text><text x="10" y="84">SCALE ${esc(scale)}  SHEET 1/1  DATE ${new Date().toISOString().slice(0,10)}</text></g><text x="20" y="500" class="bp-caption">${disclosure||(!blueprint?'STACK MAP · ARCHITECTURE DIAGRAM PENDING':'')}</text></svg>`;
  };
  const toggleBlueprint=()=>{
    const root=document.querySelector('[data-blueprint-root]'),button=document.querySelector('[data-blueplot-toggle],[data-blueprint-toggle]');
    if(!root||typeof projects==='undefined')return;
    const route=getRoute();const project=projects.find(p=>p.slug===route.project);if(!project)return;
    const open=!root.classList.contains('is-open');
    if(open){
      root.innerHTML=`<section class="bp" aria-label="Blueprint view">${buildSvg(project,(window.BLUEPRINTS||{})[project.slug])}<a class="bp-download" href="#" download="${project.slug}-blueprint.svg">Download SVG</a></section>`;
      root.classList.add('is-open');root.hidden=false;
      const svg=root.querySelector('.bp-svg'),download=root.querySelector('.bp-download');
      download?.addEventListener('click',e=>{e.preventDefault();const blob=new Blob([svg.outerHTML],{type:'image/svg+xml'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${project.slug}-blueprint.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
      if(!DP.reduceMotion())root.querySelector('.bp')?.animate([{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],{duration:600,easing:'cubic-bezier(.2,.7,.2,1)'});
    }else{root.classList.remove('is-open');root.hidden=true;root.innerHTML=''}
    button?.setAttribute('aria-pressed',String(open));DP.store.set('blueprint',open?'on':'off');DP.live(open?'Blueprint view on':'Blueprint view off');
  };
  const buildLog=async()=>{
    const slots=[...document.querySelectorAll('[data-build-log]')];if(!slots.length)return;
    let data;try{const r=await fetch('./data/activity.json',{cache:'no-cache'});if(!r.ok)return;data=await r.json()}catch{return}
    if(!data||!Array.isArray(data.weeks)||!data.weeks.length)return;
    const age=Date.now()-new Date(data.generated).getTime();if(!Number.isFinite(age)||age>30*86400000)return;
    const weeks=data.weeks.slice(-26),max=Math.max(...weeks.map(w=>w.c||0),1);
    const dashes=weeks.map((w,i)=>{const c=w.c||0,level=c===0?0:Math.ceil(c/max*4),height=[3,8,14,21,28][level],opacity=[.25,.5,.7,.85,1][level];const date=new Date(w.w+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short'});return `<button type="button" tabindex="-1" class="build-dash" style="height:${height}px;opacity:${opacity}" data-tip="Week of ${escapeHtml(date)} · ${c} contributions" aria-label="Week of ${escapeHtml(date)}, ${c} contributions"></button>`}).join('');
    const table=`<table class="sr-only"><tbody>${weeks.map(w=>`<tr><th>${escapeHtml(w.w)}</th><td>${w.c||0}</td></tr>`).join('')}</tbody></table>`;
    slots.forEach(slot=>{slot.innerHTML=`<div class="build-log"><div class="build-log-head"><span>BUILD LOG · LAST 26 WEEKS</span><span>${data.total||0} contributions · updated ${relative(data.generated)}</span></div><div class="build-dashes" role="img" aria-label="${data.total||0} contributions in the last 26 weeks">${dashes}${table}</div><a href="https://github.com/${encodeURIComponent(data.user||'Dishti-ec')}" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>`});
  };
  const relative=d=>{const n=Math.max(1,Math.round((Date.now()-new Date(d).getTime())/86400000));return n===1?'1 day ago':n+' days ago'};
  const init=()=>{
    const route=typeof getRoute==='function'?getRoute():null;applyTakeover(route);buildLog();
    const button=document.querySelector('[data-blueprint-toggle]');button?.addEventListener('click',toggleBlueprint);
    if(route?.mode==='workshop'&&route.project!=='home'&&DP.store.get('blueprint')==='on')toggleBlueprint();
  };
  document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='b'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')){if(location.hash.includes('#/workshop/'))toggleBlueprint()}});
  DP.onRender(init);
})();
