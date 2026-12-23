// A night world drawn only in text characters. Decorative: the canvas is aria-hidden and carries no information.
// Interactive extras: tap a star to light it (lit stars join into a constellation), tap the moon to switch theme.
// Cost is bounded: 30 fps cap, paused off-screen or in a hidden tab, grid size derived from the viewport.
import { getTheme, toggleTheme } from './theme';

export const RAMP = ' .:-=+*#%@';
export const STEPS = 8;
const FPS_GAP = 33;

type RGB = [number, number, number];

const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(v + (b[i]! - v) * t)) as RGB;
const palette = (from: RGB, to: RGB) =>
  Array.from({ length: STEPS }, (_, i) => `rgb(${mix(from, to, i / (STEPS - 1)).join(',')})`);

// Night: cool moonlight, warm amber where the lantern reaches. Day: ink on paper, with a burnt-orange sun.
export const COOL = { dark: palette([34, 52, 82], [223, 232, 245]), light: palette([214, 212, 204], [24, 32, 60]) };
// Lit stars get their own cold cyan so a tap clearly reads as "on" (amber stays the lantern's color).
const STAR = palette([30, 110, 140], [190, 248, 255]);
export const WARM = { dark: palette([122, 84, 34], [255, 196, 118]), light: palette([232, 196, 140], [160, 64, 4]) };

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const hash = (x: number, y: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
// Day clouds: soft blobs drifting right and wrapping around. [y, scale, speed, offset]
const CLOUDS: Array<[number, number, number, number]> = [
  [0.1, 1, 0.006, 0.1],
  [0.24, 1.25, 0.004, 0.55],
  [0.4, 0.9, 0.0075, 0.85],
  [0.17, 0.7, 0.0095, 1.1],
];
const BLOBS: Array<[number, number, number, number]> = [
  [0, 0, 0.09, 0.034],
  [0.07, 0.01, 0.07, 0.028],
  [-0.07, 0.012, 0.065, 0.026],
  [0.02, -0.022, 0.05, 0.03],
];
const cloudAt = (nx: number, ny: number, time: number) => {
  let d = 0;
  for (const [cy, s, sp, off] of CLOUDS) {
    const cx = ((off + time * sp) % 1.5) - 0.25;
    for (const [bx, by, rx, ry] of BLOBS) {
      const ex = (nx - cx - bx * s) / (rx * s);
      const ey = (ny - cy - by * s) / (ry * s);
      const k = 1 - (ex * ex + ey * ey);
      if (k > d) d = k;
    }
  }
  return d;
};
/** Narrow screens show a shorter stretch of a lower sea: the same waves, cropped instead of squeezed. */
const ridgeAt = (nx: number, time: number, base: number) =>
  base + 0.09 * Math.sin(nx * 5.2 + time * 0.22) + 0.045 * Math.sin(nx * 13.1 - time * 0.35) + 0.02 * Math.sin(nx * 31 + time * 0.6);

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
  let narrow = false;
  let zoom = 1;
  let base = 0.6;
  let touchTimer = 0;

  const pointer = { x: 0, y: 0, active: false };
  const lantern = { x: 0, y: 0, power: 0.55 };
  const buckets: number[][] = Array.from({ length: STEPS * 3 }, () => []);
  /** Stars the visitor lit, in the order they were lit (the constellation follows that order). */
  const lit = new Map<string, { x: number; y: number; t0: number }>();

  const moon = () => ({ x: W * 0.78, y: H * 0.24, r: Math.min(W, H) * 0.09 });

  const resize = (force = true) => {
    const rect = canvas.getBoundingClientRect();
    // Phones fire resize when the address bar hides; resetting the canvas then would flash an empty frame.
    if (!force && rect.width === W && rect.height === H) return;
    narrow = rect.width < 640;
    zoom = narrow ? 0.55 : 1;
    base = narrow ? 0.68 : 0.6;
    const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 2 : 1.5);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const font = narrow ? 10 : 14;
    ctx.font = `${font}px 'Martian Mono Variable', ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    cw = font * 0.78;
    ch = Math.round(font * 1.55);
    const nextCols = Math.ceil(W / cw);
    if (cols && nextCols !== cols) lit.clear(); // star cells are tied to the grid
    cols = nextCols;
    rows = Math.ceil(H / ch);
    if (!lantern.x) {
      lantern.x = W * 0.5;
      lantern.y = H * 0.62;
    }
  };

  const isStar = (x: number, y: number, time: number) =>
    x >= 0 && y >= 0 && x < cols && y < rows && hash(x, y) > 0.986 && ((y + 0.5) * ch) / H < ridgeAt((((x + 0.5) * cw) / W) * zoom, time, base) - 0.02;

  /** tone: 0 = cool ramp, 1 = warm ramp, 2 = lit-star cyan. */
  const push = (x: number, y: number, level: number, tone: 0 | 1 | 2, g: number) => {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    buckets[level + tone * STEPS]!.push(((y * cols + x) << 4) | g);
  };

  const draw = (now: number) => {
    const time = now / 1000;
    const light = getTheme() === 'light';
    const cool = COOL[light ? 'light' : 'dark'];
    const warm = WARM[light ? 'light' : 'dark'];
    const P = Math.max(state.progress, state.intro ?? 0);
    ctx.clearRect(0, 0, W, H);
    for (const b of buckets) b.length = 0;

    // Lantern: follows the pointer; otherwise drifts, and scroll progress pushes it across the world.
    const targetX = pointer.active ? pointer.x : W * (0.46 + 0.32 * Math.sin(time * 0.25 + P * 4));
    const targetY = pointer.active ? pointer.y : H * (0.62 + 0.1 * Math.sin(time * 0.37));
    lantern.x += (targetX - lantern.x) * 0.1;
    lantern.y += (targetY - lantern.y) * 0.1;
    lantern.power += ((pointer.active ? 1 : 0.55) - lantern.power) * 0.08;

    const { x: moonX, y: moonY, r: moonR } = moon();
    const reach = Math.min(W, H) * 0.3;

    for (let y = 0; y < rows; y++) {
      const py = (y + 0.5) * ch;
      const ny = py / H;
      for (let x = 0; x < cols; x++) {
        const px = (x + 0.5) * cw;
        const nx = px / W;

        const wx = nx * zoom;
        const ridge = ridgeAt(wx, time, base);
        // The world is revealed from the moon (right) toward the left as the visitor scrolls.
        // Narrow screens have no pointer to light the sea, so it starts mostly visible.
        const reveal = narrow ? clamp01(P * 1.9 + 0.2 - (1 - nx) * 0.15) : clamp01(P * 1.5 - (1 - nx) * 0.5);

        let v = 0;
        if (ny < ridge) {
          const h = hash(x, y);
          // Stars belong to the night; by day the sky is empty. Lit stars are drawn separately.
          if (!light && h > 0.986 && !lit.has(`${x},${y}`)) v = Math.max(0, 0.3 + 0.25 * Math.sin(time * 1.4 + h * 60));
        } else {
          const depth = ny - ridge;
          v = (0.16 + 0.5 * smooth(0, 0.35, depth)) * smooth(0, 0.02, depth);
          v += (narrow ? 0.2 : 0.12) * Math.sin(wx * 38 + ny * 22 + time * 1.3) * smooth(0.02, 0.2, depth);
          if (depth < 0.018) v = Math.max(v, 0.55);
          v *= reveal;
        }

        const dm = Math.hypot(px - moonX, py - moonY);
        const inMoon = dm < moonR;
        if (light && ny < ridge && dm > moonR * 1.15) {
          const cd = cloudAt(nx, ny, time);
          if (cd > 0) v = Math.max(v, 0.2 + 0.3 * Math.min(1, cd * 1.8));
        }
        if (inMoon) v = Math.max(v, 0.62 + 0.38 * (1 - dm / moonR));
        else if (dm < moonR * 2.4) {
          const t = 1 - (dm - moonR) / (moonR * 1.4);
          v += 0.28 * t * t;
        }

        // The lantern reveals drifting texture even where the world is still dark.
        const dl = Math.hypot(px - lantern.x, py - lantern.y) / reach;
        const glow = Math.exp(-dl * dl * 2.4) * lantern.power;
        if (glow > 0.02) {
          const drift = 0.5 + 0.5 * Math.sin(x * 0.9 + y * 1.7 + time * 1.2) * Math.cos(y * 0.6 - time * 0.7);
          v += glow * (0.2 + 0.6 * drift);
        }

        v = Math.min(1, v * 0.9);
        const g = Math.round(v * (RAMP.length - 1));
        if (g <= 0) continue;
        const level = Math.min(STEPS - 1, Math.floor(v * STEPS));
        // By day the moon becomes the sun, drawn in the warm ramp.
        push(x, y, level, glow > 0.14 || (light && inMoon) ? 1 : 0, g);
      }
    }

    // A shooting star now and then. Its path comes from the clock, so it needs no state.
    if (!light) {
      const SPAN = 9;
      const k = Math.floor(time / SPAN);
      const age = time - k * SPAN;
      if (age < 1.1) {
        const headX = Math.floor(cols * (0.15 + 0.6 * hash(k, 7)) + age * 34);
        const headY = Math.floor(rows * (0.06 + 0.2 * hash(k, 13)) + age * 8);
        for (let s = 0; s < 9; s++) {
          const sx = headX - s;
          const sy = headY - Math.round(s * 0.24);
          if (((sy + 1) * ch) / H < ridgeAt((((sx + 0.5) * cw) / W) * zoom, time, base) - 0.03) push(sx, sy, Math.max(1, STEPS - 1 - s), 2, s === 0 ? 6 : s < 4 ? 4 : 1);
        }
      }
    }

    // Lit stars: a cyan core and halo, a flash right after the tap, and thin lines joining them in lit order.
    if (!light && lit.size) {
      const pts = [...lit.values()];
      for (let k = 1; k < pts.length; k++) {
        const p0 = pts[k - 1]!;
        const p1 = pts[k]!;
        const n = Math.max(Math.abs(p1.x - p0.x), Math.abs(p1.y - p0.y));
        for (let s = 1; s < n; s++) push(Math.round(p0.x + ((p1.x - p0.x) * s) / n), Math.round(p0.y + ((p1.y - p0.y) * s) / n), 3, 2, 1);
      }
      pts.forEach((p, k) => {
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + k * 1.7);
        push(p.x, p.y, STEPS - 1, 2, 9);
        const halo = 4 + Math.round(pulse * 2);
        push(p.x - 1, p.y, halo, 2, 5);
        push(p.x + 1, p.y, halo, 2, 5);
        push(p.x, p.y - 1, halo, 2, 5);
        push(p.x, p.y + 1, halo, 2, 5);
        if (pulse > 0.6) {
          push(p.x - 2, p.y, 3, 2, 2);
          push(p.x + 2, p.y, 3, 2, 2);
        }
        // Tap feedback: a ring of sparks that fades in under a second.
        const age = time - p.t0;
        if (age < 0.9) {
          const f = Math.max(2, Math.round((1 - age / 0.9) * (STEPS - 1)));
          for (const [dx, dy] of [[-3, 0], [3, 0], [0, -2], [0, 2], [-2, -1], [2, -1], [-2, 1], [2, 1]] as const) push(p.x + dx, p.y + dy, f, 2, 6);
        }
      });
    }

    for (let i = 0; i < buckets.length; i++) {
      const list = buckets[i]!;
      if (!list.length) continue;
      ctx.fillStyle = i < STEPS ? cool[i]! : i < STEPS * 2 ? warm[i - STEPS]! : STAR[i - STEPS * 2]!;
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

  // ---- Interaction: stars and moon ----
  const hit = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const m = moon();
    if (Math.hypot(px - m.x, py - m.y) < m.r * 1.35) return { kind: 'moon' as const };
    if (getTheme() === 'light') return null;
    const time = performance.now() / 1000;
    const cx0 = Math.floor(px / cw);
    const cy0 = Math.floor(py / ch);
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const sx = cx0 + dx;
        const sy = cy0 + dy;
        if (!isStar(sx, sy, time) && !lit.has(`${sx},${sy}`)) continue;
        const d = Math.hypot((sx + 0.5) * cw - px, (sy + 0.5) * ch - py);
        if (d < bestD) {
          bestD = d;
          best = { x: sx, y: sy };
        }
      }
    }
    return best ? { kind: 'star' as const, ...best } : null;
  };

  const redraw = () => {
    if (!running) draw(performance.now());
  };
  const onMove = (e: PointerEvent) => {
    canvas.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : 'default';
  };
  const onClick = (e: MouseEvent) => {
    const h = hit(e.clientX, e.clientY);
    if (!h) return;
    if (h.kind === 'moon') {
      toggleTheme();
      return;
    }
    const key = `${h.x},${h.y}`;
    if (lit.has(key)) lit.delete(key);
    else lit.set(key, { x: h.x, y: h.y, t0: performance.now() / 1000 });
    redraw();
  };
  // Touch has no hover: a tap brings the lantern to the finger for a moment.
  const onTouch = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
    clearTimeout(touchTimer);
    touchTimer = window.setTimeout(() => (pointer.active = false), 1600);
  };
  canvas.style.pointerEvents = 'auto';
  canvas.addEventListener('pointerdown', onTouch);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);
  document.addEventListener('themechange', redraw);

  const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
  io.observe(canvas);

  const onResize = () => {
    resize(false);
    redraw();
  };
  const onFonts = () => {
    resize();
    redraw();
  };
  window.addEventListener('resize', onResize);
  // Fonts load after first paint; redraw so glyph shapes match.
  document.fonts?.ready.then(onFonts);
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
      clearTimeout(touchTimer);
      canvas.removeEventListener('pointerdown', onTouch);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
      document.removeEventListener('themechange', redraw);
    },
  };
}
