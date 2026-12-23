import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createAsciiField } from './ascii-field';
import { createHorizon } from './horizon';
import { createLantern } from './lantern';
import { createSigil } from './sigil';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);

const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  // Scroll suave conectado a ScrollTrigger
  // Short glide: enough inertia to feel smooth, not enough to feel late.
  const lenis = new Lenis({ duration: 0.8 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // ---- Hero: a dark world the visitor lights up ----
  const canvas = document.querySelector<HTMLCanvasElement>('.field');
  const field = { progress: 0, intro: 0 };
  const world = canvas ? createAsciiField(canvas, field) : null;
  world?.start();

  // The name resolves out of glyph noise on load (no scroll needed to read it).
  // Display type is monospace, so scrambling never shifts the layout.
  const split = SplitText.create('.name span', { type: 'words,chars' });
  const letters = split.chars as HTMLElement[];
  const real = letters.map((c) => c.textContent ?? '');
  const noise = '.:-=+*#%@';
  const scramble = { p: 0 };
  const paintName = () => {
    const n = letters.length;
    letters.forEach((el, i) => {
      const start = 0.12 + 0.7 * (i / n);
      el.textContent =
        scramble.p >= start + 0.14
          ? real[i]!
          : scramble.p >= start
            ? noise.charAt(Math.floor(Math.random() * noise.length))
            : '\u00a0';
    });
  };
  paintName();
  gsap.set('.role, .seeking', { autoAlpha: 0, y: 16 });

  gsap
    .timeline({ delay: 0.3 })
    .to(scramble, { p: 1, duration: 1.6, ease: 'power1.inOut', onUpdate: paintName }, 0)
    .to(field, { intro: 0.28, duration: 2.4, ease: 'power2.out' }, 0)
    .to('.role', { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.7)
    .to('.seeking', { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.85);

  // Scrolling the hero reveals the rest of the world, from the moon toward the left.
  gsap
    .timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=100%', pin: true, scrub: 0.25, refreshPriority: 2 } })
    .to('.hint', { autoAlpha: 0, duration: 0.15 }, 0)
    .to(field, { progress: 1, ease: 'none', duration: 1 }, 0);

  // ---- Interaction: the pointer is the lantern ----
  const stopLantern = createLantern((x, y) => world?.setPointer(x, y));

  // ---- Fondo / texto por capítulo ----
  // Capítulo actual = el último cuyo borde superior ya pasó el 55% del alto de la ventana.
  const themed = gsap.utils.toArray<HTMLElement>('[data-bg]');
  let current: HTMLElement | null = null;
  const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const applyTheme = (force = false) => {
    let next = themed[0];
    for (const sec of themed) {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.55) next = sec;
    }
    if (next !== current || force) {
      current = next;
      const bg = cssVar(next.dataset.bg!);
      gsap.to('body', { backgroundColor: bg, color: cssVar('--moon'), duration: force ? 0.4 : 0.7, ease: 'power2.out', overwrite: 'auto' });
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
      gsap.to('.topbar', { backgroundColor: `rgba(${r}, ${g}, ${b}, 0.9)`, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
    }
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => applyTheme(), onRefresh: () => applyTheme() });
  // Tools that open or grow (files, results, logs) move everything below them.
  const onLayout = () => ScrollTrigger.refresh();
  document.addEventListener('layout:change', onLayout);
  const onThemeChange = () => applyTheme(true);
  document.addEventListener('themechange', onThemeChange);

  // ---- Capítulo 1: contador y barras ----
  const counter = document.querySelector<HTMLElement>('.count');
  if (counter) {
    const to = Number(counter.dataset.to);
    const o = { v: 0 };
    counter.textContent = '0';
    // Runs once on its own: tied to scroll it could stop on a number that is not the real one.
    gsap.to(o, {
      v: to, ease: 'power2.out', duration: 1.4, snap: { v: 1 },
      onUpdate: () => (counter.textContent = String(o.v)),
      scrollTrigger: { trigger: '.hours', start: 'top 80%', once: true },
    });
  }
  gsap.from('.bar i', {
    scaleX: 0, stagger: 0.15, ease: 'power3.out', duration: 1.2,
    scrollTrigger: { trigger: '.bars', start: 'top 85%' },
  });

  // ---- Capítulo 2: diagrama que se dibuja ----
  // Only the diagram on screen (wide or stacked) is animated; the hidden one stays complete.
  const cloud = gsap.utils.toArray<SVGSVGElement>('.cloud').find((el) => getComputedStyle(el).display !== 'none')!;
  const part = (name: string) => cloud.querySelectorAll(name);
  gsap.set(part('.wire'), { drawSVG: '0%' });
  gsap.set(part('.pulse'), { autoAlpha: 0 });
  gsap.set(part('.node'), { autoAlpha: 0, scale: 0.8, transformOrigin: '50% 50%' });
  gsap
    .timeline({ scrollTrigger: { trigger: cloud, start: 'top bottom', end: 'top 82%', scrub: 0.3 } })
    .to(part('.node'), { autoAlpha: 1, scale: 1, stagger: 0.12, duration: 0.3 })
    .to(part('.wire'), { drawSVG: '100%', stagger: 0.12, ease: 'none', duration: 0.4 }, 0.2)
    .to(part('.pulse'), { autoAlpha: 1, duration: 0.2 });

  // ---- Resumen, casos y proyectos: entran escalonados ----
  const reveal = (targets: string, trigger: string) =>
    gsap.from(targets, {
      autoAlpha: 0, y: 50, stagger: 0.12, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger, start: 'top 82%' },
    });
  reveal('.fact', '.facts');
  reveal('.case', '.cases');
  reveal('.project', '.projects-grid');

  // ---- Capítulo 3: el árbol "se escribe" ----
  gsap.from('.tree .tl', {
    autoAlpha: 0, x: -16, stagger: 0.12, ease: 'power2.out',
    scrollTrigger: { trigger: '.tree', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 },
  });

  // ---- Horizontes: el mar sube al llegar a cada uno ----
  const horizons = gsap.utils.toArray<HTMLCanvasElement>('.horizon').map((el) => {
    const swell = { rise: 0 };
    gsap.to(swell, { rise: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 45%', scrub: 0.4 } });
    return createHorizon(el, swell, true);
  });

  // ---- Herramientas: el círculo se arma con el scroll y las escuelas entran una a una ----
  const sigilCanvas = document.querySelector<HTMLCanvasElement>('.sigil');
  const sigilState = { assemble: 0 };
  const sigil = sigilCanvas ? createSigil(sigilCanvas, sigilState, true) : null;
  sigil?.start();
  gsap.to(sigilState, {
    assemble: 1, ease: 'none',
    scrollTrigger: { trigger: '.grim', start: 'top 88%', end: 'top 30%', scrub: 0.6 },
  });
  gsap.from('.school', {
    autoAlpha: 0, y: 30, stagger: 0.12, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: '.runes', start: 'top 85%' },
  });

  // ---- Titulares: aparecen al entrar ----
  gsap.utils.toArray<HTMLElement>('.chapter h2').forEach((h) => {
    gsap.from(h, { autoAlpha: 0, y: 40, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  return () => {
    stopLantern();
    document.removeEventListener('layout:change', onLayout);
    document.removeEventListener('themechange', onThemeChange);
    world?.destroy();
    sigil?.destroy();
    horizons.forEach((h) => h.destroy());
    gsap.ticker.remove(tick);
    lenis.destroy();
    split.revert();
  };
});

// Career: sideways and pinned on wide screens, a plain vertical list on small ones (see the 860px rule in global.css).
mm.add('(prefers-reduced-motion: no-preference) and (min-width: 861px)', () => {
  const track = document.querySelector<HTMLElement>('.trail-track');
  if (!track) return;
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    // Created after the triggers below it on the page, so it must be measured before them.
    scrollTrigger: { trigger: '#trayectoria', pin: true, scrub: 0.3, end: () => '+=' + distance(), invalidateOnRefresh: true, refreshPriority: 1 },
  });
});
mm.add('(prefers-reduced-motion: no-preference) and (max-width: 860px)', () => {
  gsap.utils.toArray<HTMLElement>('.card').forEach((card) => {
    gsap.from(card, { autoAlpha: 0, y: 40, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
  });
});

// Reduced motion: one complete, static frame of the world. No loop, no lantern, no scroll hijack.
mm.add('(prefers-reduced-motion: reduce)', () => {
  const canvas = document.querySelector<HTMLCanvasElement>('.field');
  if (!canvas) return;
  const world = createAsciiField(canvas, { progress: 1 });
  world.renderOnce();
  const sigilCanvas = document.querySelector<HTMLCanvasElement>('.sigil');
  const sigil = sigilCanvas ? createSigil(sigilCanvas, { assemble: 1 }, false) : null;
  const horizons = gsap.utils.toArray<HTMLCanvasElement>('.horizon').map((el) => createHorizon(el, { rise: 1 }, false));
  return () => {
    world.destroy();
    horizons.forEach((h) => h.destroy());
    sigil?.destroy();
  };
});
