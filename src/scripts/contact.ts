// Contact helpers: copy the address, and show how far Tucumán's clock is from the visitor's.
import { fill, ui } from './ui';

const ZONE = 'America/Argentina/Tucuman';
const status = document.querySelector<HTMLElement>('.copy-status');

document.querySelector('.copy-btn')?.addEventListener('click', async () => {
  let text = ui.contact.copied;
  try {
    await navigator.clipboard.writeText(ui.email);
  } catch {
    text = ui.email; // clipboard blocked: show the address so it can be copied by hand
  }
  if (status) status.textContent = text;
});

const clock = document.querySelector<HTMLElement>('.clock');
const tick = () => {
  const now = new Date();
  const time = new Intl.DateTimeFormat(document.documentElement.lang, { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
  // Argentina has no daylight saving: always UTC−3.
  const diff = -3 + now.getTimezoneOffset() / 60;
  const { clockNow, clockSame, clockAhead, clockBehind } = ui.contact;
  const h = new Intl.NumberFormat(document.documentElement.lang).format(Math.abs(diff));
  clock!.textContent = `${fill(clockNow, { time })}, ${diff === 0 ? clockSame : fill(diff > 0 ? clockAhead : clockBehind, { h })}`;
};
if (clock) {
  tick();
  setInterval(() => document.hidden || tick(), 20_000);
}
