# Portfolio Upgrade Plan — Dishti Patel

Audit of the current repo (static HTML + `app.js` hash router + `styles.css`), what was already shipped in this pass, and a prioritised roadmap for everything else.

Legend: ✅ done in this pass · 🔧 recommended next · 💡 signature idea

---

## 0. What is already strong (keep it)

- A clear concept: **one identity, three worlds** (Archive / Workshop / Observatory). Most student portfolios have no concept at all.
- The ivory + navy + brass palette with a mono-type "archive label" system is cohesive and distinctive.
- The polaroid scrapbook hero and the "project desktop" window are memorable, personal and well built.
- Honest content governance (labelling projects as implemented / simulated / proposed). Recruiters notice this. Keep it.

---

## 1. Shipped in this pass ✅

| # | Change | Where |
|---|---|---|
| 1 | **Scroll progress bar** (navy → brass → terracotta) | `enhancements.js/css` |
| 2 | **Cursor "lamp"**: soft brass glow follows the pointer (desktop, fine pointer only) | `enhancements.js/css` |
| 3 | **Hero upgrade**: staggered entrance, slow aurora gradient behind the hero, a living name (periodic brass sheen) with a hand-drawn underline | `enhancements.css` |
| 4 | **Live status chip**: pulsing dot, Vadodara local time, availability line (edit text in `CONFIG`) | `enhancements.js` |
| 5 | **Skills ribbon**: infinite marquee under the hero, pauses on hover, static + scrollable for reduced motion | `enhancements.js/css` |
| 6 | **CGPA count-up** when the academic card enters view | `enhancements.js` |
| 7 | **3D tilt** on role / path / preview cards and **magnetic** primary buttons | `enhancements.js` |
| 8 | **⌘K / Ctrl+K / "/" command palette**: jump to any world, section, project, link, or toggle theme | `enhancements.js/css` |
| 9 | **Film-grain overlay** and soft page-enter fade between worlds | `enhancements.css` |
| 10 | **Lanyard ID badge** hanging from the header (fixes a missing asset, see §2) | `assets/dangling-transparent.svg` |
| 11 | **Social/SEO head**: Open Graph + Twitter card, 1200×630 `og-card.jpg`, canonical, favicon, JSON-LD `Person`, `<noscript>` fallback | `index.html` |
| 12 | Fix: **section headings were pushed to the centre** by the accent dot (a flex child); dot now sits in the gutter | `enhancements.css` |

Every animation is gated behind `prefers-reduced-motion: no-preference`; touch devices skip cursor effects. Dark theme and mobile were checked.

---

## 2. Bugs and hygiene found in the audit

### Broken or missing
1. 🔧 **`assets/dangling-transparent.png` did not exist** (header 404). The only similar file, `dangling.png`, has a fake checkerboard baked into the pixels. ✅ replaced with an SVG badge.
2. 🔧 **Four Observatory images are referenced but absent**: `blog-biggerday.jpeg`, `blog-books.jpg`, `blog-song.jpg`, `blog-uttarakhand.jpeg`. Add them or delete the `image:` fields in `observatoryPosts`.
3. 🔧 **Project HTML files have fragile names** (em dashes, bullets `•`, spaces, parentheses, `&`). They break easily on case-sensitive hosts, zip tools and share links. Rename and update `projectArtifacts` in `app.js`:
   - `cloudforge.html`, `carbonbridge.html`, `pravaha.html`, `urvara.html`, `triology.html`, `nexterra.html`, `vriddhaksha.html` (move into `/projects/`).

### Weight in the repo
4. 🔧 **Five zip archives are committed to the repo** (≈ 46 MB total; `triology-blog-main (3).zip` alone is ≈ 42 MB). Remove them from git history (`git filter-repo` or BFG); link each project to its own repo instead.
5. 🔧 **Unused heavy assets**: `Chibi Coding Cosy Desk Scene.png` (2.2 MB), `dangling.png` (0.5 MB), `EDUSPARK.jpeg`, `page-turners-literature.jpg`. Delete, or use the chibi desk scene (it is lovely) as the 404 page / Observatory art after converting to WebP (< 150 KB).
6. 🔧 `preview-*.png` used in the README are 390 px wide (≈ 10 KB). Recapture at 1440 px.

