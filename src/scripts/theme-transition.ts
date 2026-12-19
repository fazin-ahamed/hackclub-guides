// Switching between light and dark (the sun and moon button in the header, src/overrides/ThemeSelect.astro).
// Where the browser has view transitions, the new theme spreads out in a circle from the button. Elsewhere
// the colours cross-fade for a moment. Nothing moves for anyone who asks their system for less motion.
//
// The choice is kept where Starlight keeps it (localStorage "starlight-theme"), so Starlight's own script in
// <head> puts it back before the next page paints.

export type Theme = 'light' | 'dark';
const KEY = 'starlight-theme';
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export const currentTheme = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark');

const apply = (theme: Theme) => {
  root.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  window.dispatchEvent(new CustomEvent('guides:theme', { detail: theme }));
};

export function switchTheme(next: Theme, from?: Element) {
  if (next === currentTheme()) return;
  if (reduce.matches) return apply(next);
  if (!('startViewTransition' in document)) {
    root.classList.add('theme-fade');
    apply(next);
    setTimeout(() => root.classList.remove('theme-fade'), 400);
    return;
  }
  const box = from?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : innerWidth;
  const y = box ? box.top + box.height / 2 : 0;
  root.style.setProperty('--theme-x', `${x}px`);
  root.style.setProperty('--theme-y', `${y}px`);
  root.style.setProperty('--theme-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  root.dataset.themeSwitching = '';
  const t = document.startViewTransition(() => apply(next));
  // finished also settles when the browser skips the transition, so the flag always comes off.
  const done = () => delete root.dataset.themeSwitching;
  t.finished.then(done, done);
}

// With no choice saved, the site follows the system, also when the system changes while a page is open.
matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  let saved = '';
  try {
    saved = localStorage.getItem(KEY) ?? '';
  } catch {}
  if (saved !== 'light' && saved !== 'dark') root.dataset.theme = e.matches ? 'light' : 'dark';
});
