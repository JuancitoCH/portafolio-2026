import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { inkCursor } from './ink-cursor';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);

const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  // Scroll suave conectado a ScrollTrigger
  const lenis = new Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // ---- Hero: página en blanco -> trazo + nombre ----
  const split = SplitText.create('.name span', { type: 'chars', mask: 'chars' });
  gsap.set(split.chars, { yPercent: 110 });
  gsap.set('.role, .seeking', { autoAlpha: 0, y: 20 });
  gsap.set('.stroke', { drawSVG: '0%' });

  gsap
    .timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=260%', pin: true, scrub: 0.8 },
    })
    .to('.hint', { autoAlpha: 0, duration: 0.15 }, 0)
    .to('.s1', { drawSVG: '100%', ease: 'none', duration: 1 }, 0)
    .to('.s2', { drawSVG: '100%', ease: 'none', duration: 1 }, 0.1)
    .to(split.chars, { yPercent: 0, stagger: 0.04, ease: 'power3.out', duration: 0.5 }, 0.25)
    .to('.role', { autoAlpha: 1, y: 0, duration: 0.3 }, 0.8)
    .to('.seeking', { autoAlpha: 1, y: 0, duration: 0.3 }, 0.9)
    .to({}, { duration: 0.3 });

  // ---- Interacción: rastro de tinta y trazo que sigue al mouse ----
  const stopInk = inkCursor();
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let onMove: ((e: PointerEvent) => void) | null = null;
  if (fine) {
    const qx = gsap.quickTo('.ink', 'x', { duration: 1.2, ease: 'power3.out' });
    const qy = gsap.quickTo('.ink', 'y', { duration: 1.2, ease: 'power3.out' });
    onMove = (e) => {
      qx((e.clientX / window.innerWidth - 0.5) * -28);
      qy((e.clientY / window.innerHeight - 0.5) * -28);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
  }

  // ---- Fondo / texto por capítulo ----
  // Capítulo actual = el último cuyo borde superior ya pasó el 55% del alto de la ventana.
  const themed = gsap.utils.toArray<HTMLElement>('[data-bg]');
  let current: HTMLElement | null = null;
  const applyTheme = () => {
    let next = themed[0];
    for (const sec of themed) {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.55) next = sec;
    }
    if (next !== current) {
      current = next;
      gsap.to('body', { backgroundColor: next.dataset.bg, color: next.dataset.fg, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(next.dataset.bg!.slice(i, i + 2), 16));
      gsap.to('.topbar', { backgroundColor: `rgba(${r}, ${g}, ${b}, 0.82)`, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
    }
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: applyTheme, onRefresh: applyTheme });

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

  // ---- Capítulo 5: marquesina ligada al scroll ----
  gsap.to('.marquee-track', {
    xPercent: -50, ease: 'none',
    scrollTrigger: { trigger: '#stack', start: 'top bottom', end: 'bottom top', scrub: 1 },
  });

  // ---- Titulares: aparecen al entrar ----
  gsap.utils.toArray<HTMLElement>('.chapter h2').forEach((h) => {
    gsap.from(h, { autoAlpha: 0, y: 40, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  return () => {
    stopInk();
    if (onMove) window.removeEventListener('pointermove', onMove);
    gsap.ticker.remove(tick);
    lenis.destroy();
    split.revert();
  };
});
