// Real-time race between both methods. The pace is the CV's: 3 minutes by hand, 5 seconds automated.
import { layoutChanged, ui } from './ui';

const SECONDS = { manual: 180, auto: 5 } as const;
const CELLS = 18;
const btn = document.querySelector<HTMLButtonElement>('.race-btn');
const board = document.querySelector<HTMLElement>('.race-board');

if (btn && board) {
  const lanes = Array.from(board.querySelectorAll<HTMLElement>('[data-lane]')).map((row) => ({
    pace: SECONDS[row.dataset.lane as keyof typeof SECONDS],
    bar: row.querySelector('i')!,
    count: row.querySelector('b')!,
  }));
  let elapsed = 0;
  let since = 0;
  let timer = 0;

  const paint = () => {
    const t = (elapsed + (timer ? performance.now() - since : 0)) / 1000;
    for (const { pace, bar, count } of lanes) {
      const done = Math.floor(((t % pace) / pace) * CELLS);
      bar.textContent = '#'.repeat(done) + '.'.repeat(CELLS - done);
      count.textContent = `${ui.race.unit}: ${Math.floor(t / pace)}`;
    }
  };
  btn.addEventListener('click', () => {
    if (timer) {
      elapsed += performance.now() - since;
      clearInterval(timer);
      timer = 0;
    } else {
      since = performance.now();
      timer = window.setInterval(() => document.hidden || paint(), 250);
    }
    btn.textContent = timer ? ui.race.pause : ui.race.resume;
    if (board.hidden) {
      board.hidden = false;
      layoutChanged();
    }
    paint();
  });
}
