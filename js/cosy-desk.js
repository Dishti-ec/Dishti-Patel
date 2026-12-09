window.CosyDesk = (() => {
  const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const render = () => `${header('archive')}
    <main id="main" class="cosy">
      <a class="cosy-back" href="#/">← Back to the archive</a>
      <div class="cosy-frame">
        <img src="./assets/cosy-desk.webp" width="1200" height="800" alt="A cosy illustrated coding desk with a lamp, laptop, mug, plant and bookshelf">
        <button type="button" class="cosy-hotspot" style="left:18%;top:35%" data-cosy="lamp" aria-label="Desk lamp">Lamp</button>
        <button type="button" class="cosy-hotspot" style="left:48%;top:42%" data-cosy="laptop" aria-label="Laptop">Laptop</button>
        <button type="button" class="cosy-hotspot" style="left:67%;top:58%" data-cosy="mug" aria-label="Coffee mug">Mug</button>
        <button type="button" class="cosy-hotspot" style="left:80%;top:44%" data-cosy="plant" aria-label="Plant">Plant</button>
        <a class="cosy-hotspot" style="left:86%;top:18%" href="#/observatory" aria-label="Bookshelf, open Observatory">Bookshelf</a>
      </div>
      <p class="cosy-caption">the quiet corner where it all gets built</p>
    </main>${footer('archive')}`;
  const setup = () => {
    document.querySelector('[data-cosy="lamp"]')?.addEventListener('click',()=>Theme.cycle());
    document.querySelector('[data-cosy="laptop"]')?.addEventListener('click',()=>{
      fetch('./data/now.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(d=>DP.toast(d.building?`Building: ${d.building}`:'Building line not supplied'));
    });
    document.querySelector('[data-cosy="mug"]')?.addEventListener('click',()=>{
      const frame=document.querySelector('.cosy-frame');frame?.classList.add('is-steaming');setTimeout(()=>frame?.classList.remove('is-steaming'),4000);
    });
    document.querySelector('[data-cosy="plant"]')?.addEventListener('click',()=>{
      const plant=document.querySelector('[data-cosy="plant"]');plant?.classList.add('is-grown');DP.toast('watered ✧');
    });
  };
  return { render, setup };
})();
