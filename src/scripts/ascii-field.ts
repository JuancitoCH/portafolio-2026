// A night world drawn only in text characters. Decorative: the canvas is aria-hidden and carries no information.
// Cost is bounded: 30 fps cap, paused off-screen or in a hidden tab, grid size derived from the viewport.

const RAMP = ' .:-=+*#%@';
const STEPS = 8;
const FPS_GAP = 33;

type RGB = [number, number, number];

const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(v + (b[i]! - v) * t)) as RGB;
const palette = (from: RGB, to: RGB) =>
  Array.from({ length: STEPS }, (_, i) => `rgb(${mix(from, to, i / (STEPS - 1)).join(',')})`);

// Cool moonlight for the world, warm amber where the lantern reaches.
const COOL = palette([34, 52, 82], [223, 232, 245]);
const WARM = palette([122, 84, 34], [255, 196, 118]);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const hash = (x: number, y: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

export interface FieldState {
  /** 0 = dark world, 1 = fully revealed. Driven by the hero scroll timeline. */
  progress: number;
  /** Optional time-based floor so the first screen is never an empty world. */
  intro?: number;
}

export function createAsciiField(canvas: HTMLCanvasElement, state: FieldState) {
  const ctx = canvas.getContext('2d')!;
  let W = 0;
  let H = 0;
  let cw = 0;
  let ch = 0;
  let cols = 0;
  let rows = 0;
  let raf = 0;
  let running = false;
  let visible = true;
  let last = 0;

  const pointer = { x: 0, y: 0, active: false };
  const lantern = { x: 0, y: 0, power: 0.55 };
  const buckets: number[][] = Array.from({ length: STEPS * 2 }, () => []);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const font = W < 640 ? 12 : 14;
    ctx.font = `${font}px 'Martian Mono Variable', ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    cw = font * 0.78;
    ch = Math.round(font * 1.55);
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    if (!lantern.x) {
      lantern.x = W * 0.5;
      lantern.y = H * 0.62;
    }
  };

  const draw = (now: number) => {
    const time = now / 1000;
    const P = Math.max(state.progress, state.intro ?? 0);
    ctx.clearRect(0, 0, W, H);
    for (const b of buckets) b.length = 0;

    // Lantern: follows the pointer; otherwise drifts, and scroll progress pushes it across the world.
    const targetX = pointer.active ? pointer.x : W * (0.46 + 0.32 * Math.sin(time * 0.25 + P * 4));
    const targetY = pointer.active ? pointer.y : H * (0.62 + 0.1 * Math.sin(time * 0.37));
    lantern.x += (targetX - lantern.x) * 0.1;
    lantern.y += (targetY - lantern.y) * 0.1;
    lantern.power += ((pointer.active ? 1 : 0.55) - lantern.power) * 0.08;

    const moonX = W * 0.78;
    const moonY = H * 0.24;
    const moonR = Math.min(W, H) * 0.09;
    const reach = Math.min(W, H) * 0.3;

    for (let y = 0; y < rows; y++) {
      const py = (y + 0.5) * ch;
      const ny = py / H;
      for (let x = 0; x < cols; x++) {
        const px = (x + 0.5) * cw;
        const nx = px / W;

        const ridge =
          0.6 + 0.09 * Math.sin(nx * 5.2 + time * 0.22) + 0.045 * Math.sin(nx * 13.1 - time * 0.35) + 0.02 * Math.sin(nx * 31 + time * 0.6);
        // The world is revealed from the moon (right) toward the left as the visitor scrolls.
        const reveal = clamp01(P * 1.5 - (1 - nx) * 0.5);

        let v = 0;
        if (ny < ridge) {
          const h = hash(x, y);
          if (h > 0.986) v = Math.max(0, 0.3 + 0.25 * Math.sin(time * 1.4 + h * 60));
        } else {
          const depth = ny - ridge;
          v = (0.16 + 0.5 * smooth(0, 0.35, depth)) * smooth(0, 0.02, depth);
          v += 0.12 * Math.sin(nx * 38 + ny * 22 + time * 1.3) * smooth(0.02, 0.2, depth);
          if (depth < 0.018) v = Math.max(v, 0.55);
          v *= reveal;
        }

        const dm = Math.hypot(px - moonX, py - moonY);
        if (dm < moonR) v = Math.max(v, 0.62 + 0.38 * (1 - dm / moonR));
        else if (dm < moonR * 2.4) {
          const t = 1 - (dm - moonR) / (moonR * 1.4);
          v += 0.28 * t * t;
        }

        // The lantern reveals drifting texture even where the world is still dark.
        const dl = Math.hypot(px - lantern.x, py - lantern.y) / reach;
        const light = Math.exp(-dl * dl * 2.4) * lantern.power;
        if (light > 0.02) {
          const drift = 0.5 + 0.5 * Math.sin(x * 0.9 + y * 1.7 + time * 1.2) * Math.cos(y * 0.6 - time * 0.7);
          v += light * (0.2 + 0.6 * drift);
        }

        v = Math.min(1, v * 0.9);
        const g = Math.round(v * (RAMP.length - 1));
        if (g <= 0) continue;
        const level = Math.min(STEPS - 1, Math.floor(v * STEPS));
        buckets[level + (light > 0.14 ? STEPS : 0)]!.push(((y * cols + x) << 4) | g);
      }
    }

    for (let i = 0; i < buckets.length; i++) {
      const list = buckets[i]!;
      if (!list.length) continue;
      ctx.fillStyle = i < STEPS ? COOL[i]! : WARM[i - STEPS]!;
      for (const packed of list) {
        const cell = packed >> 4;
        const cy = (cell / cols) | 0;
        const cx = cell - cy * cols;
        ctx.fillText(RAMP.charAt(packed & 15), (cx + 0.5) * cw, cy * ch);
      }
    }
  };

  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden || t - last < FPS_GAP) return;
    last = t;
    draw(t);
  };

  const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
  io.observe(canvas);

  const onResize = () => {
    resize();
    if (!running) draw(performance.now());
  };
  window.addEventListener('resize', onResize);
  // Fonts load after first paint; redraw so glyph shapes match.
  document.fonts?.ready.then(onResize);
  resize();

  return {
    start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    renderOnce() {
      draw(performance.now());
    },
    /** Pointer in viewport coordinates; pass null when it leaves. */
    setPointer(clientX: number | null, clientY: number | null) {
      if (clientX === null || clientY === null) {
        pointer.active = false;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
    },
  };
}
