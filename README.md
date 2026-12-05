<div align="center">
  <img src="./assets/README-BANNER.svg" alt="Dishti Patel — One Identity, Three Worlds" width="100%">
</div>

<p align="center">
  <a href="https://dishti-patel.vercel.app/">Live portfolio</a> ·
  <a href="https://github.com/Dishti-ec">GitHub</a> ·
  <a href="https://www.linkedin.com/in/dishti-patel">LinkedIn</a> ·
  <a href="mailto:dishti.271@gmail.com">Email</a> ·
  <a href="./assets/DISHTI%20PATEL%20-%20CV.pdf">Résumé</a>
</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=1A1A1A">
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=1A1A1A">
  <img alt="Formspree" src="https://img.shields.io/badge/Formspree-EF5A36?style=flat-square">
  <img alt="Git" src="https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white">
</p>

## Archive Index

- [About](#about)
- [Interface Preview](#interface-preview)
- [The Three Worlds](#the-three-worlds)
- [Selected Projects](#selected-projects)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Local Development](#local-development)
- [Content Governance](#content-governance)
- [Publishing Checklist](#publishing-checklist)
- [Connect](#connect)

## About

This repository contains Dishti Patel's personal portfolio: an editorial, dependency-light website that combines a professional archive, an engineering project workshop and a personal observatory.

The implementation uses static HTML, CSS and vanilla JavaScript. GSAP 3.15 and its Observer plugin are loaded from jsDelivr only for Observatory motion and navigation. The rest of the interface does not require a framework or build step.

## Interface Preview

Genuine captures from the local implementation:

| 01 / Archive | 02 / Workshop | 03 / Observatory |
|---|---|---|
| <img src="./assets/preview-archive.png" alt="Portfolio Archive preview" width="390"> | <img src="./assets/preview-workshop.png" alt="Project Workshop preview" width="390"> | <img src="./assets/preview-observatory.png" alt="Observatory preview" width="390"> |

## The Three Worlds

| World | Route | Purpose |
|---|---|---|
| **Archive** | `#/` | Professional profile, academic snapshot, roles, project desktop, field notes and contact |
| **Workshop** | `#/workshop` | Nine-project directory with domain filters, search, grid/list layouts and case-study workspaces |
| **Observatory** | `#/observatory` | Full-screen thought archive with category filters and wheel, touch and keyboard navigation |

The Archive and Workshop share an editorial ivory-and-navy visual language, while the Observatory adds a darker, atmospheric reading experience. Archive theme preference is persisted in local storage.

## Selected Projects

| Project | Domain | Status |
|---|---|---|
| [NexTerra](https://next-erra.vercel.app/) | Urban heat planning | Interactive browser demo with illustrative data |
| [CloudForge](https://cloud-forge-umber.vercel.app/) | Cloud learning | Gamified prototype; live AWS and AI integrations are not supplied |
| [Carbon Credits Ecosystem](https://carbon-credits-ecosystem.vercel.app/) | Climate finance | Prototype with seeded and simulated records |
| [PRAVAHA](https://pravaha-kc.vercel.app/) | E-waste traceability | Public demo; network and integration claims remain unverified |
| [Triology](https://dishti-ec.github.io/triology-blog/) | Collaborative publishing | Static shared scrapbook |
| [TETRA 038 / FasalRaksha](https://tetra038.vercel.app/) | AgriTech / computer vision | Public concept demo; model and hardware implementation are not source-verified |

The full Workshop registry also includes Urvara, Kanadshield and Cognivault. Project pages distinguish implemented behavior, supplied prototypes and proposed concepts rather than presenting simulations or target metrics as verified outcomes.

## Technology Stack

- **Core:** HTML5, CSS3, JavaScript
- **Motion:** GSAP 3.15 and GSAP Observer
- **Delivery:** Static hosting; no framework or package build required
- **Forms:** Formspree endpoint configured in `app.js`
- **Assets:** Local imagery, SVG, PDFs and embedded HTML previews
- **Version control:** Git and GitHub

## Architecture

```text
index.html
├── app.js                 # Routes, registries, project data and interactions
├── styles.css             # Shared tokens, layout systems and responsive UI
├── enhancements.js        # Additive layer: command palette, status chip, marquee, tilt, progress bar
├── enhancements.css       # Enhancement styles; motion respects reduced-motion preference
├── UPGRADE_PLAN.md        # Audit and roadmap
└── assets/
    ├── images/            # Personal, role and project imagery
    ├── previews/          # Project-specific visual captures
    └── DISHTI PATEL - CV.pdf
```

### Core data surfaces

- `projectRegistry` defines the Workshop catalog, project metadata and verified demo status.
- `projectDocuments` holds case-study/reference-sheet content.
- `fieldNotes` governs public competition and event records.
- Hash routes provide static-host-friendly navigation:
  - `#/`
  - `#/workshop`
  - `#/workshop/<project-slug>`
  - `#/observatory`

## Local Development

No package installation is required.

```bash
# Clone the repository
git clone https://github.com/Dishti-ec/Dishti-Patel.git
cd Dishti-Patel

# Serve locally
npx serve .
```

Open `http://localhost:3000`, or use another static server. Opening `index.html` directly also works for most navigation, but local HTTP serving is recommended for consistent asset and module behavior.

## Content Governance

- Public Field Notes require a confirmed result and supporting evidence.
- Project capabilities must be labelled as implemented, supplied, simulated or proposed.
- Unverified achievements, missing project claims and target metrics stay out of public copy.
- Form IDs are safe for static-client use; private API keys must never be committed.

## Publishing Checklist

- [ ] Replace local placeholder assets with approved personal and project media.
- [ ] Confirm project contributors and source-backed capabilities.
- [ ] Verify achievement organizers, years, roles and evidence.
- [ ] Confirm the live GSAP and Observer versions loaded in `index.html`.
- [ ] Verify the Formspree recipient and submit a test from HTTPS.
- [ ] Test Archive, Workshop, Observatory and project routes at desktop and mobile sizes.
- [ ] Run keyboard and reduced-motion checks.
- [ ] Configure a repository social-preview image that matches this README banner.
- [ ] Add a license if the repository's reuse terms should be published.

## Connect

- **Portfolio:** https://dishti-patel.vercel.app/
- **GitHub:** https://github.com/Dishti-ec
- **LinkedIn:** https://www.linkedin.com/in/dishti-patel
- **Email:** mailto:dishti.271@gmail.com
- **Résumé:** [`DISHTI PATEL - CV.pdf`](./assets/DISHTI%20PATEL%20-%20CV.pdf)
