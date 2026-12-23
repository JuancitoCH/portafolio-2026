// Job offer comparison: the text stays in the page, the result links each match to where it was used.
import { evidence } from '../data/cv';
import { readOffer } from '../lib/match';
import { el, fill, layoutChanged, ui } from './ui';

const form = document.querySelector<HTMLFormElement>('.fit-form');
const box = form?.querySelector('textarea');
const clear = form?.querySelector<HTMLButtonElement>('.fit-clear');
const out = document.querySelector<HTMLElement>('.fit-result');

function compare() {
  const text = box!.value.trim();
  const { hits, gaps, optional, conditions } = readOffer(text);
  clear!.hidden = !text;
  const total = hits.length + gaps.length;
  if (!total && !conditions.length) {
    out!.replaceChildren(el('p', text ? ui.fit.none : ui.fit.empty));
    layoutChanged();
    return;
  }
  const nodes: HTMLElement[] = [el('p', total ? fill(ui.fit.summary, { n: hits.length, total }) : ui.fit.none, 'fit-summary')];
  if (hits.length) {
    const list = el('ul', '', 'fit-hits');
    for (const tool of hits) {
      const item = el('li');
      item.append(el('b', tool), ` ${evidence[tool]?.join(', ') ?? ui.fit.listed}`);
      if (optional.includes(tool)) item.append(' ', el('small', `(${ui.fit.optional})`));
      list.append(item);
    }
    nodes.push(el('h4', ui.fit.hits), list);
  }
  if (gaps.length) {
    const line = el('p', '', 'fit-gaps');
    gaps.forEach((name, i) => {
      line.append(i ? ', ' : '', name);
      if (optional.includes(name)) line.append(' ', el('small', `(${ui.fit.optional})`));
    });
    nodes.push(el('h4', ui.fit.gaps), line);
  }
  if (conditions.length) {
    const list = el('ul', '', 'fit-conditions');
    for (const c of conditions) list.append(el('li', fill(ui.fit.conditions[c.kind], { n: c.kind === 'years' ? c.value : '' })));
    nodes.push(el('h4', ui.fit.others), list);
  }
  nodes.push(el('p', ui.fit.note, 'fit-note'));
  if (hits.length) {
    const mail = el('a', ui.fit.write, 'btn');
    mail.href = `mailto:${ui.email}?subject=${encodeURIComponent(ui.fit.subject)}&body=${encodeURIComponent(fill(ui.fit.body, { hits: hits.join(', ') }))}`;
    nodes.push(mail);
  }
  out!.replaceChildren(...nodes);
  document.dispatchEvent(new CustomEvent('runes:show', { detail: hits }));
  layoutChanged();
}

if (form && box && out && clear) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    compare();
  });
  // Pasting is already asking: no need to look for the button.
  box.addEventListener('paste', () => setTimeout(compare));
  clear.addEventListener('click', () => {
    box.value = '';
    clear.hidden = true;
    out.replaceChildren();
    document.dispatchEvent(new CustomEvent('runes:show', { detail: [] }));
    layoutChanged();
    box.focus();
  });
  form.querySelector('.fit-sample')?.addEventListener('click', () => {
    box.value = ui.fit.sampleText;
    compare();
  });
}
