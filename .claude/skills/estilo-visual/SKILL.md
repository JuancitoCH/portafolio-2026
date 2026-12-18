---
name: estilo-visual
description: Visual style and motion rules for the 2026 portfolio (night world drawn in text characters, Martian Mono + Inter, GSAP scroll animation). Use when creating or changing sections, styles or animations of the site.
---

# Visual style: night world in characters

Direction: the page is a night drawn only in text characters; the visitor carries the only light. Inspired by the spirit of text-rendered games (not a copy). See `PRODUCT.md` and the surface brief for the full contract.

## Tokens (src/styles/global.css)
- Ground `--night #070b14`, `--deep #0b1020`, `--ember #140f0a`; text `--moon #dfe8f5`, secondary `--mist #9fb0c8`.
- One warm accent only: `--lantern #ffb454` (ink on it: `--lantern-ink`). No vermilion, no paper.
- Display and data: Martian Mono (`--mono`). Reading text: Inter (`--sans`).
- Frames are 1px lines (`--line`), radius 2px. No kickers, no section numbers.

## Rules
- The ASCII canvas (`.field`) is decorative and `aria-hidden`; all meaningful text is real DOM text.
- Canvas cost stays bounded: 30 fps cap, paused off-screen or in a hidden tab, DPR capped.
- Fine pointers get the lantern (`lantern.ts`); touch gets idle drift plus scroll progress.
- All animation lives in `src/scripts/motion.ts` inside `gsap.matchMedia`. With `prefers-reduced-motion` the world renders as one static frame and content is complete.
- Initial hidden state is set by JS, never CSS.
- One h1, AA contrast, no phone number published.
- Chapters below the hero still use the older layout; task 2 converts them to the glyph vocabulary.
