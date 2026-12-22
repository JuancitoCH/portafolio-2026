@AGENTS.md

# Portafolio 2026 — Juan Ignacio Saleme

Sitio personal, bilingüe (ES en `/`, EN en `/en/`). Objetivo: mostrar experiencia laboral real (no hay proyectos desplegados) con una experiencia visual y artística, y demostrar uso de IA como método de trabajo.

## Stack
- Astro 7 (sitio estático, sin framework de UI) + GSAP (ScrollTrigger, DrawSVG, SplitText) + Lenis (scroll suave).
- Fuentes autoalojadas con @fontsource-variable (Martian Mono para títulos y datos, Inter para texto).
- Estilo: mundo nocturno dibujado en caracteres (canvas ASCII), con tema claro opcional. Ver skill `estilo-visual` y `PRODUCT.md`.
- Despliegue: GitHub Pages en https://juancitoch.github.io/portafolio-2026/ (workflow `.github/workflows/deploy.yml`; el push a `main` no lo dispara solo, se lanza con `gh workflow run deploy.yml --ref main`).

## Cómo trabajamos (contexto en carpetas, no en prompts)
- `contexto/` — fuente de verdad del contenido: CVs, portafolio 2022, decisiones de diseño. Leer antes de escribir copy. No inventar logros: todo número sale de `contexto/cv-*.md`.
- `.claude/skills/` — skills del proyecto. `estilo-visual` define paleta, tipografía y reglas de movimiento.
- `src/data/cv.ts` — datos del sitio extraídos de `contexto/`.

## Reglas
- Las animaciones de scroll viven en `src/scripts/motion.ts`, dentro de `gsap.matchMedia`; con `prefers-reduced-motion` el contenido debe verse completo y estático. Los canvas y el tema tienen su propio script (`ascii-field`, `horizon`, `sigil`, `inventory`, `theme`).
- CSP como `<meta>` en `src/layouts/Base.astro`: un origen externo o script inline nuevo exige cambiarla a propósito.
- El estado inicial "oculto" lo pone JS, nunca CSS (si JS falla, el contenido se ve).
- Accesibilidad: un solo `h1`, contraste AA, SVG decorativos con `aria-hidden`.
- No publicar teléfono. Contacto: email, LinkedIn y GitHub.
- No hacer commit ni push sin que el usuario lo pida.
