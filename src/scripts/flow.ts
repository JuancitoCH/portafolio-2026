// Event simulator on the cloud diagram: plays the steps of `planFlow` on whichever diagram is visible.
import { gsap } from 'gsap';
import { planFlow, type Source, type Step } from '../lib/flow';
import { el, ui } from './ui';

const log = document.querySelector<HTMLElement>('.sim-log');
const buttons = document.querySelectorAll<HTMLButtonElement>('.sim [data-source]');
const fail = document.querySelector<HTMLInputElement>('.sim-fail');
let run = 0;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const clear = () => document.querySelectorAll('.cloud .on, .cloud .bad').forEach((n) => n.classList.remove('on', 'bad'));

function travel(svg: SVGSVGElement, step: Step) {
  const path = svg.querySelectorAll<SVGPathElement>('.wire')[step.wire!]!;
  const packet = svg.querySelector<SVGTextElement>('.packet')!;
  const length = path.getTotalLength();
  const pos = { at: step.reverse ? length : 0 };
  packet.classList.toggle('bad', !!step.bad);
  const place = () => {
    const p = path.getPointAtLength(pos.at);
    packet.setAttribute('x', String(p.x));
    packet.setAttribute('y', String(p.y));
  };
  place();
  packet.style.opacity = '1';
  return new Promise<void>((done) => {
    gsap.to(pos, {
      at: step.reverse ? 0 : length, duration: 0.7, ease: 'power1.inOut', onUpdate: place,
      onComplete: () => {
        packet.style.opacity = '0';
        done();
      },
    });
  });
}

async function play(source: Source) {
  const id = ++run; // a new click replaces the run in progress
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  clear();
  log!.replaceChildren();
  // The event is only worth sending if the diagram is on screen.
  const lab = document.querySelector('.lab')!;
  const view = lab.querySelector('.diagrams')!.getBoundingClientRect();
  if (view.bottom > innerHeight || view.top < 60) {
    // Tweened by hand: the native smooth scroll and Lenis cancel each other.
    const pos = { y: scrollY };
    const y = lab.getBoundingClientRect().top + scrollY - 64;
    await gsap.to(pos, { y, duration: calm ? 0 : 0.5, ease: 'power2.inOut', onUpdate: () => window.scrollTo(0, pos.y) });
    window.scrollTo(0, y);
    if (id !== run) return;
  }
  for (const step of planFlow(source, !!fail?.checked)) {
    const svg = Array.from(document.querySelectorAll<SVGSVGElement>('.cloud')).find((s) => getComputedStyle(s).display !== 'none');
    if (!svg) return;
    if (step.wire !== undefined && !calm) await travel(svg, step);
    if (id !== run) return;
    clear();
    const node = svg.querySelector(`[data-node="${step.node}"]`);
    node?.classList.add('on');
    node?.classList.toggle('bad', !!step.bad);
    log!.append(el('p', ui.steps[step.key], step.bad ? 'bad' : ''));
    log!.scrollTop = log!.scrollHeight;
    await wait(calm ? 150 : 550);
    if (id !== run) return;
  }
}

buttons.forEach((b) =>
  b.addEventListener('click', async () => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const mine = run + 1;
    await play(b.dataset.source as Source);
    if (run === mine) b.setAttribute('aria-pressed', 'false');
  }),
);
