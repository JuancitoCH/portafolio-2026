// Terminal. Questions stay as a conversation; a command opens one view, and asking for it again closes it.
import { evidence, stackBasic } from '../data/cv';
import { askCv, groupTools, type Passage, type Topic } from '../lib/ask';
import { parseCommand, suggest, type CommandName, type Suggestion } from '../lib/terminal';
import type { StackGroup } from '../data/cv';
import { goTo } from './navigation';
import { toggleTheme } from './theme';
import { el, fill, ui } from './ui';

const dialog = document.querySelector<HTMLDialogElement>('.term');
const opener = document.querySelector<HTMLButtonElement>('.term-open');

if (dialog && opener) {
  const log = dialog.querySelector<HTMLElement>('.term-log')!;
  const form = dialog.querySelector('form')!;
  const input = dialog.querySelector('input')!;
  const menu = dialog.querySelector<HTMLElement>('.term-menu')!;
  const list = menu.querySelector('ul')!;
  const chips = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-cmd]'));
  const t = ui.term;
  const history: string[] = [];
  let cursor = 0;
  const text = (root: ParentNode, selector: string) => root.querySelector(selector)?.textContent?.trim().replace(/\s+/g, ' ') ?? '';

  // ---- What an entry can contain ----
  const line = (...nodes: Array<Node | string>) => {
    const box = el('div', '', 'term-line');
    box.append(...nodes);
    return box;
  };
  const rows = (pairs: Iterable<readonly [string | Node, string]>) => {
    const dl = el('dl');
    for (const [key, value] of pairs) {
      const dt = el('dt');
      dt.append(key);
      dl.append(dt, el('dd', value));
    }
    return line(dl);
  };
  const link = (label: string, href: string, download = false) => {
    const a = el('a', label);
    a.href = href;
    a.toggleAttribute('download', download);
    return a;
  };
  const shortcut = (label: string, command = label) => {
    const b = el('button', label);
    b.type = 'button';
    b.addEventListener('click', () => run(command));
    return b;
  };
  const examples = () => {
    const box = el('div', '', 'term-try');
    box.append(...t.try.map((q) => shortcut(q)));
    return line(box);
  };

  // ---- Commands that open a view ----
  const views: Partial<Record<CommandName, (arg: string) => Node[]>> = {
    help: () => [rows(Object.entries(t.commands).map(([name, about]) => [shortcut(`/${name}`), about] as const)), examples()],
    about: () => [line(`${document.querySelector('h1')!.getAttribute('aria-label')}. ${text(document, '.role')}. ${text(document, '.seeking')}`)],
    experience: () => [rows(Array.from(document.querySelectorAll('.card'), (c) => [text(c, '.when').replace(/^\W+/, ''), `${text(c, 'h3')}, ${text(c, '.label')}`] as const))],
    projects: () =>
      Array.from(document.querySelectorAll('.project'), (p) => {
        const a = link(text(p, 'h3'), p.querySelector<HTMLAnchorElement>('.links a')!.href);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        return line(a, ` ${text(p, 'header + p')}`);
      }),
    stack: (group) => [rows(groupTools((group || 'all') as StackGroup | 'all').map(([g, tools]) => [ui.groups[g], tools] as const))],
    contact: () =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>('.contact .links a:not([download])'), (a) =>
        line(link(a.href.startsWith('mailto:') ? ui.email : a.href.replace(/^https:\/\/|\/$/g, ''), a.href)),
      ),
    cv: () => [line(link(t.download, ui.cv, true))],
  };

  const syncChips = () => {
    const open = log.querySelector<HTMLElement>('[data-view]')?.dataset.view ?? '';
    chips.forEach((b) => views[b.dataset.cmd!.slice(1) as CommandName] && b.setAttribute('aria-pressed', String(open.split(' ')[0] === b.dataset.cmd!.slice(1))));
  };
  /** One entry = what was typed and its answer. Asking the same thing again moves it to the end instead of repeating it. */
  const entry = (typed: string, nodes: Node[], view = '') => {
    const id = view || typed.toLowerCase();
    log.querySelectorAll<HTMLElement>('.term-entry').forEach((e) => (e.dataset.id === id || e.dataset.id === 'hello' || (view && e.dataset.view)) && e.remove());
    const box = el('section', '', 'term-entry');
    box.dataset.id = id;
    if (view) box.dataset.view = view;
    box.append(el('p', `> ${typed}`, 'term-echo'), ...nodes);
    log.append(box);
    syncChips();
    // Long answers start at their first line, short ones end at the bottom.
    log.scrollTop = box.offsetTop - log.offsetTop - 8;
  };
  const welcome = () => {
    const box = el('section', '', 'term-entry');
    box.dataset.id = 'hello';
    box.append(line(t.hello), examples());
    log.replaceChildren(box);
    syncChips();
  };

  // ---- Questions ----
  const MORE: Partial<Record<Topic, CommandName>> = { years: 'experience', lead: 'experience', available: 'contact', salary: 'contact', thanks: 'contact', testing: 'projects', education: 'cv', impact: 'experience', terms: 'contact', profile: 'stack', site: 'projects' };
  /** Everything the page says about him, so a question can land on a company, a school or a project by name. */
  const passages: Passage[] = [
    ...t.facts.map((f) => ({ title: '', ...f })),
    ...Array.from(document.querySelectorAll('.card, .case, .project'), (n) => {
      const title = text(n, 'h3');
      const place = n.matches('.card') ? ` · ${text(n, '.label')}` : '';
      const body = n.matches('.case') ? `${text(n, 'dd')} ${text(n, 'dd.res')}` : n.matches('.project') ? text(n, 'header + p') : Array.from(n.querySelectorAll(':scope > p:not(.when), .points li'), (p) => p.textContent!.trim()).join(' ');
      return { title: title + place, text: body };
    }),
  ];
  const answer = (question: string): Node[] => {
    const a = askCv(question, passages);
    switch (a.kind) {
      case 'tools': {
        const out: Node[] = a.guess ? [line(fill(t.guess, { name: a.guess }))] : [];
        for (const name of a.hits) {
          const where = evidence[name]?.join(', ');
          out.push(line(fill(!where ? t.listed : stackBasic.includes(name) ? t.basic : t.yes, { name, where: where ?? '' })));
        }
        for (const name of a.gaps) out.push(line(fill(t.no, { name })));
        if (a.years) out.push(line(t.toolYears));
        return out;
      }
      case 'group': return views.stack!(a.group === 'all' ? '' : a.group);
      case 'passages': return a.found.map((p) => (p.title ? line(el('b', p.title), el('br'), p.text) : line(p.text)));
      case 'missing': return [line(fill(t.missing, { term: a.term }))];
      case 'unknown': return [line(t.unknown)];
      case 'topic': {
        const view = views[a.topic as CommandName];
        if (view) return view('');
        const out = line(fill(t.answers[a.topic as keyof typeof t.answers], { tools: groupTools('ai')[0]![1] }));
        const more = MORE[a.topic];
        if (more) {
          const b = shortcut(`${t.also}: /${more}`, `/${more}`);
          b.className = 'term-more';
          out.append(b);
        }
        return [out];
      }
    }
  };

  const leaveTo = (id: string) => {
    dialog.close();
    goTo(id);
  };
  function run(raw: string, toggle = false) {
    const command = parseCommand(raw);
    closeMenu();
    if (!command) return;
    const typed = raw.trim();
    if (history.at(-1) !== typed) history.push(typed);
    cursor = history.length;
    const { cmd, arg } = command;
    if (cmd === 'ask') return entry(typed, answer(arg));
    if (cmd === 'unknown') return entry(typed, [line(fill(t.unknownCommand, { name: arg }))]);
    const view = views[cmd];
    if (view) {
      const id = arg ? `${cmd} ${arg}` : cmd;
      const open = log.querySelector<HTMLElement>(`[data-view="${id}"]`);
      if (toggle && open) {
        open.remove();
        if (!log.childElementCount) welcome();
        return syncChips();
      }
      return entry(`/${id}`, view(arg), id);
    }
    switch (cmd) {
      case 'offer': leaveTo('oferta'); document.querySelector<HTMLElement>('#offer')?.focus({ preventScroll: true }); break;
      case 'go': if (arg) leaveTo(arg); else write('/go '); break;
      case 'theme': toggleTheme(); entry('/theme', [line(t.themed)]); break;
      case 'lang': location.href = ui.alt; break;
      case 'runes': document.dispatchEvent(new CustomEvent('runes:show')); entry('/runes', [line(t.woke)]); break;
      case 'clear': welcome(); break;
      case 'exit': dialog!.close(); break;
    }
  }

  // ---- Command menu ----
  let options: Suggestion[] = [];
  let active = 0;
  const describe = (s: Suggestion) =>
    s.option ? (s.command === 'go' ? t.sections[s.option as keyof typeof t.sections] : ui.groups[s.option as StackGroup]) : t.commands[s.command];
  const select = (i: number) => {
    active = (i + options.length) % options.length;
    Array.from(list.children).forEach((li, k) => li.setAttribute('aria-selected', String(k === active)));
    const li = list.children[active] as HTMLElement;
    li.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', li.id);
  };
  function closeMenu() {
    options = [];
    menu.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }
  const refresh = () => {
    options = suggest(input.value);
    if (!options.length) return closeMenu();
    list.replaceChildren(
      ...options.map((s, i) => {
        const li = el('li');
        li.id = `term-option-${i}`;
        li.setAttribute('role', 'option');
        li.append(el('b', s.value), el('span', describe(s)));
        li.addEventListener('pointermove', () => i !== active && select(i));
        // Keeps the focus (and the phone keyboard) in the input.
        li.addEventListener('mousedown', (e) => e.preventDefault());
        li.addEventListener('click', () => choose(i));
        return li;
      }),
    );
    // The list takes room from the log: keep the last answer in sight.
    if (menu.hidden) {
      menu.hidden = false;
      log.scrollTop = log.scrollHeight;
    }
    input.setAttribute('aria-expanded', 'true');
    select(0);
  };
  function write(value: string) {
    input.value = value;
    input.focus();
    refresh();
  }
  const choose = (i: number) => {
    const s = options[i]!;
    if (s.more) return write(`${s.value} `);
    input.value = '';
    run(s.value);
  };

  // ---- Wiring ----
  const open = (typed = '') => {
    if (!dialog.open) {
      if (!log.childElementCount) welcome();
      dialog.showModal();
    }
    // On touch the keyboard only opens when the visitor taps the field.
    if (typed) write(typed);
    else if (matchMedia('(pointer: fine)').matches) input.focus();
  };
  opener.addEventListener('click', () => open());
  dialog.querySelector('.term-close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
  dialog.addEventListener('close', () => {
    closeMenu();
    input.value = '';
  });
  dialog.querySelector('.term-slash')!.addEventListener('mousedown', (e) => e.preventDefault());
  dialog.querySelector('.term-slash')!.addEventListener('click', () => (menu.hidden ? write('/') : ((input.value = ''), closeMenu())));
  chips.forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd!, true)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (options.length) return choose(active);
    const value = input.value;
    input.value = '';
    run(value);
  });
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if (options.length) {
      if (step) select(active + step);
      else if (e.key === 'Tab' && !e.shiftKey) {
        const s = options[active]!;
        write(s.value + (s.more ? ' ' : ''));
      } else if (e.key === 'Escape') closeMenu();
      else return;
      e.preventDefault();
      return;
    }
    if (!step) return;
    e.preventDefault();
    cursor = Math.min(history.length, Math.max(0, cursor + step));
    input.value = history[cursor] ?? '';
  });
  // The visible height shrinks when a phone keyboard opens; the dialog follows it.
  const room = () => dialog.style.setProperty('--room', `${window.visualViewport!.height}px`);
  window.visualViewport?.addEventListener('resize', room);
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('input, textarea, [contenteditable]')) return;
    e.preventDefault();
    open('/');
  });
}
