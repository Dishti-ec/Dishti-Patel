window.OBSERVATORY = (() => {
  const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const inlineMd = s => escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  const categories = [
    { id:'moments', label:'Moments', glyph:'✧', blurb:'Small scenes worth keeping.' },
    { id:'milestones', label:'Milestones', glyph:'◆', blurb:'Things that changed the shape of a year.' },
    { id:'reflections', label:'Reflections', glyph:'○', blurb:'Looking back, slowly.' },
    { id:'journeys', label:'Journeys', glyph:'↗', blurb:'Places and what they taught me.' },
    { id:'thoughts', label:'Thoughts', glyph:'✳', blurb:'Half sentences, whole questions.' }
  ];
  const post = (slug, date, category, title, excerpt, context, motif, extra = {}) => ({
    slug, status:'published', date, category:category.toLowerCase(), title, excerpt, tags:[], motif,
    cover:null, featured:false, related:[], body:[{type:'p', text:context}], ...extra
  });
  const posts = [
    post('midnight-fragments','2025-11-22','Thoughts','Midnight Fragments','Half sentences worth keeping.',
      'Some thoughts arrive without an introduction. A line in the margin, a question before sleep, a feeling that makes more sense once it has been written down.','✳'),
    post('the-day-i-won','2026-04-20','Reflections','The Day I Won Without Expecting It','That Independence Day essay and everything it quietly changed.',
      'A reflection on writing an Independence Day essay, an unexpected win and the quiet confidence that can follow a moment you never planned to have.','01'),
    post('a-day-that-felt-bigger','2026-04-20','Moments','A Day That Felt Bigger Than Me','A photograph, a full day, and the feeling of being part of something larger.',
      'Some days are easiest to remember as a single frame. This moment deserves its own photograph and the story behind it.','▧'),
    post('uttarakhand-silence','2026-04-20','Journeys','Uttarakhand, and the Silence I Needed','Mountains, distance, and thoughts that finally made sense.',
      'A journey through mountain quiet, a little distance from the everyday, and thoughts that found room to settle.','⌁'),
    post('a-phase-called-iit-roorkee','2026-04-20','Milestones','A Phase Called IIT Roorkee','Not just an event, but a shift in how I saw things.',
      'Looking back on an IIT Roorkee experience as more than an event: a point in time that changed the way the next possibilities looked.','Ⅱ'),
    post('walking-through-charusat','2026-04-20','Journeys','Walking Through CHARUSAT','A visit that made the future feel a little more real.',
      'A campus visit, the little details along the way, and a future that began to feel closer and more tangible.','⌁'),
    post('first-time-i-stood-and-spoke','2026-04-20','Thoughts','The First Time I Stood and Spoke','My first presentation and the nerves I couldn’t hide.',
      'The first presentation, the nerves that showed up before the first sentence, and what it felt like to stand there anyway.','↗'),
    post('two-degrees-one-brain','2026-04-20','Milestones','Two Degrees, One Brain','Engineering and English, and the chaos of choosing both.',
      'Two different ways of looking at the world, the puzzle of choosing both, and the unexpected ways technical thinking and literature meet.','Ⅱ'),
    post('finished-a-book-in-one-sitting','2026-04-20','Milestones','The Night I Finished a Book in One Sitting','When a story refuses to let you sleep.',
      'The rare kind of night when one more page becomes the whole book, and sleep can wait until the last line.','▤'),
    post('books-id-recommend','2026-04-20','Reflections','Books I’d Recommend Without Thinking Twice','The ones that stayed longer than expected.',
      'A gathering of books that lingered after the last page, and the feeling or idea each one left behind.','▤'),
    post('songs-that-feel-like-breathing','2026-04-20','Thoughts','Songs That Feel Like Breathing','The kind of music you don’t just hear—you sit with.',
      'A note for the songs that make a little room around a feeling: music less like background and more like a place to rest.','♫')
  ];
  const words = post => post.body.reduce((n,b) => n + ((b.text || b.items?.join(' ') || '') + '').trim().split(/\s+/).filter(Boolean).length, 0);
  const readingTime = p => Math.max(1, Math.round(words(p) / 200));
  const isStub = p => p.body.length === 1 && p.body[0].type === 'p';
  const published = () => posts.filter(p => p.status === 'published');
  const bySlug = slug => published().find(p => p.slug === slug);
  const neighbours = slug => {
    const list = [...published()].sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
    const i = list.findIndex(p => p.slug === slug);
    return { previous:list[Math.max(0,i-1)], next:list[Math.min(list.length-1,i+1)] };
  };
  const related = (postItem,n=3) => {
    const same = published().filter(p => p.slug !== postItem.slug)
      .sort((a,b) => (b.category===postItem.category)-(a.category===postItem.category) || b.date.localeCompare(a.date));
    return same.slice(0,n);
  };
  const hash = s => { let h=0; for (const c of s) h=(h*31+c.charCodeAt(0))>>>0; return h; };
  const coverArt = (slug,motif) => {
    let seed=hash(slug)>>>0, random=()=>((seed=(seed*16807)%2147483647)/2147483647);
    const stars=Array.from({length:14},()=>({x:38+random()*244,y:30+random()*150,r:1+random()*2}));
    const lines=stars.map((a,i)=>{const b=stars[(i+2)%stars.length]; return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;}).join('');
    return `<svg viewBox="0 0 320 210" role="img" aria-label="Generated constellation cover" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g-${hash(slug)}"><stop stop-color="rgb(224 181 122/.35)"/><stop offset="1" stop-opacity="0"/></radialGradient></defs><rect width="320" height="210" fill="var(--obs-cover-bg,#111c2c)"/><circle cx="160" cy="105" r="110" fill="url(#g-${hash(slug)})"/><g class="cover-lines">${lines}</g><g class="cover-stars">${stars.map(s=>`<circle cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('')}</g><text x="160" y="112" text-anchor="middle">${escapeHtml(motif)}</text></svg>`;
  };
  return { categories, posts, shelves:{books:[],songs:[],margins:[],questions:[],journeys:[]}, inlineMd, published, bySlug, readingTime, isStub, neighbours, related, coverArt };
})();
