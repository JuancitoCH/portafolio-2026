// Rune inventory: owns the awakened state and the DOM. The sigil canvas listens to the events below.
//   runes:toggle  { g, i, on, x?, y? }   a rune changed (x, y = client point of the pointer that did it)
//   runes:hover   { g, i, src } | null   a rune is highlighted (src 'dom' or 'sigil')
//   runes:request { g, i, x, y }         the canvas asks to toggle a rune
const schools = Array.from(document.querySelectorAll<HTMLElement>('.school'));
const runes = schools.map((s) => Array.from(s.querySelectorAll<HTMLButtonElement>('.rune')));
const lit = runes.map((list) => list.map(() => false));
const total = runes.reduce((n, list) => n + list.length, 0);

const status = document.querySelector<HTMLElement>('.sigil-status');
const count = status?.querySelector('b');
const all = document.querySelector<HTMLButtonElement>('.grim-all');

type Point = { x: number; y: number } | null;
const emit = (name: string, detail: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));
const litCount = () => lit.reduce((n, l) => n + l.filter(Boolean).length, 0);

const refresh = () => {
  const n = litCount();
  if (count) count.textContent = String(n);
  status?.toggleAttribute('data-done', n === total);
  if (all) {
    const allLit = n === total;
    all.textContent = allLit ? all.dataset.off ?? '' : all.dataset.on ?? '';
    all.dataset.state = allLit ? 'off' : 'on';
  }
};

const set = (g: number, i: number, on: boolean, pt: Point = null) => {
  if (lit[g]![i] === on) return;
  lit[g]![i] = on;
  runes[g]![i]!.setAttribute('aria-pressed', String(on));
  refresh();
  emit('runes:toggle', { g, i, on, x: pt?.x, y: pt?.y });
};

// Awaken several runes one after another so the sigil can react to each.
const wave = (targets: Array<[number, number]>, on: boolean) => {
  targets.forEach(([g, i], k) => window.setTimeout(() => set(g, i, on), k * 55));
};

schools.forEach((school, g) => {
  runes[g]!.forEach((btn, i) => {
    btn.addEventListener('click', (e) => set(g, i, !lit[g]![i], e.detail > 0 ? { x: e.clientX, y: e.clientY } : null));
    const on = () => emit('runes:hover', { g, i, src: 'dom' });
    const off = () => emit('runes:hover', null);
    btn.addEventListener('pointerenter', on);
    btn.addEventListener('focus', on);
    btn.addEventListener('pointerleave', off);
    btn.addEventListener('blur', off);
  });
  school.querySelector('.school-btn')?.addEventListener('click', () => {
    const done = lit[g]!.every(Boolean);
    const targets = runes[g]!.map((_, i): [number, number] => [g, i]).filter(([, i]) => lit[g]![i] === done);
    wave(targets, !done);
  });
});

all?.addEventListener('click', () => {
  const allLit = litCount() === total;
  const targets: Array<[number, number]> = [];
  lit.forEach((l, g) => l.forEach((v, i) => v === allLit && targets.push([g, i])));
  wave(targets, !allLit);
});

document.addEventListener('runes:request', (e) => {
  const { g, i, x, y } = (e as CustomEvent).detail;
  set(g, i, !lit[g]![i], { x, y });
});

// Leave exactly these tools awake (used by the job offer comparison and the terminal; no names = all of them).
document.addEventListener('runes:show', (e) => {
  const names = (e as CustomEvent<string[] | undefined>).detail;
  const on: Array<[number, number]> = [];
  const off: Array<[number, number]> = [];
  runes.forEach((list, g) =>
    list.forEach((btn, i) => {
      const want = !names || names.includes(btn.dataset.name!);
      if (want !== lit[g]![i]) (want ? on : off).push([g, i]);
    }),
  );
  off.forEach(([g, i]) => set(g, i, false));
  wave(on, true);
});

// Highlight the rune the canvas is pointing at.
let hot: HTMLElement | null = null;
document.addEventListener('runes:hover', (e) => {
  const d = (e as CustomEvent).detail as { g: number; i: number; src: string } | null;
  hot?.classList.remove('hot');
  hot = d && d.src === 'sigil' ? runes[d.g]![d.i]! : null;
  hot?.classList.add('hot');
});

refresh();

export {};
