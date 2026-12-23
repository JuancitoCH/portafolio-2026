---
name: estilo-visual
description: Visual style and motion rules for the 2026 portfolio (night world drawn in text characters with a light day theme, Martian Mono + Inter, GSAP scroll animation, interactive stars, rune circle). Use when creating or changing sections, styles or animations of the site.
---

# Visual style: night world in characters

Direction: the page is a night drawn only in text characters; the visitor carries the only light. Inspired by the spirit of text-rendered games (not a copy). See `PRODUCT.md` and `.impeccable/surfaces/` for the full contract.

## Tokens (src/styles/global.css)
- Dark (default): ground `--night #070b14`, `--deep #0b1020`, `--ember #140f0a`; text `--moon #dfe8f5`, secondary `--mist #9fb0c8`.
- Light ("day") lives in `html[data-theme='light']` and overrides the same variables (`--night #f4f1ea`, `--moon #14182a`, `--lantern #a8480a`). Never hardcode colors in components; use the variables so both themes work.
- One warm accent: `--lantern` (ink on it: `--lantern-ink`). Stars use a cool cyan so a lit star never reads as the accent.
- Display and data: Martian Mono (`--mono`). Reading text: Inter (`--sans`). No serif.
- Frames are 1px lines (`--line`), radius 2px. No kickers or section numbers (only the snapshot and stack chapters keep one).

## Interactions (each in its own script)
- `ascii-field.ts`: hero world. Click a star to light it (cyan, halo, constellation lines); click the moon to toggle the theme. Light theme turns the moon into a sun and adds drifting ASCII clouds.
- `horizon.ts`: the same sea as strips between chapters (`.horizon`) and, with `data-moon`, the closing scene in contact. Wave size is in pixels so phones show the same waves.
- Touch: a tap on the hero brings the lantern to the finger; canvases disable the tap highlight (it would flash the whole screen).
- `theme.ts`: `getTheme/setTheme/toggleTheme`, persists to `localStorage('theme')`, emits `themechange`. The inline head script in `Base.astro` applies it before paint and is allowed by hash in the CSP; change that script and the hash updates by itself.
- `sigil.ts` + `inventory.ts`: rune circle for the stack (one ring per group, one arc per tool, 55 tools from the CV). Awakened state lives in `inventory.ts`; events `runes:toggle`, `runes:hover`, `runes:request`.
- `lantern.ts`: fine pointers only.
- Tools a visitor can use: `fit.ts` (job offer vs CV, wakes the matching runes), `flow.ts` (AWS event simulator), `race.ts` (3 min vs 5 s in real time), `terminal.ts` (`/` opens it with the command list; command names are English in both languages, Spanish words work as aliases; questions go through `src/lib/ask.ts`). A question that fails goes to `tests/ask.test.ts` first, then to the pattern. Pure logic lives in `src/lib/` with tests. They never claim more than the CV and say so when something is a simulation.
- `--spark` (cyan) marks what the visitor switched on; `--alarm` only marks a failure in the simulator. Amber stays the accent.
- Anything that changes the page height must emit `layout:change` so pinned sections are measured again.

## Buttons
One ASCII family: `.btn`, `.grim-all`, `.school-btn`, `.contact a` render `[ label ]` and `[>label<]` on hover/focus. Primary is lantern-colored; ghost is neutral. Reuse these classes, do not invent new button styles.

## Rules
- Decorative canvases are `aria-hidden`; all meaningful text is real DOM text.
- Canvas cost stays bounded: 30 fps cap, paused off-screen or in a hidden tab, DPR capped at 1.5 (2 on narrow canvases).
- All scroll animation lives in `src/scripts/motion.ts` inside `gsap.matchMedia`. With `prefers-reduced-motion` the world renders as one static frame, the rune circle is static and complete, and content is fully visible.
- Initial hidden state is set by JS, never CSS. Animate containers, not items that have CSS transitions.
- One h1, AA contrast in both themes, no phone number published.
- Security: CSP is a meta tag in `Base.astro`. A new external origin or inline script needs a deliberate change there.
