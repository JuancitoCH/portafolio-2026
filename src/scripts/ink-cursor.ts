// Rastro de tinta bermellón que sigue al mouse. Solo punteros finos (no táctiles).
export function inkCursor(): () => void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'ink-cursor';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const LIFE = 650;
  const pts: { x: number; y: number; t: number }[] = [];
  let w = 0;
  let h = 0;
  let raf = 0;

  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const move = (e: PointerEvent) => pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });

  const draw = (now: number) => {
    ctx.clearRect(0, 0, w, h);
    while (pts.length && now - pts[0].t > LIFE) pts.shift();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff4a2b';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const k = 1 - (now - b.t) / LIFE;
      ctx.globalAlpha = Math.max(k, 0) * 0.9;
      ctx.lineWidth = 2 + k * 11;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    raf = requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', move, { passive: true });
  raf = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', move);
    canvas.remove();
  };
}
