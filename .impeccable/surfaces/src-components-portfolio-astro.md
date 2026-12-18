---
version: 1
slug: "src-components-portfolio-astro"
primary_target: "src/components/Portfolio.astro"
related_targets: ["src/pages/index.astro","src/pages/en/index.astro"]
---

# Surface brief: portfolio (ES `/` and EN `/en/`)

Scope: the whole site, built in small tasks. Task 1: foundations (type, color, lantern) and the first viewport. Task 2: chapters in the same glyph vocabulary. Then SEO, security, performance.
Mode: Experience (the artifact leads; chrome recedes).
Audience and job: recruiters and tech leads decide in about a minute whether to interview the owner (see PRODUCT.md). Role, availability, CV and contact stay reachable at all times.
Proof: TechBite numbers, Cartera live demo, public repos. No invented claims.
Constraints: real DOM text for everything meaningful; decorative canvas is aria-hidden; prefers-reduced-motion gives a static complete frame; works on touch; bounded canvas cost (fps cap, pause off-screen).
Open decisions: none for task 1. Display type is a monospace so glyph scrambling never shifts layout; body stays a readable sans.

## Direction contract

THESIS: The page is a night world drawn only in text characters, and the visitor carries the only light. It refuses the editorial-cream, serif-display portfolio.

OWN-WORLD: Deep blue-black ground, cold moon-white text, one lantern-amber accent that appears only where light lands. A monospace display face and a plain sans for reading. Square 1px frames, box-drawing and ramp glyphs (` .:-=+*#%@`) as the only ornament.

STORY: A recruiter lands in darkness, moves the mouse (or scrolls) and the world lights up around the cursor. The name resolves out of glyph noise, role and availability follow, CV and contact are one click away. They believe this person builds with care, and write to him.

FIRST VIEWPORT: Full-bleed glyph field: a moon of characters upper right, a drifting ridge and river of characters below it, the lantern following the pointer (idle drift or scroll on touch). Name bottom-left in large monospace, then role and the line about the roles he seeks. Fixed bar: initials, availability, CV, contact, ES/EN. No kicker above the name.

FORM: Interactive text-character world in the spirit of games rendered entirely in characters. seed: none (pinned) "enfocarlo un poco en un diseño ASCII interactivo"

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
