// Light, dark or system (the theme menu in the header, src/overrides/ThemeSelect.astro).
// Where the browser has view transitions, the new theme spreads out in a circle from the menu. Elsewhere
// the colours cross-fade for a moment. Nothing moves for anyone who asks their system for less motion.
//
// The choice is kept where Starlight keeps it (localStorage "starlight-theme": "light", "dark", or empty for
// the system's setting), so Starlight's own script in <head> puts it back before the next page paints.

export type Theme = 'light' | 'dark';
export type Choice = Theme | 'auto';
const KEY = 'starlight-theme';
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const light = matchMedia('(prefers-color-scheme: light)');

export const currentTheme = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark');
export const currentChoice = (): Choice => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'auto';
  } catch {
    return 'auto';
  }
};
const resolve = (choice: Choice): Theme => (choice === 'auto' ? (light.matches ? 'light' : 'dark') : choice);

const apply = (choice: Choice) => {
  root.dataset.theme = resolve(choice);
  try {
    localStorage.setItem(KEY, choice === 'auto' ? '' : choice);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  window.dispatchEvent(new CustomEvent('guides:theme', { detail: choice }));
};

let switches = 0;

export function setTheme(choice: Choice, from?: Element) {
  const next = resolve(choice);
  // Same colours (say, picking System while the system is dark and the site is dark): just save the choice.
  if (next === currentTheme() || reduce.matches) return apply(choice);
  if (!('startViewTransition' in document)) {
    root.classList.add('theme-fade');
    apply(choice);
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
  const mine = ++switches;
  const t = document.startViewTransition(() => apply(choice));
  // finished also settles when the browser skips the transition, so the flag always comes off, but only
  // once the latest switch is over: a quick second press keeps its reveal.
  const done = () => { if (mine === switches) delete root.dataset.themeSwitching; };
  t.finished.then(done, done);
}

// With System chosen, the site follows the system, also when the system changes while a page is open.
light.addEventListener('change', () => {
  if (currentChoice() === 'auto') apply('auto');
});
