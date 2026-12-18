import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createAsciiField } from './ascii-field';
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
    .to('.role', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 1.2)
    .to('.seeking', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 1.4);

  // Scrolling the hero reveals the rest of the world, from the moon toward the left.
  gsap
    .timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=100%', pin: true, scrub: 0.25 } })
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
  const onThemeChange = () => applyTheme(true);
  document.addEventListener('themechange', onThemeChange);

  // ---- Capítulo 1: contador y barras ----
  const counter = document.querySelector<HTMLElement>('.count');
  if (counter) {
    const to = Number(counter.dataset.to);
    const o = { v: 0 };
    counter.textContent = '0';
    gsap.to(o, {
      v: to, ease: 'none', snap: { v: 1 },
      onUpdate: () => (counter.textContent = String(o.v)),
      scrollTrigger: { trigger: '#horas', start: 'top 60%', end: 'center 40%', scrub: 0.6 },
    });
  }
  gsap.from('.bar i', {
    scaleX: 0, stagger: 0.15, ease: 'power3.out', duration: 1.2,
    scrollTrigger: { trigger: '.bars', start: 'top 85%' },
  });

  // ---- Capítulo 2: diagrama que se dibuja ----
  gsap.set('.cloud .wire', { drawSVG: '0%' });
  gsap.set('.cloud .pulse', { autoAlpha: 0 });
  gsap.set('.cloud .node', { autoAlpha: 0, scale: 0.8, transformOrigin: '50% 50%' });
  gsap
    .timeline({ scrollTrigger: { trigger: '.cloud', start: 'top 80%', end: 'bottom 45%', scrub: 0.8 } })
    .to('.cloud .node', { autoAlpha: 1, scale: 1, stagger: 0.12, duration: 0.3 })
    .to('.cloud .wire', { drawSVG: '100%', stagger: 0.12, ease: 'none', duration: 0.4 }, 0.2)
    .to('.cloud .pulse', { autoAlpha: 1, duration: 0.2 });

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

  // ---- Capítulo 4: trayectoria horizontal ----
  const track = document.querySelector<HTMLElement>('.trail-track');
  if (track) {
    gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: { trigger: '#trayectoria', pin: true, scrub: 0.8, end: () => '+=' + track.scrollWidth, invalidateOnRefresh: true },
    });
  }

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
    document.removeEventListener('themechange', onThemeChange);
    world?.destroy();
    sigil?.destroy();
    gsap.ticker.remove(tick);
    lenis.destroy();
    split.revert();
  };
});

// Reduced motion: one complete, static frame of the world. No loop, no lantern, no scroll hijack.
mm.add('(prefers-reduced-motion: reduce)', () => {
  const canvas = document.querySelector<HTMLCanvasElement>('.field');
  if (!canvas) return;
  const world = createAsciiField(canvas, { progress: 1 });
  world.renderOnce();
  const sigilCanvas = document.querySelector<HTMLCanvasElement>('.sigil');
  const sigil = sigilCanvas ? createSigil(sigilCanvas, { assemble: 1 }, false) : null;
  return () => {
    world.destroy();
    sigil?.destroy();
  };
});
