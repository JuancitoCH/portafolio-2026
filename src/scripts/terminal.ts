// Terminal: reads its answers from the page itself, so it never says something the site does not.
import { evidence } from '../data/cv';
import { matchOffer } from '../lib/match';
import { parseCommand } from '../lib/terminal';
import { goTo } from './navigation';
import { toggleTheme } from './theme';
import { el, fill, ui } from './ui';

const dialog = document.querySelector<HTMLDialogElement>('.term');
const opener = document.querySelector<HTMLButtonElement>('.term-open');

if (dialog && opener) {
  const log = dialog.querySelector<HTMLElement>('.term-log')!;
  const form = dialog.querySelector('form')!;
  const input = dialog.querySelector('input')!;
  const history: string[] = [];
  let cursor = 0;
  const t = ui.term;
  const text = (root: ParentNode, selector: string) => root.querySelector(selector)?.textContent?.trim().replace(/\s+/g, ' ') ?? '';

  const say = (...nodes: Array<Node | string>) => {
    const line = el('div', '', 'term-line');
    line.append(...nodes);
    log.append(line);
  };
  const rows = (pairs: Array<readonly [string, string]>) => {
    const list = el('dl');
    for (const [k, v] of pairs) list.append(el('dt', k), el('dd', v));
    say(list);
  };
  const anchor = (label: string, href: string, download = false) => {
    const a = el('a', label);
    a.href = href;
    a.toggleAttribute('download', download);
    return a;
  };
  const leaveTo = (id: string) => {
    dialog.close();
    goTo(id);
  };

  const ask = (question: string) => {
    const { hits, gaps } = matchOffer(question);
    for (const name of hits) say(fill(t.yes, { name, where: evidence[name]?.join(', ') ?? ui.fit.listed }));
    for (const name of gaps) say(fill(t.no, { name }));
    if (!hits.length && !gaps.length) say(t.unknown);
  };

  const run = (raw: string) => {
    const command = parseCommand(raw);
    if (!command) return;
    history.push(raw);
    cursor = history.length;
    log.append(el('p', `> ${raw}`, 'term-echo'));
    const { cmd, arg } = command;
    switch (cmd) {
      case 'help': rows(t.help as Array<[string, string]>); break;
      case 'about': say(`${document.querySelector('h1')!.getAttribute('aria-label')}. ${text(document, '.role')}. ${text(document, '.seeking')}`); break;
      case 'experience': rows(Array.from(document.querySelectorAll('.card'), (c) => [text(c, '.when').replace(/^\W+/, ''), `${text(c, 'h3')}, ${text(c, '.label')}`] as const)); break;
      case 'projects':
        for (const p of document.querySelectorAll('.project')) {
          const link = p.querySelector<HTMLAnchorElement>('.links a')!;
          const a = anchor(text(p, 'h3'), link.href);
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          say(a, ` ${text(p, 'header + p')}`);
        }
        break;
      case 'stack': rows(Array.from(document.querySelectorAll('.school'), (s) => [text(s, 'h3'), Array.from(s.querySelectorAll<HTMLElement>('.rune'), (r) => r.dataset.name).join(', ')] as const)); break;
      case 'offer': leaveTo('oferta'); document.querySelector<HTMLElement>('#offer')?.focus({ preventScroll: true }); break;
      case 'cv': say(anchor(t.download, ui.cv, true)); break;
      case 'contact':
        for (const a of document.querySelectorAll<HTMLAnchorElement>('.contact .links a:not([download])')) say(anchor(a.href.startsWith('mailto:') ? ui.email : a.href.replace(/^https:\/\/|\/$/g, ''), a.href));
        break;
      case 'go': if (arg.startsWith('?')) say(fill(t.noSection, { name: arg.slice(1) })); else leaveTo(arg); break;
      case 'theme': toggleTheme(); say(t.themed); break;
      case 'lang': location.href = ui.alt; break;
      case 'wake': document.dispatchEvent(new CustomEvent('runes:show')); say(t.woke); break;
      case 'clear': log.replaceChildren(); break;
      case 'exit': dialog.close(); break;
      case 'ask': ask(arg);
    }
    log.scrollTop = log.scrollHeight;
  };

  const open = () => {
    if (dialog.open) return;
    if (!log.childElementCount) say(t.hello);
    dialog.showModal();
    // On touch the keyboard would cover the shortcuts, so it only opens when the visitor taps the field.
    if (matchMedia('(pointer: fine)').matches) input.focus();
  };

  opener.addEventListener('click', open);
  dialog.querySelector('.term-close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
  dialog.querySelectorAll<HTMLElement>('[data-cmd]').forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd!)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    cursor = Math.min(history.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[cursor] ?? '';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('input, textarea, [contenteditable]')) return;
    e.preventDefault();
    open();
  });
}
