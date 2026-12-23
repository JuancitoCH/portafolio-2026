// Race between both methods. The pace is the CV's: 3 minutes by hand, 5 seconds automated. It can also run 20 times faster.
import { layoutChanged, ui } from './ui';

const SECONDS = { manual: 180, auto: 5 } as const;
const CELLS = 18;
const btn = document.querySelector<HTMLButtonElement>('.race-btn');
const board = document.querySelector<HTMLElement>('.race-board');
const speed = document.querySelector<HTMLInputElement>('.race-speed');

if (btn && board && speed) {
  const lanes = Array.from(board.querySelectorAll<HTMLElement>('[data-lane]')).map((row) => ({
    pace: SECONDS[row.dataset.lane as keyof typeof SECONDS],
    bar: row.querySelector('i')!,
    count: row.querySelector('b')!,
  }));
  /** Milliseconds of simulated work. */
  let elapsed = 0;
  let last = 0;
  let timer = 0;

  const paint = () => {
    const t = elapsed / 1000;
    for (const { pace, bar, count } of lanes) {
      const done = Math.floor(((t % pace) / pace) * CELLS);
      bar.textContent = '#'.repeat(done) + '.'.repeat(CELLS - done);
      count.textContent = `${ui.race.unit}: ${Math.floor(t / pace)}`;
    }
  };
  const advance = () => {
    const now = performance.now();
    elapsed += (now - last) * (speed.checked ? 20 : 1);
    last = now;
    if (!document.hidden) paint();
  };
  const toggle = (on: boolean) => {
    if (timer) advance();
    clearInterval(timer);
    last = performance.now();
    timer = on ? window.setInterval(advance, 100) : 0;
    btn.textContent = on ? ui.race.pause : elapsed ? ui.race.resume : ui.race.start;
    paint();
  };
  btn.addEventListener('click', () => {
    toggle(!timer);
    if (board.hidden) {
      board.hidden = false;
      layoutChanged();
    }
  });
  // Settle the time already run at the old speed before the new one applies.
  speed.addEventListener('change', () => {
    if (!timer) return;
    speed.checked = !speed.checked;
    advance();
    speed.checked = !speed.checked;
  });
  board.querySelector('.race-reset')!.addEventListener('click', () => {
    const wasOn = !!timer;
    toggle(false);
    elapsed = 0;
    toggle(wasOn);
  });
}
