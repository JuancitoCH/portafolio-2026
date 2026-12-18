// A soft amber glow that follows a fine pointer. No canvas, no animation loop: CSS variables only.
// Touch and coarse pointers get nothing here; the hero field drifts and follows scroll instead.
export function createLantern(onMove?: (x: number | null, y: number | null) => void): () => void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};

  const el = document.createElement('div');
  el.className = 'lantern';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);

  let x = 0;
  let y = 0;
  let raf = 0;
  let pending = false;

  const paint = () => {
    pending = false;
    el.style.setProperty('--lx', `${x}px`);
    el.style.setProperty('--ly', `${y}px`);
    el.classList.add('on');
  };
  const move = (e: PointerEvent) => {
    x = e.clientX;
    y = e.clientY;
    onMove?.(x, y);
    if (!pending) {
      pending = true;
      raf = requestAnimationFrame(paint);
    }
  };
  const leave = () => {
    el.classList.remove('on');
    onMove?.(null, null);
  };

  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', leave);
    el.remove();
  };
}
