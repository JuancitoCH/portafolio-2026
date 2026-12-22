// The tool sigil: one ring of glyphs per school of magic, one arc per tool. Decorative canvas (aria-hidden);
// the real controls are the rune buttons. Cost is bounded: 30 fps, paused off-screen, static when not animated.

const FPS_GAP = 33;
const isLight = () => document.documentElement.dataset.theme === 'light';
const ink = () => ({
  mist: isLight() ? 'rgb(74,86,112)' : 'rgb(159,176,200)',
  moon: isLight() ? 'rgb(20,24,42)' : 'rgb(223,232,245)',
  amber: isLight() ? 'rgb(168,72,10)' : 'rgb(255,196,118)',
});
/** Colors tuned for a dark ground are darkened on the light theme so they keep contrast. */
const tone = (rgb: string) => (isLight() ? rgb.replace(/\d+/g, (n) => String(Math.round(Number(n) * 0.45))) : rgb);
const TAU = Math.PI * 2;

export interface SigilState {
  /** 0 = collapsed and invisible, 1 = fully assembled. Driven by scroll. */
  assemble: number;
}

interface School {
  color: string;
  names: string[];
  lit: boolean[];
  flash: number[];
}
interface Particle {
  sx: number; sy: number; g: number; i: number; t: number; delay: number; speed: number; ch: string;
}
interface Spark { x: number; y: number; vx: number; vy: number; life: number; ch: string }

