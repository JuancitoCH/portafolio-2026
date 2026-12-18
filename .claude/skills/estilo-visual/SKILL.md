---
name: estilo-visual
description: Reglas de estilo visual y movimiento del portafolio 2026 (paleta papel/tinta/bermellón, Fraunces + Inter, animaciones de scroll con GSAP). Usar al crear o modificar secciones, estilos o animaciones del sitio.
---

# Estilo visual — Portafolio 2026

## Paleta
- Papel `#f3efe6` · Tinta `#0f0f10` · Bermellón (acento) `#ff4a2b` · Ocre `#d9a441` (capítulo cálido).
- El fondo y el texto cambian por capítulo con `data-bg` / `data-fg` en cada `<section class="chapter">`; el motion los interpola en el `body`.

## Tipografía
- Títulos: Fraunces (variable), tamaños fluidos con `clamp()`.
- Texto: Inter. Etiquetas pequeñas en mayúsculas con `letter-spacing`.

## Movimiento
- Un movimiento principal por pantalla; el resto acompaña. Easing `power3.out` o `none` con `scrub`.
- Todo dentro de `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`.
- Lenis para el scroll, conectado a `ScrollTrigger.update`.
- El estado inicial oculto lo define JS, no CSS.

## Contenido
- Datos en `src/data/cv.ts`, verificados contra `contexto/cv-*.md`. Nunca inventar métricas.
