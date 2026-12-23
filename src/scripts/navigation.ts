// In-page navigation: exact jumps (also into pinned sections and from a shared link), chapter index and language link.
import './ui';

const linkTarget = (id: string) => document.getElementById(decodeURIComponent(id));

/** Pinned sections are moved by their spacer, so the spacer is what holds the real position. */
export function goTo(id: string, focus = true) {
  const target = linkTarget(id);
  if (!target) return false;
  const box = target.closest('.pin-spacer') ?? target;
  const gap = target.matches('section') ? 0 : 90;
  window.scrollTo(0, Math.max(0, box.getBoundingClientRect().top + window.scrollY - gap));
  if (focus) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  return true;
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
  if (!link || !goTo(link.hash.slice(1))) return;
  e.preventDefault();
  history.pushState(null, '', link.hash);
});

// The browser jumps to the hash before the pinned sections get their final height: correct it once everything is measured.
// Skipped on reload, where the browser restores the exact position.
const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (location.hash && entry?.type === 'navigate') {
  window.addEventListener('load', () => document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => goTo(location.hash.slice(1), false)))), { once: true });
}

// Current chapter: marks the index and keeps the place when the visitor changes language.
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.rail a'));
const lang = document.querySelector<HTMLAnchorElement>('.lang');
const langBase = lang?.getAttribute('href') ?? '';
const io = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      links.forEach((a) => (a.hash === `#${target.id}` ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      if (lang) lang.href = target.id === 'top' ? langBase : `${langBase}#${target.id}`;
    }
  },
  { rootMargin: '-45% 0px -54% 0px' },
);
links.forEach((a) => {
  const section = linkTarget(a.hash.slice(1));
  if (section) io.observe(section);
});

// Opened context files change the page height.
document.querySelectorAll('.tree details').forEach((d) => d.addEventListener('toggle', () => document.dispatchEvent(new CustomEvent('layout:change'))));
