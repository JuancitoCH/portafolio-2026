// Tool inventory: filter buttons dim the tools outside the chosen category.
// Works without motion; CSS handles the transitions and respects reduced motion.
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.inv-filter'));
const tools = Array.from(document.querySelectorAll<HTMLElement>('.inventory .tool'));

const select = (group: string) => {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.group === group));
  for (const t of tools) t.classList.toggle('dim', group !== 'all' && t.dataset.group !== group);
};

for (const b of buttons) b.addEventListener('click', () => select(b.dataset.group ?? 'all'));
