// Dark is the default world; light is the day. The moon (or the topbar button) switches between them.
export type Theme = 'dark' | 'light';

const META_COLOR: Record<Theme, string> = { dark: '#070b14', light: '#f4f1ea' };

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

const syncButtons = () => {
  const light = getTheme() === 'light';
  document.querySelectorAll<HTMLButtonElement>('.theme-btn').forEach((b) => {
    b.textContent = (light ? b.dataset.toDark : b.dataset.toLight) ?? '';
    b.setAttribute('aria-pressed', String(light));
  });
};

export function setTheme(theme: Theme) {
  if (theme === getTheme()) return;
  if (theme === 'light') document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    /* private mode: the choice just will not persist */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme]);
  syncButtons();
  document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}

export const toggleTheme = () => setTheme(getTheme() === 'light' ? 'dark' : 'light');

document.querySelectorAll('.theme-btn').forEach((b) => b.addEventListener('click', toggleTheme));
syncButtons();