### Readability and accessibility
7. 🔧 **Text is far too small.** Of 318 `font` declarations in `styles.css`, **197 are below ~11 px, 100 are below ~9 px, and the smallest is ≈ 6 px** (e.g. `.academic-snapshot-bottom span` at `.43rem`). Set a floor of `.72rem` (≈ 11.5 px) for mono labels and `.8rem` for any sentence. This is the single biggest "feels premium vs. feels cramped" fix, and it matters for WCAG.
8. 🔧 Muted grey on ivory (`#646a70` on `#f5f2ea`) is fine at 16 px but fails at 8–9 px. Fixing #7 fixes this.
9. 🔧 Only 9 `alt=` attributes versus 67 `aria-label`s: audit every `<img>` (especially the polaroids and role photos) for meaningful alt text.

### Fonts (big aesthetic lever)
10. 🔧 **The site uses only system fonts** (`Aptos`, `Palatino Linotype`, `Cascadia Code`). Aptos exists only on recent Windows/Office; on Mac, Android, Linux and most phones visitors get a generic fallback, so the editorial look you designed is not what most recruiters see. Self-host three families (WOFF2, `font-display: swap`, preload the display face):
    - Display serif: **Fraunces** (soft, characterful) or **Newsreader** (calmer, more editorial)
    - UI sans: **Geist** or **Inter**
    - Mono: **JetBrains Mono** or **IBM Plex Mono**

### Architecture and SEO
11. 🔧 **Hash routing (`#/workshop/cloudforge`) is invisible to search engines and link-preview bots**, so every shared link shows the home card. Migrate to real paths with a Vercel rewrite (`/(.*)` → `/index.html`) and `history.pushState`, and prerender one static HTML shell per route (or move to Astro/Vite; see §6).
12. 🔧 GSAP is loaded from a CDN with no integrity hash or fallback. Self-host `gsap.min.js` and `Observer.min.js` (~70 KB) or add SRI.
13. 🔧 `app.js` (191 KB) and `styles.css` (131 KB) ship unminified on every route. Minify, then lazy-load Workshop / Observatory data and styles when those routes open.

---

## 3. Aesthetic roadmap, section by section

**Global**
- 🔧 Introduce a real **type scale** (e.g. 12 / 14 / 16 / 20 / 28 / 44 / 72) and a **spacing scale** (4-pt). Right now sizes are ad hoc, which is why some regions feel cramped and others sparse.
- 🔧 Consolidate to **two accents** per world: Archive = navy + brass; Workshop = cyan-blue + sage; Observatory = champagne on midnight. Terracotta and butter become rare highlights.
- 🔧 Add a **three-state theme** (Day / Dusk / Night) that shifts the grid, aurora and polaroid shadows. It ties the Archive to the Observatory's night-sky mood.

**Hero**
- 🔧 Tighten the value proposition into one sentence a recruiter can repeat: *who you are → what you build → proof.* Example: "CS student building cloud-native and AI products, shipping 9 prototypes across climate, agri and e-waste."
- 🔧 Add a single **proof strip** under the CTAs (hackathons entered / projects shipped / communities led), using only verified numbers per your content-governance rules.
- 💡 Make the polaroids **draggable** (Pointer Events + spring settle), with a tiny "shuffle" sound-free haptic wiggle. The scrapbook becomes a toy.
- 💡 Rotating role line in the hero ("builds cloud things / writes at midnight / chases curiosity") using a typewriter that matches your Observatory voice.

**Academic snapshot**
- 🔧 Redesign as a **timeline card** (Sem 1 → now → 2029) with a thin progress arc rather than three micro-labels. Raise all text to the minimum from §2.7.

**"A mind in progress" (exploration grid)**
- 🔧 Replace the arrow glyph with a hover state that previews the related projects (chips linking to Workshop entries).

**Project desktop window**
- 🔧 Add keyboard hints and a visible auto-play pause button (a11y).
- 💡 On hover, swap the static art for a **muted 6-second looping capture** (WebM/AVIF) of each demo.

**Field notes / achievements**
- 🔧 Add a **filterable timeline** with year markers and a small "evidence" badge (certificate / photo / link) per entry; it turns a gallery into credibility.

**Roles & community**
- 🔧 Give each role a **measurable line** ("ran N sessions / M attendees"), only when verified.

**Choose your path**
- 💡 Make it an actual **mini-quiz** ("I'm hiring / I'm building / I'm curious") that animates the page to that path and remembers the choice.

**Contact**
- 🔧 Add a **calendar link** (Cal.com) and a one-click "copy email" with a toast. Keep Formspree, add a success state with a small confetti of polaroids.

