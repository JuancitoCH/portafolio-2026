// Job offer comparison: the text stays in the page, the result links each match to where it was used.
import { evidence } from '../data/cv';
import { matchOffer } from '../lib/match';
import { el, fill, layoutChanged, ui } from './ui';

const form = document.querySelector<HTMLFormElement>('.fit-form');
const box = form?.querySelector('textarea');
const out = document.querySelector<HTMLElement>('.fit-result');

function compare() {
  const text = box!.value.trim();
  const { hits, gaps } = matchOffer(text);
  const total = hits.length + gaps.length;
  if (!total) {
    out!.replaceChildren(el('p', text ? ui.fit.none : ui.fit.empty));
    layoutChanged();
    return;
  }
  const nodes: HTMLElement[] = [el('p', fill(ui.fit.summary, { n: hits.length, total }), 'fit-summary')];
  if (hits.length) {
    const list = el('ul', '', 'fit-hits');
    for (const tool of hits) {
      const item = el('li');
      item.append(el('b', tool), ` ${evidence[tool]?.join(', ') ?? ui.fit.listed}`);
      list.append(item);
    }
    nodes.push(el('h4', ui.fit.hits), list);
  }
  if (gaps.length) nodes.push(el('h4', ui.fit.gaps), el('p', gaps.join(', '), 'fit-gaps'));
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

if (form && box && out) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    compare();
  });
  form.querySelector('.fit-sample')?.addEventListener('click', () => {
    box.value = ui.fit.sampleText;
    compare();
  });
}
