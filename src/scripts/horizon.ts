// Strips of the same character sea between chapters, so the world continues after the hero.
// Decorative (aria-hidden). Same budget as the hero: 30 fps cap, paused off-screen or in a hidden tab.
import { COOL, RAMP, STEPS, WARM, clamp01, hash, smooth } from './ascii-field';
import { getTheme } from './theme';

const FPS_GAP = 33;

export interface HorizonState {
  /** 0 = flat and dark, 1 = full swell. Driven by scroll. */
  rise: number;
}

/** `data-moon` on the canvas turns the strip into a full scene: stars, moon and a low sea. */
export function createHorizon(canvas: HTMLCanvasElement, state: HorizonState, animated: boolean) {
  const ctx = canvas.getContext('2d')!;
  const scene = canvas.hasAttribute('data-moon');
  let W = 0;
  let H = 0;
  let cw = 0;
  let ch = 0;
  let raf = 0;
  let last = 0;
  let visible = true;

  const draw = (now: number) => {
    const time = now / 1000;
    const light = getTheme() === 'light';
    const cool = COOL[light ? 'light' : 'dark'];
    const warm = WARM[light ? 'light' : 'dark'];
    const cols = Math.ceil(W / cw);
    const rows = Math.ceil(H / ch);
    const r = Math.min(W, H) * 0.09;
    const moonX = W * 0.82;
    const moonY = H * (W < 640 ? 0.56 : 0.3);
    const swell = scene ? Math.min(H * 0.07, 40) : H * 0.2;
    const base = H * (scene ? 0.8 : 0.4) + (1 - state.rise) * swell;
    ctx.clearRect(0, 0, W, H);

    for (let x = 0; x < cols; x++) {
      const px = (x + 0.5) * cw;
      // Wave size is set in pixels, so a phone shows the same waves as a desktop, just fewer of them.
      const ridge =
        base - swell * state.rise * (0.55 * Math.sin(px * 0.009 + time * 0.3) + 0.3 * Math.sin(px * 0.021 - time * 0.45) + 0.15 * Math.sin(px * 0.05 + time * 0.7));
      for (let y = 0; y < rows; y++) {
        const py = (y + 0.5) * ch;
        let v = 0;
        let palette = cool;
        if (py >= ridge) {
          const depth = (py - ridge) / (H - ridge);
          v = 0.3 + 0.16 * Math.sin(px * 0.045 + py * 0.05 + time * 1.2);
          if (py - ridge < ch) v = 0.6;
          v *= (0.35 + 0.65 * state.rise) * (1 - smooth(0.45, 1, depth));
        } else if (scene) {
          const d = Math.hypot(px - moonX, py - moonY);
          const h = hash(x, y);
          if (d < r) {
            v = 0.62 + 0.38 * (1 - d / r);
            if (light) palette = warm;
          } else if (d < r * 2.2) v = 0.28 * (1 - (d - r) / (r * 1.2)) ** 2;
          else if (!light && h > 0.988) v = 0.3 + 0.2 * Math.sin(time * 1.4 + h * 60);
        }
        v = clamp01(v) * 0.9;
        const g = Math.round(v * (RAMP.length - 1));
        if (g <= 0) continue;
        ctx.fillStyle = palette[Math.min(STEPS - 1, Math.floor(v * STEPS))]!;
        ctx.fillText(RAMP.charAt(g), px, y * ch);
      }
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    const small = W < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const font = small ? 10 : 14;
    ctx.font = `${font}px 'Martian Mono Variable', ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    cw = font * 0.78;
    ch = Math.round(font * 1.55);
    draw(performance.now());
  };
  const redraw = () => draw(performance.now());

  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden || t - last < FPS_GAP) return;
    last = t;
    draw(t);
  };

  const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
  io.observe(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.addEventListener('themechange', redraw);
  document.fonts?.ready.then(resize);
  resize();
  if (animated) raf = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('themechange', redraw);
    },
  };
}