const hash = (a: number, b: number) => {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function createSigil(canvas: HTMLCanvasElement, state: SigilState, animated: boolean) {
  const ctx = canvas.getContext('2d')!;
  const nameEl = document.querySelector<HTMLElement>('.sigil-name');
  const schools: School[] = Array.from(document.querySelectorAll<HTMLElement>('.school')).map((el) => {
    const btns = Array.from(el.querySelectorAll<HTMLElement>('.rune'));
    return {
      color: `rgb(${el.dataset.rgb})`,
      names: btns.map((b) => b.dataset.name ?? ''),
      lit: btns.map((b) => b.getAttribute('aria-pressed') === 'true'),
      flash: btns.map(() => 0),
    };
  });
  const G = schools.length;
  const rings = schools.map((_, i) => ({ rot: i * 0.9, r: 0, n: 0 }));

  let W = 0, H = 0, cx = 0, cy = 0, S = 0, font = 12, cw = 9, ch = 14;
  let raf = 0, running = false, visible = true, last = 0;
  let hover: { g: number; i: number } | null = null;
  let done = 0; // eased 0..1 when every rune is awake
  let boost = 0;
  const particles: Particle[] = [];
  const sparks: Spark[] = [];

  const allLit = () => schools.every((s) => s.lit.every(Boolean));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, rect.width < 400 ? 2 : 1.5);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    font = W < 360 ? 10 : 12;
    ctx.font = `${font}px 'Martian Mono Variable', ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    cw = font * 0.78;
    ch = font * 1.5;
    cx = W / 2;
    cy = H / 2;
    S = Math.min(W, H) / 2 - font * 1.4;
    rings.forEach((ring, i) => {
      ring.r = S * (0.36 + 0.64 * (i / Math.max(1, G - 1)));
      ring.n = Math.max(schools[i]!.names.length * 3, Math.floor((TAU * ring.r) / (cw * 1.35)));
    });
    if (!animated) draw(performance.now());
  };

  /** Where slot (g, i) sits right now, in canvas pixels. */
  const slotPoint = (g: number, i: number) => {
    const ring = rings[g]!;
    const a = ring.rot + (TAU * (i + 0.5)) / schools[g]!.names.length;
    const k = 0.3 + 0.7 * (1 - Math.pow(1 - clamp01(state.assemble), 3));
    return { x: cx + Math.cos(a) * ring.r * k, y: cy + Math.sin(a) * ring.r * k };
  };

  const burst = () => {
    for (let k = 0; k < 70; k++) {
      const a = Math.random() * TAU;
      const v = 40 + Math.random() * 170;
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, ch: '+*#@%'.charAt(k % 5) });
    }
  };

  const draw = (now: number) => {
    const time = now / 1000;
    const e = 1 - Math.pow(1 - clamp01(state.assemble), 3);
    const { mist: MIST, moon: MOON, amber: AMBER } = ink();
    ctx.clearRect(0, 0, W, H);
    if (e <= 0.01) return;

    // Center: a moon of characters. Turns amber when the circle is complete.
    const moonR = S * 0.2 * (0.6 + 0.4 * e) * (1 + 0.06 * Math.sin(time * 2) * done + boost * 0.3);
    const ramp = ' .:-=+*#%@';
    ctx.fillStyle = done > 0.5 ? AMBER : MOON;
    for (let y = cy - moonR; y <= cy + moonR; y += ch) {
      for (let x = cx - moonR; x <= cx + moonR; x += cw) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > moonR) continue;
        const v = 0.3 + 0.7 * (1 - d / moonR) + 0.1 * Math.sin(time * 1.5 + x * 0.1 + y * 0.13);
        const g = Math.min(9, Math.max(1, Math.floor(v * 10)));
        ctx.globalAlpha = (0.35 + 0.65 * done + 0.25) * e * Math.min(1, v + 0.2);
        ctx.fillText(ramp.charAt(g), x, y);
      }
    }

    // Rings
    for (let i = 0; i < G; i++) {
      const sch = schools[i]!;
      const ring = rings[i]!;
      const count = sch.names.length;
      const dir = i % 2 ? 1 : -1;
      if (animated) ring.rot += (0.0045 + i * 0.0007 + boost * 0.02) * dir;
      const r = ring.r * (0.3 + 0.7 * e);
      let lastColor = '';
      for (let j = 0; j < ring.n; j++) {
        const a = ring.rot + (TAU * j) / ring.n;
        const slot = Math.min(count - 1, Math.floor((j * count) / ring.n));
        const isStart = j === Math.ceil((slot * ring.n) / count);
        const on = sch.lit[slot]!;
        const fl = sch.flash[slot]!;
        const hot = hover && hover.g === i && hover.i === slot;
        let v = on ? 0.8 + 0.2 * Math.sin(time * 2.2 + j * 0.6) : 0.3 + 0.08 * Math.sin(time * 1.3 + j);
        v = Math.min(1, v + fl * 0.5 + (hot ? 0.5 : 0));
        const rnd = hash(j, i);
        const glyph = isStart ? '+' : on ? '@%#*'.charAt(Math.floor(rnd * 4 + (animated ? time * 2 : 0)) % 4) : '.:-'.charAt(Math.floor(rnd * 3));
        const color = on || fl > 0 || hot ? tone(sch.color) : MIST;
        if (color !== lastColor) {
          ctx.fillStyle = color;
          lastColor = color;
        }
        ctx.globalAlpha = v * e;
        ctx.fillText(glyph, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      for (let k = 0; k < count; k++) sch.flash[k] = Math.max(0, sch.flash[k]! - 0.03);
    }

    // Completed circle: an outer halo of amber glyphs.
    if (done > 0.01) {
      const hr = S * 1.04;
      const n = Math.floor((TAU * hr) / (cw * 1.6));
      ctx.fillStyle = AMBER;
      for (let j = 0; j < n; j++) {
        const a = time * 0.3 + (TAU * j) / n;
        ctx.globalAlpha = done * e * (0.35 + 0.35 * Math.sin(time * 3 + j));
        ctx.fillText(j % 4 ? '.' : '*', cx + Math.cos(a) * hr, cy + Math.sin(a) * hr);
      }
    }

    // Glyphs flying from the clicked rune into its arc.
    for (let k = particles.length - 1; k >= 0; k--) {
      const p = particles[k]!;
      p.delay -= 1;
      if (p.delay > 0) continue;
      p.t += p.speed;
      const target = slotPoint(p.g, p.i);
      const u = 1 - Math.pow(1 - clamp01(p.t), 3);
      const bend = Math.sin(Math.PI * u) * 36;
      const x = p.sx + (target.x - p.sx) * u + bend * (target.y > p.sy ? 1 : -1);
      const y = p.sy + (target.y - p.sy) * u - bend * 0.5;
      ctx.fillStyle = tone(schools[p.g]!.color);
      ctx.globalAlpha = 1 - u * 0.4;
      ctx.fillText(p.ch, x, y);
      if (p.t >= 1) {
        schools[p.g]!.flash[p.i] = 1;
        particles.splice(k, 1);
      }
    }
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k]!;
      s.x += s.vx / 30;
      s.y += s.vy / 30;
      s.life -= 0.025;
      if (s.life <= 0) {
        sparks.splice(k, 1);
        continue;
      }
      ctx.fillStyle = AMBER;
      ctx.globalAlpha = s.life;
      ctx.fillText(s.ch, s.x, s.y);
    }
    ctx.globalAlpha = 1;

    const target = allLit() ? 1 : 0;
    done += (target - done) * 0.06;
    boost *= 0.96;
  };

  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden || t - last < FPS_GAP) return;
    last = t;
    draw(t);
  };

  // ---- Events from the rune list ----
  const onToggle = (ev: Event) => {
    const { g, i, on, x, y } = (ev as CustomEvent).detail as { g: number; i: number; on: boolean; x?: number; y?: number };
    const wasDone = allLit() && done > 0.5;
    schools[g]!.lit[i] = on;
    if (on && animated) {
      const rect = canvas.getBoundingClientRect();
      const sx = x === undefined ? cx : x - rect.left;
      const sy = y === undefined ? cy : y - rect.top;
      const name = schools[g]!.names[i]!;
      for (let k = 0; k < 7; k++) {
        particles.push({ sx, sy, g, i, t: 0, delay: k * 2, speed: 0.035 + Math.random() * 0.015, ch: name.charAt(k % name.length) || '*' });
      }
      if (allLit() && !wasDone) {
        boost = 1;
        burst();
      }
    } else if (on) {
      schools[g]!.flash[i] = 1;
    }
    if (!animated) {
      done = allLit() ? 1 : 0;
      draw(performance.now());
    }
  };
  const onHover = (ev: Event) => {
    const d = (ev as CustomEvent).detail as { g: number; i: number; src: string } | null;
    if (d && d.src === 'sigil') return;
    hover = d ? { g: d.g, i: d.i } : null;
    if (nameEl) nameEl.textContent = hover ? schools[hover.g]!.names[hover.i]! : '';
    if (!animated) draw(performance.now());
  };

  // ---- Pointer on the canvas: hover a slot, click to awaken ----
  const pick = (clientX: number, clientY: number) => {
    if (state.assemble < 0.6) return null;
    const rect = canvas.getBoundingClientRect();
    const dx = clientX - rect.left - cx;
    const dy = clientY - rect.top - cy;
    const d = Math.hypot(dx, dy);
    let best = -1;
    let bestGap = ch * 1.1;
    rings.forEach((ring, i) => {
      const gap = Math.abs(d - ring.r);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    });
    if (best < 0) return null;
    const u = (((Math.atan2(dy, dx) - rings[best]!.rot) % TAU) + TAU) % TAU / TAU;
    return { g: best, i: Math.min(schools[best]!.names.length - 1, Math.floor(u * schools[best]!.names.length)) };
  };
  const onMove = (e: PointerEvent) => {
    const p = pick(e.clientX, e.clientY);
    const same = p && hover && p.g === hover.g && p.i === hover.i;
    if (same || (!p && !hover)) return;
    hover = p;
    canvas.style.cursor = p ? 'pointer' : 'default';
    if (nameEl) nameEl.textContent = p ? schools[p.g]!.names[p.i]! : '';
    document.dispatchEvent(new CustomEvent('runes:hover', { detail: p ? { ...p, src: 'sigil' } : null }));
    if (!animated) draw(performance.now());
  };
  const onLeave = () => {
    hover = null;
    canvas.style.cursor = 'default';
    if (nameEl) nameEl.textContent = '';
    document.dispatchEvent(new CustomEvent('runes:hover', { detail: null }));
    if (!animated) draw(performance.now());
  };
  const onClick = (e: PointerEvent) => {
    const p = pick(e.clientX, e.clientY);
    if (p) document.dispatchEvent(new CustomEvent('runes:request', { detail: { ...p, x: e.clientX, y: e.clientY } }));
  };

  canvas.style.pointerEvents = 'auto';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick as EventListener);
  document.addEventListener('runes:toggle', onToggle);
  document.addEventListener('runes:hover', onHover);
  const onTheme = () => {
    if (!animated) draw(performance.now());
  };
  document.addEventListener('themechange', onTheme);

  const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
  io.observe(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.fonts?.ready.then(resize);
  resize();
  if (allLit()) done = 1;

  return {
    start() {
      if (!animated || running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    },
    renderOnce() {
      draw(performance.now());
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick as EventListener);
      document.removeEventListener('runes:toggle', onToggle);
      document.removeEventListener('runes:hover', onHover);
      document.removeEventListener('themechange', onTheme);
    },
  };
}
