// Shared by the interactive tools: the copy of the current language and small DOM helpers.
import type { Copy } from '../i18n/es';

interface UiCopy {
  race: Copy['ch1']['race'];
  steps: Copy['ch2']['sim']['steps'];
  fit: Copy['stack']['fit'];
  contact: Copy['contact'];
  term: Copy['term'];
  groups: Copy['stack']['groups'];
  email: string;
  cv: string;
  alt: string;
}
export const ui = JSON.parse(document.getElementById('ui-copy')!.textContent!) as UiCopy;

export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

/** Builds an element with text only: visitor input never becomes HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export const layoutChanged = () => document.dispatchEvent(new CustomEvent('layout:change'));

// Tools that need JavaScript ship hidden, so without it nobody sees a dead button.
document.querySelectorAll<HTMLElement>('[data-js]').forEach((n) => (n.hidden = false));
