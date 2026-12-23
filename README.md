# Juan Ignacio Saleme · Portfolio 2026

Personal site of a backend and applied AI engineer: a night world drawn in text characters, in Spanish and English.

**Live:** [español](https://juancitoch.github.io/portafolio-2026/) · [English](https://juancitoch.github.io/portafolio-2026/en/)

## Things to try

- **Paste a job offer** and see which of its technologies are in my CV, where I used them, and which are not there. The text never leaves the browser.
- **Send an event** through the AWS diagram and make Lambda fail to see what the queue does.
- **Race** the manual process (3 minutes per record) against the automated one (5 seconds) in real time.
- Press `/` to open the **terminal**: pick a command with the arrows, or ask in your own words ("do you use Rust?", "¿hablás inglés?"). It is a search over the CV, not an AI, and it says when something is not there.
- Light up the stars, or tap the moon to bring the day.

## How it is built

- [Astro](https://astro.build) static site, with no UI framework. GSAP and Lenis for motion, plain canvas for the character world.
- Deterministic logic in `src/lib/`, tested with Node's own test runner.
- Content Security Policy with a hashed inline script. No trackers, no external requests.
- Complete and static with `prefers-reduced-motion`. The content is readable without JavaScript.

## Working with AI

The context lives in folders, not in prompts:

| Path | What it holds |
| --- | --- |
| `CLAUDE.md`, `AGENTS.md` | Project rules for the agents |
| `.claude/skills/estilo-visual/` | Visual style and motion rules |
| `contexto/` | Source of truth for the content and design decisions |
| `PRODUCT.md` | Who the site is for and what it must achieve |

The site shows excerpts of those files, read at build time.

## Commands

Requires Node 22.23 or later.

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Local server at `localhost:4321/portafolio-2026/` |
| `npm test` | Run the tests |
| `npm run build` | Build to `dist/` |