**Observatory**
- 🔧 It currently reads "no articles published yet" — ship **three real pieces** before promoting it. Even 300-word notes make the world feel inhabited.
- 💡 Page-turn transition between notes (nod to Page Turners), and reading-time + a tiny constellation that fills as you read.

**Workshop**
- 🔧 Fix the iframe previews (see §2.3) and give every project the same **case-study template**: Problem → My role → Stack → 3 key decisions → What shipped → What I'd do next.

---

## 4. Signature elements that make it unmistakable

Ranked by wow-per-effort. Items marked ✅ already exist.

1. ✅ **⌘K command palette**: very few student portfolios have one; it signals engineering taste instantly.
2. ✅ **Lanyard ID badge** hanging from the nav, with parallax sway (your existing sway code now has an asset to move).
3. 💡 **"Now" widget**: live Vadodara time (✅), plus *currently learning / reading / building* pulled from a tiny `now.json` you edit weekly.
4. 💡 **GitHub heat-ribbon**: a thin contribution strip fetched client-side from the public API, styled as brass dashes.
5. 💡 **Draggable polaroids** with a "develop" effect (blur → sharp) on first reveal.
6. 💡 **Easter egg**: type `konami` or press `?` to scatter polaroids across the screen, or open a hidden "cosy desk" page using the unused chibi illustration.
7. 💡 **Per-project accent takeover**: opening a case study re-tints the page to that project's colour (you already have `projectThemes`; surface it on the Archive cards too).
8. 💡 **Cursor reacts to context**: lamp turns into a small "↗ open" label over project cards and a "drag" label over polaroids.

---

## 5. Content plan

| Area | Action |
|---|---|
| Headline | One-sentence value proposition (see §3 Hero) |
| About | Add a 120-word "story" block: why cloud + AI + writing; one human detail |
| Projects | Same case-study template for all 9; lead with the 3 strongest (CloudForge, NexTerra, FasalRaksha); label status honestly |
| Proof | Certificates, hackathon results, role evidence: link or thumbnail every claim |
| Résumé | Keep PDF in sync; add a web-printable résumé page (`/resume`) so it is searchable and ATS-friendly |
| Observatory | Publish 3 notes; add reading time and tags |
| Testimonials | 2–3 one-line quotes from mentors, teammates or club members (with permission) |
| Social | Make GitHub profile README, LinkedIn banner and this site share one visual language (same badge, palette, serif) |

---

## 6. Performance, SEO and QA targets

- **Lighthouse ≥ 95** on Performance, Accessibility, Best Practices, SEO (mobile).
- LCP < 2.0 s: convert all JPEG/PNG to **WebP/AVIF** with `srcset`, preload the hero polaroid and display font.
- JS < 120 KB gzip first load: minify + route-split (or adopt **Vite** or **Astro**, keeping the vanilla code largely as-is).
- Add `sitemap.xml`, `robots.txt`, per-route `<title>`/description (needs real paths, §2.11).
- Test matrix: Chrome / Safari / Firefox, iPhone SE width (360 px), 1440 and 1920 desktop, `prefers-reduced-motion`, keyboard-only, screen reader pass on the nav, palette and project window.
- Add a tiny **Playwright smoke test** (route loads, no console errors, palette opens) to run on each Vercel preview.

---

## 7. Suggested sequence

**Weekend 1 — polish what exists (≈ 6 h):** raise font floor (§2.7) · self-host fonts (§2.10) · delete zips and unused assets (§2.4–5) · rename project HTML files (§2.3) · fix missing Observatory images (§2.2).

**Weekend 2 — identity (≈ 8 h):** proof strip + new hero sentence · timeline academic card · case-study template for the top 3 projects · publish 1–2 Observatory notes · "Now" widget.

**Weekend 3 — signature + SEO (≈ 8 h):** draggable polaroids · contextual cursor · real URL routing with prerendered shells · sitemap/robots · Lighthouse pass · Playwright smoke test.

---

## Files in this pass

```
index.html                      updated  (SEO/social head, noscript, loads enhancements)
app.js                          updated  (1 line: badge image path .png → .svg)
enhancements.css                new
enhancements.js                 new      (edit CONFIG at the top for copy/links)
assets/dangling-transparent.svg new      (lanyard badge)
assets/og-card.jpg              new      (1200×630 social preview, 102 KB)
UPGRADE_PLAN.md                 new      (this file)
README.md                       updated  (architecture notes)
```
